import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const users = [
  ['Lena Espeland', 'leesp3455@usn.no'],
  ['Mathias Sørhaug', '162806@usn.no'],
  ['Emilie Henanger Vassnes', 'emvas3104@usn.no'],
  ['Daniela Alexandra Milano', 'damil96342@usn.no'],
  ['Tetiana Sobystianska', 'tesob1303@usn.no'],
];

const categories = [
  ['Leie og bolig', 'utgift'],
  ['Mat og dagligvarer', 'utgift'],
  ['Transport og reise', 'utgift'],
  ['Fritid og underholdning', 'utgift'],
  ['Kafé og restaurant', 'utgift'],
  ['Abonnement og streaming', 'utgift'],
  ['Pensum og studier', 'utgift'],
  ['Lønn fra deltidsjobb', 'inntekt'],
  ['Studiestøtte / Lånekassen', 'inntekt'],
  ['Annen inntekt', 'inntekt'],
];

const accounts = [
  ['Hovedkonto (Brukskonto)', 'Brukskonto', 12450],
  ['Sparekonto Høyrente', 'Sparekonto', 48200],
  ['BSU Boligsparing', 'BSU', 75000],
];

const transactions = [
  ['Studiestøtte / Lånekassen', 9400, '2026-10-15', 'Månedlig basislån Lånekassen'],
  ['Lønn fra deltidsjobb', 15600, '2026-10-12', 'Lønn deltidsjobb Meny'],
  ['Leie og bolig', 7500, '2026-10-01', 'Husleie studentsamskipnaden'],
  ['Mat og dagligvarer', 1240, '2026-10-05', 'Ukeshandel Kiwi'],
  ['Mat og dagligvarer', 1110, '2026-10-11', 'Ukeshandel Rema 1000'],
  ['Transport og reise', 850, '2026-10-02', '30-dagers studentbillett Ruter/Vy'],
  ['Fritid og underholdning', 650, '2026-10-08', 'Kinobilletter og klatring'],
  ['Kafé og restaurant', 349, '2026-10-09', 'Middag på restaurant'],
  ['Abonnement og streaming', 119, '2026-10-04', 'Spotify Student'],
  ['Pensum og studier', 680, '2026-10-03', 'Pensumbok Databaser'],
];

const budgets = [
  ['Leie og bolig', 7500],
  ['Mat og dagligvarer', 4000],
  ['Transport og reise', 1200],
  ['Fritid og underholdning', 1500],
  ['Kafé og restaurant', 1000],
  ['Abonnement og streaming', 500],
  ['Pensum og studier', 1800],
];

const savingsGoals = [
  ['Egenkapital bolig', 500000, 300000],
  ['Førerkort klasse B', 20000, 6000],
  ['Nødfond / Bufferkonto', 30000, 18500],
];

async function getCategoryId(client, name) {
  const result = await client.query('SELECT kategori_id FROM kategori WHERE navn = $1 LIMIT 1', [name]);
  if (!result.rows[0]) throw new Error(`Fant ikke kategori «${name}».`);
  return result.rows[0].kategori_id;
}

const client = await pool.connect();
try {
  await client.query('BEGIN');

  for (const [name, email] of users) {
    await client.query(
      `INSERT INTO bruker (navn, epost) VALUES ($1, $2)
       ON CONFLICT (epost) DO UPDATE SET navn = EXCLUDED.navn`,
      [name, email],
    );
  }

  const userResult = await client.query('SELECT bruker_id FROM bruker WHERE epost = $1', [users[0][1]]);
  const userId = userResult.rows[0].bruker_id;

  for (const [name, type] of categories) {
    const databaseType = type.toUpperCase();
    const existingCategory = await client.query(
      'SELECT 1 FROM kategori WHERE navn = $1 AND type::text = $2 LIMIT 1',
      [name, databaseType],
    );
    if (existingCategory.rowCount === 0) {
      await client.query('INSERT INTO kategori (navn, type) VALUES ($1, $2)', [name, databaseType]);
    }
  }

  for (const [name, type, balance] of accounts) {
    const existingAccount = await client.query(
      'SELECT 1 FROM konto WHERE bruker_id = $1 AND kontonavn = $2 LIMIT 1',
      [userId, name],
    );
    if (existingAccount.rowCount === 0) {
      await client.query(
        'INSERT INTO konto (bruker_id, kontonavn, kontotype, saldo) VALUES ($1, $2, $3, $4)',
        [userId, name, type, balance],
      );
    }
  }

  const accountResult = await client.query(
    'SELECT konto_id FROM konto WHERE bruker_id = $1 AND kontonavn = $2',
    [userId, accounts[0][0]],
  );
  const accountId = accountResult.rows[0].konto_id;

  for (const [categoryName, amount, date, description] of transactions) {
    const categoryId = await getCategoryId(client, categoryName);
    await client.query(
      `INSERT INTO transaksjon (konto_id, kategori_id, belop, dato, beskrivelse, type)
      SELECT $1, $2, $3, $4, $5, upper(type::text)::transaksjon_type
      FROM kategori WHERE kategori_id = $2
       AND NOT EXISTS (
         SELECT 1 FROM transaksjon WHERE konto_id = $1 AND beskrivelse = $5
       )`,
      [accountId, categoryId, amount, date, description],
    );
  }

  for (const [categoryName, limit] of budgets) {
    const categoryId = await getCategoryId(client, categoryName);
    const existingBudget = await client.query(
      `SELECT 1 FROM budsjett
       WHERE bruker_id = $1 AND kategori_id = $2 AND maaned = DATE '2026-10-01'
       LIMIT 1`,
      [userId, categoryId],
    );
    if (existingBudget.rowCount === 0) {
      await client.query(
        `INSERT INTO budsjett (bruker_id, kategori_id, belopsgrense, maaned)
         VALUES ($1, $2, $3, DATE '2026-10-01')`,
        [userId, categoryId, limit],
      );
    }
  }

  for (const [name, target, saved] of savingsGoals) {
    const existingGoal = await client.query(
      'SELECT 1 FROM sparemaal WHERE bruker_id = $1 AND navn = $2 LIMIT 1',
      [userId, name],
    );
    if (existingGoal.rowCount === 0) {
      await client.query(
        `INSERT INTO sparemaal (bruker_id, navn, maalbelop, naavaerende_belop)
         VALUES ($1, $2, $3, $4)`,
        [userId, name, target, saved],
      );
    }
  }

  await client.query('COMMIT');
  console.log('Eksempeldata er lagt inn (eller fantes allerede).');
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Kunne ikke legge inn eksempeldata:', error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
