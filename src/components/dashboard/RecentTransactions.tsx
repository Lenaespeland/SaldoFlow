import React, { useState } from 'react';
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  Trash2, 
  Search, 
  Plus
} from 'lucide-react';
import { EnrichedTransaksjon } from '../../types/database';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface RecentTransactionsProps {
  transactions: EnrichedTransaksjon[];
  onDeleteTransaction: (id: number) => void;
  onOpenNewTransaction: () => void;
  isEmpty: boolean;
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({
  transactions,
  onDeleteTransaction,
  onOpenNewTransaction,
  isEmpty
}) => {
  const [filterType, setFilterType] = useState<'alle' | 'utgift' | 'inntekt'>('alle');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = transactions.filter((t) => {
    if (filterType !== 'alle' && t.kategoriType !== filterType) return false;
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const matchDesc = t.beskrivelse.toLowerCase().includes(query);
      const matchCat = t.kategoriNavn?.toLowerCase().includes(query) ?? false;
      const matchAcc = t.kontoNavn?.toLowerCase().includes(query) ?? false;
      return matchDesc || matchCat || matchAcc;
    }
    return true;
  });

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      
      {/* Header and Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">Transaksjoner</h3>
          <p className="text-xs text-slate-500">
            Oversikt over registrerte inntekter og utgifter <code className="bg-slate-100 px-1 py-0.5 rounded text-teal-700 font-mono">transaksjon</code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filter Pills */}
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
            <button
              onClick={() => setFilterType('alle')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                filterType === 'alle' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Alle
            </button>
            <button
              onClick={() => setFilterType('utgift')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                filterType === 'utgift' ? 'bg-white text-rose-700 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Utgifter
            </button>
            <button
              onClick={() => setFilterType('inntekt')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                filterType === 'inntekt' ? 'bg-white text-emerald-700 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Inntekter
            </button>
          </div>

          <button
            onClick={onOpenNewTransaction}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Ny transaksjon</span>
          </button>
        </div>
      </div>

      {/* Search Filter */}
      {!isEmpty && transactions.length > 0 && (
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Søk i transaksjoner, kategorier eller kontoer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
          />
        </div>
      )}

      {/* Transactions List */}
      {isEmpty || transactions.length === 0 ? (
        <div className="py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ArrowDownLeft className="h-6 w-6" />
          </div>
          <h4 className="mt-3 text-sm font-semibold text-slate-800">Ingen transaksjoner registrert</h4>
          <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
            Trykk på knappen nedenfor for å legge inn en utgift eller inntekt i databasen.
          </p>
          <button
            onClick={onOpenNewTransaction}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-teal-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Legg inn din første transaksjon</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Ingen transaksjoner matcher søket ditt.
        </div>
      ) : (
        <div className="mt-4">
          {/* Mobilvisning */}
          <div className="space-y-2 md:hidden">
            {filtered.map((t) => {
              const isInntekt = t.kategoriType === 'inntekt';

              return (
                <div
                  key={t.transaksjon_id}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-medium text-slate-900">
                        {t.beskrivelse}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDate(t.dato)} · {t.kategoriNavn ?? 'Uten kategori'}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 font-mono text-sm font-semibold ${
                        isInntekt ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {isInntekt ? '+' : '-'}{formatCurrency(t.belop)}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-xs text-slate-500">
                      {t.kontoNavn ?? `Konto #${t.konto_id}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(t.transaksjon_id)}
                      aria-label={`Slett transaksjon: ${t.beskrivelse}`}
                      className="shrink-0 rounded-lg p-2 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Eksisterende tabell: bare på større skjermer */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3 pl-2">Dato</th>
                <th className="pb-3">Beskrivelse</th>
                <th className="pb-3 hidden sm:table-cell">Kategori</th>
                <th className="pb-3 hidden md:table-cell">Konto</th>
                <th className="pb-3 text-right">Beløp</th>
                <th className="pb-3 text-right pr-2">Handling</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => {
                const isInntekt = t.kategoriType === 'inntekt';
                return (
                  <tr key={t.transaksjon_id} className="group hover:bg-slate-50/70 transition-colors">
                    
                    {/* Dato */}
                    <td className="py-3 pl-2 text-slate-500 whitespace-nowrap text-xs">
                      {formatDate(t.dato)}
                    </td>

                    {/* Beskrivelse & mobil kategori */}
                    <td className="py-3 font-medium text-slate-800">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          isInntekt ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isInntekt ? (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDownLeft className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div>
                          <div className="truncate max-w-[180px] sm:max-w-xs">{t.beskrivelse}</div>
                          <div className="sm:hidden text-[11px] text-slate-400">{t.kategoriNavn}</div>
                        </div>
                      </div>
                    </td>

                    {/* Kategori */}
                    <td className="py-3 hidden sm:table-cell text-slate-600">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {t.kategoriNavn || `Kategori #${t.kategori_id}`}
                      </span>
                    </td>

                    {/* Konto */}
                    <td className="py-3 hidden md:table-cell text-slate-500 text-xs">
                      {t.kontoNavn || `Konto #${t.konto_id}`}
                    </td>

                    {/* Beløp */}
                    <td className={`py-3 text-right font-mono font-bold whitespace-nowrap ${
                      isInntekt ? 'text-emerald-600' : 'text-slate-900'
                    }`}>
                      {isInntekt ? `+${formatCurrency(t.belop)}` : `-${formatCurrency(t.belop)}`}
                    </td>

                    {/* Slett / Handling */}
                    <td className="py-3 text-right pr-2">
                      <button
                        onClick={() => onDeleteTransaction(t.transaksjon_id)}
                        title="Slett transaksjon (DELETE)"
                        className="rounded p-1 text-slate-400 opacity-80 group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600 transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};
