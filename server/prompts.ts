import type {
  CampaignBrief,
  CopywriterOutput,
  StrategistOutput,
  VisualDirectorOutput,
  WriterOutput,
} from '../src/types';

function formatBriefBlock(brief: CampaignBrief): string {
  return [
    `Topik / Produk / Jasa: ${brief.topic}`,
    `Target Audiens Spesifik: ${brief.targetAudience}`,
    `Tujuan Kampanye: ${brief.goal}`,
    `Gaya Bahasa / Brand Voice: ${brief.brandVoice}`,
    `Catatan Produk / Keunggulan Unik: ${brief.productNotes || 'Tidak ada catatan tambahan.'}`,
  ].join('\n');
}

export const strategistSchema = {
  type: 'object',
  properties: {
    campaignSummary: { type: 'string' },
    primarySearchIntent: { type: 'string' },
    searchIntentRationale: { type: 'string' },
    coreMessageAngle: { type: 'string' },
    alternativeAngles: { type: 'array', items: { type: 'string' } },
    keywords: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          keyword: { type: 'string' },
          type: { type: 'string', enum: ['Utama', 'Long-tail'] },
          intent: { type: 'string' },
          priority: { type: 'string', enum: ['Tinggi', 'Sedang'] },
          contentAngle: { type: 'string' },
        },
        required: ['keyword', 'type', 'intent', 'priority', 'contentAngle'],
      },
    },
    painPoints: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          urgency: { type: 'string', enum: ['Tinggi', 'Sedang'] },
        },
        required: ['title', 'description', 'urgency'],
      },
    },
    recommendedCta: { type: 'string' },
  },
  required: [
    'campaignSummary',
    'primarySearchIntent',
    'searchIntentRationale',
    'coreMessageAngle',
    'alternativeAngles',
    'keywords',
    'painPoints',
    'recommendedCta',
  ],
};

export function buildStrategistInput(brief: CampaignBrief) {
  return {
    systemInstruction: `Anda adalah Agen 1: Market & SEO Strategist senior berbahasa Indonesia.
Tugas Anda:
- Menganalisis topik kampanye, target audiens, tujuan kampanye, dan brand voice secara tajam dan praktis.
- Tentukan primarySearchIntent (misalnya Informational, Commercial Investigation, Transactional, atau kombinasi terfokus) dan alasannya.
- Buat minimal 7 kata kunci dengan intent tinggi (campuran kata kunci "Utama" dan "Long-tail" dalam Bahasa Indonesia yang realistis dicari audiens target).
- Rumuskan 1 sudut pandang pesan utama (coreMessageAngle) yang paling persuasif dan 3 alternativeAngles untuk variasi pengujian.
- Identifikasi 4 pain points paling mendesak yang dialami target audiens beserta urgency.
- Rekomendasikan 1 CTA utama yang selaras dengan tujuan kampanye.
Gunakan Bahasa Indonesia yang tajam, konkret, bebas basa-basi klise. Jangan mengarang angka volume pencarian palsu.`,
    input: `Susun dokumen Strategi Konten & Peta Kata Kunci untuk brief kampanye berikut:\n\n${formatBriefBlock(brief)}`,
  };
}

export const writerSchema = {
  type: 'object',
  properties: {
    seoTitle: { type: 'string' },
    metaDescription: { type: 'string' },
    urlSlug: { type: 'string' },
    estimatedReadMinutes: { type: 'integer' },
    targetKeywordsUsed: { type: 'array', items: { type: 'string' } },
    outline: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string' },
          subheadings: { type: 'array', items: { type: 'string' } },
          keyTakeaway: { type: 'string' },
        },
        required: ['heading', 'subheadings', 'keyTakeaway'],
      },
    },
    articleMarkdown: { type: 'string' },
  },
  required: [
    'seoTitle',
    'metaDescription',
    'urlSlug',
    'estimatedReadMinutes',
    'targetKeywordsUsed',
    'outline',
    'articleMarkdown',
  ],
};

