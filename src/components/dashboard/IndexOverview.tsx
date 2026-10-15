import React from 'react';
import { OverviewCards } from './OverviewCards';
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
  selectedMonth: string; // YYYY-MM
}
export const IndexOverview: React.FC<IndexOverviewProps> = ({
  kontoer,
  transaksjoner,
  sparemaal,
  isEmptyMode,
  onOpenNewTransaction,
  onDeleteTransaction,
  selectedMonth,
}) => {
  // Regn ut nøkkeltall
  const hovedkonto = kontoer.find(k => k.kontonavn.toLowerCase().includes('bruks') || k.kontotype === 'Brukskonto') || kontoer[0];
  const totalTilgjengelig = hovedkonto ? hovedkonto.saldo : 0;

const maanedensTransaksjoner = transaksjoner.filter(
  (t) => t.dato.startsWith(`${selectedMonth}-`)
);

const totalInntekt = maanedensTransaksjoner
  .filter((t) => t.kategoriType === 'inntekt')
  .reduce((sum, t) => sum + t.belop, 0);

const totalUtgift = maanedensTransaksjoner
  .filter((t) => t.kategoriType === 'utgift')
  .reduce((sum, t) => sum + t.belop, 0);
  const totalSparemålOppspart = sparemaal.reduce((acc, g) => acc + g.oppspart_belop, 0);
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
    <RecentTransactions
      transactions={isEmptyMode ? [] : transaksjoner}
      onDeleteTransaction={onDeleteTransaction}
      onOpenNewTransaction={onOpenNewTransaction}
      isEmpty={isEmptyMode}
    />
    </div>
  );
};
