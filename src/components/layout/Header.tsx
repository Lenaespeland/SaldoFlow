import { Calendar } from 'lucide-react';
import type { Bruker } from '../../types/database';

interface HeaderProps {
  currentBruker: Bruker;
  totalTilgjengelig: number;
  isEmptyMode: boolean;
  onOpenNewTransaction: () => void;
  selectedMonth: string;
}

export function Header({
  currentBruker,
  selectedMonth,
}: HeaderProps) {
  const firstName = currentBruker.navn.split(' ')[0];

  return (
    <div className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
          <Calendar className="h-4 w-4" />
          <span>{selectedMonth}</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Hei, {firstName}!
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Her er oversikten over økonomien din.
        </p>
      </div>
    </div>
  );
}