export function buildWriterInput(brief: CampaignBrief, strategist: StrategistOutput) {
  const kwList = strategist.keywords.map((k) => `- ${k.keyword} (${k.type}, ${k.intent})`).join('\n');
  const painList = strategist.painPoints.map((p) => `- ${p.title}: ${p.description}`).join('\n');
  return {
    systemInstruction: `Anda adalah Agen 2: Long-Form & SEO Content Writer senior berbahasa Indonesia.
Tugas Anda:
- Berdasarkan brief dan peta strategi dari Agen 1, susun kerangka artikel (outline) yang logis serta draf artikel pilar SEO yang mendalam, mudah dipindai, dan benar-benar bermanfaat.
- Wajib menulis articleMarkdown dalam format Markdown yang bersih menggunakan # untuk H1 (1 kali di awal), ## untuk H2, ### untuk H3, daftar poin (-), teks **tebal** secukupnya, dan paragraf pendek (2–4 kalimat).
- Sisipkan kata kunci utama dan long-tail secara natural (tanpa keyword stuffing).
- Target panjang artikel sekitar 900–1300 kata yang padat substansi, menyertakan contoh nyata/skenario aplikatif untuk audiens Indonesia, dan menutup dengan Call-to-Action (CTA) yang natural sesuai tujuan kampanye dan brand voice.
- metaDescription maksimal 155 karakter, urlSlug huruf kecil dipisahkan tanda hubung.
- Hindari bahasa klise AI seperti "Di era digital yang serba cepat ini", "Solusi komprehensif", atau "Transformasi revolusioner".`,
    input: `Brief Kampanye:\n${formatBriefBlock(brief)}\n\nHasil Agen 1 (Strategi & Keyword):\nRingkasan: ${strategist.campaignSummary}\nSearch Intent: ${strategist.primarySearchIntent}\nAngle Utama: ${strategist.coreMessageAngle}\nCTA Rekomendasi: ${strategist.recommendedCta}\n\nDaftar Kata Kunci:\n${kwList}\n\nPain Points Audiens:\n${painList}\n\nTulis outline dan artikel pilar SEO lengkap.`,
  };
}

export const copywriterSchema = {
  type: 'object',
  properties: {
    googleAds: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          headlines: { type: 'array', items: { type: 'string' } },
          descriptions: { type: 'array', items: { type: 'string' } },
          displayPath: { type: 'string' },
          targetIntent: { type: 'string' },
        },
        required: ['label', 'headlines', 'descriptions', 'displayPath', 'targetIntent'],
      },
    },
    socialCarousel: {
      type: 'object',
      properties: {
        platform: { type: 'string' },
        hookTitle: { type: 'string' },
        slides: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              slideNumber: { type: 'integer' },
              title: { type: 'string' },
              body: { type: 'string' },
              visualCue: { type: 'string' },
            },
            required: ['slideNumber', 'title', 'body', 'visualCue'],
          },
        },
        caption: { type: 'string' },
        hashtags: { type: 'array', items: { type: 'string' } },
      },
      required: ['platform', 'hookTitle', 'slides', 'caption', 'hashtags'],
    },
    directMessages: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          channel: { type: 'string', enum: ['WhatsApp Broadcast', 'Email Marketing'] },
          subjectOrOpener: { type: 'string' },
          body: { type: 'string' },
          ctaText: { type: 'string' },
        },
        required: ['label', 'channel', 'subjectOrOpener', 'body', 'ctaText'],
      },
    },
    shortVideoScript: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        durationSeconds: { type: 'integer' },
        targetPlatforms: { type: 'string' },
        hook: {
          type: 'object',
          properties: {
            timeframe: { type: 'string' },
            spokenLine: { type: 'string' },
            visualDirection: { type: 'string' },
          },
          required: ['timeframe', 'spokenLine', 'visualDirection'],
        },
        bodyScenes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              timeframe: { type: 'string' },
              spokenLine: { type: 'string' },
              visualDirection: { type: 'string' },
            },
            required: ['timeframe', 'spokenLine', 'visualDirection'],
          },
        },
        cta: {
          type: 'object',
          properties: {
            timeframe: { type: 'string' },
            spokenLine: { type: 'string' },
            visualDirection: { type: 'string' },
          },
          required: ['timeframe', 'spokenLine', 'visualDirection'],
        },
      },
      required: ['title', 'durationSeconds', 'targetPlatforms', 'hook', 'bodyScenes', 'cta'],
    },
  },
  required: ['googleAds', 'socialCarousel', 'directMessages', 'shortVideoScript'],
};

