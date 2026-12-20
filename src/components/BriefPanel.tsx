import { Loader2, Play, RotateCcw } from 'lucide-react';
import {
  EXAMPLE_BRIEFS,
  type BrandVoice,
  type CampaignBrief,
  type CampaignGoal,
} from '../types';

interface BriefPanelProps {
  brief: CampaignBrief;
  onChange: (next: CampaignBrief) => void;
  onRunPipeline: () => void;
  onReset: () => void;
  isRunning: boolean;
  hasAnyOutput: boolean;
  formError: string | null;
}

const GOALS: CampaignGoal[] = ['Brand Awareness', 'Lead Generation', 'Direct Sales'];
const VOICES: BrandVoice[] = ['Profesional B2B', 'Santai & Persuasif', 'Edukatif'];

export function BriefPanel({
  brief,
  onChange,
  onRunPipeline,
  onReset,
  isRunning,
  hasAnyOutput,
  formError,
}: BriefPanelProps) {
  function update<K extends keyof CampaignBrief>(key: K, value: CampaignBrief[K]) {
    onChange({ ...brief, [key]: value });
  }

  return (
    <aside className="bg-white border border-[#E2E7EE] rounded-xl p-5 lg:sticky lg:top-[84px]">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[15px] font-semibold text-[#111827]">
            Brief Kampanye
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
            Panduan utama yang dibagikan ke seluruh 5 agen spesialis.
          </p>
        </div>
        {hasAnyOutput && !isRunning && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Quick example selector */}
      <div className="mb-5 pb-4 border-b border-[#EEF2F6]">
        <div className="text-[11px] font-medium text-[#64748B] mb-2">
          Muat contoh brief cepat
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLE_BRIEFS.map((ex) => (
            <button
              key={ex.label}
              type="button"
              disabled={isRunning}
              onClick={() => onChange(ex.brief)}
              className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-[#E2E7EE] bg-[#F8FAFC] text-[#334155] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#1D4ED8] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onRunPipeline();
        }}
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="brief-topic"
            className="block text-xs font-semibold text-[#1E293B] mb-1.5"
          >
            Topik Utama / Produk / Jasa
          </label>
          <input
            id="brief-topic"
            type="text"
            required
            disabled={isRunning}
            value={brief.topic}
            onChange={(e) => update('topic', e.target.value)}
            placeholder="Contoh: BukuCepat — Aplikasi Akuntansi UMKM"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:bg-[#F8FAFC] disabled:text-[#64748B]"
          />
        </div>

        <div>
          <label
            htmlFor="brief-audience"
            className="block text-xs font-semibold text-[#1E293B] mb-1.5"
          >
            Target Audiens Spesifik
          </label>
          <textarea
            id="brief-audience"
            rows={3}
            required
            disabled={isRunning}
            value={brief.targetAudience}
            onChange={(e) => update('targetAudience', e.target.value)}
            placeholder="Contoh: Pemilik bisnis kuliner & retail usia 25–45 tahun dengan omzet Rp50–300 juta/bulan..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 resize-y disabled:bg-[#F8FAFC] disabled:text-[#64748B]"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#1E293B] mb-1.5">
            Tujuan Kampanye
          </span>
          <div className="grid grid-cols-1 gap-1.5" role="radiogroup" aria-label="Tujuan Kampanye">
            {GOALS.map((g) => {
              const selected = brief.goal === g;
              return (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isRunning}
                  onClick={() => update('goal', g)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-60 ${
                    selected
                      ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1E3A8A]'
                      : 'bg-white border-[#E2E7EE] text-[#334155] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="brief-voice"
            className="block text-xs font-semibold text-[#1E293B] mb-1.5"
          >
            Gaya Bahasa / Brand Voice
          </label>
          <select
            id="brief-voice"
            disabled={isRunning}
            value={brief.brandVoice}
            onChange={(e) => update('brandVoice', e.target.value as BrandVoice)}
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:bg-[#F8FAFC]"
          >
            {VOICES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="brief-notes"
              className="text-xs font-semibold text-[#1E293B]"
            >
              Catatan Produk / Keunggulan Unik
            </label>
            <span className="text-[11px] text-[#64748B]">Opsional</span>
          </div>
          <textarea
            id="brief-notes"
            rows={3}
            disabled={isRunning}
            value={brief.productNotes}
            onChange={(e) => update('productNotes', e.target.value)}
            placeholder="Promo, bukti angka, garansi, pembeda utama dibanding kompetitor..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 resize-y disabled:bg-[#F8FAFC] disabled:text-[#64748B]"
          />
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
          >
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={isRunning}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40 focus-visible:ring-offset-1"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Menjalankan Lini Produksi...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 shrink-0" />
              <span>Jalankan Lini Produksi Multi-Agent</span>
            </>
          )}
        </button>

        <p className="text-[11px] text-[#64748B] leading-relaxed text-center">
          Agen 1 sampai Agen 5 dieksekusi berurutan menggunakan konteks nyata dari tahap sebelumnya.
        </p>
      </form>
    </aside>
  );
}
