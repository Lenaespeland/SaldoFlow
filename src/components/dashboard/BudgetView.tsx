import React from 'react';
import { PieChart, Plus, AlertTriangle, CheckCircle } from 'lucide-react';
import { EnrichedBudsjett } from '../../types/database';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface BudgetViewProps {
  budsjetter: EnrichedBudsjett[];
  isEmpty: boolean;
}

export const BudgetView: React.FC<BudgetViewProps> = ({ budsjetter, isEmpty }) => {
  const totalGrense = budsjetter.reduce((acc, b) => acc + b.belopsgrense, 0);
  const totalBrukt = budsjetter.reduce((acc, b) => acc + b.faktiskBrukt, 0);
  const totalProsent = totalGrense > 0 ? (totalBrukt / totalGrense) * 100 : 0;

  return (
    <div className="space-y-6">
      
      {/* Overview header */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Samlet månedsbudsjett
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-slate-900">
                {isEmpty ? '0 kr' : formatCurrency(totalBrukt)}
              </span>
              <span className="text-sm font-medium text-slate-400">
                / {isEmpty ? '0 kr' : formatCurrency(totalGrense)} totalt satt av
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${totalProsent > 100 ? 'bg-rose-500' : 'bg-teal-600'}`} 
                  style={{ width: `${Math.min(totalProsent, 100)}%` }}
                />
              </div>
              <span className="text-xs font-mono font-semibold text-slate-700">
                {formatPercent(totalProsent)} brukt
              </span>
            </div>
          </div>

          <button
            onClick={() => alert('Opprette budsjettpost: Tilsvarer INSERT INTO budsjett (bruker_id, kategori_id, belopsgrense, maaned)...')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-teal-700 transition-colors self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Ny budsjettpost</span>
          </button>
        </div>
      </div>

      {/* Grid of Category Budgets */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isEmpty ? (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center bg-white">
            <PieChart className="mx-auto h-8 w-8 text-slate-400" />
            <h4 className="mt-2 text-sm font-semibold text-slate-800">Ingen budsjettposter registrert</h4>
            <p className="mt-1 text-xs text-slate-400">
              Opprett en budsjettgrense per kategori for å få full oversikt over månedlige grenser.
            </p>
          </div>
        ) : (
          budsjetter.map((b) => {
            const prosent = b.belopsgrense > 0 ? (b.faktiskBrukt / b.belopsgrense) * 100 : 0;
            const erOver = b.faktiskBrukt > b.belopsgrense;

            return (
              <div
                key={b.budsjett_id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2">
                    <span className="font-bold text-slate-800 text-sm">
                      {b.kategoriNavn || `Kategori #${b.kategori_id}`}
                    </span>
                    {erOver ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="h-3 w-3" /> Over
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle className="h-3 w-3" /> Innenfor
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-baseline justify-between text-xs">
                    <span className="text-slate-500">Brukt: <strong className="font-mono text-slate-900">{formatCurrency(b.faktiskBrukt)}</strong></span>
                    <span className="text-slate-400">Grense: <strong className="font-mono text-slate-700">{formatCurrency(b.belopsgrense)}</strong></span>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        erOver ? 'bg-rose-500' : prosent > 80 ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${Math.min(prosent, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-[11px] text-slate-400">
                  <span>Måned: {b.maaned}</span>
                  <span className="font-mono font-semibold text-slate-700">{formatPercent(prosent)} brukt</span>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