export function buildCopywriterInput(
  brief: CampaignBrief,
  strategist: StrategistOutput,
  writer: WriterOutput,
) {
  const topKeywords = strategist.keywords.slice(0, 6).map((k) => k.keyword).join(', ');
  const keySections = writer.outline.map((s) => s.heading).join(' | ');
  return {
    systemInstruction: `Anda adalah Agen 3: Omnichannel Social & Ad Copywriter senior berbahasa Indonesia.
Tugas Anda mengubah inti pesan dari Agen 1 dan Agen 2 menjadi paket aset copywriting siap pakai:
1. googleAds: TEPAT 3 variasi iklan Google Search Ads dengan angle berbeda. Tiap variasi memiliki 3 headline tajam (maks ~30 karakter per headline bila memungkinkan), 2 description persuasif (maks ~90 karakter), displayPath pendek (tanpa spasi), dan targetIntent.
2. socialCarousel: 1 utas/carousel edukasi untuk LinkedIn / Instagram berisi 6 slide runtut (Hook, Masalah, Insight/Solusi, Bukti/Langkah, Rangkuman, CTA), lengkap dengan visualCue, caption siap unggah, dan 5 hashtag relevan.
3. directMessages: TEPAT 2 variasi copy persuasif (1 dengan channel "WhatsApp Broadcast" yang singkat dan ramah dibaca di layar HP, dan 1 dengan channel "Email Marketing" yang terstruktur dengan subject line menarik).
4. shortVideoScript: 1 naskah video pendek 30–60 detik untuk TikTok/Reels/Shorts dengan hook (0–3 detik), 3 bodyScenes runtut, dan cta penutup beserta spokenLine dan visualDirection yang praktis difilmkan.
Pastikan seluruh copy konsisten dengan gaya bahasa merek (Brand Voice) dan bebas kalimat klise kaku.`,
    input: `Brief Kampanye:\n${formatBriefBlock(brief)}\n\nInti Pesan Agen 1:\nAngle Utama: ${strategist.coreMessageAngle}\nKeyword Prioritas: ${topKeywords}\nCTA: ${strategist.recommendedCta}\n\nKonteks Artikel Pilar Agen 2:\nJudul SEO: ${writer.seoTitle}\nStruktur Utama: ${keySections}\nRingkasan Meta: ${writer.metaDescription}\n\nProduksi paket aset omnichannel lengkap.`,
  };
}

export const visualSchema = {
  type: 'object',
  properties: {
    creativeDirectionSummary: { type: 'string' },
    concepts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          assetName: { type: 'string' },
          placement: { type: 'string' },
          aspectRatio: { type: 'string' },
          artStyle: { type: 'string' },
          colorPalette: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                hex: { type: 'string' },
              },
              required: ['name', 'hex'],
            },
          },
          bannerHeadline: { type: 'string' },
          bannerSubtext: { type: 'string' },
          compositionNotes: { type: 'string' },
          imagePrompt: { type: 'string' },
        },
        required: [
          'id',
          'assetName',
          'placement',
          'aspectRatio',
          'artStyle',
          'colorPalette',
          'bannerHeadline',
          'bannerSubtext',
          'compositionNotes',
          'imagePrompt',
        ],
      },
    },
  },
  required: ['creativeDirectionSummary', 'concepts'],
};

export function buildVisualInput(
  brief: CampaignBrief,
  strategist: StrategistOutput,
  writer: WriterOutput,
  copywriter: CopywriterOutput,
) {
  return {
    systemInstruction: `Anda adalah Agen 4: Visual & Creative Director senior.
Tugas Anda merancang arah kreatif dan TEPAT 3 konsep aset visual yang selaras dengan topik, target audiens, artikel pilar, dan kampanye media sosial:
- Konsep 1: Hero Banner Artikel Pilar (aspectRatio "16:9")
- Konsep 2: Cover & Visual Utama Carousel LinkedIn/Instagram (aspectRatio "4:5")
- Konsep 3: Creative Visual Iklan / Thumbnail Video Pendek (aspectRatio "9:16" atau "1:1")

Untuk setiap konsep:
- Penjelasan creativeDirectionSummary, assetName, placement, artStyle, bannerHeadline, bannerSubtext, dan compositionNotes ditulis dalam Bahasa Indonesia.
- colorPalette berisi 4 warna harmonis dengan nama warna dan kode hex valid (#RRGGBB). Hindari palet neon klise ungu-cyan.
- imagePrompt ditulis dalam Bahasa Inggris yang sangat mendetail (subjek, pencahayaan, sudut kamera, tekstur, kedalaman ruang, mood, komposisi warna, dan ruang negatif untuk headline teks) agar langsung optimal dipakai di Imagen / Nano Banana.`,
    input: `Brief Kampanye:\n${formatBriefBlock(brief)}\n\nAngle Utama: ${strategist.coreMessageAngle}\nJudul Artikel Pilar: ${writer.seoTitle}\nHook Carousel: ${copywriter.socialCarousel.hookTitle}\nJudul Video Pendek: ${copywriter.shortVideoScript.title}\n\nRancang 3 konsep visual dan prompt AI image generator siap pakai.`,
  };
}

