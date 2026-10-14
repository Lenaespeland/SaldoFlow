import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  PieChart, 
  Target, 
  Wallet, 
  Database, 
  Plus, 
  Menu, 
  X,
  ChevronDown,
  UserCheck
} from 'lucide-react';
import { Bruker } from '../../types/database';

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

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenNewTransaction,
  currentBruker,
  allBrukere,
  onSelectBruker,
  isEmptyMode,
  setIsEmptyMode
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navItems = [
    { id: 'oversikt', label: 'Oversikt', icon: LayoutDashboard },
    { id: 'transaksjoner', label: 'Transaksjoner', icon: ArrowLeftRight },
    { id: 'budsjett', label: 'Budsjett', icon: PieChart },
    { id: 'sparemaal', label: 'Sparemål', icon: Target },
    { id: 'kontoer', label: 'Kontoer', icon: Wallet },
    { id: 'database', label: 'pgAdmin / Schema', icon: Database, badge: 'pgSQL' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-8">
          <button 
            onClick={() => setActiveTab('oversikt')}
            className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-lg p-1"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-sm shadow-teal-500/20 group-hover:from-teal-600 group-hover:to-teal-800 transition-all">
              <svg 
                className="h-6 w-6" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight text-slate-900 group-hover:text-teal-700 transition-colors">
                  Saldo<span className="text-teal-600">Flow</span>
                </span>
                <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700 ring-1 ring-inset ring-teal-600/20">
                  DAT2000
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400 hidden sm:block">
                Enkel studentøkonomi
              </p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors relative ${
                    isActive
                      ? 'text-teal-900 bg-teal-50/80 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-semibold text-slate-600">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-teal-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right action bar: Empty State Toggle, New Txn button & User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Toggle between Empty Shell and Filled state */}
          <div className="hidden xl:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setIsEmptyMode(false)}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                !isEmptyMode 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Eksempeldata
            </button>
            <button
              onClick={() => setIsEmptyMode(true)}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                isEmptyMode 
                  ? 'bg-white text-teal-800 font-semibold shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tomt skall
            </button>
          </div>

          {/* Quick Action: New Transaction Button */}
          <button
            onClick={onOpenNewTransaction}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-teal-700 active:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Ny transaksjon</span>
            <span className="sm:hidden">Ny</span>
          </button>

          {/* User selector dropdown */}
          <div className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white p-1.5 sm:px-3 sm:py-1.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                {currentBruker.navn.charAt(0)}
              </div>
              <span className="hidden md:inline font-semibold text-slate-800">{currentBruker.navn}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
            </button>

            {userDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-100"
                onClick={() => setUserDropdownOpen(false)}
              >
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-xs font-medium text-slate-400">Aktiv bruker (bruker_id: {currentBruker.bruker_id})</p>
                  <p className="text-sm font-bold text-slate-900 truncate">{currentBruker.navn}</p>
                  <p className="text-xs text-slate-500 truncate">{currentBruker.epost}</p>
                </div>
                <div className="py-1">
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Bytt bruker (Gruppe 2)
                  </div>
                  {allBrukere.map((bruker) => (
                    <button
                      key={bruker.bruker_id}
                      onClick={() => onSelectBruker(bruker)}
                      className={`flex w-full items-center justify-between px-3 py-1.5 text-xs text-left hover:bg-slate-50 ${
                        bruker.bruker_id === currentBruker.bruker_id ? 'font-semibold text-teal-700 bg-teal-50/50' : 'text-slate-700'
                      }`}
                    >
                      <span>{bruker.navn}</span>
                      {bruker.bruker_id === currentBruker.bruker_id && (
                        <UserCheck className="h-3.5 w-3.5 text-teal-600" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-teal-50 text-teal-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs px-2">
            <span className="text-slate-500 font-medium">Modus:</span>
            <div className="flex gap-1">
              <button
                onClick={() => setIsEmptyMode(false)}
                className={`px-2 py-1 rounded ${!isEmptyMode ? 'bg-teal-100 text-teal-800 font-medium' : 'text-slate-500'}`}
              >
                Eksempel
              </button>
              <button
                onClick={() => setIsEmptyMode(true)}
                className={`px-2 py-1 rounded ${isEmptyMode ? 'bg-teal-100 text-teal-800 font-medium' : 'text-slate-500'}`}
              >
                Tomt skall
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
