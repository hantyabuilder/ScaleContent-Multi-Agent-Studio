import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { formatGeminiError, runStructuredAgent } from './server/gemini';
import {
  buildCopywriterInput,
  buildEditorInput,
  buildStrategistInput,
  buildVisualInput,
  buildWriterInput,
  copywriterSchema,
  editorSchema,
  strategistSchema,
  visualSchema,
  writerSchema,
} from './server/prompts';
import type {
  CampaignBrief,
  CopywriterOutput,
  EditorOutput,
  StrategistOutput,
  VisualDirectorOutput,
  WriterOutput,
} from './src/types';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

function validateBrief(raw: unknown): CampaignBrief | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const topic = typeof obj.topic === 'string' ? obj.topic.trim() : '';
  const targetAudience = typeof obj.targetAudience === 'string' ? obj.targetAudience.trim() : '';
  const goal = typeof obj.goal === 'string' ? obj.goal.trim() : '';
  const brandVoice = typeof obj.brandVoice === 'string' ? obj.brandVoice.trim() : '';
  const productNotes = typeof obj.productNotes === 'string' ? obj.productNotes.trim() : '';

  if (!topic || !targetAudience) return null;
  return {
    topic: topic.slice(0, 400),
    targetAudience: targetAudience.slice(0, 600),
    goal: (goal || 'Lead Generation') as CampaignBrief['goal'],
    brandVoice: (brandVoice || 'Santai & Persuasif') as CampaignBrief['brandVoice'],
    productNotes: productNotes.slice(0, 1200),
  };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/agents/strategist', async (req: Request, res: Response) => {
  try {
    const brief = validateBrief(req.body?.brief);
    if (!brief) {
      res.status(400).json({ error: 'Topik kampanye dan target audiens wajib diisi.' });
      return;
    }
    const { systemInstruction, input } = buildStrategistInput(brief);
    const data = await runStructuredAgent<StrategistOutput>({
      systemInstruction,
      input,
      schema: strategistSchema,
      thinkingLevel: 'low',
    });
    res.json({ data });
  } catch (error) {
    const { status, message } = formatGeminiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/agents/writer', async (req: Request, res: Response) => {
  try {
    const brief = validateBrief(req.body?.brief);
    const strategist = req.body?.strategist as StrategistOutput | undefined;
    if (!brief || !strategist) {
      res.status(400).json({ error: 'Data brief dan hasil Agen 1 diperlukan untuk Agen 2.' });
      return;
    }
    const { systemInstruction, input } = buildWriterInput(brief, strategist);
    const data = await runStructuredAgent<WriterOutput>({
      systemInstruction,
      input,
      schema: writerSchema,
      thinkingLevel: 'medium',
    });
    res.json({ data });
  } catch (error) {
    const { status, message } = formatGeminiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/agents/copywriter', async (req: Request, res: Response) => {
  try {
    const brief = validateBrief(req.body?.brief);
    const strategist = req.body?.strategist as StrategistOutput | undefined;
    const writer = req.body?.writer as WriterOutput | undefined;
    if (!brief || !strategist || !writer) {
      res.status(400).json({ error: 'Data brief, Agen 1, dan Agen 2 diperlukan untuk Agen 3.' });
      return;
    }
    const { systemInstruction, input } = buildCopywriterInput(brief, strategist, writer);
    const data = await runStructuredAgent<CopywriterOutput>({
      systemInstruction,
      input,
      schema: copywriterSchema,
      thinkingLevel: 'low',
    });
    res.json({ data });
  } catch (error) {
    const { status, message } = formatGeminiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/agents/visual', async (req: Request, res: Response) => {
  try {
    const brief = validateBrief(req.body?.brief);
    const strategist = req.body?.strategist as StrategistOutput | undefined;
    const writer = req.body?.writer as WriterOutput | undefined;
    const copywriter = req.body?.copywriter as CopywriterOutput | undefined;
    if (!brief || !strategist || !writer || !copywriter) {
      res.status(400).json({ error: 'Data brief dan hasil Agen 1–3 diperlukan untuk Agen 4.' });
      return;
    }
    const { systemInstruction, input } = buildVisualInput(brief, strategist, writer, copywriter);
    const data = await runStructuredAgent<VisualDirectorOutput>({
      systemInstruction,
      input,
      schema: visualSchema,
      thinkingLevel: 'low',
    });
    res.json({ data });
  } catch (error) {
    const { status, message } = formatGeminiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/agents/editor', async (req: Request, res: Response) => {
  try {
    const brief = validateBrief(req.body?.brief);
    const writer = req.body?.writer as WriterOutput | undefined;
    const copywriter = req.body?.copywriter as CopywriterOutput | undefined;
    const visual = req.body?.visual as VisualDirectorOutput | undefined;
    if (!brief || !writer || !copywriter || !visual) {
      res.status(400).json({ error: 'Data brief dan hasil Agen 2–4 diperlukan untuk Agen 5.' });
      return;
    }
    const { systemInstruction, input } = buildEditorInput(brief, writer, copywriter, visual);
    const data = await runStructuredAgent<EditorOutput>({
      systemInstruction,
      input,
      schema: editorSchema,
      thinkingLevel: 'medium',
    });
    res.json({ data });
  } catch (error) {
    const { status, message } = formatGeminiError(error);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ScaleContent server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
