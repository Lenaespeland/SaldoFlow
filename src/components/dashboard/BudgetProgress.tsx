import React from 'react';
import { PieChart, AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface BudgetProgressProps {
  totalBrukt: number;
  totalBudsjett: number;
  isEmpty: boolean;
  onSetBudgetClick?: () => void;
}

export const BudgetProgress: React.FC<BudgetProgressProps> = ({
  totalBrukt,
  totalBudsjett,
  isEmpty,
  onSetBudgetClick
}) => {
  const prosent = totalBudsjett > 0 ? Math.min(Math.round((totalBrukt / totalBudsjett) * 100), 100) : 0;
  const gjenstaar = Math.max(0, totalBudsjett - totalBrukt);
  const erOverBudsjett = totalBrukt > totalBudsjett && totalBudsjett > 0;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <PieChart className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Månedens budsjett</h3>
            <p className="text-xs text-slate-500">Fastsettelse og forbruksgrense (tabell: budsjett)</p>
          </div>
        </div>

        {isEmpty ? null : (
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            erOverBudsjett 
              ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20' 
              : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
          }`}>
            {erOverBudsjett ? (
              <>
                <AlertCircle className="h-3.5 w-3.5" />
                Over budsjett
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Under budsjett
              </>
            )}
          </span>
        )}
      </div>

      {isEmpty ? (
        <div className="py-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <PieChart className="h-6 w-6" />
          </div>
          <h4 className="mt-3 text-sm font-semibold text-slate-800">Ingen budsjetter definert</h4>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            Sett en beløpsgrense for kategorier som bolig, mat eller transport for å holde kontrollen.
          </p>
          {onSetBudgetClick && (
            <button
              onClick={onSetBudgetClick}
              className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              + Opprett månedsbudsjett
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          
          {/* Main Numbers display as sketched in PDF */}
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
                {formatCurrency(totalBrukt)}{' '}
                <span className="text-sm font-normal text-slate-400">
                  / {formatCurrency(totalBudsjett)} brukt
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Gjenstår å bruke: <span className="font-semibold text-emerald-700 font-mono">{formatCurrency(gjenstaar)}</span>
              </p>
            </div>
            
            <div className="text-right">
              <span className={`text-2xl font-extrabold font-mono ${
                prosent > 90 ? 'text-rose-600' : prosent > 75 ? 'text-amber-600' : 'text-teal-700'
              }`}>
                {formatPercent(prosent)}
              </span>
            </div>
          </div>

          {/* Clean Progress Bar matching PDF design */}
          <div className="space-y-1.5">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 ring-1 ring-inset ring-slate-200">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  prosent > 90 
                    ? 'bg-rose-500' 
                    : prosent > 75 
                    ? 'bg-amber-500' 
                    : 'bg-teal-600'
                }`}
                style={{ width: `${Math.min(prosent, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-medium text-slate-400">
              <span>0 kr</span>
              <span>Halvveis ({formatCurrency(totalBudsjett / 2)})</span>
              <span>Maks ({formatCurrency(totalBudsjett)})</span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
