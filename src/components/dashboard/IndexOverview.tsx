import React from 'react';
import { 
  Plus, 
  ArrowRight, 
  Database, 
  CheckCircle2, 
  Layers
} from 'lucide-react';
import { OverviewCards } from './OverviewCards';
import { BudgetProgress } from './BudgetProgress';
import { CategoryExpenseList } from './CategoryExpenseList';
import { SavingsGoals } from './SavingsGoals';
import { RecentTransactions } from './RecentTransactions';
import { 
  EnrichedTransaksjon, 
  Konto, 
  Sparemaal, 
  Bruker 
} from '../../types/database';

interface IndexOverviewProps {
  currentBruker: Bruker;
  kontoer: Konto[];
  transaksjoner: EnrichedTransaksjon[];
  sparemaal: Sparemaal[];
  isEmptyMode: boolean;
  setIsEmptyMode: (empty: boolean) => void;
  onOpenNewTransaction: () => void;
  onDeleteTransaction: (id: number) => void;
  onNavigateTab: (tab: string) => void;
}

export const IndexOverview: React.FC<IndexOverviewProps> = ({
  currentBruker,
  kontoer,
  transaksjoner,
  sparemaal,
  isEmptyMode,
  setIsEmptyMode,
  onOpenNewTransaction,
  onDeleteTransaction,
  onNavigateTab
}) => {
  // Regn ut nøkkeltall
  const hovedkonto = kontoer.find(k => k.kontonavn.toLowerCase().includes('bruks') || k.kontotype === 'Brukskonto') || kontoer[0];
  const totalTilgjengelig = hovedkonto ? hovedkonto.saldo : 0;

  const totalInntekt = transaksjoner
    .filter(t => t.kategoriType === 'inntekt')
    .reduce((acc, t) => acc + t.belop, 0);

  const totalUtgift = transaksjoner
    .filter(t => t.kategoriType === 'utgift')
    .reduce((acc, t) => acc + t.belop, 0);

  const totalBudsjett = 17500.00; // Fra PDF eksempel (12 550 / 17 500 kr)
  const totalSparemålOppspart = sparemaal.reduce((acc, g) => acc + g.oppspart_belop, 0);

  // Grupper utgifter per kategori
  const expensesByCategoryMap = new Map<number, { navn: string; belop: number; farge?: string }>();
  transaksjoner
    .filter(t => t.kategoriType === 'utgift')
    .forEach(t => {
      const existing = expensesByCategoryMap.get(t.kategori_id);
      if (existing) {
        existing.belop += t.belop;
      } else {
        expensesByCategoryMap.set(t.kategori_id, {
          navn: t.kategoriNavn || `Kategori #${t.kategori_id}`,
          belop: t.belop,
        });
      }
    });

  const categoryExpenses = Array.from(expensesByCategoryMap.entries())
    .map(([id, val]) => ({
      id,
      navn: val.navn,
      belop: val.belop,
      prosentAvTotal: totalUtgift > 0 ? (val.belop / totalUtgift) * 100 : 0,
    }))
    .sort((a, b) => b.belop - a.belop);

  return (
    <div className="space-y-6">
      
      {/* Overview Metric Cards (Tilgjengelig, Inntekter, Utgifter, Netto) */}
      <OverviewCards
        totalTilgjengelig={totalTilgjengelig}
        totalInntekt={totalInntekt}
        totalUtgift={totalUtgift}
        totalSparemålOppspart={totalSparemålOppspart}
        isEmpty={isEmptyMode}
      />

      {/* Hvis Tomt Skall er aktivert: Vis en elegant, profesjonell starter-guide */}
      {isEmptyMode && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Skall opprettet for {currentBruker.navn}
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
              Velkommen til SaldoFlow!
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Dette skallet er konfigurert iht. kravene i <strong>DAT2000 Arbeidskrav Del A</strong>. 
              Siden er foreløpig ren og tom, klar for å ta i mot data fra PostgreSQL-databasen deres i pgAdmin 4.
            </p>
          </div>

          {/* Handlingskort for å komme i gang */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            
            <button
              onClick={onOpenNewTransaction}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 p-4 text-left hover:border-teal-500 hover:shadow-xs transition-all bg-slate-50/50 hover:bg-white"
            >
              <div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                  <Plus className="h-4 w-4" />
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900">1. Registrer transaksjon</h4>
                <p className="mt-1 text-xs text-slate-500">
                  Legg til inntekt eller utgift. Knyttes direkte til <code className="text-teal-700">transaksjon</code>.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-600 group-hover:translate-x-0.5 transition-transform">
                Opprett nå <ArrowRight className="h-3 w-3" />
              </span>
            </button>

            <button
              onClick={() => onNavigateTab('budsjett')}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 p-4 text-left hover:border-teal-500 hover:shadow-xs transition-all bg-slate-50/50 hover:bg-white"
            >
              <div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <Layers className="h-4 w-4" />
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900">2. Månedsbudsjett</h4>
                <p className="mt-1 text-xs text-slate-500">
                  Definer beløpsgrenser for kategorier som mat og husleie i <code className="text-teal-700">budsjett</code>.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                Se budsjetter <ArrowRight className="h-3 w-3" />
              </span>
            </button>

            <button
              onClick={() => onNavigateTab('database')}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 p-4 text-left hover:border-teal-500 hover:shadow-xs transition-all bg-slate-50/50 hover:bg-white"
            >
              <div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Database className="h-4 w-4" />
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900">3. pgAdmin & Skjema</h4>
                <p className="mt-1 text-xs text-slate-500">
                  Se tabellstruktur, relasjoner og genererte SQL-spørringer for pgAdmin 4.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 group-hover:translate-x-0.5 transition-transform">
                Utforsk skjema <ArrowRight className="h-3 w-3" />
              </span>
            </button>

          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <span>Vil du se appen fylt med tallene fra kravspesifikasjonen?</span>
            <button
              onClick={() => setIsEmptyMode(false)}
              className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
            >
              Vis eksempeldata fra rapporten (Lena, 12 450 kr tilgjengelig)
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Column Layout (Dashboards and Details) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* Left Column (8 cols): Budget Status & Recent Transactions */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          
          {/* Månedens Budsjettstatus */}
          <BudgetProgress
            totalBrukt={totalUtgift}
            totalBudsjett={totalBudsjett}
            isEmpty={isEmptyMode}
            onSetBudgetClick={() => onNavigateTab('budsjett')}
          />

          {/* Siste transaksjoner med full CRUD-støtte */}
          <RecentTransactions
            transactions={isEmptyMode ? [] : transaksjoner}
            onDeleteTransaction={onDeleteTransaction}
            onOpenNewTransaction={onOpenNewTransaction}
            isEmpty={isEmptyMode}
          />

        </div>

        {/* Right Column (4-5 cols): Utgifter per kategori & Sparemål */}
        <div className="space-y-6 lg:col-span-5 xl:col-span-4">
          
          {/* Utgifter per kategori */}
          <CategoryExpenseList
            categories={isEmptyMode ? [] : categoryExpenses}
            totalUtgift={totalUtgift}
            isEmpty={isEmptyMode}
          />

          {/* Sparemål */}
          <SavingsGoals
            sparemaal={isEmptyMode ? [] : sparemaal}
            isEmpty={isEmptyMode}
            onAddGoal={() => onNavigateTab('sparemaal')}
          />

          {/* Mini-Card: Database status info */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                <Database className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-slate-900">PostgreSQL Relasjonsmodell</h4>
                <p className="mt-1 text-slate-500">
                  Dataene speiler de 6 tabellene: <code>bruker</code>, <code>konto</code>, <code>kategori</code>, <code>transaksjon</code>, <code>budsjett</code> og <code>sparemaal</code>.
                </p>
                <button
                  onClick={() => onNavigateTab('database')}
                  className="mt-2.5 inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900"
                >
                  <span>Åpne pgAdmin / SQL-visning</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
