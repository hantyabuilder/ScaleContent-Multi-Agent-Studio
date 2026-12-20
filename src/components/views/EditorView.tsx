import { CheckSquare, RefreshCw } from 'lucide-react';
import type { EditorOutput } from '../../types';
import { CopyButton } from '../CopyButton';

interface EditorViewProps {
  data: EditorOutput;
  onRegenerate: () => void;
  isBusy: boolean;
}

function getScoreTone(score: number): { text: string; bar: string } {
  if (score >= 82) return { text: 'text-[#15803D]', bar: 'bg-[#15803D]' };
  if (score >= 65) return { text: 'text-[#1D4ED8]', bar: 'bg-[#1D4ED8]' };
  return { text: 'text-[#B45309]', bar: 'bg-[#D97706]' };
}

export function EditorView({ data, onRegenerate, isBusy }: EditorViewProps) {
  const tone = getScoreTone(data.readinessScore);

  const metrics = [
    { label: 'Konsistensi Brand Voice', value: data.scoreBreakdown.brandVoiceConsistency },
    { label: 'Daya Dorong Konversi', value: data.scoreBreakdown.conversionStrength },
    { label: 'Kelengkapan SEO', value: data.scoreBreakdown.seoCompleteness },
    { label: 'Kejelasan & Anti-Klise', value: data.scoreBreakdown.naturalnessAndClarity },
  ];

  const finalPackText = [
    `PAKET PESAN FINAL TERSELARASKAN`,
    `Skor Kesiapan: ${data.readinessScore}/100 — ${data.verdictLabel}`,
    ``,
    `Headline Final: ${data.finalAlignedPack.finalHeadline}`,
    `Value Proposition: ${data.finalAlignedPack.finalValueProposition}`,
    `CTA Utama Final: ${data.finalAlignedPack.finalPrimaryCta}`,
    `Hook Sosmed Final: ${data.finalAlignedPack.finalSocialHook}`,
    ``,
    `Checklist Peluncuran:`,
    ...data.finalAlignedPack.launchChecklist.map((c) => `- [ ] ${c}`),
  ].join('\n');

  return (
    <div className="space-y-5">
      {/* Readiness Score Header */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-5 border-b border-[#EEF2F6]">
          <div>
            <div className="text-xs text-[#64748B] font-mono">
              Agen 05 · Brand Voice &amp; Conversion Editor
            </div>
            <h3 className="text-xl font-semibold text-[#111827] mt-1 tracking-tight">
              Laporan Audit &amp; Skor Kesiapan Kampanye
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
            <CopyButton text={finalPackText} label="Salin Laporan Final" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Overall Score */}
          <div className="lg:col-span-4 lg:pr-6 lg:border-r border-[#EEF2F6]">
            <div className="text-xs font-medium text-[#64748B]">
              Skor Kesiapan Kampanye
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className={`font-mono text-5xl font-semibold tabular-nums tracking-tight ${tone.text}`}>
                {data.readinessScore}
              </span>
              <span className="font-mono text-lg text-[#64748B] tabular-nums">/100</span>
            </div>
            <div className="mt-2 text-sm font-semibold text-[#111827]">
              {data.verdictLabel}
            </div>
          </div>

          {/* 4 Dimension Bars */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {metrics.map((m) => {
              const mTone = getScoreTone(m.value);
              return (
                <div key={m.label}>
                  <div className="flex items-baseline justify-between gap-2 text-xs mb-1.5">
                    <span className="font-medium text-[#334155]">{m.label}</span>
                    <span className={`font-mono font-semibold tabular-nums ${mTone.text}`}>
                      {m.value}/100
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EEF2F6] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${mTone.bar}`}
                      style={{ width: `${Math.min(100, Math.max(0, m.value))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-5 pt-5 border-t border-[#EEF2F6] text-[15px] text-[#334155] leading-relaxed max-w-[74ch]">
          {data.executiveSummary}
        </p>

        {data.clicheWordsRemoved.length > 0 && (
          <div className="mt-4 text-xs text-[#475569]">
            <span className="font-semibold text-[#111827]">
              Frasa klise/kaku yang ditandai:{' '}
            </span>
            <span>{data.clicheWordsRemoved.join(' · ')}</span>
          </div>
        )}
      </div>

      {/* Audit Findings Table */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EEF2F6]">
          <h4 className="text-sm font-semibold text-[#111827]">
            Ringkasan Temuan &amp; Rekomendasi Lintas Kanal
          </h4>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E7EE] text-[12px] font-semibold text-[#475569]">
                <th className="py-2.5 px-5 w-40">Kanal</th>
                <th className="py-2.5 px-4 w-36">Status</th>
                <th className="py-2.5 px-4">Temuan</th>
                <th className="py-2.5 px-5">Rekomendasi Perbaikan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-sm align-top">
              {data.findings.map((f, idx) => {
                const statusColor =
                  f.severity === 'Baik'
                    ? 'text-[#15803D]'
                    : f.severity === 'Kritis'
                      ? 'text-[#B91C1C]'
                      : 'text-[#B45309]';
                return (
                  <tr key={idx}>
                    <td className="py-3 px-5 font-medium text-[#111827]">{f.channel}</td>
                    <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${statusColor}`}>
                      {f.severity}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#334155] leading-relaxed">{f.issue}</td>
                    <td className="py-3 px-5 text-xs text-[#475569] leading-relaxed">
                      {f.recommendation}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Before / After Revisions */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
        <div className="pb-3 border-b border-[#EEF2F6]">
          <h4 className="text-sm font-semibold text-[#111827]">
            Contoh Revisi Sebelum &amp; Sesudah
          </h4>
          <p className="text-xs text-[#64748B] mt-0.5">
            Penajaman nyata untuk meningkatkan kejelasan dan daya dorong konversi.
          </p>
        </div>

        <div className="divide-y divide-[#EEF2F6]">
          {data.beforeAfterRevisions.map((rev, idx) => (
            <div key={idx} className="py-5 first:pt-4 last:pb-0">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-[#111827]">{rev.channel}</span>
                <CopyButton text={rev.after} label="Salin Versi Revisi" size="xs" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg bg-[#FEF2F2]/60 p-3.5">
                  <div className="text-[11px] font-semibold text-[#991B1B] mb-1">Sebelum</div>
                  <p className="text-sm text-[#475569] leading-relaxed line-through decoration-[#FCA5A5]">
                    {rev.before}
                  </p>
                </div>
                <div className="rounded-lg bg-[#F0FDF4]/80 p-3.5">
                  <div className="text-[11px] font-semibold text-[#166534] mb-1">
                    Sesudah (Diselaraskan)
                  </div>
                  <p className="text-sm font-medium text-[#111827] leading-relaxed">
                    {rev.after}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-xs text-[#64748B]">
                Alasan optimasi: <span className="text-[#334155]">{rev.reason}</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Final Aligned Launch Pack */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EEF2F6]">
          <h4 className="text-base font-semibold text-[#111827]">
            Paket Pesan Final Siap Tayang
          </h4>
          <CopyButton text={finalPackText} label="Salin Paket Final" size="xs" />
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <dl className="space-y-4">
            <div>
              <dt className="text-xs font-semibold text-[#64748B]">Headline Final</dt>
              <dd className="text-base font-semibold text-[#111827] mt-1">
                {data.finalAlignedPack.finalHeadline}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#64748B]">Value Proposition Utama</dt>
              <dd className="text-sm text-[#334155] mt-1 leading-relaxed">
                {data.finalAlignedPack.finalValueProposition}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#64748B]">CTA Utama Final</dt>
              <dd className="text-sm font-semibold text-[#1D4ED8] mt-1">
                {data.finalAlignedPack.finalPrimaryCta}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#64748B]">Hook Media Sosial Final</dt>
              <dd className="text-sm text-[#334155] mt-1 leading-relaxed">
                “{data.finalAlignedPack.finalSocialHook}”
              </dd>
            </div>
          </dl>

          <div className="lg:pl-6 lg:border-l border-[#EEF2F6]">
            <div className="text-xs font-semibold text-[#64748B] mb-3">
              Checklist Sebelum Peluncuran
            </div>
            <ul className="space-y-2.5">
              {data.finalAlignedPack.launchChecklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#334155]">
                  <CheckSquare className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
