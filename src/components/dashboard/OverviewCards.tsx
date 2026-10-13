import React from 'react';
import { Wallet, TrendingUp, TrendingDown, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

interface OverviewCardsProps {
  totalTilgjengelig: number;
  totalInntekt: number;
  totalUtgift: number;
  totalSparemålOppspart: number;
  isEmpty: boolean;
}

export const OverviewCards: React.FC<OverviewCardsProps> = ({
  totalTilgjengelig,
  totalInntekt,
  totalUtgift,
  totalSparemålOppspart,
  isEmpty
}) => {
  const nettoOverskudd = totalInntekt - totalUtgift;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      
      {/* 1. Tilgjengelig Saldo (Brukskonto) */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tilgjengelig saldo
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold tracking-tight text-slate-900 font-mono sm:text-3xl">
            {isEmpty ? '0 kr' : formatCurrency(totalTilgjengelig)}
          </div>
          <p className="mt-1 flex items-center text-xs text-slate-500 font-medium">
            <span>Hovedkonto (Brukskonto)</span>
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-teal-500 to-emerald-500" />
      </div>

      {/* 2. Månedens Inntekter */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Månedens inntekter
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold tracking-tight text-emerald-600 font-mono sm:text-3xl">
            {isEmpty ? '0 kr' : formatCurrency(totalInntekt)}
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 font-medium">
            <span className="inline-flex items-center text-emerald-600 font-semibold">
              <ArrowUpRight className="h-3.5 w-3.5" />
              Lønn & stipend
            </span>
            <span>denne mnd</span>
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-emerald-500" />
      </div>

      {/* 3. Månedens Utgifter */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Månedens utgifter
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold tracking-tight text-rose-600 font-mono sm:text-3xl">
            {isEmpty ? '0 kr' : formatCurrency(totalUtgift)}
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 font-medium">
            <span className="inline-flex items-center text-rose-600 font-semibold">
              <ArrowDownRight className="h-3.5 w-3.5" />
              Faste & variable
            </span>
            <span>kostnader</span>
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-rose-500" />
      </div>

      {/* 4. Netto / Samlet Sparing */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Månedens netto / buffer
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <PiggyBank className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className={`text-2xl font-bold tracking-tight font-mono sm:text-3xl ${
            nettoOverskudd >= 0 ? 'text-indigo-600' : 'text-amber-600'
          }`}>
            {isEmpty ? '0 kr' : `${nettoOverskudd >= 0 ? '+' : ''}${formatCurrency(nettoOverskudd)}`}
          </div>
          <p className="mt-1 flex items-center text-xs text-slate-500 font-medium">
            <span>Oppspart i sparemål: </span>
            <span className="ml-1 font-semibold text-slate-700 font-mono">
              {isEmpty ? '0 kr' : formatCurrency(totalSparemålOppspart)}
            </span>
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-indigo-500" />
      </div>

    </div>
  );
};
