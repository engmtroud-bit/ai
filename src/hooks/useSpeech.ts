import { useCallback, useEffect, useState } from 'react';

export type SpeechRate = 0.75 | 0.9 | 1.0 | 1.2;
export type SpeechLang = 'en' | 'ar';

export const SPEECH_RATES: SpeechRate[] = [0.75, 0.9, 1.0, 1.2];

interface PlaylistItem {
  text: string;
  lang: SpeechLang;
}

interface SpeechSnapshot {
  speakingKey: string | null;
  speakingLang: SpeechLang | 'both' | null;
  isLoading: boolean;
  error: string | null;
  rate: SpeechRate;
}

const SILENT_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
const MAX_CHUNK_CHARS = 900;
const MAX_CLIENT_CACHE = 80;

// Shared module-level audio state so only one clip plays across the entire app
let snapshot: SpeechSnapshot = {
  speakingKey: null,
  speakingLang: null,
  isLoading: false,
  error: null,
  rate: 0.9,
};

const listeners = new Set<() => void>();
const audioCache = new Map<string, string>();
let sharedAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let activeSessionId = 0;
let errorClearTimer: number | null = null;

function emit(patch: Partial<SpeechSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function clearErrorTimer() {
  if (errorClearTimer !== null) {
    window.clearTimeout(errorClearTimer);
    errorClearTimer = null;
  }
}

function showTemporaryError(message: string) {
  clearErrorTimer();
  emit({ error: message });
  errorClearTimer = window.setTimeout(() => {
    if (snapshot.error === message) {
      emit({ error: null });
    }
  }, 5000);
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function unlockMobileAudio() {
  const audio = getSharedAudio();
  if (!audio) return;
  try {
    audio.muted = true;
    audio.src = SILENT_WAV;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }).catch(() => {
        audio.muted = false;
      });
    } else {
      audio.muted = false;
    }
  } catch {
    audio.muted = false;
  }
}

function cacheAudioUrl(key: string, url: string) {
  if (audioCache.size >= MAX_CLIENT_CACHE) {
    const oldest = audioCache.keys().next().value;
    if (oldest !== undefined) {
      const oldUrl = audioCache.get(oldest);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      audioCache.delete(oldest);
    }
  }
  audioCache.set(key, url);
}

