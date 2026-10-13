import React, { useState } from 'react';
import { X, Check, Database, Sparkles } from 'lucide-react';
import { Konto, Kategori, Transaksjon } from '../../types/database';

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newTx: Omit<Transaksjon, 'transaksjon_id'>) => void;
  kontoer: Konto[];
  kategorier: Kategori[];
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  kontoer,
  kategorier
}) => {
  const [txnType, setTxnType] = useState<'utgift' | 'inntekt'>('utgift');
  const [kontoId, setKontoId] = useState<number>(kontoer[0]?.konto_id || 1);
  const [kategoriId, setKategoriId] = useState<number>(
    kategorier.find(k => k.type === 'utgift')?.kategori_id || 2
  );
  const [belop, setBelop] = useState<string>('');
  const [beskrivelse, setBeskrivelse] = useState<string>('');
  const [dato, setDato] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showSqlPreview, setShowSqlPreview] = useState(true);

  if (!isOpen) return null;

  const filteredKategorier = kategorier.filter(k => k.type === txnType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedBelop = parseFloat(belop.replace(',', '.'));
    if (isNaN(parsedBelop) || parsedBelop <= 0) {
      alert('Vennligst oppgi et gyldig beløp over 0 kr');
      return;
    }
    if (!beskrivelse.trim()) {
      alert('Vennligst oppgi en beskrivelse av transaksjonen');
      return;
    }

    onSave({
      konto_id: Number(kontoId),
      kategori_id: Number(kategoriId),
      belop: parsedBelop,
      dato,
      beskrivelse: beskrivelse.trim(),
    });

    // Reset form
    setBelop('');
    setBeskrivelse('');
    onClose();
  };

  const parsedBelopDisplay = parseFloat(belop.replace(',', '.')) || 0;
  const sqlPreview = `INSERT INTO transaksjon (konto_id, kategori_id, belop, dato, beskrivelse)
VALUES (${kontoId}, ${kategoriId}, ${parsedBelopDisplay.toFixed(2)}, '${dato}', '${beskrivelse.replace(/'/g, "''") || 'Beskrivelse'}');`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Registrer ny transaksjon</h2>
              <p className="text-xs text-slate-500">Oppretting mot tabellen <span className="font-mono text-teal-700">transaksjon</span></p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Type Selector (Utgift vs Inntekt) */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setTxnType('utgift');
                const firstUtgift = kategorier.find(k => k.type === 'utgift');
                if (firstUtgift) setKategoriId(firstUtgift.kategori_id);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                txnType === 'utgift'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Utgift (-)
            </button>
            <button
              type="button"
              onClick={() => {
                setTxnType('inntekt');
                const firstInntekt = kategorier.find(k => k.type === 'inntekt');
                if (firstInntekt) setKategoriId(firstInntekt.kategori_id);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                txnType === 'inntekt'
                  ? 'bg-white text-emerald-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Inntekt (+)
            </button>
          </div>

          {/* Beløp & Dato */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Beløp (NOK) *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="349.00"
                  value={belop}
                  onChange={(e) => setBelop(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">kr</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dato (dato) *
              </label>
              <input
                type="date"
                required
                value={dato}
                onChange={(e) => setDato(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Beskrivelse */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Beskrivelse (beskrivelse) *
            </label>
            <input
              type="text"
              required
              placeholder="F.eks. Middag på restaurant, Ukeshandel, Pensum..."
              value={beskrivelse}
              onChange={(e) => setBeskrivelse(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          {/* Kategori & Konto */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori (kategori_id) *
              </label>
              <select
                value={kategoriId}
                onChange={(e) => setKategoriId(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                {filteredKategorier.map((k) => (
                  <option key={k.kategori_id} value={k.kategori_id}>
                    {k.navn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Konto (konto_id) *
              </label>
              <select
                value={kontoId}
                onChange={(e) => setKontoId(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                {kontoer.map((acc) => (
                  <option key={acc.konto_id} value={acc.konto_id}>
                    {acc.kontonavn} ({acc.kontotype})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* SQL Preview Toggle & Box */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowSqlPreview(!showSqlPreview)}
              className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-teal-700"
            >
              <Database className="h-3 w-3" />
              <span>{showSqlPreview ? 'Skjul SQL-spørring (DAT2000)' : 'Vis tilhørende SQL INSERT-spørring'}</span>
            </button>

            {showSqlPreview && (
              <div className="mt-2 rounded-xl bg-slate-900 p-3 text-[11px] font-mono text-teal-300 overflow-x-auto shadow-inner border border-slate-800">
                <span className="text-slate-400 select-none">-- SQL som utføres i PostgreSQL:</span>
                <pre className="mt-1 whitespace-pre-wrap">{sqlPreview}</pre>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-teal-700 transition-colors"
            >
              <Check className="h-4 w-4" />
              <span>Lagre transaksjon</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
