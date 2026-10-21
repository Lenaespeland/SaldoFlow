import 'dotenv/config';
import express from 'express';
import pg from 'pg';

const { Pool } = pg;
const app = express();
const port = Number(process.env.API_PORT ?? 3001);

const requiredSettings = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingSettings = requiredSettings.filter((key) => !process.env[key]);

if (missingSettings.length > 0) {
  console.error(`Mangler miljøvariabler i .env: ${missingSettings.join(', ')}`);
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

app.use(express.json());

const asyncHandler = (handler) => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next);
};

app.get('/api/health', asyncHandler(async (_request, response, next) => {
  try {
    await pool.query('SELECT 1');
    response.json({ status: 'ok' });
  } catch (error) {
    next(error);
  }
}));

app.get('/api/initial-data', asyncHandler(async (_request, response, next) => {
  try {
    const [users, accounts, categories, transactions, budgets, savingsGoals] = await Promise.all([
      pool.query('SELECT bruker_id, navn, epost FROM bruker ORDER BY bruker_id'),
      pool.query('SELECT konto_id, bruker_id, kontonavn, kontotype, saldo FROM konto ORDER BY konto_id'),
      pool.query('SELECT kategori_id, navn, type FROM kategori ORDER BY kategori_id'),
      pool.query("SELECT transaksjon_id, konto_id, kategori_id, belop, to_char(dato, 'YYYY-MM-DD') AS dato, beskrivelse FROM transaksjon ORDER BY dato DESC, transaksjon_id DESC"),
      pool.query("SELECT budsjett_id, bruker_id, kategori_id, belopsgrense, to_char(maaned, 'YYYY-MM-DD') AS maaned FROM budsjett ORDER BY maaned DESC, budsjett_id"),
      pool.query('SELECT maal_id AS sparemaal_id, bruker_id, navn, maalbelop, naavaerende_belop AS oppspart_belop FROM sparemaal ORDER BY maal_id'),
    ]);

    response.json({
      brukere: users.rows,
      kontoer: accounts.rows.map((row) => ({ ...row, saldo: Number(row.saldo) })),
      kategorier: categories.rows.map((row) => ({ ...row, type: String(row.type).toLowerCase() })),
      transaksjoner: transactions.rows.map((row) => ({ ...row, belop: Number(row.belop) })),
      budsjetter: budgets.rows.map((row) => ({ ...row, belopsgrense: Number(row.belopsgrense) })),
      sparemaal: savingsGoals.rows.map((row) => ({
        ...row,
        maalbelop: Number(row.maalbelop),
        oppspart_belop: Number(row.oppspart_belop),
      })),
    });
  } catch (error) {
    next(error);
  }
}));

app.post('/api/transaksjoner', asyncHandler(async (request, response, next) => {
  const { konto_id, kategori_id, belop, dato, beskrivelse } = request.body ?? {};
  const amount = Number(belop);
  const accountId = Number(konto_id);
  const categoryId = Number(kategori_id);

  if (!Number.isInteger(accountId) || !Number.isInteger(categoryId)
      || !Number.isFinite(amount) || amount <= 0
      || !/^\d{4}-\d{2}-\d{2}$/.test(dato ?? '')
      || typeof beskrivelse !== 'string' || !beskrivelse.trim()) {
    return response.status(400).json({ error: 'Ugyldige eller manglende transaksjonsfelter.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO transaksjon (konto_id, kategori_id, belop, dato, beskrivelse, type)
       VALUES ($1, $2, $3, $4, $5, (
         SELECT upper(type::text)::transaksjon_type FROM kategori WHERE kategori_id = $2
       ))
       RETURNING transaksjon_id, konto_id, kategori_id, belop, dato, beskrivelse`,
      [accountId, categoryId, amount, dato, beskrivelse.trim()],
    );
    await client.query(
      `UPDATE konto
      SET saldo = saldo + CASE WHEN kategori.type = 'UTGIFT' THEN -($1::numeric) ELSE $1::numeric END
       FROM kategori
       WHERE konto.konto_id = $2 AND kategori.kategori_id = $3`,
      [amount, accountId, categoryId],
    );
    await client.query('COMMIT');
    response.status(201).json({ ...inserted.rows[0], belop: Number(inserted.rows[0].belop) });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}));

app.delete('/api/transaksjoner/:id', asyncHandler(async (request, response, next) => {
  const transactionId = Number(request.params.id);
  if (!Number.isInteger(transactionId) || transactionId <= 0) {
    return response.status(400).json({ error: 'Ugyldig transaksjons-ID.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT t.konto_id, t.kategori_id, t.belop, k.type AS kategori_type
       FROM transaksjon t
       JOIN kategori k ON k.kategori_id = t.kategori_id
       WHERE t.transaksjon_id = $1
       FOR UPDATE OF t`,
      [transactionId],
    );

    if (found.rowCount === 0) {
      await client.query('ROLLBACK');
      return response.status(404).json({ error: 'Transaksjonen finnes ikke.' });
    }

    const transaction = found.rows[0];
    await client.query(
      `UPDATE konto
      SET saldo = saldo + CASE WHEN $1 = 'UTGIFT' THEN $2::numeric ELSE -($2::numeric) END
       WHERE konto_id = $3`,
      [transaction.kategori_type, transaction.belop, transaction.konto_id],
    );
    await client.query('DELETE FROM transaksjon WHERE transaksjon_id = $1', [transactionId]);
    await client.query('COMMIT');
    response.status(204).end();
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}));

app.use((error, _request, response, _next) => {
  console.error('API/database request failed:', error.message);
  if (error.code === '23503') {
    return response.status(400).json({ error: 'Kontoen eller kategorien finnes ikke i databasen.' });
  }
  if (error.code === '42P01' || error.code === '42703') {
    return response.status(500).json({ error: 'Databaseskjemaet mangler forventede tabeller eller kolonner. Kontroller SQL-oppsettet.' });
  }
  response.status(500).json({ error: 'Databaseforespørselen feilet. Kontroller PostgreSQL-tilkoblingen og serverloggen.' });
});

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`SaldoFlow API lytter på http://127.0.0.1:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      void pool.end().finally(() => process.exit(0));
    });
  });
}
