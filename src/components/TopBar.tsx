import type { StudioTab } from '../types/continuity';

interface TopBarProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
}

const NAV_ITEMS: Array<{ id: StudioTab; label: string }> = [
  { id: 'ebook', label: 'E-Kitap' },
  { id: 'characters', label: 'Characters' },
  { id: 'style-guide', label: 'Style Guide' },
  { id: 'scenarios', label: 'Scenarios' },
  { id: 'studio', label: 'Studio' },
];

export function TopBar({ activeTab, onSelectTab }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#242731] bg-[#09090B]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-16 sm:px-8 lg:gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="font-display text-2xl font-semibold tracking-tight text-white transition-colors hover:text-[#CBD5E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] whitespace-nowrap shrink-0"
        >
          Uyuyan Kan
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 lg:gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isActive
                    ? 'text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#2563EB]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('studio')}
            className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] whitespace-nowrap shrink-0 sm:px-4 sm:py-2 sm:text-sm"
          >
            Render Scene
          </button>
        </div>
      </div>

      {/* Mobile Primary Navigation Row */}
      <nav
        aria-label="Mobile Primary"
        className="grid grid-cols-5 border-t border-[#1D2029] md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative py-2.5 text-center text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                isActive ? 'text-white' : 'text-[#A1A1AA]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-[2px] bg-[#2563EB]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
