import React, { useState } from 'react';
import { Database, Table, Key, Link2, Copy, Check } from 'lucide-react';

export const DatabaseView: React.FC = () => {
  const [copiedScript, setCopiedScript] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'tables' | 'sql' | 'backend'>('tables');

  const sqlSchemaScript = `-- ==========================================================
-- SaldoFlow — PostgreSQL Skjema for pgAdmin 4 (DAT2000 Gruppe 2)
-- ==========================================================

-- 1. Tabell: bruker
CREATE TABLE IF NOT EXISTS bruker (
    bruker_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    navn VARCHAR(100) NOT NULL,
    epost VARCHAR(255) NOT NULL UNIQUE
);

-- 2. Tabell: konto
CREATE TABLE IF NOT EXISTS konto (
    konto_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bruker_id INT NOT NULL,
    kontonavn VARCHAR(100) NOT NULL,
    kontotype VARCHAR(50) NOT NULL,
    saldo DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    CONSTRAINT fk_konto_bruker FOREIGN KEY (bruker_id) REFERENCES bruker(bruker_id) ON DELETE CASCADE
);

-- 3. Tabell: kategori
CREATE TABLE IF NOT EXISTS kategori (
    kategori_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    navn VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('inntekt', 'utgift'))
);

-- 4. Tabell: transaksjon
CREATE TABLE IF NOT EXISTS transaksjon (
    transaksjon_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    konto_id INT NOT NULL,
    kategori_id INT NOT NULL,
    belop DECIMAL(12,2) NOT NULL CHECK (belop > 0),
    dato DATE NOT NULL,
    beskrivelse VARCHAR(255),
    CONSTRAINT fk_transaksjon_konto FOREIGN KEY (konto_id) REFERENCES konto(konto_id) ON DELETE CASCADE,
    CONSTRAINT fk_transaksjon_kategori FOREIGN KEY (kategori_id) REFERENCES kategori(kategori_id)
);

-- 5. Tabell: budsjett
CREATE TABLE IF NOT EXISTS budsjett (
    budsjett_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bruker_id INT NOT NULL,
    kategori_id INT NOT NULL,
    belopsgrense DECIMAL(12,2) NOT NULL CHECK (belopsgrense >= 0),
    maaned DATE NOT NULL,
    CONSTRAINT fk_budsjett_bruker FOREIGN KEY (bruker_id) REFERENCES bruker(bruker_id) ON DELETE CASCADE,
    CONSTRAINT fk_budsjett_kategori FOREIGN KEY (kategori_id) REFERENCES kategori(kategori_id),
    CONSTRAINT uq_bruker_kategori_maaned UNIQUE (bruker_id, kategori_id, maaned)
);

-- 6. Tabell: sparemaal
CREATE TABLE IF NOT EXISTS sparemaal (
    sparemaal_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bruker_id INT NOT NULL,
    navn VARCHAR(100) NOT NULL,
    maalbelop DECIMAL(12,2) NOT NULL CHECK (maalbelop > 0),
    oppspart_belop DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (oppspart_belop >= 0),
    CONSTRAINT fk_sparemaal_bruker FOREIGN KEY (bruker_id) REFERENCES bruker(bruker_id) ON DELETE CASCADE
);`;

  const backendSnippet = `// server.js — Enkel Node/Express REST API koblet til PostgreSQL
import express from 'express';
import pg from 'pg';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const pool = new pg.Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'saldoflow',
  password: 'ditt_passord',
  port: 5432,
});

// Hent transaksjoner for aktiv bruker
app.get('/api/transaksjoner/:brukerId', async (req, res) => {
  const { brukerId } = req.params;
  const query = \`
    SELECT t.*, k.kontonavn, kat.navn AS kategori_navn, kat.type AS kategori_type
    FROM transaksjon t
    JOIN konto k ON t.konto_id = k.konto_id
    JOIN kategori kat ON t.kategori_id = kat.kategori_id
    WHERE k.bruker_id = $1
    ORDER BY t.dato DESC;
  \`;
  const result = await pool.query(query, [brukerId]);
  res.json(result.rows);
});

// Registrer ny transaksjon (Create)
app.post('/api/transaksjoner', async (req, res) => {
  const { konto_id, kategori_id, belop, dato, beskrivelse } = req.body;
  const result = await pool.query(
    'INSERT INTO transaksjon (konto_id, kategori_id, belop, dato, beskrivelse) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [konto_id, kategori_id, belop, dato, beskrivelse]
  );
  res.status(201).json(result.rows[0]);
});

app.listen(3001, () => console.log('SaldoFlow backend lytter på port 3001'));`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const tables = [
    {
      name: 'bruker',
      desc: 'Lagrer informasjon om brukeren (student/ung voksen)',
      cols: [
        { name: 'bruker_id', type: 'INT (GENERATED ALWAYS AS IDENTITY)', key: 'PK' },
        { name: 'navn', type: 'VARCHAR(100)', req: 'NOT NULL' },
        { name: 'epost', type: 'VARCHAR(255)', req: 'NOT NULL, UNIQUE' },
      ],
    },
    {
      name: 'konto',
      desc: 'Brukerens kontoer (Brukskonto, Sparekonto, BSU, Kredittkort)',
      cols: [
        { name: 'konto_id', type: 'INT (IDENTITY)', key: 'PK' },
        { name: 'bruker_id', type: 'INT', key: 'FK -> bruker(bruker_id)' },
        { name: 'kontonavn', type: 'VARCHAR(100)', req: 'NOT NULL' },
        { name: 'kontotype', type: 'VARCHAR(50)', req: 'NOT NULL' },
        { name: 'saldo', type: 'DECIMAL(12,2)', req: 'NOT NULL DEFAULT 0.00' },
      ],
    },
    {
      name: 'kategori',
      desc: 'Kategoriserer transaksjoner (Leie, Mat, Transport, Lønn, Stipend etc.)',
      cols: [
        { name: 'kategori_id', type: 'INT (IDENTITY)', key: 'PK' },
        { name: 'navn', type: 'VARCHAR(100)', req: 'NOT NULL' },
        { name: 'type', type: "VARCHAR(20) CHECK IN ('inntekt', 'utgift')", req: 'NOT NULL' },
      ],
    },
    {
      name: 'transaksjon',
      desc: 'Enkeltposteringer knyttet til en konto og en kategori',
      cols: [
        { name: 'transaksjon_id', type: 'INT (IDENTITY)', key: 'PK' },
        { name: 'konto_id', type: 'INT', key: 'FK -> konto(konto_id)' },
        { name: 'kategori_id', type: 'INT', key: 'FK -> kategori(kategori_id)' },
        { name: 'belop', type: 'DECIMAL(12,2)', req: 'NOT NULL CHECK (> 0)' },
        { name: 'dato', type: 'DATE', req: 'NOT NULL' },
        { name: 'beskrivelse', type: 'VARCHAR(255)', req: 'Valgfritt' },
      ],
    },
    {
      name: 'budsjett',
      desc: 'Månedlige beløpsgrenser per kategori',
      cols: [
        { name: 'budsjett_id', type: 'INT (IDENTITY)', key: 'PK' },
        { name: 'bruker_id', type: 'INT', key: 'FK -> bruker(bruker_id)' },
        { name: 'kategori_id', type: 'INT', key: 'FK -> kategori(kategori_id)' },
        { name: 'belopsgrense', type: 'DECIMAL(12,2)', req: 'NOT NULL CHECK (>= 0)' },
        { name: 'maaned', type: 'DATE', req: 'NOT NULL (første dag i mnd)' },
      ],
    },
    {
      name: 'sparemaal',
      desc: 'Personlige sparemål, målbeløp og oppspart status',
      cols: [
        { name: 'sparemaal_id', type: 'INT (IDENTITY)', key: 'PK' },
        { name: 'bruker_id', type: 'INT', key: 'FK -> bruker(bruker_id)' },
        { name: 'navn', type: 'VARCHAR(100)', req: 'NOT NULL' },
        { name: 'maalbelop', type: 'DECIMAL(12,2)', req: 'NOT NULL CHECK (> 0)' },
        { name: 'oppspart_belop', type: 'DECIMAL(12,2)', req: 'DEFAULT 0.00 CHECK (>= 0)' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Banner / Info */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">PostgreSQL Databasestruktur</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Spesifisert i Arbeidskrav Del A for DAT2000 (Gruppe 2). Databasen består av 6 normaliserte tabeller.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
              <button
                onClick={() => setActiveSubTab('tables')}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  activeSubTab === 'tables' ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Tabeller (6)
              </button>
              <button
                onClick={() => setActiveSubTab('sql')}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  activeSubTab === 'sql' ? 'bg-white text-teal-800 font-semibold shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                SQL Skript
              </button>
              <button
                onClick={() => setActiveSubTab('backend')}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  activeSubTab === 'backend' ? 'bg-white text-indigo-700 font-semibold shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                API Kobling
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabeller oversikt */}
      {activeSubTab === 'tables' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {tables.map((tbl) => (
            <div key={tbl.name} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Table className="h-4 w-4 text-teal-600" />
                    <span className="font-bold text-slate-900 font-mono text-sm">{tbl.name}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    {tbl.cols.length} kolonner
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-2 mb-3">{tbl.desc}</p>
                
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden text-xs">
                  {tbl.cols.map((col, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50/50 hover:bg-slate-50">
                      <div className="flex items-center gap-2">
                        {col.key?.includes('PK') && (
                          <span className="flex items-center gap-0.5 rounded bg-amber-50 px-1 py-0.2 text-[10px] font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
                            <Key className="h-2.5 w-2.5" /> PK
                          </span>
                        )}
                        {col.key?.includes('FK') && (
                          <span className="flex items-center gap-0.5 rounded bg-blue-50 px-1 py-0.2 text-[10px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
                            <Link2 className="h-2.5 w-2.5" /> FK
                          </span>
                        )}
                        <span className="font-semibold text-slate-800 font-mono">{col.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-mono text-slate-500">{col.type}</span>
                        {col.req && <span className="block text-[10px] text-slate-400">{col.req}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SQL Skript for pgAdmin 4 */}
      {activeSubTab === 'sql' && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">PostgreSQL DDL Skript</h3>
              <p className="text-xs text-slate-500">
                Kjør denne spørringen i pgAdmin 4 Query Tool for å opprette hele skjemaet.
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(sqlSchemaScript)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copiedScript ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              <span>{copiedScript ? 'Kopiert!' : 'Kopier SQL'}</span>
            </button>
          </div>
          <div className="mt-4 rounded-xl bg-slate-900 p-4 font-mono text-xs text-teal-300 overflow-x-auto border border-slate-800">
            <pre className="whitespace-pre">{sqlSchemaScript}</pre>
          </div>
        </div>
      )}

      {/* Backend API Kobling */}
      {activeSubTab === 'backend' && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Koble React til pgAdmin 4 / PostgreSQL</h3>
              <p className="text-xs text-slate-500">
                Eksempel på en lettbeint Node.js Express server som snakker direkte med PostgreSQL-databasen deres.
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(backendSnippet)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy className="h-4 w-4" />
              <span>Kopier server.js</span>
            </button>
          </div>
          <div className="mt-4 rounded-xl bg-slate-900 p-4 font-mono text-xs text-teal-300 overflow-x-auto border border-slate-800">
            <pre className="whitespace-pre">{backendSnippet}</pre>
          </div>
        </div>
      )}

    </div>
  );
};
