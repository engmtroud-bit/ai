import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_TTS_CHARS = 2000;
const MAX_CACHE_ENTRIES = 160;

// Audio TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsCache = new Map<string, { buffer: Buffer; mimeType: string }>();

function getCachedAudio(key: string) {
  const entry = ttsCache.get(key);
  if (!entry) return null;
  // Refresh LRU order
  ttsCache.delete(key);
  ttsCache.set(key, entry);
  return entry;
}

function setCachedAudio(key: string, value: { buffer: Buffer; mimeType: string }) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, value);
}

function normalizeTtsText(raw: string): string {
  return raw
    .replace(/[*_`#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function synthesizeSpeech(
  text: string,
  lang: 'ar' | 'en'
): Promise<{ buffer: Buffer; mimeType: string }> {
  const isArabic = lang === 'ar';
  const style = isArabic
    ? 'Clear, natural Modern Standard Arabic academic teacher reading aloud smoothly at a calm pace for university students.'
    : 'Clear, articulate university lecturer reading aloud calmly for exam preparation.';

  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: isArabic ? 'ar-SA' : 'en-US',
          voice: 'Kore',
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw new Error('TTS model returned no audio data.');
  }

  return {
    buffer: Buffer.from(audio.data, 'base64'),
    mimeType: audio.mime_type || 'audio/wav',
  };
}

function getHttpStatusFromError(err: unknown): number {
  if (err && typeof err === 'object') {
    const maybeStatus = (err as { status?: unknown }).status;
    if (typeof maybeStatus === 'number' && maybeStatus >= 400 && maybeStatus < 600) {
      return maybeStatus;
    }
    const maybeMessage = (err as { message?: unknown }).message;
    if (typeof maybeMessage === 'string') {
      if (maybeMessage.includes('429') || maybeMessage.includes('RESOURCE_EXHAUSTED')) return 429;
      if (maybeMessage.includes('403') || maybeMessage.includes('PERMISSION_DENIED')) return 403;
      if (maybeMessage.includes('400') || maybeMessage.includes('API_KEY_INVALID')) return 400;
    }
  }
  return 502;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const body = req.body as { text?: unknown; lang?: unknown };
      const lang = body?.lang === 'ar' ? 'ar' : body?.lang === 'en' ? 'en' : null;
      if (!lang) {
        res.status(400).json({ error: 'Invalid language. Expected "ar" or "en".' });
        return;
      }

      if (typeof body?.text !== 'string') {
        res.status(400).json({ error: 'Missing text string.' });
        return;
      }

      const cleaned = normalizeTtsText(body.text).slice(0, MAX_TTS_CHARS);
      if (!cleaned) {
        res.status(400).json({ error: 'Text is empty.' });
        return;
      }

      const cacheKey = `${lang}:${cleaned}`;
      const cached = getCachedAudio(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', cached.mimeType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(cached.buffer);
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
        return;
      }

      let result: { buffer: Buffer; mimeType: string };
      try {
        result = await synthesizeSpeech(cleaned, lang);
      } catch (firstErr) {
        const status = getHttpStatusFromError(firstErr);
        // Retry once for transient upstream failures
        if (status >= 500) {
          await new Promise((resolve) => setTimeout(resolve, 400));
          result = await synthesizeSpeech(cleaned, lang);
        } else {
          throw firstErr;
        }
      }

      setCachedAudio(cacheKey, result);
      res.setHeader('Content-Type', result.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(result.buffer);
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const message =
        err instanceof Error ? err.message : 'Failed to generate speech audio.';
      console.error('[TTS error]', status, message);
      res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
