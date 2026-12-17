import { useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type ClientPaginationProps<T> = {
  items: T[];
  pageSize?: number;
  itemLabel: string;
  resetKey?: string;
  children: (visibleItems: T[], pageInfo: { current: number; total: number }) => ReactNode;
};

export default function ClientPagination<T>({
  items,
  pageSize = 15,
  itemLabel,
  resetKey,
  children
}: ClientPaginationProps<T>) {
  const [selection, setSelection] = useState({ key: resetKey, page: 0 });
  const requestedPage = selection.key === resetKey ? selection.page : 0;
  const setRequestedPage = (page: number) => setSelection({ key: resetKey, page });
  const totalPages = Math.ceil(items.length / pageSize);

  const page = Math.min(requestedPage, Math.max(0, totalPages - 1));
  
  const visibleItems = items.slice(page * pageSize, (page + 1) * pageSize);
  const firstVisiblePage = Math.max(0, Math.min(page - 1, totalPages - 3));
  const visiblePages = Array.from({ length: Math.min(3, totalPages) }, (_, index) => firstVisiblePage + index);

  return <>
    {children(visibleItems, { current: page + 1, total: totalPages })}
    {items.length > 0 && <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/80 pt-6 mt-10">
      <div className="text-xs sm:text-sm font-semibold text-slate-500">
        Exibindo <span className="font-bold text-slate-800">{visibleItems.length}</span> de <span className="font-bold text-slate-800">{items.length}</span> {itemLabel}
      </div>
      {totalPages > 1 && <nav className="inline-flex -space-x-px rounded-xl bg-white overflow-hidden" aria-label="Paginação">
        <button type="button" className="relative inline-flex items-center px-3.5 py-2.5 border-0 text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" onClick={() => setRequestedPage(page - 1)} disabled={page === 0} aria-label="Anterior"><ChevronLeft className="w-4 h-4" /></button>
        {visiblePages.map(index => <button type="button" key={index} className={`relative inline-flex items-center px-4 py-2.5 border-0 text-xs sm:text-sm font-bold transition-all cursor-pointer ${index === page ? 'bg-amber-500 text-white' : 'text-slate-600 hover:bg-slate-50'}`} onClick={() => setRequestedPage(index)} aria-label={`Página ${index + 1}`} aria-current={index === page ? 'page' : undefined}>{index + 1}</button>)}
        <button type="button" className="relative inline-flex items-center px-3.5 py-2.5 border-0 text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" onClick={() => setRequestedPage(page + 1)} disabled={page >= totalPages - 1} aria-label="Próximo"><ChevronRight className="w-4 h-4" /></button>
      </nav>}
    </div>}
  </>;
}
