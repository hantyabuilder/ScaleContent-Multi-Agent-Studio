import { Trash2, X } from 'lucide-react';
import type { SavedCampaign } from '../types';

interface HistoryDrawerProps {
  open: boolean;
  campaigns: SavedCampaign[];
  onClose: () => void;
  onSelect: (campaign: SavedCampaign) => void;
  onDelete: (id: string) => void;
}

export function HistoryDrawer({
  open,
  campaigns,
  onClose,
  onSelect,
  onDelete,
}: HistoryDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Riwayat Kampanye">
      <div
        className="fixed inset-0 bg-[#0F172A]/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md bg-white h-full border-l border-[#E2E7EE] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E2E7EE] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">Riwayat Kampanye</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Tersimpan otomatis di browser Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Tutup riwayat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-4">
          {campaigns.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#64748B]">
              Belum ada kampanye tersimpan. Jalankan lini produksi untuk menyimpan hasil secara otomatis.
            </div>
          ) : (
            <ul className="divide-y divide-[#EEF2F6]">
              {campaigns.map((c) => (
                <li key={c.id} className="py-3.5 first:pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(c);
                        onClose();
                      }}
                      className="text-left min-w-0 flex-1 group cursor-pointer"
                    >
                      <div className="text-sm font-semibold text-[#111827] group-hover:text-[#1D4ED8] transition-colors truncate">
                        {c.brief.topic}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                        <span>{c.brief.goal}</span>
                        <span aria-hidden="true">·</span>
                        <span>{c.brief.brandVoice}</span>
                        {c.readinessScore !== null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[#15803D] font-medium tabular-nums">
                              Skor {c.readinessScore}/100
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                        {new Date(c.createdAt).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(c.id)}
                      className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#B91C1C] hover:bg-[#FEF2F2] shrink-0 cursor-pointer"
                      aria-label={`Hapus kampanye ${c.brief.topic}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
