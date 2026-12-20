import { RefreshCw } from 'lucide-react';
import type { VisualDirectorOutput } from '../../types';
import { CopyButton } from '../CopyButton';

interface VisualDirectorViewProps {
  data: VisualDirectorOutput;
  onRegenerate: () => void;
  isBusy: boolean;
}

function getSafeHex(hex: string, fallback: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim()) ? hex.trim() : fallback;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

export function VisualDirectorView({
  data,
  onRegenerate,
  isBusy,
}: VisualDirectorViewProps) {
  const allPromptsText = data.concepts
    .map(
      (c, i) =>
        `=== Konsep ${i + 1}: ${c.assetName} (${c.aspectRatio}) ===\nHeadline Banner: ${c.bannerHeadline}\nPrompt:\n${c.imagePrompt}`,
    )
    .join('\n\n');

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF2F6]">
          <div>
            <div className="text-xs text-[#64748B] font-mono">
              Agen 04 · Visual &amp; Creative Director
            </div>
            <h3 className="text-xl font-semibold text-[#111827] mt-1 tracking-tight">
              Konsep Visual &amp; AI Image Prompts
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
            <CopyButton text={allPromptsText} label="Salin Semua Prompt" />
          </div>
        </div>
        <p className="mt-4 text-[15px] text-[#334155] leading-relaxed max-w-[72ch]">
          {data.creativeDirectionSummary}
        </p>
      </div>

      {/* 3 Visual Concept Cards */}
      <div className="space-y-5">
        {data.concepts.map((concept, idx) => {
          const primaryHex = getSafeHex(concept.colorPalette[0]?.hex ?? '', '#0F172A');
          const secondaryHex = getSafeHex(concept.colorPalette[1]?.hex ?? '', '#1D4ED8');
          const textIsDark = isLightHex(primaryHex);

          return (
            <article
              key={concept.id || idx}
              className="bg-white border border-[#E2E7EE] rounded-xl overflow-hidden"
            >
              <div className="grid grid-cols-1 xl:grid-cols-12">
                {/* Banner Wireframe Mockup powered by concept palette */}
                <div
                  className="xl:col-span-5 p-6 sm:p-7 flex flex-col justify-between min-h-[240px]"
                  style={{
                    background: `linear-gradient(135deg, ${primaryHex} 0%, ${secondaryHex} 100%)`,
                  }}
                >
                  <div
                    className={`flex items-center justify-between text-[11px] font-mono ${
                      textIsDark ? 'text-[#0F172A]/75' : 'text-white/75'
                    }`}
                  >
                    <span>Konsep 0{idx + 1}</span>
                    <span>Rasio {concept.aspectRatio}</span>
                  </div>

                  <div className="my-6">
                    <div
                      className={`text-xl sm:text-2xl font-bold leading-tight tracking-tight text-balance ${
                        textIsDark ? 'text-[#0F172A]' : 'text-white'
                      }`}
                    >
                      {concept.bannerHeadline}
                    </div>
                    <p
                      className={`mt-2 text-xs sm:text-[13px] leading-relaxed ${
                        textIsDark ? 'text-[#1E293B]/85' : 'text-white/85'
                      }`}
                    >
                      {concept.bannerSubtext}
                    </p>
                  </div>

                  <div
                    className={`text-[11px] font-medium ${
                      textIsDark ? 'text-[#0F172A]/75' : 'text-white/75'
                    }`}
                  >
                    {concept.placement}
                  </div>
                </div>

                {/* Creative Direction & Copyable Prompt */}
                <div className="xl:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#EEF2F6]">
                      <div>
                        <h4 className="text-base font-semibold text-[#111827]">
                          {concept.assetName}
                        </h4>
                        <div className="text-xs text-[#64748B] mt-0.5">
                          Gaya: {concept.artStyle}
                        </div>
                      </div>
                      <CopyButton text={concept.imagePrompt} label="Salin Prompt" size="xs" />
                    </div>

                    <p className="mt-3 text-sm text-[#475569] leading-relaxed">
                      {concept.compositionNotes}
                    </p>

                    {/* Color Palette Swatches */}
                    <div className="mt-4">
                      <div className="text-xs font-semibold text-[#1E293B] mb-2">
                        Palet Warna
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {concept.colorPalette.map((swatch, sIdx) => {
                          const safeHex = getSafeHex(swatch.hex, '#64748B');
                          return (
                            <div
                              key={sIdx}
                              className="flex items-center gap-2 rounded-md bg-[#F8FAFC] p-2"
                            >
                              <span
                                className="w-6 h-6 rounded shrink-0 border border-black/10"
                                style={{ backgroundColor: safeHex }}
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <div className="text-[11px] font-medium text-[#111827] truncate">
                                  {swatch.name}
                                </div>
                                <div className="font-mono text-[10px] text-[#64748B]">
                                  {safeHex}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* AI Image Prompt Box */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[#1E293B]">
                        Prompt Imagen / Nano Banana
                      </span>
                    </div>
                    <pre className="font-mono text-xs text-[#1E293B] bg-[#F8FAFC] border border-[#E2E7EE] rounded-lg p-3.5 whitespace-pre-wrap leading-relaxed">
                      {concept.imagePrompt}
                    </pre>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
