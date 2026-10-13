import React from 'react';
import { Target, Plus } from 'lucide-react';
import { Sparemaal } from '../../types/database';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface SavingsGoalsProps {
  sparemaal: Sparemaal[];
  isEmpty: boolean;
  onAddGoal?: () => void;
}

export const SavingsGoals: React.FC<SavingsGoalsProps> = ({
  sparemaal,
  isEmpty,
  onAddGoal
}) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
            <Target className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Sparemål</h3>
            <p className="text-xs text-slate-500">Oppsparing og fremdrift (tabell: sparemaal)</p>
          </div>
        </div>

        {onAddGoal && (
          <button
            onClick={onAddGoal}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nytt mål</span>
          </button>
        )}
      </div>

      {isEmpty || sparemaal.length === 0 ? (
        <div className="py-8 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Target className="h-5 w-5" />
          </div>
          <h4 className="mt-2 text-sm font-semibold text-slate-700">Ingen aktive sparemål</h4>
          <p className="mt-1 text-xs text-slate-400">
            Sett deg et mål som bolig, førerkort eller buffer for å motivere sparingen.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {sparemaal.map((goal) => {
            const prosent = goal.maalbelop > 0 ? (goal.oppspart_belop / goal.maalbelop) * 100 : 0;
            return (
              <div key={goal.sparemaal_id} className="space-y-2">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-semibold text-slate-800">{goal.navn}</span>
                  <div className="text-right">
                    <span className="font-bold font-mono text-slate-900">
                      {formatCurrency(goal.oppspart_belop)}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {' '}/ {formatCurrency(goal.maalbelop)}
                    </span>
                  </div>
                </div>

                {/* Progress bar matching the PDF sketch */}
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-indigo-600 transition-all duration-500"
                    style={{ width: `${Math.min(prosent, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Gjenstår: {formatCurrency(Math.max(0, goal.maalbelop - goal.oppspart_belop))}</span>
                  <span className="font-semibold font-mono text-indigo-700">{formatPercent(prosent)} fullført</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