export const editorSchema = {
  type: 'object',
  properties: {
    readinessScore: { type: 'integer' },
    scoreBreakdown: {
      type: 'object',
      properties: {
        brandVoiceConsistency: { type: 'integer' },
        conversionStrength: { type: 'integer' },
        seoCompleteness: { type: 'integer' },
        naturalnessAndClarity: { type: 'integer' },
      },
      required: [
        'brandVoiceConsistency',
        'conversionStrength',
        'seoCompleteness',
        'naturalnessAndClarity',
      ],
    },
    verdictLabel: { type: 'string' },
    executiveSummary: { type: 'string' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          channel: { type: 'string' },
          severity: { type: 'string', enum: ['Baik', 'Perlu Penajaman', 'Kritis'] },
          issue: { type: 'string' },
          recommendation: { type: 'string' },
        },
        required: ['channel', 'severity', 'issue', 'recommendation'],
      },
    },
    clicheWordsRemoved: { type: 'array', items: { type: 'string' } },
    beforeAfterRevisions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          channel: { type: 'string' },
          before: { type: 'string' },
          after: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['channel', 'before', 'after', 'reason'],
      },
    },
    finalAlignedPack: {
      type: 'object',
      properties: {
        finalHeadline: { type: 'string' },
        finalValueProposition: { type: 'string' },
        finalPrimaryCta: { type: 'string' },
        finalSocialHook: { type: 'string' },
        launchChecklist: { type: 'array', items: { type: 'string' } },
      },
      required: [
        'finalHeadline',
        'finalValueProposition',
        'finalPrimaryCta',
        'finalSocialHook',
        'launchChecklist',
      ],
    },
  },
  required: [
    'readinessScore',
    'scoreBreakdown',
    'verdictLabel',
    'executiveSummary',
    'findings',
    'clicheWordsRemoved',
    'beforeAfterRevisions',
    'finalAlignedPack',
  ],
};

export function buildEditorInput(
  brief: CampaignBrief,
  writer: WriterOutput,
  copywriter: CopywriterOutput,
  visual: VisualDirectorOutput,
) {
  const articlePreview = writer.articleMarkdown.slice(0, 1800);
  const adsSummary = copywriter.googleAds
    .map((a) => `${a.label}: [${a.headlines.join(' | ')}] — ${a.descriptions.join(' ')}`)
    .join('\n');
  const dmSummary = copywriter.directMessages
    .map((d) => `${d.channel} (${d.label}): ${d.subjectOrOpener}\n${d.body.slice(0, 320)}`)
    .join('\n\n');
  const visualSummary = visual.concepts
    .map((v) => `${v.assetName} (${v.aspectRatio}): Headline "${v.bannerHeadline}"`)
    .join('\n');

  return {
    systemInstruction: `Anda adalah Agen 5: Brand Voice & Conversion Editor senior berbahasa Indonesia.
Tugas Anda mengaudit seluruh output dari Agen 2, 3, dan 4 secara jujur, kritis, dan konstruktif:
- Berikan readinessScore (integer 0–100) yang realistis dan objektif berdasarkan kualitas aktual draf. Jangan selalu memberi nilai sempurna; tunjukkan ruang perbaikan nyata.
- Isi scoreBreakdown untuk 4 aspek: brandVoiceConsistency, conversionStrength, seoCompleteness, naturalnessAndClarity (masing-masing integer 0–100).
- Berikan verdictLabel singkat (mis. "Siap Tayang dengan Revisi Minor", "Siap Luncur", atau "Perlu Penajaman CTA").
- Berikan 4–5 findings spesifik lintas kanal (Artikel Pilar, Google Ads, Carousel Sosmed, WA/Email, Video Pendek, atau Konsep Visual).
- Daftar clicheWordsRemoved berisi frasa klise/kaku yang terdeteksi atau disarankan untuk dihindari.
- Berikan 3 beforeAfterRevisions nyata: kutip kalimat aktual dari draf agen sebelumnya lalu tulis versi revisi yang jauh lebih tajam, natural, dan tinggi konversi.
- Lengkapi finalAlignedPack dengan headline final, value proposition final, CTA utama final, hook sosmed final, dan 5 item launchChecklist praktis.`,
    input: `Brief Kampanye:\n${formatBriefBlock(brief)}\n\n=== Sampel Agen 2 (Artikel Pilar) ===\nJudul SEO: ${writer.seoTitle}\nMeta: ${writer.metaDescription}\nPotongan Artikel:\n${articlePreview}\n\n=== Agen 3 (Multi-Kanal) ===\nGoogle Ads:\n${adsSummary}\n\nHook Carousel: ${copywriter.socialCarousel.hookTitle}\nCaption: ${copywriter.socialCarousel.caption.slice(0, 400)}\n\nWA/Email:\n${dmSummary}\n\nHook Video: ${copywriter.shortVideoScript.hook.spokenLine}\nCTA Video: ${copywriter.shortVideoScript.cta.spokenLine}\n\n=== Agen 4 (Konsep Visual) ===\n${visualSummary}\n\nLakukan audit kualitas merek & optimasi konversi secara menyeluruh.`,
  };
}
