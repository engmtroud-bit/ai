import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';

const MAX_TTS_CHARS = 2000;
const MAX_CACHE_ENTRIES = 80;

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

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<{ text?: unknown; lang?: unknown }> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as { text?: unknown; lang?: unknown };
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as { text?: unknown; lang?: unknown };
  }
  if (Buffer.isBuffer(req.body)) {
    return JSON.parse(req.body.toString('utf8')) as { text?: unknown; lang?: unknown };
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 64 * 1024;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('Request payload too large.');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as { text?: unknown; lang?: unknown };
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

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  try {
    let body: { text?: unknown; lang?: unknown };
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON request body.' });
      return;
    }

    const lang = body?.lang === 'ar' ? 'ar' : body?.lang === 'en' ? 'en' : null;
    if (!lang) {
      sendJson(res, 400, { error: 'Invalid language. Expected "ar" or "en".' });
      return;
    }

    if (typeof body?.text !== 'string') {
      sendJson(res, 400, { error: 'Missing text string.' });
      return;
    }

    const cleaned = normalizeTtsText(body.text).slice(0, MAX_TTS_CHARS);
    if (!cleaned) {
      sendJson(res, 400, { error: 'Text is empty.' });
      return;
    }

    const cacheKey = `${lang}:${cleaned}`;
    const cached = getCachedAudio(cacheKey);
    if (cached) {
      res.statusCode = 200;
      res.setHeader('Content-Type', cached.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.end(cached.buffer);
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      sendJson(res, 503, {
        error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.',
      });
      return;
    }

    let result: { buffer: Buffer; mimeType: string };
    try {
      result = await synthesizeSpeech(cleaned, lang);
    } catch (firstErr) {
      const status = getHttpStatusFromError(firstErr);
      if (status >= 500) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        result = await synthesizeSpeech(cleaned, lang);
      } else {
        throw firstErr;
      }
    }

    setCachedAudio(cacheKey, result);
    res.statusCode = 200;
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(result.buffer);
  } catch (err) {
    const status = getHttpStatusFromError(err);
    const message =
      err instanceof Error ? err.message : 'Failed to generate speech audio.';
    console.error('[Vercel TTS error]', status, message);
    sendJson(res, status, { error: message });
  }
}
