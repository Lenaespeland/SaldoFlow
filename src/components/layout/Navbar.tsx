import { useState } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  Wallet,
  Plus,
  Menu,
  X,
  ChevronDown,
  UserCheck,
} from 'lucide-react';
import type { Bruker } from '../../types/database';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenNewTransaction: () => void;
  currentBruker: Bruker;
  allBrukere: Bruker[];
  onSelectBruker: (bruker: Bruker) => void;
  isEmptyMode: boolean;
  setIsEmptyMode: (empty: boolean) => void;
}

export function Navbar({
  activeTab,
  setActiveTab,
  onOpenNewTransaction,
  currentBruker,
  allBrukere,
  onSelectBruker,
  isEmptyMode,
  setIsEmptyMode,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navItems = [
    { id: 'oversikt', label: 'Oversikt', icon: LayoutDashboard },
    { id: 'transaksjoner', label: 'Transaksjoner', icon: ArrowLeftRight },
    { id: 'budsjett', label: 'Budsjett', icon: PieChart },
    { id: 'sparemaal', label: 'Sparemål', icon: Target },
    { id: 'kontoer', label: 'Kontoer', icon: Wallet },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Logo og navigasjon */}
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('oversikt')}
            className="flex shrink-0 items-center gap-2 rounded-lg p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-xl font-bold text-white">
              $
            </span>
            <span>
              <span className="block text-lg font-bold tracking-tight text-slate-900">
                Saldo<span className="text-teal-600">Flow</span>
              </span>
              <span className="hidden text-[11px] text-slate-500 sm:block">
                Enkel studentøkonomi
              </span>
            </span>
          </button>

          {/* Full meny vises bare når det er god plass */}
          <nav aria-label="Hovedmeny" className="hidden 2xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-teal-50 text-teal-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Handlinger */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs 2xl:flex">
            <button
              type="button"
              onClick={() => setIsEmptyMode(false)}
              className={`rounded-md px-2.5 py-1 ${
                !isEmptyMode ? 'bg-white font-semibold text-slate-900' : 'text-slate-600'
              }`}
            >
              Database-data
            </button>
            <button
              type="button"
              onClick={() => setIsEmptyMode(true)}
              className={`rounded-md px-2.5 py-1 ${
                isEmptyMode ? 'bg-white font-semibold text-teal-800' : 'text-slate-600'
              }`}
            >
              Tomt skall
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenNewTransaction}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Ny transaksjon</span>
            <span className="sm:hidden">Ny</span>
          </button>

          {/* Brukervalg */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserDropdownOpen((open) => !open)}
              aria-expanded={userDropdownOpen}
              aria-label={`Aktiv bruker: ${currentBruker.navn}. Bytt bruker`}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1.5 text-sm text-slate-700 hover:bg-slate-50 sm:px-3"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                {currentBruker.navn.charAt(0)}
              </span>
              <span className="hidden font-semibold md:inline">{currentBruker.navn}</span>
              <ChevronDown className="hidden h-4 w-4 sm:block" />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-lg">
                <p className="truncate border-b border-slate-100 px-3 pb-2 text-xs font-semibold text-slate-600">
                  Aktiv bruker: {currentBruker.navn}
                </p>
                {allBrukere.map((bruker) => (
                  <button
                    key={bruker.bruker_id}
                    type="button"
                    onClick={() => {
                      onSelectBruker(bruker);
                      setUserDropdownOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <span className="truncate">{bruker.navn}</span>
                    {bruker.bruker_id === currentBruker.bruker_id && (
                      <UserCheck className="h-4 w-4 shrink-0 text-teal-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Knapp for smalere skjermer */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Lukk meny' : 'Åpne meny'}
            aria-expanded={mobileMenuOpen}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 2xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Hovedmeny"
          className="border-t border-slate-200 bg-white px-4 py-3 2xl:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                  isActive
                    ? 'bg-teal-50 font-semibold text-teal-900'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 px-2 pt-3 text-xs">
            <span className="text-slate-600">Visning:</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setIsEmptyMode(false)}
                className={`rounded px-2 py-1 ${
                  !isEmptyMode ? 'bg-teal-100 font-semibold text-teal-800' : 'text-slate-600'
                }`}
              >
                Eksempeldata
              </button>
              <button
                type="button"
                onClick={() => setIsEmptyMode(true)}
                className={`rounded px-2 py-1 ${
                  isEmptyMode ? 'bg-teal-100 font-semibold text-teal-800' : 'text-slate-600'
                }`}
              >
                Tomt skall
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}