import 'dotenv/config';
import pg from 'pg';
const pool = new pg.Pool({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 5432), database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD });
try {
  const columns = await pool.query(`SELECT table_name, column_name, udt_name FROM information_schema.columns WHERE table_schema='public' AND data_type='USER-DEFINED' ORDER BY table_name,column_name`);
  console.log('Kolonnetyper:', columns.rows.map((row) => `${row.table_name}.${row.column_name}: ${row.udt_name}`).join('\n'));
  const result = await pool.query(`SELECT t.typname, e.enumlabel FROM pg_type t JOIN pg_enum e ON e.enumtypid=t.oid JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' ORDER BY t.typname,e.enumsortorder`);
  console.log(result.rows.map((row) => `${row.typname}: ${row.enumlabel}`).join('\n'));
} finally { await pool.end(); }
