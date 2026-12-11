import { Menu, Plus, Search } from 'lucide-react';

interface TopBarProps {
  breadcrumbs: string[];
  onOpenSearch: () => void;
  onNewPatient: () => void;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  breadcrumbs,
  onOpenSearch,
  onNewPatient,
  onOpenMobileMenu,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Menyuni ochish"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav
          aria-label="Sahifa yoʻli"
          className="flex items-center gap-2 text-sm min-w-0"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span
                key={`${crumb}-${idx}`}
                className="flex items-center gap-2 min-w-0"
              >
                {idx > 0 && (
                  <span className="text-slate-300" aria-hidden="true">
                    /
                  </span>
                )}
                <span
                  className={
                    isLast
                      ? 'font-medium text-slate-900 truncate'
                      : 'text-slate-500 whitespace-nowrap hidden sm:inline'
                  }
                >
                  {crumb}
                </span>
              </span>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-10 items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <Search className="h-4 w-4 text-slate-400" />
          <span className="hidden sm:inline">Tezkor qidiruv...</span>
          <kbd className="hidden md:inline-block rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-500">
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onNewPatient}
          className="flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi bemor</span>
        </button>
      </div>
    </header>
  );
}
