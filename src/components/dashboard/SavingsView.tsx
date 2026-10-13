import React from 'react';
import { Target, Plus, CheckCircle2, TrendingUp } from 'lucide-react';
import { Sparemaal } from '../../types/database';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface SavingsViewProps {
  sparemaal: Sparemaal[];
  isEmpty: boolean;
  onAddGoal?: () => void;
}

export const SavingsView: React.FC<SavingsViewProps> = ({ sparemaal, isEmpty, onAddGoal }) => {
  const totalOppspart = sparemaal.reduce((acc, g) => acc + g.oppspart_belop, 0);
  const totalMaal = sparemaal.reduce((acc, g) => acc + g.maalbelop, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Samlet sparemål-oversikt
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-slate-900">
                {isEmpty ? '0 kr' : formatCurrency(totalOppspart)}
              </span>
              <span className="text-sm font-medium text-slate-400">
                / {isEmpty ? '0 kr' : formatCurrency(totalMaal)} totalt mål
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Registrert i tabellen <code className="font-mono text-teal-700">sparemaal</code>
            </p>
          </div>

          <button
            onClick={() => onAddGoal ? onAddGoal() : alert('Nytt sparemål: Tilsvarer INSERT INTO sparemaal (bruker_id, navn, maalbelop, oppspart_belop)...')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-teal-700 transition-colors self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Nytt sparemål</span>
          </button>
        </div>
      </div>

      {/* Grid of Goals */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isEmpty || sparemaal.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center bg-white">
            <Target className="mx-auto h-8 w-8 text-slate-400" />
            <h4 className="mt-2 text-sm font-semibold text-slate-800">Ingen sparemål funnet</h4>
            <p className="mt-1 text-xs text-slate-400">
              Legg til sparemål for bolig, sertifikat, ferie eller buffer.
            </p>
          </div>
        ) : (
          sparemaal.map((goal) => {
            const prosent = goal.maalbelop > 0 ? (goal.oppspart_belop / goal.maalbelop) * 100 : 0;
            const fullfort = goal.oppspart_belop >= goal.maalbelop;

            return (
              <div
                key={goal.sparemaal_id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2">
                    <span className="font-bold text-slate-900 text-base">{goal.navn}</span>
                    {fullfort ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3" /> Nådd!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                        <TrendingUp className="h-3 w-3" /> {formatPercent(prosent)}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline justify-between text-xs">
                    <span className="text-slate-500">Oppspart: <strong className="font-mono text-slate-900 text-sm">{formatCurrency(goal.oppspart_belop)}</strong></span>
                    <span className="text-slate-400">Mål: <strong className="font-mono text-slate-700">{formatCurrency(goal.maalbelop)}</strong></span>
                  </div>

                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-indigo-600 transition-all duration-500"
                      style={{ width: `${Math.min(prosent, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Gjenstår: {formatCurrency(Math.max(0, goal.maalbelop - goal.oppspart_belop))}</span>
                  <button
                    onClick={() => alert(`Innskudd på "${goal.navn}": Tilsvarer UPDATE sparemaal SET oppspart_belop = oppspart_belop + ... WHERE sparemaal_id = ${goal.sparemaal_id};`)}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                  >
                    + Gjør innskudd
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
