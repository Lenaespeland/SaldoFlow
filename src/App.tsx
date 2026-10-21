import { useEffect, useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Header } from './components/layout/Header';
import { IndexOverview } from './components/dashboard/IndexOverview';
import { RecentTransactions } from './components/dashboard/RecentTransactions';
import { BudgetView } from './components/dashboard/BudgetView';
import { SavingsView } from './components/dashboard/SavingsView';
import { AccountsView } from './components/dashboard/AccountsView';
import { DatabaseView } from './components/database/DatabaseView';
import { NewTransactionModal } from './components/modals/NewTransactionModal';
import { createTransaction, deleteTransaction, getInitialData } from './services/api';
import { 
  Budsjett,
  Bruker, 
  Konto, 
  Kategori, 
  Transaksjon, 
  EnrichedTransaksjon, 
  EnrichedBudsjett, 
  Sparemaal 
} from './types/database';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('oversikt');
  // Brukeren ba om: "index side som først er litt tom", så vi starter i tomt skall-modus!
  const [isEmptyMode, setIsEmptyMode] = useState<boolean>(false);
  const [isNewTxnModalOpen, setIsNewTxnModalOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Database state
  const [brukere, setBrukere] = useState<Bruker[]>([]);
  const [currentBruker, setCurrentBruker] = useState<Bruker | null>(null);
  const [kategorier, setKategorier] = useState<Kategori[]>([]);
  const [kontoer, setKontoer] = useState<Konto[]>([]);
  const [transaksjoner, setTransaksjoner] = useState<Transaksjon[]>([]);
  const [budsjetter, setBudsjetter] = useState<Budsjett[]>([]);
  const [sparemaal, setSparemaal] = useState<Sparemaal[]>([]);

  async function loadDatabaseData() {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await getInitialData();
      setBrukere(data.brukere);
      setKategorier(data.kategorier);
      setKontoer(data.kontoer);
      setTransaksjoner(data.transaksjoner);
      setBudsjetter(data.budsjetter);
      setSparemaal(data.sparemaal);
      setCurrentBruker((current) =>
        data.brukere.find((user) => user.bruker_id === current?.bruker_id)
        ?? data.brukere[0]
        ?? null
      );
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Kunne ikke laste data fra databasen.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadDatabaseData();
  }, []);

  // Enrich transaksjoner med kontonavn og kategorinavn
  const enrichedTransaksjoner: EnrichedTransaksjon[] = transaksjoner.map((t) => {
    const kat = kategorier.find((k) => k.kategori_id === t.kategori_id);
    const acc = kontoer.find((k) => k.konto_id === t.konto_id);

    return {
      ...t,
      kategoriNavn: kat?.navn,
      kategoriType: kat?.type,
      kontoNavn: acc?.kontonavn,
    };
  });

  // Enrich budsjetter med forbruk
  const enrichedBudsjetter: EnrichedBudsjett[] = budsjetter.map((b) => {
    const kat = kategorier.find((k) => k.kategori_id === b.kategori_id);
    const forbruk = transaksjoner
      .filter((t) => t.kategori_id === b.kategori_id)
      .reduce((acc, t) => acc + t.belop, 0);

    return {
      ...b,
      kategoriNavn: kat?.navn,
      faktiskBrukt: forbruk,
    };
  });

  // Håndter opprettelse av ny transaksjon (Create CRUD)
  const handleCreateTransaction = async (newTx: Omit<Transaksjon, 'transaksjon_id'>) => {
    const created = await createTransaction(newTx);

    setTransaksjoner((previous) => [created, ...previous]);

    // Oppdater kontoens saldo i sanntid
    const kat = kategorier.find((k) => k.kategori_id === newTx.kategori_id);
    const isUtgift = kat?.type === 'utgift';

    setKontoer((prev) =>
      prev.map((acc) => {
        if (acc.konto_id === newTx.konto_id) {
          return {
            ...acc,
            saldo: isUtgift ? acc.saldo - newTx.belop : acc.saldo + newTx.belop,
          };
        }
        return acc;
      })
    );

    // Hvis brukeren var i tomt skall-modus, skrur vi over til visning
    if (isEmptyMode) {
      setIsEmptyMode(false);
    }
  };

  // Håndter sletting av transaksjon (Delete CRUD)
  const handleDeleteTransaction = async (id: number) => {
    const tx = transaksjoner.find((t) => t.transaksjon_id === id);
    if (!tx) return;

    if (window.confirm(`Er du sikker på at du vil slette transaksjonen "${tx.beskrivelse}"?`)) {
      try {
        await deleteTransaction(id);
      } catch (error) {
        window.alert(error instanceof Error ? error.message : 'Kunne ikke slette transaksjonen.');
        return;
      }

      setTransaksjoner((prev) => prev.filter((t) => t.transaksjon_id !== id));
      
      // Tilbakestill konto saldo
      const kat = kategorier.find((k) => k.kategori_id === tx.kategori_id);
      const isUtgift = kat?.type === 'utgift';
      setKontoer((prev) =>
        prev.map((acc) => {
          if (acc.konto_id === tx.konto_id) {
            return {
              ...acc,
              saldo: isUtgift ? acc.saldo + tx.belop : acc.saldo - tx.belop,
            };
          }
          return acc;
        })
      );
    }
  };

  const handleSelectBruker = (bruker: Bruker) => {
    setCurrentBruker(bruker);
  };



  const brukerKontoer = kontoer.filter(
    (konto) => konto.bruker_id === currentBruker?.bruker_id
  );

  const brukerKontoIder = new Set(
    brukerKontoer.map((konto) => konto.konto_id)
  );

  const brukerTransaksjoner = enrichedTransaksjoner.filter(
    (transaksjon) => brukerKontoIder.has(transaksjon.konto_id)
  );

  const brukerBudsjetter = enrichedBudsjetter.filter(
    (budsjett) => budsjett.bruker_id === currentBruker?.bruker_id
  );

  const brukerSparemaal = sparemaal.filter(
    (maal) => maal.bruker_id === currentBruker?.bruker_id
  );
