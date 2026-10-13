import React from 'react';
import { Wallet, Plus, CreditCard } from 'lucide-react';
import { Konto } from '../../types/database';
import { formatCurrency } from '../../utils/formatters';

interface AccountsViewProps {
  kontoer: Konto[];
  isEmpty: boolean;
}

export const AccountsView: React.FC<AccountsViewProps> = ({ kontoer, isEmpty }) => {
  const totalFormue = kontoer.reduce((acc, k) => acc + k.saldo, 0);

  return (
    <div className="space-y-6">
      
      {/* Header card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Samlet saldo på alle kontoer
            </span>
            <div className="mt-1 text-3xl font-extrabold font-mono text-slate-900">
              {isEmpty ? '0 kr' : formatCurrency(totalFormue)}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Fordelt på {isEmpty ? 0 : kontoer.length} registrerte kontoer (tabell: <code className="font-mono text-teal-700">konto</code>)
            </p>
          </div>

          <button
            onClick={() => alert('Legge til konto: Kan knyttes direkte til et SQL INSERT i konto-tabellen.')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-teal-700 transition-colors self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Ny konto</span>
          </button>
        </div>
      </div>

      {/* Account Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isEmpty ? (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center bg-white">
            <Wallet className="mx-auto h-8 w-8 text-slate-400" />
            <h4 className="mt-2 text-sm font-semibold text-slate-800">Ingen kontoer registrert</h4>
            <p className="mt-1 text-xs text-slate-400">
              Opprett en brukskonto eller sparekonto i PostgreSQL for å starte.
            </p>
          </div>
        ) : (
          kontoer.map((konto) => (
            <div
              key={konto.konto_id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    <CreditCard className="h-3 w-3" />
                    {konto.kontotype}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    ID #{konto.konto_id}
                  </span>
                </div>
                
                <h4 className="text-base font-bold text-slate-900 mt-1">{konto.kontonavn}</h4>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-baseline justify-between">
                <span className="text-xs text-slate-500">Saldo</span>
                <span className="text-xl font-bold font-mono text-slate-900">
                  {formatCurrency(konto.saldo)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
