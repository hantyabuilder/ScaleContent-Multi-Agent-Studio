import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-helium';

let cachedClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error('GEMINI_API_KEY belum dikonfigurasi. Silakan periksa panel Settings > Secrets.');
    (err as Error & { statusCode?: number }).statusCode = 500;
    throw err;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export interface JsonCallParams {
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
}

function isTransientError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const msg = String((error as { message?: unknown }).message ?? '').toLowerCase();
  const status = Number((error as { status?: unknown; statusCode?: unknown }).status ?? (error as { statusCode?: unknown }).statusCode ?? 0);
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) return true;
  return (
    msg.includes('overloaded') ||
    msg.includes('temporarily unavailable') ||
    msg.includes('timeout') ||
    msg.includes('econnreset') ||
    msg.includes('rate limit')
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractCleanJson(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

export async function runStructuredAgent<T>(params: JsonCallParams): Promise<T> {
  const ai = getClient();
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: params.input,
        system_instruction: params.systemInstruction,
        generation_config: params.thinkingLevel
          ? { thinking_level: params.thinkingLevel }
          : undefined,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: params.schema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error('Model tidak mengembalikan output teks.');
      }
      const cleaned = extractCleanJson(raw);
      return JSON.parse(cleaned) as T;
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts && isTransientError(error)) {
        await sleep(1000 * attempt);
        continue;
      }
      throw error;
    }
  }

  throw lastError;
}

export function formatGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage =
    error instanceof Error ? error.message : 'Terjadi kesalahan saat menghubungi Gemini API.';
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('api key')) {
    return {
      status: 403,
      message: 'API key Gemini tidak valid atau belum diatur. Silakan periksa panel Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Kuota Gemini API sedang penuh (rate limit). Tunggu beberapa saat lalu coba ulangi tahap ini.',
    };
  }
  if (lower.includes('json')) {
    return {
      status: 502,
      message: 'Format respons dari agen AI tidak valid. Silakan jalankan ulang tahap ini.',
    };
  }
  const explicitStatus = Number((error as { statusCode?: unknown; status?: unknown })?.statusCode ?? (error as { status?: unknown })?.status ?? 500);
  const status = explicitStatus >= 400 && explicitStatus <= 599 ? explicitStatus : 500;
  return { status, message: rawMessage };
}
