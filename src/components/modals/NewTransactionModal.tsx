import { useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import type { Kategori, Konto, Transaksjon } from '../../types/database';

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newTx: Omit<Transaksjon, 'transaksjon_id'>) => void | Promise<void>;
  kontoer: Konto[];
  kategorier: Kategori[];
}

export function NewTransactionModal({
  isOpen,
  onClose,
  onSave,
  kontoer,
  kategorier,
}: NewTransactionModalProps) {
  const [txnType, setTxnType] = useState<'utgift' | 'inntekt'>('utgift');
  const [kontoId, setKontoId] = useState<number | null>(null);
  const [kategoriId, setKategoriId] = useState<number | null>(null);
  const [belop, setBelop] = useState('');
  const [beskrivelse, setBeskrivelse] = useState('');
  const [dato, setDato] = useState(
    () => new Date().toLocaleDateString('sv-SE')
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const filteredKategorier = kategorier.filter(
    (kategori) => kategori.type === txnType
  );

  function closeModal() {
    setTxnType('utgift');
    setKontoId(null);
    setKategoriId(null);
    setBelop('');
    setBeskrivelse('');
    setDato(new Date().toLocaleDateString('sv-SE'));
    setError('');
    onClose();
  }

  function changeType(type: 'utgift' | 'inntekt') {
    setTxnType(type);
    setKategoriId(null);
    setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const normalizedBelop = belop.trim().replace(',', '.');
    const parsedBelop = Number(normalizedBelop);

    if (!normalizedBelop || !Number.isFinite(parsedBelop) || parsedBelop <= 0) {
      setError('Oppgi et gyldig beløp over 0 kr.');
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(normalizedBelop)) {
      setError('Beløpet kan ha maks to desimaler.');
      return;
    }

    if (!dato || !/^\d{4}-\d{2}-\d{2}$/.test(dato)) {
      setError('Velg en gyldig dato.');
      return;
    }

    if (!beskrivelse.trim()) {
      setError('Oppgi en beskrivelse.');
      return;
    }

    const valgtKonto = kontoer.find(
      (konto) => konto.konto_id === kontoId
    );

    if (!valgtKonto) {
      setError('Velg en konto for denne brukeren.');
      return;
    }

    const valgtKategori = filteredKategorier.find(
      (kategori) => kategori.kategori_id === kategoriId
    );

    if (!valgtKategori) {
      setError('Velg en kategori som passer til valgt type.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        konto_id: valgtKonto.konto_id,
        kategori_id: valgtKategori.kategori_id,
        belop: parsedBelop,
        dato,
        beskrivelse: beskrivelse.trim(),
      });
      closeModal();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Kunne ikke lagre transaksjonen.');
    } finally {
      setIsSaving(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-transaction-title"
        className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2
              id="new-transaction-title"
              className="font-bold text-slate-900"
            >
              Ny transaksjon
            </h2>
            <p className="text-xs text-slate-500">
              Registrer en inntekt eller utgift
            </p>
          </div>

          <button
            type="button"
            onClick={closeModal}
            disabled={isSaving}
            aria-label="Lukk"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => changeType('utgift')}
              aria-pressed={txnType === 'utgift'}
              className={`rounded-lg py-2 text-sm font-semibold ${
                txnType === 'utgift'
                  ? 'bg-white text-rose-700'
                  : 'text-slate-600'
              }`}
            >
              Utgift
            </button>

            <button
              type="button"
              onClick={() => changeType('inntekt')}
              aria-pressed={txnType === 'inntekt'}
              className={`rounded-lg py-2 text-sm font-semibold ${
                txnType === 'inntekt'
                  ? 'bg-white text-emerald-700'
                  : 'text-slate-600'
              }`}
            >
              Inntekt
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-belop"
                className="mb-1 block text-sm font-medium"
              >
                Beløp (kr)
              </label>
              <input
                id="tx-belop"
                type="text"
                inputMode="decimal"
                required
                value={belop}
                onChange={(event) => setBelop(event.target.value)}
                placeholder="349,00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label
                htmlFor="tx-dato"
                className="mb-1 block text-sm font-medium"
              >
                Dato
              </label>
              <input
                id="tx-dato"
                type="date"
                required
                value={dato}
                onChange={(event) => setDato(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-beskrivelse"
              className="mb-1 block text-sm font-medium"
            >
              Beskrivelse
            </label>
            <input
              id="tx-beskrivelse"
              type="text"
              required
              value={beskrivelse}
              onChange={(event) => setBeskrivelse(event.target.value)}
              placeholder="F.eks. Ukeshandel"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-kategori"
                className="mb-1 block text-sm font-medium"
              >
                Kategori
              </label>
              <select
                id="tx-kategori"
                required
                value={kategoriId ?? ''}
                onChange={(event) =>
                  setKategoriId(
                    event.target.value
                      ? Number(event.target.value)
                      : null
                  )
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="">Velg kategori</option>
                {filteredKategorier.map((kategori) => (
                  <option
                    key={kategori.kategori_id}
                    value={kategori.kategori_id}
                  >
                    {kategori.navn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tx-konto"
                className="mb-1 block text-sm font-medium"
              >
                Konto
              </label>
              <select
                id="tx-konto"
                required
                value={kontoId ?? ''}
                onChange={(event) =>
                  setKontoId(
                    event.target.value
                      ? Number(event.target.value)
                      : null
                  )
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="">Velg konto</option>
                {kontoer.map((konto) => (
                  <option
                    key={konto.konto_id}
                    value={konto.konto_id}
                  >
                    {konto.kontonavn} ({konto.kontotype})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={closeModal}
              disabled={isSaving}
              className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              Avbryt
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {isSaving ? 'Lagrer …' : 'Lagre'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}