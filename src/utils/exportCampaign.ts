import type { CampaignBrief, PipelineOutputs } from '../types';

export function buildCampaignExportText(
  brief: CampaignBrief,
  outputs: PipelineOutputs,
  format: 'md' | 'txt',
): string {
  const h1 = format === 'md' ? '# ' : '';
  const h2 = format === 'md' ? '## ' : '';
  const h3 = format === 'md' ? '### ' : '';
  const sep = format === 'md' ? '\n---\n' : '\n==================================================\n';
  const bullet = (s: string) => `- ${s}`;

  const sections: string[] = [];

  sections.push(
    [
      `${h1}ScaleContent Multi-Agent Studio — Paket Kampanye Lengkap`,
      `Topik / Produk: ${brief.topic}`,
      `Target Audiens: ${brief.targetAudience}`,
      `Tujuan Kampanye: ${brief.goal}`,
      `Brand Voice: ${brief.brandVoice}`,
      brief.productNotes ? `Catatan Produk / USP: ${brief.productNotes}` : '',
      `Tanggal Ekspor: ${new Date().toLocaleString('id-ID')}`,
    ]
      .filter(Boolean)
      .join('\n'),
  );

  if (outputs.strategist) {
    const s = outputs.strategist;
    sections.push(
      [
        `${h2}01. Strategi Pasar & Peta Kata Kunci (Agen 1)`,
        `${s.campaignSummary}`,
        '',
        `${h3}Search Intent Utama: ${s.primarySearchIntent}`,
        s.searchIntentRationale,
        '',
        `${h3}Angle Pesan Utama`,
        s.coreMessageAngle,
        '',
        `${h3}Alternatif Angle`,
        ...s.alternativeAngles.map(bullet),
        '',
        `${h3}Peta Kata Kunci Prioritas`,
        ...s.keywords.map(
          (k) => `- ${k.keyword} | ${k.type} | Intent: ${k.intent} | Prioritas: ${k.priority} | Angle: ${k.contentAngle}`,
        ),
        '',
        `${h3}Pain Points Audiens`,
        ...s.painPoints.map((p) => `- ${p.title} (${p.urgency}): ${p.description}`),
        '',
        `${h3}Rekomendasi CTA Utama`,
        s.recommendedCta,
      ].join('\n'),
    );
  }

  if (outputs.writer) {
    const w = outputs.writer;
    sections.push(
      [
        `${h2}02. Artikel Pilar SEO (Agen 2)`,
        `Judul SEO: ${w.seoTitle}`,
        `Meta Description: ${w.metaDescription}`,
        `Slug URL: /${w.urlSlug}`,
        `Estimasi Waktu Baca: ${w.estimatedReadMinutes} menit`,
        `Kata Kunci Digunakan: ${w.targetKeywordsUsed.join(', ')}`,
        '',
        `${h3}Outline Artikel`,
        ...w.outline.flatMap((o) => [
          `- ${o.heading} (Inti: ${o.keyTakeaway})`,
          ...o.subheadings.map((sub) => `  - ${sub}`),
        ]),
        '',
        `${h3}Draf Artikel Pilar Lengkap`,
        w.articleMarkdown,
      ].join('\n'),
    );
  }

  if (outputs.copywriter) {
    const c = outputs.copywriter;
    sections.push(
      [
        `${h2}03. Paket Iklan, Media Sosial & Video (Agen 3)`,
        '',
        `${h3}A. Google Search Ads (3 Variasi)`,
        ...c.googleAds.flatMap((ad, idx) => [
          `${idx + 1}. ${ad.label} (Intent: ${ad.targetIntent}) | Path: /${ad.displayPath}`,
          `   Headlines: ${ad.headlines.join(' | ')}`,
          `   Descriptions: ${ad.descriptions.join(' / ')}`,
          '',
        ]),
        `${h3}B. Carousel / Utas Edukasi (${c.socialCarousel.platform})`,
        `Hook: ${c.socialCarousel.hookTitle}`,
        ...c.socialCarousel.slides.map(
          (sl) => `Slide ${sl.slideNumber}: ${sl.title}\n  ${sl.body}\n  [Visual: ${sl.visualCue}]`,
        ),
        `Caption:\n${c.socialCarousel.caption}`,
        `Hashtags: ${c.socialCarousel.hashtags.join(' ')}`,
        '',
        `${h3}C. WhatsApp Broadcast & Email Marketing`,
        ...c.directMessages.flatMap((dm, idx) => [
          `${idx + 1}. ${dm.channel} — ${dm.label}`,
          `   Pembuka/Subjek: ${dm.subjectOrOpener}`,
          `   Isi:\n${dm.body}`,
          `   CTA: ${dm.ctaText}`,
          '',
        ]),
        `${h3}D. Naskah Video Pendek (${c.shortVideoScript.durationSeconds} detik — ${c.shortVideoScript.targetPlatforms})`,
        `Judul: ${c.shortVideoScript.title}`,
        `- Hook [${c.shortVideoScript.hook.timeframe}]: "${c.shortVideoScript.hook.spokenLine}" | Visual: ${c.shortVideoScript.hook.visualDirection}`,
        ...c.shortVideoScript.bodyScenes.map(
          (sc, i) => `- Body ${i + 1} [${sc.timeframe}]: "${sc.spokenLine}" | Visual: ${sc.visualDirection}`,
        ),
        `- CTA [${c.shortVideoScript.cta.timeframe}]: "${c.shortVideoScript.cta.spokenLine}" | Visual: ${c.shortVideoScript.cta.visualDirection}`,
      ].join('\n'),
    );
  }

  if (outputs.visual) {
    const v = outputs.visual;
    sections.push(
      [
        `${h2}04. Konsep Visual & Prompt Gambar AI (Agen 4)`,
        v.creativeDirectionSummary,
        '',
        ...v.concepts.flatMap((concept, idx) => [
          `${h3}Konsep ${idx + 1}: ${concept.assetName} (${concept.aspectRatio})`,
          `Penempatan: ${concept.placement}`,
          `Gaya Visual: ${concept.artStyle}`,
          `Palet Warna: ${concept.colorPalette.map((p) => `${p.name} (${p.hex})`).join(', ')}`,
          `Headline Banner: "${concept.bannerHeadline}"`,
          `Subteks: ${concept.bannerSubtext}`,
          `Catatan Komposisi: ${concept.compositionNotes}`,
          `Prompt AI Image Generator (Imagen / Nano Banana):`,
          concept.imagePrompt,
          '',
        ]),
      ].join('\n'),
    );
  }

  if (outputs.editor) {
    const e = outputs.editor;
    sections.push(
      [
        `${h2}05. Laporan Audit & Skor Konversi (Agen 5)`,
        `Skor Kesiapan Kampanye: ${e.readinessScore}/100 — ${e.verdictLabel}`,
        `Rincian: Brand Voice ${e.scoreBreakdown.brandVoiceConsistency}/100 | Konversi ${e.scoreBreakdown.conversionStrength}/100 | SEO ${e.scoreBreakdown.seoCompleteness}/100 | Keaslian & Kejelasan ${e.scoreBreakdown.naturalnessAndClarity}/100`,
        '',
        e.executiveSummary,
        '',
        `${h3}Temuan & Rekomendasi Perbaikan`,
        ...e.findings.map((f) => `- [${f.severity}] ${f.channel}: ${f.issue} -> ${f.recommendation}`),
        '',
        `${h3}Frasa Klise yang Disarankan Dihapus`,
        e.clicheWordsRemoved.length ? e.clicheWordsRemoved.join(', ') : '-',
        '',
        `${h3}Revisi Sebelum & Sesudah`,
        ...e.beforeAfterRevisions.flatMap((r) => [
          `- ${r.channel}:`,
          `  Sebelum: "${r.before}"`,
          `  Sesudah: "${r.after}"`,
          `  Alasan: ${r.reason}`,
        ]),
        '',
        `${h3}Paket Pesan Final yang Telah Diselaraskan`,
        `Headline Final: ${e.finalAlignedPack.finalHeadline}`,
        `Value Proposition: ${e.finalAlignedPack.finalValueProposition}`,
        `CTA Utama Final: ${e.finalAlignedPack.finalPrimaryCta}`,
        `Hook Sosmed Final: ${e.finalAlignedPack.finalSocialHook}`,
        '',
        `${h3}Checklist Peluncuran`,
        ...e.finalAlignedPack.launchChecklist.map((item) => `[ ] ${item}`),
      ].join('\n'),
    );
  }

  return sections.join(sep);
}

export function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function slugifyFilename(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'kampanye-scalecontent'
  );
}