function cleanText(raw: string): string {
  return raw
    .replace(/[*_`#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoChunks(text: string, maxLen: number = MAX_CHUNK_CHARS): string[] {
  const cleaned = cleanText(text);
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?؟؛])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (current && current.length + 1 + sentence.length > maxLen) {
      chunks.push(current);
      current = '';
    }
    if (sentence.length > maxLen) {
      // Fallback split on spaces for a very long sentence without punctuation
      const words = sentence.split(' ');
      for (const word of words) {
        if (current && current.length + 1 + word.length > maxLen) {
          chunks.push(current);
          current = word;
        } else {
          current = current ? `${current} ${word}` : word;
        }
      }
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function pickBrowserVoice(lang: SpeechLang): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (lang === 'ar') {
    const preferredAr = ['ar-SA', 'ar-IQ', 'ar-EG', 'ar-AE', 'ar-JO', 'ar'];
    for (const code of preferredAr) {
      const match = voices.find((v) => v.lang.toLowerCase().startsWith(code.toLowerCase()));
      if (match) return match;
    }
    return null;
  }

  const preferredNames = ['Google US English', 'Google UK English Female', 'Samantha', 'Daniel', 'Aria'];
  for (const name of preferredNames) {
    const match = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
    if (match) return match;
  }

  return (
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en-GB')) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
}

function speakWithBrowserFallback(
  item: PlaylistItem,
  rate: SpeechRate,
  sessionId: number
): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(false);
      return;
    }
    const voice = pickBrowserVoice(item.lang);
    // Many mobile/desktop browsers have no Arabic voice installed; don't pretend it worked
    if (item.lang === 'ar' && !voice) {
      resolve(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.lang = item.lang === 'ar' ? 'ar-SA' : 'en-US';
    utterance.rate = rate;
    if (voice) utterance.voice = voice;

    utterance.onend = () => resolve(sessionId === activeSessionId);
    utterance.onerror = () => resolve(false);

    window.speechSynthesis.speak(utterance);
  });
}

async function fetchTtsAudioUrl(
  item: PlaylistItem,
  signal: AbortSignal
): Promise<string> {
  const cacheKey = `${item.lang}:${item.text}`;
  const cached = audioCache.get(cacheKey);
  if (cached) return cached;

  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: item.text, lang: item.lang }),
    signal,
  });

  if (!response.ok) {
    let errMsg = `TTS HTTP ${response.status}`;
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) errMsg = data.error;
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(errMsg);
  }

  const blob = await response.blob();
  if (!blob.size) {
    throw new Error('Empty audio response');
  }
  const url = URL.createObjectURL(blob);
  cacheAudioUrl(cacheKey, url);
  return url;
}

export function stopGlobalSpeech() {
  activeSessionId += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  emit({ speakingKey: null, speakingLang: null, isLoading: false });
}

export function dismissGlobalSpeechError() {
  clearErrorTimer();
  emit({ error: null });
}

function playAudioUrl(
  url: string,
  sessionId: number,
  rate: SpeechRate
): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = getSharedAudio();
    if (!audio || sessionId !== activeSessionId) {
      resolve();
      return;
    }

    audio.muted = false;
    audio.src = url;
    audio.playbackRate = rate;

    audio.onended = () => {
      audio.onended = null;
      audio.onerror = null;
      resolve();
    };
    audio.onerror = () => {
      audio.onended = null;
      audio.onerror = null;
      reject(new Error('Audio element playback failed'));
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.catch((err) => {
        audio.onended = null;
        audio.onerror = null;
        reject(err);
      });
    }
  });
}

async function runPlaylist(
  key: string,
  mode: SpeechLang | 'both',
  items: PlaylistItem[],
  useRate: SpeechRate
) {
  stopGlobalSpeech();
  clearErrorTimer();
  emit({ error: null });

  if (!items.length) return;

  const sessionId = activeSessionId;
  const controller = new AbortController();
  activeAbort = controller;

  emit({ speakingKey: key, speakingLang: mode, isLoading: true });

  // Synchronously prime mobile audio inside the user click gesture
  const firstCacheKey = `${items[0].lang}:${items[0].text}`;
  if (!audioCache.has(firstCacheKey)) {
    unlockMobileAudio();
  }

  let nextPrefetch: Promise<string> | null = null;
  const startPrefetch = (idx: number) => {
    if (idx < items.length) {
      nextPrefetch = fetchTtsAudioUrl(items[idx], controller.signal);
      // Avoid unhandled rejection if playback stops before consuming prefetch
      nextPrefetch.catch(() => {});
    } else {
      nextPrefetch = null;
    }
  };

  try {
    startPrefetch(0);

    for (let i = 0; i < items.length; i += 1) {
      if (sessionId !== activeSessionId) return;

      const item = items[i];
      let url: string | null = null;

      try {
        url = await (nextPrefetch ?? fetchTtsAudioUrl(item, controller.signal));
      } catch (fetchErr) {
        if (controller.signal.aborted || sessionId !== activeSessionId) return;
        console.warn('[TTS] Server audio unavailable, trying browser fallback:', fetchErr);
      }

      if (sessionId !== activeSessionId) return;

      if (url) {
        // Prefetch the following chunk while this one plays so transitions are instant
        startPrefetch(i + 1);
        emit({ isLoading: false });
        try {
          await playAudioUrl(url, sessionId, snapshot.rate ?? useRate);
        } catch (playErr) {
          if (sessionId !== activeSessionId) return;
          console.warn('[TTS] HTMLAudio playback failed, trying browser fallback:', playErr);
          const ok = await speakWithBrowserFallback(item, snapshot.rate ?? useRate, sessionId);
          if (!ok && sessionId === activeSessionId) {
            showTemporaryError(
              item.lang === 'ar'
                ? 'تعذر تشغيل الصوت العربي الآن. تأكد من عدم كتم صوت الهاتف وحاول مرة أخرى.'
                : 'Audio playback was blocked by the browser. Tap again to play.'
            );
            break;
          }
        }
      } else {
        emit({ isLoading: false });
        const ok = await speakWithBrowserFallback(item, snapshot.rate ?? useRate, sessionId);
        if (!ok && sessionId === activeSessionId) {
          showTemporaryError(
            item.lang === 'ar'
              ? 'تعذر تشغيل النطق العربي حالياً لأن الصوت العربي غير متوفر على هذا الجهاز أو خدمة الصوت غير مستجيبة.'
              : 'Speech synthesis failed. Please try again.'
          );
          break;
        }
        startPrefetch(i + 1);
      }
    }
  } finally {
    if (sessionId === activeSessionId) {
      activeAbort = null;
      emit({ speakingKey: null, speakingLang: null, isLoading: false });
    }
  }
}

export function useSpeechStatus() {
  const [state, setState] = useState<SpeechSnapshot>(snapshot);
  useEffect(() => subscribe(() => setState(snapshot)), []);
  return state;
}

export function useSpeech(initialRate: SpeechRate = 0.9) {
  const [state, setState] = useState<SpeechSnapshot>(() => ({
    ...snapshot,
    rate: snapshot.rate || initialRate,
  }));

  useEffect(() => {
    return subscribe(() => setState(snapshot));
  }, []);

  const supported = typeof window !== 'undefined';

  const setRate = useCallback((nextRate: SpeechRate) => {
    emit({ rate: nextRate });
    if (sharedAudio) {
      sharedAudio.playbackRate = nextRate;
    }
  }, []);

  const stop = useCallback(() => {
    stopGlobalSpeech();
  }, []);

  const speak = useCallback(
    (key: string, text: string, lang: SpeechLang = 'en', overrideRate?: SpeechRate) => {
      if (!supported) return;
      if (snapshot.speakingKey === key && snapshot.speakingLang === lang) {
        stopGlobalSpeech();
        return;
      }
      const chunks = splitIntoChunks(text);
      const playlist: PlaylistItem[] = chunks.map((chunk) => ({ text: chunk, lang }));
      void runPlaylist(key, lang, playlist, overrideRate ?? snapshot.rate);
    },
    [supported]
  );

  const speakBoth = useCallback(
    (key: string, enText: string, arText: string, overrideRate?: SpeechRate) => {
      if (!supported) return;
      if (snapshot.speakingKey === key && snapshot.speakingLang === 'both') {
        stopGlobalSpeech();
        return;
      }
      const enChunks = splitIntoChunks(enText).map((text) => ({ text, lang: 'en' as const }));
      const arChunks = splitIntoChunks(arText).map((text) => ({ text, lang: 'ar' as const }));
      void runPlaylist(key, 'both', [...enChunks, ...arChunks], overrideRate ?? snapshot.rate);
    },
    [supported]
  );

  return {
    supported,
    speakingKey: state.speakingKey,
    speakingLang: state.speakingLang,
    isLoading: state.isLoading,
    error: state.error,
    rate: state.rate,
    setRate,
    speak,
    speakBoth,
    stop,
  };
}
