import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { AGENT_DEFINITIONS, type AgentKey, type AgentStepState } from '../types';

interface AgentStateViewProps {
  agentKey: AgentKey;
  stepState: AgentStepState;
  canRetry: boolean;
  onRetry: () => void;
  onLoadExample?: () => void;
}

export function AgentStateView({
  agentKey,
  stepState,
  canRetry,
  onRetry,
  onLoadExample,
}: AgentStateViewProps) {
  const agent = AGENT_DEFINITIONS.find((a) => a.key === agentKey)!;

  if (stepState.status === 'running') {
    return (
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <Loader2 className="w-5 h-5 text-[#1D4ED8] animate-spin shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-[#111827]">
              Agen {agent.number}: {agent.roleTitle} sedang bekerja
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">{agent.description}</p>
          </div>
        </div>
        <div className="space-y-4 animate-pulse" aria-hidden="true">
          <div className="h-4 w-2/3 bg-[#E2E7EE] rounded" />
          <div className="h-4 w-full bg-[#F1F5F9] rounded" />
          <div className="h-4 w-5/6 bg-[#F1F5F9] rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
            <div className="h-24 bg-[#F1F5F9] rounded-lg" />
            <div className="h-24 bg-[#F1F5F9] rounded-lg" />
          </div>
          <div className="h-32 bg-[#F8FAFC] border border-[#E2E7EE] rounded-lg" />
        </div>
      </div>
    );
  }

  if (stepState.status === 'error') {
    return (
      <div className="bg-white border border-[#FECACA] rounded-xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-[#7F1D1D]">
              Tahap {agent.number} ({agent.roleTitle}) gagal diselesaikan
            </h3>
            <p className="text-sm text-[#991B1B] mt-1.5 leading-relaxed">
              {stepState.error || 'Terjadi gangguan sementara saat memanggil Gemini API.'}
            </p>
            {canRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#111827] text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Coba Ulang Tahap {agent.number}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E2E7EE] rounded-xl p-8 sm:p-10 text-center">
      <div className="font-mono text-xs font-medium text-[#64748B] mb-2">
        Agen {agent.number} · {agent.roleTitle}
      </div>
      <h3 className="text-lg font-semibold text-[#111827] max-w-md mx-auto text-balance">
        Belum ada hasil untuk {agent.tabLabel}
      </h3>
      <p className="text-sm text-[#64748B] mt-2 max-w-md mx-auto leading-relaxed">
        {agent.description} Lengkapi brief kampanye di panel kiri lalu tekan tombol Jalankan Lini Produksi Multi-Agent.
      </p>
      {onLoadExample && (
        <button
          type="button"
          onClick={onLoadExample}
          className="mt-5 inline-flex items-center px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          Muat Contoh Brief &amp; Mulai
        </button>
      )}
    </div>
  );
}
