import { Download, History } from 'lucide-react';

interface TopBarProps {
  hasAnyOutput: boolean;
  historyCount: number;
  onOpenHistory: () => void;
  onExportMarkdown: () => void;
  onExportText: () => void;
}

export function TopBar({
  hasAnyOutput,
  historyCount,
  onOpenHistory,
  onExportMarkdown,
  onExportText,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E7EE]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-[17px] font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="6" fill="#1D4ED8" />
            <path d="M6.5 8.5H13.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <path d="M6.5 12H17.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <path d="M6.5 15.5H11.5" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span>ScaleContent</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="w-4 h-4 shrink-0" />
            <span>Riwayat Kampanye</span>
            {historyCount > 0 && (
              <span className="font-mono text-xs text-[#64748B] tabular-nums">({historyCount})</span>
            )}
          </button>
          <button
            type="button"
            onClick={onExportText}
            disabled={!hasAnyOutput}
            className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Unduh .txt
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHistory}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md border border-[#E2E7EE] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            aria-label="Riwayat Kampanye"
          >
            <History className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onExportMarkdown}
            disabled={!hasAnyOutput}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#111827] text-white hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Unduh Paket .md</span>
          </button>
        </div>
      </div>
    </header>
  );
}
