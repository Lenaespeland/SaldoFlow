import React from 'react';
import { Calendar, Database, Sparkles } from 'lucide-react';
import { Bruker } from '../../types/database';

interface HeaderProps {
  currentBruker: Bruker;
  totalTilgjengelig: number;
  isEmptyMode: boolean;
  onOpenNewTransaction: () => void;
  selectedMonth: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentBruker,
  isEmptyMode,
  onOpenNewTransaction,
  selectedMonth
}) => {
  const firstName = currentBruker.navn.split(' ')[0];

  return (
    <div className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          
          {/* Greeting & Subtitle */}
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                PostgreSQL Skjema v1.0
              </span>
              <span className="text-xs text-slate-400 font-medium">|</span>
              <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>{selectedMonth}</span>
              </div>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Hei, {firstName}!
            </h1>
            
            <p className="mt-1 text-sm text-slate-500 max-w-2xl">
              {isEmptyMode 
                ? 'Dette er et tomt skall klart for nye data og spørringer mot PostgreSQL-databasen din.'
                : 'Her er oversikten over dine inntekter, utgifter, budsjetter og sparemål denne måneden.'}
            </p>
          </div>

          {/* Header Action Buttons & Status */}
          <div className="flex flex-wrap items-center gap-2.5 sm:self-auto">
            <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
              <Database className="h-3.5 w-3.5 text-teal-600" />
              <span>pgAdmin 4 (DAT2000)</span>
            </div>

            <button
              onClick={onOpenNewTransaction}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-slate-800 transition-colors"
            >
              <Sparkles className="h-4 w-4 text-teal-400" />
              <span>+ Legg til transaksjon</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
