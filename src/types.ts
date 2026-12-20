export type CampaignGoal = 'Brand Awareness' | 'Lead Generation' | 'Direct Sales';

export type BrandVoice = 'Profesional B2B' | 'Santai & Persuasif' | 'Edukatif';

export interface CampaignBrief {
  topic: string;
  targetAudience: string;
  goal: CampaignGoal;
  brandVoice: BrandVoice;
  productNotes: string;
}

export type AgentKey = 'strategist' | 'writer' | 'copywriter' | 'visual' | 'editor';

export type AgentStatus = 'idle' | 'running' | 'completed' | 'error';

export interface KeywordItem {
  keyword: string;
  type: 'Utama' | 'Long-tail';
  intent: string;
  priority: 'Tinggi' | 'Sedang';
  contentAngle: string;
}

export interface PainPointItem {
  title: string;
  description: string;
  urgency: 'Tinggi' | 'Sedang';
}

export interface StrategistOutput {
  campaignSummary: string;
  primarySearchIntent: string;
  searchIntentRationale: string;
  coreMessageAngle: string;
  alternativeAngles: string[];
  keywords: KeywordItem[];
  painPoints: PainPointItem[];
  recommendedCta: string;
}

export interface ArticleOutlineSection {
  heading: string;
  subheadings: string[];
  keyTakeaway: string;
}

export interface WriterOutput {
  seoTitle: string;
  metaDescription: string;
  urlSlug: string;
  estimatedReadMinutes: number;
  targetKeywordsUsed: string[];
  outline: ArticleOutlineSection[];
  articleMarkdown: string;
}

export interface GoogleAdVariation {
  label: string;
  headlines: string[];
  descriptions: string[];
  displayPath: string;
  targetIntent: string;
}

export interface CarouselSlide {
  slideNumber: number;
  title: string;
  body: string;
  visualCue: string;
}

export interface SocialCarousel {
  platform: string;
  hookTitle: string;
  slides: CarouselSlide[];
  caption: string;
  hashtags: string[];
}

export interface DirectMessageVariation {
  label: string;
  channel: 'WhatsApp Broadcast' | 'Email Marketing';
  subjectOrOpener: string;
  body: string;
  ctaText: string;
}

export interface ShortVideoScript {
  title: string;
  durationSeconds: number;
  targetPlatforms: string;
  hook: {
    timeframe: string;
    spokenLine: string;
    visualDirection: string;
  };
  bodyScenes: Array<{
    timeframe: string;
    spokenLine: string;
    visualDirection: string;
  }>;
  cta: {
    timeframe: string;
    spokenLine: string;
    visualDirection: string;
  };
}

export interface CopywriterOutput {
  googleAds: GoogleAdVariation[];
  socialCarousel: SocialCarousel;
  directMessages: DirectMessageVariation[];
  shortVideoScript: ShortVideoScript;
}

export interface VisualConcept {
  id: string;
  assetName: string;
  placement: string;
  aspectRatio: string;
  artStyle: string;
  colorPalette: Array<{
    name: string;
    hex: string;
  }>;
  bannerHeadline: string;
  bannerSubtext: string;
  compositionNotes: string;
  imagePrompt: string;
}

export interface VisualDirectorOutput {
  creativeDirectionSummary: string;
  concepts: VisualConcept[];
}

export interface AuditFinding {
  channel: string;
  severity: 'Baik' | 'Perlu Penajaman' | 'Kritis';
  issue: string;
  recommendation: string;
}

export interface BeforeAfterRevision {
  channel: string;
  before: string;
  after: string;
  reason: string;
}

export interface EditorOutput {
  readinessScore: number;
  scoreBreakdown: {
    brandVoiceConsistency: number;
    conversionStrength: number;
    seoCompleteness: number;
    naturalnessAndClarity: number;
  };
  verdictLabel: string;
  executiveSummary: string;
  findings: AuditFinding[];
  clicheWordsRemoved: string[];
  beforeAfterRevisions: BeforeAfterRevision[];
  finalAlignedPack: {
    finalHeadline: string;
    finalValueProposition: string;
    finalPrimaryCta: string;
    finalSocialHook: string;
    launchChecklist: string[];
  };
}

export interface PipelineOutputs {
  strategist: StrategistOutput | null;
  writer: WriterOutput | null;
  copywriter: CopywriterOutput | null;
  visual: VisualDirectorOutput | null;
  editor: EditorOutput | null;
}

