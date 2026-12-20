import { AlertCircle, CheckCircle2, CircleDashed, Loader2 } from 'lucide-react';
import { AGENT_DEFINITIONS, type AgentKey, type PipelineStatusMap } from '../types';

interface PipelineStepperProps {
  statuses: PipelineStatusMap;
  activeTab: AgentKey;
  onSelectTab: (tab: AgentKey) => void;
  totalDurationMs: number | null;
}

function formatDuration(ms: number | null): string | null {
  if (ms === null) return null;
  return `${(ms / 1000).toFixed(1)}d`;
}

export function PipelineStepper({
  statuses,
  activeTab,
  onSelectTab,
  totalDurationMs,
}: PipelineStepperProps) {
  const completedCount = AGENT_DEFINITIONS.filter((a) => statuses[a.key].status === 'completed').length;

  return (
    <section
      aria-label="Pipeline Produksi Multi-Agent"
      className="bg-white border border-[#E2E7EE] rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h2 className="text-sm font-semibold text-[#111827]">
            Pipeline Produksi Multi-Agent
          </h2>
          <span className="text-xs text-[#64748B] font-mono tabular-nums">
            {completedCount}/5 tahap selesai
          </span>
          {totalDurationMs !== null && completedCount > 0 && (
            <>
              <span aria-hidden="true" className="text-xs text-[#CBD5E1]">·</span>
              <span className="text-xs text-[#64748B] font-mono tabular-nums">
                Total {formatDuration(totalDurationMs)}
              </span>
            </>
          )}
        </div>
        <span className="text-xs text-[#64748B]">
          Klik tahap untuk membuka hasil agen
        </span>
      </div>

      <div className="overflow-x-auto thin-scroll -mx-1 px-1 pb-1">
        <ol className="grid grid-cols-5 min-w-[780px] gap-3">
          {AGENT_DEFINITIONS.map((agent, index) => {
            const state = statuses[agent.key];
            const isActive = activeTab === agent.key;
            const duration = formatDuration(state.durationMs);

            let statusText = 'Menunggu';
            let statusColor = 'text-[#64748B]';
            let icon = <CircleDashed className="w-4 h-4 text-[#94A3B8] shrink-0" />;
            let barClass = 'bg-[#E2E7EE]';

            if (state.status === 'running') {
              statusText = 'Memproses...';
              statusColor = 'text-[#1D4ED8] font-medium';
              icon = <Loader2 className="w-4 h-4 text-[#1D4ED8] animate-spin shrink-0" />;
              barClass = 'bg-[#1D4ED8]';
            } else if (state.status === 'completed') {
              statusText = 'Selesai';
              statusColor = 'text-[#15803D] font-medium';
              icon = <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />;
              barClass = 'bg-[#15803D]';
            } else if (state.status === 'error') {
              statusText = 'Gagal';
              statusColor = 'text-[#B91C1C] font-medium';
              icon = <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0" />;
              barClass = 'bg-[#B91C1C]';
            }

            return (
              <li key={agent.key} className="relative">
                <button
                  type="button"
                  onClick={() => onSelectTab(agent.key)}
                  className={`w-full text-left rounded-lg p-3 transition-colors border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40 ${
                    isActive
                      ? 'bg-[#F8FAFF] border-[#1D4ED8]/50'
                      : 'bg-[#F8FAFC] border-transparent hover:bg-[#F1F5F9] hover:border-[#E2E7EE]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[11px] font-medium text-[#64748B] tabular-nums">
                      Tahap {agent.number}
                    </span>
                    {icon}
                  </div>
                  <div className="text-[13px] font-semibold text-[#111827] truncate">
                    {agent.shortRole}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-1 text-[11px]">
                    <span className={statusColor}>{statusText}</span>
                    {duration && (
                      <span className="font-mono text-[#64748B] tabular-nums">{duration}</span>
                    )}
                  </div>
                  <div className="mt-2.5 h-1 w-full rounded-full bg-[#E2E7EE] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${barClass} ${
                        state.status === 'completed'
                          ? 'w-full'
                          : state.status === 'running'
                            ? 'w-2/3'
                            : state.status === 'error'
                              ? 'w-full'
                              : index === 0
                                ? 'w-0'
                                : 'w-0'
                      }`}
                    />
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
