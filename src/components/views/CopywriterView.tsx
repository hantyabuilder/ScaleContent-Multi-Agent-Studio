import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { CopywriterOutput } from '../../types';
import { CopyButton } from '../CopyButton';

interface CopywriterViewProps {
  data: CopywriterOutput;
  onRegenerate: () => void;
  isBusy: boolean;
}

type ChannelFilter = 'all' | 'google' | 'carousel' | 'direct' | 'video';

export function CopywriterView({ data, onRegenerate, isBusy }: CopywriterViewProps) {
  const [filter, setFilter] = useState<ChannelFilter>('all');

  const show = (channel: ChannelFilter) => filter === 'all' || filter === channel;

  const fullCarouselText = [
    `[${data.socialCarousel.platform}] ${data.socialCarousel.hookTitle}`,
    '',
    ...data.socialCarousel.slides.map(
      (s) => `Slide ${s.slideNumber}: ${s.title}\n${s.body}\nVisual: ${s.visualCue}`,
    ),
    '',
    `Caption:\n${data.socialCarousel.caption}`,
    '',
    data.socialCarousel.hashtags.join(' '),
  ].join('\n');

  const fullVideoText = [
    `${data.shortVideoScript.title} (${data.shortVideoScript.durationSeconds} detik · ${data.shortVideoScript.targetPlatforms})`,
    '',
    `HOOK [${data.shortVideoScript.hook.timeframe}]`,
    `VO/Dialog: "${data.shortVideoScript.hook.spokenLine}"`,
    `Visual: ${data.shortVideoScript.hook.visualDirection}`,
    '',
    ...data.shortVideoScript.bodyScenes.flatMap((sc, i) => [
      `BODY ${i + 1} [${sc.timeframe}]`,
      `VO/Dialog: "${sc.spokenLine}"`,
      `Visual: ${sc.visualDirection}`,
      '',
    ]),
    `CTA [${data.shortVideoScript.cta.timeframe}]`,
    `VO/Dialog: "${data.shortVideoScript.cta.spokenLine}"`,
    `Visual: ${data.shortVideoScript.cta.visualDirection}`,
  ].join('\n');

  return (
    <div className="space-y-5">
      {/* Header & Channel Filter */}
      <div className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs text-[#64748B] font-mono">
              Agen 03 · Omnichannel Social &amp; Ad Copywriter
            </div>
            <h3 className="text-xl font-semibold text-[#111827] mt-1 tracking-tight">
              Paket Iklan, Media Sosial &amp; Naskah Video
            </h3>
            <p className="text-xs text-[#64748B] mt-1 tabular-nums">
              {data.googleAds.length} Google Search Ads · {data.socialCarousel.slides.length} slide carousel · {data.directMessages.length} WA/Email · 1 naskah video {data.shortVideoScript.durationSeconds} detik
            </p>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#E2E7EE] text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Ulangi</span>
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-[#EEF2F6] overflow-x-auto thin-scroll">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E9EEF4]">
            {[
              { id: 'all' as ChannelFilter, label: 'Semua Kanal' },
              { id: 'google' as ChannelFilter, label: 'Google Search Ads' },
              { id: 'carousel' as ChannelFilter, label: 'Carousel Edukasi' },
              { id: 'direct' as ChannelFilter, label: 'WA & Email' },
              { id: 'video' as ChannelFilter, label: 'Video Pendek' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === item.id
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#475569] hover:text-[#111827]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* A. Google Search Ads */}
      {show('google') && (
        <section className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EEF2F6]">
            <div>
              <h4 className="text-base font-semibold text-[#111827]">
                Google Search Ads (3 Variasi)
              </h4>
              <p className="text-xs text-[#64748B] mt-0.5">
                Format headline &amp; description disesuaikan dengan search intent aktif.
              </p>
            </div>
            <CopyButton
              text={data.googleAds
                .map(
                  (a, i) =>
                    `Variasi ${i + 1} (${a.label})\nHeadlines: ${a.headlines.join(' | ')}\nDescriptions: ${a.descriptions.join(' / ')}`,
                )
                .join('\n\n')}
              label="Salin Semua Ads"
              size="xs"
            />
          </div>

          <div className="divide-y divide-[#EEF2F6]">
            {data.googleAds.map((ad, idx) => {
              const adText = `Headlines:\n${ad.headlines.map((h) => `- ${h}`).join('\n')}\nDescriptions:\n${ad.descriptions.map((d) => `- ${d}`).join('\n')}`;
              return (
                <div key={idx} className="py-5 first:pt-4 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#111827]">{ad.label}</span>
                      <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                      <span className="text-[#64748B]">Intent: {ad.targetIntent}</span>
                    </div>
                    <CopyButton text={adText} size="xs" />
                  </div>
                  {/* Authentic Search Ad preview */}
                  <div className="rounded-lg bg-[#F8FAFC] p-4 max-w-2xl">
                    <div className="text-[11px] text-[#475569] mb-1">
                      <span className="font-semibold text-[#111827]">Bersponsor</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="font-mono">domainanda.co.id/{ad.displayPath.replace(/^\/+/, '')}</span>
                    </div>
                    <div className="text-[16px] font-medium text-[#1D4ED8] leading-snug">
                      {ad.headlines.join(' | ')}
                    </div>
                    <p className="text-[13px] text-[#334155] mt-1 leading-relaxed">
                      {ad.descriptions.join(' ')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* B. Social Carousel */}
      {show('carousel') && (
        <section className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF2F6]">
            <div>
              <div className="text-xs text-[#64748B]">{data.socialCarousel.platform}</div>
              <h4 className="text-base font-semibold text-[#111827] mt-0.5">
                {data.socialCarousel.hookTitle}
              </h4>
            </div>
            <CopyButton text={fullCarouselText} label="Salin Carousel & Caption" size="xs" />
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data.socialCarousel.slides.map((slide) => (
              <div
                key={slide.slideNumber}
                className="rounded-lg bg-[#F8FAFC] p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono text-[11px] font-medium text-[#64748B] tabular-nums mb-1.5">
                    Slide {String(slide.slideNumber).padStart(2, '0')}
                  </div>
                  <h5 className="text-sm font-semibold text-[#111827] leading-snug">
                    {slide.title}
                  </h5>
                  <p className="text-[13px] text-[#334155] mt-2 leading-relaxed">
                    {slide.body}
                  </p>
                </div>
                <p className="mt-3 pt-2.5 border-t border-[#E2E7EE] text-[11px] text-[#64748B]">
                  Visual: {slide.visualCue}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-[#EEF2F6]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[#1E293B]">Caption Pendamping</span>
              <CopyButton
                text={`${data.socialCarousel.caption}\n\n${data.socialCarousel.hashtags.join(' ')}`}
                label="Salin Caption"
                size="xs"
              />
            </div>
            <p className="text-sm text-[#334155] whitespace-pre-line leading-relaxed max-w-[72ch]">
              {data.socialCarousel.caption}
            </p>
            <p className="mt-2 text-xs font-medium text-[#1D4ED8]">
              {data.socialCarousel.hashtags.join(' ')}
            </p>
          </div>
        </section>
      )}

      {/* C. WhatsApp Broadcast & Email Marketing */}
      {show('direct') && (
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {data.directMessages.map((dm, idx) => {
            const dmText = `${dm.channel === 'Email Marketing' ? `Subjek: ${dm.subjectOrOpener}\n\n` : `${dm.subjectOrOpener}\n\n`}${dm.body}\n\nCTA: ${dm.ctaText}`;
            return (
              <div
                key={idx}
                className="bg-white border border-[#E2E7EE] rounded-xl p-5 sm:p-6 flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EEF2F6]">
                  <div>
                    <div className="text-xs text-[#64748B]">{dm.channel}</div>
                    <h4 className="text-sm font-semibold text-[#111827] mt-0.5">{dm.label}</h4>
                  </div>
                  <CopyButton text={dmText} size="xs" />
                </div>

                <div className="mt-4 flex-1">
                  <div className="text-xs text-[#64748B] mb-1">
                    {dm.channel === 'Email Marketing' ? 'Subject Line' : 'Kalimat Pembuka'}
                  </div>
                  <div className="text-sm font-semibold text-[#111827] mb-3">
                    {dm.subjectOrOpener}
                  </div>
                  <p className="text-sm text-[#334155] whitespace-pre-line leading-relaxed">
                    {dm.body}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EEF2F6] text-xs text-[#475569]">
                  <span className="font-semibold text-[#111827]">CTA: </span>
                  {dm.ctaText}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* D. Short Video Script */}
      {show('video') && (
        <section className="bg-white border border-[#E2E7EE] rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 border-b border-[#EEF2F6]">
            <div>
              <div className="text-xs text-[#64748B] tabular-nums">
                Naskah Video Pendek · {data.shortVideoScript.durationSeconds} detik · {data.shortVideoScript.targetPlatforms}
              </div>
              <h4 className="text-base font-semibold text-[#111827] mt-0.5">
                {data.shortVideoScript.title}
              </h4>
            </div>
            <CopyButton text={fullVideoText} label="Salin Naskah Video" size="xs" />
          </div>

          <div className="overflow-x-auto thin-scroll">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E7EE] text-[12px] font-semibold text-[#475569]">
                  <th className="py-2.5 px-5 w-28">Bagian</th>
                  <th className="py-2.5 px-4 w-28">Durasi</th>
                  <th className="py-2.5 px-4">Dialog / Voice Over</th>
                  <th className="py-2.5 px-5">Arahan Visual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-sm align-top">
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-[#1D4ED8] whitespace-nowrap">Hook</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                    {data.shortVideoScript.hook.timeframe}
                  </td>
                  <td className="py-3.5 px-4 text-[#111827] leading-relaxed">
                    “{data.shortVideoScript.hook.spokenLine}”
                  </td>
                  <td className="py-3.5 px-5 text-xs text-[#475569] leading-relaxed">
                    {data.shortVideoScript.hook.visualDirection}
                  </td>
                </tr>
                {data.shortVideoScript.bodyScenes.map((sc, idx) => (
                  <tr key={idx}>
                    <td className="py-3.5 px-5 font-medium text-[#111827] whitespace-nowrap">
                      Body {idx + 1}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                      {sc.timeframe}
                    </td>
                    <td className="py-3.5 px-4 text-[#334155] leading-relaxed">
                      “{sc.spokenLine}”
                    </td>
                    <td className="py-3.5 px-5 text-xs text-[#475569] leading-relaxed">
                      {sc.visualDirection}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#F8FAFC]">
                  <td className="py-3.5 px-5 font-semibold text-[#15803D] whitespace-nowrap">CTA</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                    {data.shortVideoScript.cta.timeframe}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#111827] leading-relaxed">
                    “{data.shortVideoScript.cta.spokenLine}”
                  </td>
                  <td className="py-3.5 px-5 text-xs text-[#475569] leading-relaxed">
                    {data.shortVideoScript.cta.visualDirection}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