const hovedkonto =
  brukerKontoer.find((konto) =>
    konto.kontonavn.toLowerCase().includes('bruks')
  ) ?? brukerKontoer[0];

const totalTilgjengelig = hovedkonto?.saldo ?? 0;
const selectedMonth = '2026-10';

if (isLoading) {
  return <div className="p-10 text-center text-slate-600">Kobler til PostgreSQL og laster data …</div>;
}

if (loadError || !currentBruker) {
  return (
    <main className="mx-auto mt-16 max-w-xl rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">Kan ikke laste SaldoFlow-data</h1>
      <p className="mt-3 text-sm text-slate-600">
        {loadError || 'Fant ingen brukere i databasen. Legg inn minst én rad i tabellen bruker.'}
      </p>
      <button
        type="button"
        onClick={() => void loadDatabaseData()}
        className="mt-5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
      >
        Prøv igjen
      </button>
    </main>
  );
}

return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800">

      {/* 1. Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewTransaction={() => setIsNewTxnModalOpen(true)}
        currentBruker={currentBruker}
        allBrukere={brukere}
        onSelectBruker={handleSelectBruker}
        isEmptyMode={isEmptyMode}
        setIsEmptyMode={setIsEmptyMode}
      />

      {/* 2. Header */}
      <Header
        currentBruker={currentBruker}
        totalTilgjengelig={totalTilgjengelig}
        isEmptyMode={isEmptyMode}
        onOpenNewTransaction={() => setIsNewTxnModalOpen(true)}
        selectedMonth="Oktober 2026"
      />

      {/* 3. Main Content Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Tab 1: Oversikt (Indekssiden) */}
        {activeTab === 'oversikt' && (
          <IndexOverview
            currentBruker={currentBruker}
            kontoer={brukerKontoer}
            transaksjoner={brukerTransaksjoner}
            sparemaal={brukerSparemaal}
            selectedMonth={selectedMonth}
            isEmptyMode={isEmptyMode}
            setIsEmptyMode={setIsEmptyMode}
            onOpenNewTransaction={() => setIsNewTxnModalOpen(true)}
            onDeleteTransaction={handleDeleteTransaction}
            onNavigateTab={setActiveTab}
          />
        )}

        {/* Tab 2: Transaksjoner */}
        {activeTab === 'transaksjoner' && (
          <RecentTransactions
            transactions={isEmptyMode ? [] : brukerTransaksjoner}
            onDeleteTransaction={handleDeleteTransaction}
            onOpenNewTransaction={() => setIsNewTxnModalOpen(true)}
            isEmpty={isEmptyMode}
          />
        )}

        {/* Tab 3: Budsjett */}
        {activeTab === 'budsjett' && (
          <BudgetView
            budsjetter={isEmptyMode ? [] : brukerBudsjetter}
            isEmpty={isEmptyMode}
          />
        )}

        {/* Tab 4: Sparemål */}
        {activeTab === 'sparemaal' && (
          <SavingsView
            sparemaal={isEmptyMode ? [] : brukerSparemaal}
            isEmpty={isEmptyMode}
            onAddGoal={() => alert('Legge til sparemål: Kan kobles mot INSERT INTO sparemaal...')}
          />
        )}

        {/* Tab 5: Kontoer */}
        {activeTab === 'kontoer' && (
          <AccountsView
            kontoer={isEmptyMode ? [] : brukerKontoer}
            isEmpty={isEmptyMode}
          />
        )}

        {/* Tab 6: pgAdmin 4 / PostgreSQL Skjema */}
        {activeTab === 'database' && (
          <DatabaseView />
        )}

      </main>

      {/* 4. Modal: Opprett transaksjon */}
      <NewTransactionModal
        isOpen={isNewTxnModalOpen}
        onClose={() => setIsNewTxnModalOpen(false)}
        onSave={handleCreateTransaction}
        kontoer={brukerKontoer}
        kategorier={kategorier}
      />

      {/* 5. Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">SaldoFlow</span>
            <span>—</span>
            <span>DAT2000 Gruppe 2 (Høsten 2026)</span>
          </div>
          <div className="text-slate-400 text-center sm:text-right">
            <span>Lena · Emilie · Mathias · Daniela · Tetiana</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
