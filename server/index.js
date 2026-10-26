
import 'dotenv/config';
import express from 'express';
import pg from 'pg';

const { Pool } = pg;
const app = express();
const port = Number(process.env.API_PORT ?? 3001);

// --------------------------------------------------
// 1. DATABASEKONFIGURASJON
// --------------------------------------------------

const requiredSettings = [
  'DB_HOST',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD'
];

const missingSettings = requiredSettings.filter(
  (key) => !process.env[key]
);

if (missingSettings.length > 0) {
  console.error(
    `Mangler miljøvariabler i .env: ${missingSettings.join(', ')}`
  );
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: false }
    : false,
});

app.use(express.json());

// Sender asynkrone feil videre til Express
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

// --------------------------------------------------
// 2. HJELPEFUNKSJONER FOR VALIDERING
// --------------------------------------------------

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function isValidDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00Z`);

  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function validateTransaction(body) {
  const { konto_id, kategori_id, belop, dato, beskrivelse } = body ?? {};

  const kontoId = Number(konto_id);
  const kategoriId = Number(kategori_id);
  const amount = Number(belop);

  if (
    !isPositiveInteger(kontoId) ||
    !isPositiveInteger(kategoriId)
  ) {
    return {
      error: 'Ugyldig konto eller kategori.'
    };
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      error: 'Beløpet må være større enn 0.'
    };
  }

  if (!isValidDate(dato)) {
    return {
      error: 'Dato må være en gyldig dato i formatet ÅÅÅÅ-MM-DD.'
    };
  }

  if (
    typeof beskrivelse !== 'string' ||
    !beskrivelse.trim()
  ) {
    return {
      error: 'Beskrivelse kan ikke være tom.'
    };
  }

  return {
    data: {
      kontoId,
      kategoriId,
      amount,
      dato,
      beskrivelse: beskrivelse.trim()
    }
  };
}

// --------------------------------------------------
// 3. HELSESJEKK AV DATABASE
// GET /api/health
// --------------------------------------------------

app.get('/api/health', asyncHandler(async (_req, res) => {
  await pool.query('SELECT 1');

  res.json({
    status: 'ok'
  });
}));

// --------------------------------------------------
// 4. HENT DATA TIL FRONTEND
// GET /api/initial-data
// --------------------------------------------------

app.get('/api/initial-data', asyncHandler(async (_req, res) => {
  const [
    users,
    accounts,
    categories,
    transactions,
    budgets,
    savingsGoals
  ] = await Promise.all([
    pool.query(
      'SELECT bruker_id, navn, epost FROM bruker ORDER BY bruker_id'
    ),

    pool.query(
      'SELECT konto_id, bruker_id, kontonavn, kontotype, saldo FROM konto ORDER BY konto_id'
    ),

    pool.query(
      'SELECT kategori_id, navn, type FROM kategori ORDER BY kategori_id'
    ),

    pool.query(`
      SELECT
        transaksjon_id,
        konto_id,
        kategori_id,
        belop,
        to_char(dato, 'YYYY-MM-DD') AS dato,
        beskrivelse
      FROM transaksjon
      ORDER BY dato DESC, transaksjon_id DESC
    `),

    pool.query(`
      SELECT
        budsjett_id,
        bruker_id,
        kategori_id,
        belopsgrense,
        to_char(maaned, 'YYYY-MM-DD') AS maaned
      FROM budsjett
      ORDER BY maaned DESC, budsjett_id
    `),

    pool.query(`
      SELECT
        maal_id AS sparemaal_id,
        bruker_id,
        navn,
        maalbelop,
        naavaerende_belop AS oppspart_belop
      FROM sparemaal
      ORDER BY maal_id
    `)
  ]);

  res.json({
    brukere: users.rows,

    kontoer: accounts.rows.map((row) => ({
      ...row,
      saldo: Number(row.saldo)
    })),

    kategorier: categories.rows.map((row) => ({
      ...row,
      type: String(row.type).toLowerCase()
    })),

    transaksjoner: transactions.rows.map((row) => ({
      ...row,
      belop: Number(row.belop)
    })),

    budsjetter: budgets.rows.map((row) => ({
      ...row,
      belopsgrense: Number(row.belopsgrense)
    })),

    sparemaal: savingsGoals.rows.map((row) => ({
      ...row,
      maalbelop: Number(row.maalbelop),
      oppspart_belop: Number(row.oppspart_belop)
    }))
  });
}));

// --------------------------------------------------
// RAPPORT: MÅNEDSOVERSIKT
// GET /api/rapporter/maanedsoversikt
// --------------------------------------------------

app.get('/api/rapporter/maanedsoversikt', asyncHandler(async (req, res) => {
  const { brukerId, maaned } = req.query;


 // Kontroller bruker-ID
if (!isPositiveInteger(Number(brukerId))) {
  return res.status(400).json({
    error: 'Ugyldig bruker-ID'
  });
}
  // Kontroller måned (YYYY-MM)
  if (typeof maaned !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(maaned)) {
    return res.status(400).json({
      error: 'Ugyldig måned. Bruk YYYY-MM'
    });
  }

  // Danielas SQL-spørring, tilpasset parametere
  const sql = `
    SELECT
      COALESCE(SUM(t.belop) FILTER (WHERE t.type = 'INNTEKT'), 0) AS inntekter,
      COALESCE(SUM(t.belop) FILTER (WHERE t.type = 'UTGIFT'), 0) AS utgifter
    FROM transaksjon t
    JOIN konto k ON k.konto_id = t.konto_id
    WHERE k.bruker_id = $1
      AND t.dato >= $2::date
      AND t.dato < ($2::date + INTERVAL '1 month')
  `;

  const result = await pool.query(sql, [
    Number(brukerId),
    `${maaned}-01`
  ]);

  // Send resultatet til frontend som JSON
  res.json({
    inntekter: Number(result.rows[0].inntekter),
    utgifter: Number(result.rows[0].utgifter)
  });
}));

 // --------------------------------------------------
 // RAPPORT 4: SPAREMÅL
 // GET /api/rapporter/sparemaal
 // --------------------------------------------------

 app.get('/api/rapporter/sparemaal', asyncHandler(async (req, res) => {
   const { brukerId } = req.query;

   // Kontroller bruker-ID
   if (!isPositiveInteger(Number(brukerId))) {
     return res.status(400).json({
       error: 'Ugyldig bruker-ID'
     });
   }

   // Hent sparemålene til brukeren
   const sql = `
     SELECT
       navn,
       naavaerende_belop,
       maalbelop,
       ROUND(
         naavaerende_belop / NULLIF(maalbelop, 0) * 100,
         1
       ) AS prosent
     FROM sparemaal
     WHERE bruker_id = $1
     ORDER BY maal_id
   `;

   const result = await pool.query(sql, [
     Number(brukerId)
   ]);

   // Returner sparemålene som JSON
   res.json(result.rows.map((row) => ({
     navn: row.navn,
     oppspart: Number(row.naavaerende_belop),
     maalbelop: Number(row.maalbelop),
     prosent: row.prosent === null ? null : Number(row.prosent)
   })));
 }));


 // --------------------------------------------------
 // RAPPORT 5: SALDOOVERSIKT
 // GET /api/rapporter/saldo
 // --------------------------------------------------

 app.get('/api/rapporter/saldo', asyncHandler(async (req, res) => {
   const { brukerId } = req.query;

   // Kontroller bruker-ID
   if (!isPositiveInteger(Number(brukerId))) {
     return res.status(400).json({
       error: 'Ugyldig bruker-ID'
     });
   }

   // Beregn samlet saldo og saldo på hovedkonto
   const sql = `
     SELECT
       COALESCE(SUM(saldo), 0) AS samlet_saldo,
       COALESCE(
         SUM(saldo) FILTER (WHERE kontotype = 'Brukskonto'),
         0
       ) AS disponibel_saldo
     FROM konto
     WHERE bruker_id = $1
   `;

   const result = await pool.query(sql, [
     Number(brukerId)
   ]);

   res.json({
     samletSaldo: Number(result.rows[0].samlet_saldo),
     disponibelSaldo: Number(result.rows[0].disponibel_saldo)
   });
 }));


 // --------------------------------------------------
 // RAPPORT 6: KONTOOVERSIKT
 // GET /api/rapporter/kontoer
 // --------------------------------------------------

 app.get('/api/rapporter/kontoer', asyncHandler(async (req, res) => {
   const { brukerId } = req.query;

   // Kontroller bruker-ID
   if (!isPositiveInteger(Number(brukerId))) {
     return res.status(400).json({
       error: 'Ugyldig bruker-ID'
     });
   }

   // Hent alle kontoene til brukeren
   const sql = `
     SELECT
       konto_id,
       kontonavn,
       kontotype,
       saldo
     FROM konto
     WHERE bruker_id = $1
     ORDER BY konto_id
   `;

   const result = await pool.query(sql, [
     Number(brukerId)
   ]);

   // Returner kontoene som JSON
   res.json(result.rows.map((row) => ({
     kontoId: row.konto_id,
     kontonavn: row.kontonavn,
     kontotype: row.kontotype,
     saldo: Number(row.saldo)
   })));
 }));

// --------------------------------------------------
// 5. OPPRETT TRANSAKSJON
// POST /api/transaksjoner
// --------------------------------------------------

app.post('/api/transaksjoner', asyncHandler(async (req, res, next) => {
  const validation = validateTransaction(req.body);

  if (validation.error) {
    return res.status(400).json({
      error: validation.error
    });
  }

  const {
    kontoId,
    kategoriId,
    amount,
    dato,
    beskrivelse
  } = validation.data;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const inserted = await client.query(
      `
      INSERT INTO transaksjon (
        konto_id,
        kategori_id,
        belop,
        dato,
        beskrivelse,
        type
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        (
          SELECT upper(type::text)::transaksjon_type
          FROM kategori
          WHERE kategori_id = $2
        )
      )
  RETURNING
  transaksjon_id,
  konto_id,
  kategori_id,
  belop,
  to_char(dato, 'YYYY-MM-DD') AS dato,
  beskrivelse
      `,
      [kontoId, kategoriId, amount, dato, beskrivelse]
    );

    // Manuell saldooppdatering.
    // Må fjernes dersom dere senere bruker saldo-trigger.
    await client.query(
      `
      UPDATE konto
      SET saldo = saldo +
        CASE
          WHEN kategori.type = 'UTGIFT'
            THEN -($1::numeric)
          ELSE $1::numeric
        END
      FROM kategori
      WHERE konto.konto_id = $2
        AND kategori.kategori_id = $3
      `,
      [inserted.rows[0].belop, kontoId, kategoriId]
    );

    await client.query('COMMIT');

    res.status(201).json({
      ...inserted.rows[0],
      belop: Number(inserted.rows[0].belop)
    });

  } catch (error) {
    await client.query('ROLLBACK');
    next(error);

  } finally {
    client.release();
  }
}));

// --------------------------------------------------
// 6. REDIGER TRANSAKSJON
// PUT /api/transaksjoner/:id
// --------------------------------------------------

app.put('/api/transaksjoner/:id', asyncHandler(async (req, res) => {
  const transaksjonId = Number(req.params.id);

  if (!isPositiveInteger(transaksjonId)) {
    return res.status(400).json({ error: 'Ugyldig transaksjons-ID.' });
  }

  const validation = validateTransaction(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const { kontoId, kategoriId, amount, dato, beskrivelse } = validation.data;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // L?s transaksjonen mot samtidig redigering eller sletting.
    const found = await client.query(
      `SELECT konto_id, belop, type
       FROM transaksjon WHERE transaksjon_id = $1 FOR UPDATE`,
      [transaksjonId]
    );
    if (found.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Transaksjonen finnes ikke.' });
    }
    const previous = found.rows[0];

    // L?s begge kontoene i fast rekkef?lge ogs? ved flytting mellom kontoer.
    const accounts = await client.query(
      `SELECT konto_id FROM konto
       WHERE konto_id IN ($1, $2) ORDER BY konto_id FOR UPDATE`,
      [previous.konto_id, kontoId]
    );
    if (!accounts.rows.some((row) => Number(row.konto_id) === kontoId)) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Kontoen finnes ikke.' });
    }

    const category = await client.query(
      'SELECT type FROM kategori WHERE kategori_id = $1 FOR SHARE',
      [kategoriId]
    );
    if (category.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Kategorien finnes ikke.' });
    }

    const updated = await client.query(
      `UPDATE transaksjon
       SET konto_id = $1, kategori_id = $2, belop = $3, dato = $4,
           beskrivelse = $5, type = $6
       WHERE transaksjon_id = $7
       RETURNING transaksjon_id, konto_id, kategori_id, belop,
                 to_char(dato, 'YYYY-MM-DD') AS dato, beskrivelse`,
      [kontoId, kategoriId, amount, dato, beskrivelse,
        category.rows[0].type, transaksjonId]
    );

    // Reverser gammel saldoeffekt og legg til den lagrede, avrundede verdien.
    // M? fjernes dersom saldooppdatering senere h?ndteres av triggere.
    await client.query(
      `UPDATE konto SET saldo = saldo +
         CASE WHEN $1 = 'UTGIFT' THEN $2::numeric ELSE -($2::numeric) END
       WHERE konto_id = $3`,
      [previous.type, previous.belop, previous.konto_id]
    );
    await client.query(
      `UPDATE konto SET saldo = saldo +
         CASE WHEN $1 = 'UTGIFT' THEN -($2::numeric) ELSE $2::numeric END
       WHERE konto_id = $3`,
      [category.rows[0].type, updated.rows[0].belop, kontoId]
    );

    await client.query('COMMIT');
    res.json({ ...updated.rows[0], belop: Number(updated.rows[0].belop) });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}));

// --------------------------------------------------
// 7. SLETT TRANSAKSJON
// DELETE /api/transaksjoner/:id
// --------------------------------------------------

app.delete('/api/transaksjoner/:id', asyncHandler(async (req, res, next) => {
  const transactionId = Number(req.params.id);

  if (!isPositiveInteger(transactionId)) {
    return res.status(400).json({
      error: 'Ugyldig transaksjons-ID.'
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const found = await client.query(
      `
      SELECT
        t.konto_id,
        t.kategori_id,
        t.belop,
        t.type AS kategori_type
      FROM transaksjon t
      JOIN kategori k
        ON k.kategori_id = t.kategori_id
      WHERE t.transaksjon_id = $1
      FOR UPDATE OF t
      `,
      [transactionId]
    );

    if (found.rowCount === 0) {
      await client.query('ROLLBACK');

      return res.status(404).json({
        error: 'Transaksjonen finnes ikke.'
      });
    }

    const transaction = found.rows[0];

    // Tilbakestill saldo før sletting.
    // Må fjernes dersom dere senere bruker saldo-trigger.
    await client.query(
      `
      UPDATE konto
      SET saldo = saldo +
        CASE
          WHEN $1 = 'UTGIFT'
            THEN $2::numeric
          ELSE -($2::numeric)
        END
      WHERE konto_id = $3
      `,
      [
        transaction.kategori_type,
        transaction.belop,
        transaction.konto_id
      ]
    );

    await client.query(
      `
      DELETE FROM transaksjon
      WHERE transaksjon_id = $1
      `,
      [transactionId]
    );

    await client.query('COMMIT');

    res.status(204).end();

  } catch (error) {
    await client.query('ROLLBACK');
    next(error);

  } finally {
    client.release();
  }
}));

// --------------------------------------------------
// 8. GLOBAL FEILHÅNDTERING
// --------------------------------------------------

app.use((error, _req, res, _next) => {
  console.error(
    'API/database request failed:',
    error.message
  );

  if (error.code === '23503') {
    return res.status(400).json({
      error: 'Kontoen eller kategorien finnes ikke i databasen.'
    });
  }

  if (
    error.code === '42P01' ||
    error.code === '42703'
  ) {
    return res.status(500).json({
      error: 'Databaseskjemaet mangler forventede tabeller eller kolonner. Kontroller SQL-oppsettet.'
    });
  }

  res.status(500).json({
    error: 'Databaseforespørselen feilet. Kontroller PostgreSQL-tilkoblingen og serverloggen.'
  });
});

// --------------------------------------------------
// 9. START SERVEREN
// --------------------------------------------------

const server = app.listen(port, '127.0.0.1', () => {
  console.log(
    `SaldoFlow API lytter på http://127.0.0.1:${port}`
  );
});

// Avslutt server og databasekoblinger på en ryddig måte
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      void pool.end().finally(() => process.exit(0));
    });
  });
}
