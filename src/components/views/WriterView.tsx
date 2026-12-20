import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { WriterOutput } from '../../types';
import { CopyButton } from '../CopyButton';
import { MarkdownView } from '../MarkdownView';

interface WriterViewProps {
  data: WriterOutput;
  onRegenerate: () => void;
  isBusy: boolean;
}

type ArticleTab = 'preview' | 'outline' | 'markdown';

export function WriterView({ data, onRegenerate, isBusy }: WriterViewProps) {
  const [viewMode, setViewMode] = useState<ArticleTab>('preview');
  const wordCount = data.articleMarkdown.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* SEO Metadata Header */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF2F6]">
          <div>
            <div className="text-xs text-[#64748B] font-mono">
              Agen 02 · Long-Form &amp; SEO Content Writer
            </div>
            <h3 className="text-xl font-semibold text-[#111827] mt-1 tracking-tight text-balance">
              {data.seoTitle}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mt-2 tabular-nums">
              <span>{wordCount.toLocaleString('id-ID')} kata</span>
              <span aria-hidden="true">·</span>
              <span>Estimasi baca {data.estimatedReadMinutes} menit</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">/{data.urlSlug}</span>
            </div>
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
            <CopyButton text={data.articleMarkdown} label="Salin Markdown" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="md:col-span-2">
            <div className="text-xs font-semibold text-[#64748B] mb-1">
              Meta Description
            </div>
            <p className="text-[#334155] leading-relaxed">{data.metaDescription}</p>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#64748B] mb-1">
              Kata Kunci Disisipkan
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              {data.targetKeywordsUsed.join(' · ')}
            </p>
          </div>
        </div>
      </div>

      {/* Article Body Card */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#EEF2F6] bg-[#F8FAFC]">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E9EEF4]">
            {[
              { id: 'preview' as ArticleTab, label: 'Pratinjau Artikel' },
              { id: 'outline' as ArticleTab, label: 'Struktur Outline' },
              { id: 'markdown' as ArticleTab, label: 'Markdown Mentah' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === tab.id
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#475569] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <CopyButton
            text={
              viewMode === 'outline'
                ? data.outline
                    .map(
                      (o, i) =>
                        `${i + 1}. ${o.heading}\n${o.subheadings.map((s) => `   - ${s}`).join('\n')}\n   Inti: ${o.keyTakeaway}`,
                    )
                    .join('\n\n')
                : data.articleMarkdown
            }
            label={viewMode === 'outline' ? 'Salin Outline' : 'Salin Artikel'}
            size="xs"
          />
        </div>

        <div className="p-5 sm:p-8">
          {viewMode === 'preview' && <MarkdownView markdown={data.articleMarkdown} />}

          {viewMode === 'outline' && (
            <div className="space-y-5">
              {data.outline.map((sec, idx) => (
                <div
                  key={idx}
                  className="pb-5 last:pb-0 border-b last:border-b-0 border-[#EEF2F6]"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-[#64748B] tabular-nums">
                      H2 · 0{idx + 1}
                    </span>
                    <h4 className="text-base font-semibold text-[#111827]">{sec.heading}</h4>
                  </div>
                  {sec.subheadings.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5 pl-12 list-disc marker:text-[#94A3B8]">
                      {sec.subheadings.map((sub, subIdx) => (
                        <li key={subIdx} className="text-sm text-[#334155]">
                          {sub}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-2.5 pl-12 text-xs text-[#64748B]">
                    Inti pembahasan: <span className="text-[#334155]">{sec.keyTakeaway}</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          {viewMode === 'markdown' && (
            <pre className="font-mono text-xs sm:text-[13px] text-[#1E293B] bg-[#F8FAFC] border border-[#E2E7EE] rounded-lg p-4 overflow-x-auto thin-scroll whitespace-pre-wrap leading-relaxed">
              {data.articleMarkdown}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
