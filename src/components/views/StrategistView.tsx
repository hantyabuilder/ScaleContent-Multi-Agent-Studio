import { RefreshCw } from 'lucide-react';
import type { StrategistOutput } from '../../types';
import { CopyButton } from '../CopyButton';

interface StrategistViewProps {
  data: StrategistOutput;
  onRegenerate: () => void;
  isBusy: boolean;
}

export function StrategistView({ data, onRegenerate, isBusy }: StrategistViewProps) {
  const fullText = [
    `STRATEGI KONTEN & PETA KATA KUNCI`,
    ``,
    data.campaignSummary,
    ``,
    `Search Intent Utama: ${data.primarySearchIntent}`,
    data.searchIntentRationale,
    ``,
    `Angle Pesan Utama: ${data.coreMessageAngle}`,
    `Alternatif Angle:`,
    ...data.alternativeAngles.map((a) => `- ${a}`),
    ``,
    `Peta Kata Kunci:`,
    ...data.keywords.map((k) => `- ${k.keyword} (${k.type} · ${k.intent} · Prioritas ${k.priority}): ${k.contentAngle}`),
    ``,
    `Pain Points Audiens:`,
    ...data.painPoints.map((p) => `- ${p.title} (${p.urgency}): ${p.description}`),
    ``,
    `Rekomendasi CTA: ${data.recommendedCta}`,
  ].join('\n');

  const keywordCsv = data.keywords.map((k) => k.keyword).join('\n');

  return (
    <div className="space-y-5">
      {/* Header Summary Card */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF2F6]">
          <div>
            <div className="text-xs text-[#64748B] font-mono">
              Agen 01 · Market &amp; SEO Strategist
            </div>
            <h3 className="text-xl font-semibold text-[#111827] mt-1 tracking-tight">
              Strategi Konten &amp; Peta Kata Kunci
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isBusy}
              onClick={onRegenerate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#E2E7EE] text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Ulangi</span>
            </button>
            <CopyButton text={fullText} label="Salin Ringkasan" />
          </div>
        </div>

        <p className="mt-4 text-[15px] text-[#334155] leading-relaxed max-w-[72ch]">
          {data.campaignSummary}
        </p>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#EEF2F6]">
          <div>
            <div className="text-xs font-semibold text-[#64748B] mb-1.5">
              Search Intent Utama
            </div>
            <div className="text-base font-semibold text-[#111827]">
              {data.primarySearchIntent}
            </div>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              {data.searchIntentRationale}
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#64748B] mb-1.5">
              Angle Pesan Paling Persuasif
            </div>
            <div className="text-[15px] font-medium text-[#111827] leading-snug">
              {data.coreMessageAngle}
            </div>
            <div className="mt-3 text-xs text-[#475569]">
              <span className="font-semibold text-[#334155]">Rekomendasi CTA: </span>
              {data.recommendedCta}
            </div>
          </div>
        </div>
      </div>

      {/* Keyword Map Table */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#EEF2F6]">
          <div>
            <h4 className="text-sm font-semibold text-[#111827]">
              Peta Kata Kunci Prioritas
            </h4>
            <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
              {data.keywords.length} kata kunci utama &amp; long-tail teridentifikasi
            </p>
          </div>
          <CopyButton text={keywordCsv} label="Salin Daftar Keyword" size="xs" />
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E7EE] text-[12px] font-semibold text-[#475569]">
                <th className="py-2.5 px-5">Kata Kunci</th>
                <th className="py-2.5 px-4">Jenis</th>
                <th className="py-2.5 px-4">Search Intent</th>
                <th className="py-2.5 px-4">Prioritas</th>
                <th className="py-2.5 px-5">Sudut Konten</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-sm">
              {data.keywords.map((kw, idx) => (
                <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-5 font-medium text-[#111827]">{kw.keyword}</td>
                  <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">{kw.type}</td>
                  <td className="py-3 px-4 text-xs text-[#475569]">{kw.intent}</td>
                  <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        kw.priority === 'Tinggi' ? 'text-[#1D4ED8]' : 'text-[#475569]'
                      }
                    >
                      {kw.priority}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-xs text-[#475569] leading-relaxed">
                    {kw.contentAngle}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pain Points & Alternative Angles */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3 bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF2F6]">
            <h4 className="text-sm font-semibold text-[#111827]">Pain Points Audiens</h4>
            <CopyButton
              text={data.painPoints
                .map((p) => `- ${p.title} (${p.urgency}): ${p.description}`)
                .join('\n')}
              size="xs"
            />
          </div>
          <ul className="divide-y divide-[#EEF2F6] mt-1">
            {data.painPoints.map((pp, idx) => (
              <li key={idx} className="py-3.5 first:pt-3 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold text-[#111827]">{pp.title}</span>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                      pp.urgency === 'Tinggi' ? 'text-[#B91C1C]' : 'text-[#64748B]'
                    }`}
                  >
                    Urgensi {pp.urgency}
                  </span>
                </div>
                <p className="text-sm text-[#475569] mt-1 leading-relaxed">{pp.description}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="xl:col-span-2 bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF2F6]">
            <h4 className="text-sm font-semibold text-[#111827]">Alternatif Angle Uji</h4>
            <CopyButton
              text={data.alternativeAngles.map((a, i) => `${i + 1}. ${a}`).join('\n')}
              size="xs"
            />
          </div>
          <ol className="divide-y divide-[#EEF2F6] mt-1">
            {data.alternativeAngles.map((angle, idx) => (
              <li key={idx} className="py-3.5 first:pt-3 last:pb-0 flex gap-3">
                <span className="font-mono text-xs text-[#64748B] tabular-nums mt-0.5 shrink-0">
                  0{idx + 1}
                </span>
                <p className="text-sm text-[#334155] leading-relaxed">{angle}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