export interface AgentStepState {
  status: AgentStatus;
  durationMs: number | null;
  error: string | null;
}

export type PipelineStatusMap = Record<AgentKey, AgentStepState>;

export interface SavedCampaign {
  id: string;
  createdAt: string;
  brief: CampaignBrief;
  outputs: PipelineOutputs;
  readinessScore: number | null;
}

export const AGENT_DEFINITIONS: Array<{
  key: AgentKey;
  number: string;
  tabLabel: string;
  roleTitle: string;
  shortRole: string;
  description: string;
}> = [
  {
    key: 'strategist',
    number: '01',
    tabLabel: 'Strategi & Keyword',
    roleTitle: 'Market & SEO Strategist',
    shortRole: 'Strategi SEO',
    description: 'Search intent, peta kata kunci, angle pesan & pain points audiens.',
  },
  {
    key: 'writer',
    number: '02',
    tabLabel: 'Artikel Pilar SEO',
    roleTitle: 'Long-Form & SEO Writer',
    shortRole: 'Artikel Pilar',
    description: 'Outline terstruktur & draf artikel pilar Markdown lengkap.',
  },
  {
    key: 'copywriter',
    number: '03',
    tabLabel: 'Iklan, Sosmed & Video',
    roleTitle: 'Omnichannel Copywriter',
    shortRole: 'Multi-Kanal',
    description: 'Google Ads, carousel edukasi, WA/email copy & naskah video pendek.',
  },
  {
    key: 'visual',
    number: '04',
    tabLabel: 'Visual & Prompts',
    roleTitle: 'Visual & Creative Director',
    shortRole: 'Arahan Visual',
    description: '3 konsep aset visual, palet warna & prompt Imagen/Nano Banana.',
  },
  {
    key: 'editor',
    number: '05',
    tabLabel: 'Audit & Skor Konversi',
    roleTitle: 'Brand Voice & Conversion Editor',
    shortRole: 'Audit & Editor',
    description: 'Skor kesiapan kampanye, temuan perbaikan & versi final selaras.',
  },
];

export const EXAMPLE_BRIEFS: Array<{ label: string; brief: CampaignBrief }> = [
  {
    label: 'SaaS Akuntansi UMKM',
    brief: {
      topic: 'BukuCepat — Aplikasi Akuntansi & Arus Kas Otomatis untuk UMKM',
      targetAudience: 'Pemilik usaha kuliner, retail, dan agensi kecil (omzet Rp50–500 juta/bulan) di Indonesia yang masih mencatat keuangan di buku tulis atau spreadsheet terpisah.',
      goal: 'Lead Generation',
      brandVoice: 'Santai & Persuasif',
      productNotes: 'Rekonsiliasi bank otomatis dalam 2 menit, kirim tagihan via WhatsApp satu klik, laporan laba rugi real-time, gratis coba 14 hari tanpa kartu kredit.',
    },
  },
  {
    label: 'Platform Keamanan B2B',
    brief: {
      topic: 'SentraGuard — Platform Audit Keamanan Cloud & Kepatuhan Data ISO 27001',
      targetAudience: 'CTO, Head of Engineering, dan IT Manager di perusahaan fintech, healthtech, dan SaaS menengah di Asia Tenggara.',
      goal: 'Direct Sales',
      brandVoice: 'Profesional B2B',
      productNotes: 'Deteksi miskonfigurasi cloud otomatis (AWS, GCP, Azure), laporan kepatuhan siap audit dalam 1 jam, penghematan biaya tim keamanan hingga 40%, dukungan engineer lokal Jakarta.',
    },
  },
  {
    label: 'Klinik Perawatan Kulit',
    brief: {
      topic: 'DermaLoka — Program Perawatan Barrier Kulit Sensitif Berbasis Dokter',
      targetAudience: 'Perempuan dan pria usia 23–38 tahun di kota besar yang mengalami kulit breakout, kemerahan, atau iritasi akibat terlalu sering ganti skincare.',
      goal: 'Brand Awareness',
      brandVoice: 'Edukatif',
      productNotes: 'Analisis kulit menggunakan kamera diagnostik medis, formulasi bebas parfum dan alkohol, konsultasi langsung dengan dokter spesialis kulit (Sp.KK), harga transparan tanpa paket paksa.',
    },
  },
];
