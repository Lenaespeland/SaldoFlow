import React from 'react';
import { Home, ShoppingCart, Bus, Film, Coffee, Tv, BookOpen, Layers } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface CategoryExpenseItem {
  id: number;
  navn: string;
  belop: number;
  prosentAvTotal: number;
  farge?: string;
  ikon?: string;
}

interface CategoryExpenseListProps {
  categories: CategoryExpenseItem[];
  totalUtgift: number;
  isEmpty: boolean;
}

export const CategoryExpenseList: React.FC<CategoryExpenseListProps> = ({
  categories,
  totalUtgift,
  isEmpty
}) => {
  const getCategoryIcon = (navn: string) => {
    const lower = navn.toLowerCase();
    if (lower.includes('leie') || lower.includes('bolig')) return <Home className="h-4 w-4" />;
    if (lower.includes('mat') || lower.includes('dagligvare')) return <ShoppingCart className="h-4 w-4" />;
    if (lower.includes('transport') || lower.includes('reise') || lower.includes('buss')) return <Bus className="h-4 w-4" />;
    if (lower.includes('fritid') || lower.includes('underholdning')) return <Film className="h-4 w-4" />;
    if (lower.includes('kafé') || lower.includes('restaurant')) return <Coffee className="h-4 w-4" />;
    if (lower.includes('abonnement') || lower.includes('streaming')) return <Tv className="h-4 w-4" />;
    if (lower.includes('pensum') || lower.includes('studie')) return <BookOpen className="h-4 w-4" />;
    return <Layers className="h-4 w-4" />;
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">Utgifter per kategori</h3>
          <p className="text-xs text-slate-500">Fordeling for inneværende måned (tabell: kategori)</p>
        </div>
        {!isEmpty && (
          <span className="text-xs font-bold text-slate-700 font-mono bg-slate-100 px-2.5 py-1 rounded-md">
            Totalt: {formatCurrency(totalUtgift)}
          </span>
        )}
      </div>

      {isEmpty || categories.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Ingen utgiftsdata registrert for denne perioden.
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-100">
          {categories.map((cat) => (
            <div key={cat.id} className="py-3 flex items-center justify-between group hover:bg-slate-50/50 px-2 rounded-lg transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div 
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-700 bg-slate-100 group-hover:bg-teal-50 group-hover:text-teal-700 transition-colors"
                >
                  {getCategoryIcon(cat.navn)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{cat.navn}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="w-16 sm:w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-teal-600 rounded-full" 
                        style={{ width: `${Math.min(cat.prosentAvTotal, 100)}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {formatPercent(cat.prosentAvTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right pl-3 shrink-0">
                <span className="text-sm font-bold font-mono text-slate-900">
                  {formatCurrency(cat.belop)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
