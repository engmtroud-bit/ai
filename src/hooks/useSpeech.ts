import { useCallback, useEffect, useState } from 'react';

export type SpeechRate = 0.75 | 0.9 | 1.0 | 1.2;

export const SPEECH_RATES: SpeechRate[] = [0.75, 0.9, 1.0, 1.2];

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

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

export function useSpeech(initialRate: SpeechRate = 0.9) {
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [rate, setRate] = useState<SpeechRate>(initialRate);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeakingKey(null);
  }, [supported]);

  const speak = useCallback(
    (key: string, text: string, overrideRate?: SpeechRate) => {
      if (!supported) return;
      if (speakingKey === key) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const cleaned = text.replace(/\s+/g, ' ').trim();
      if (!cleaned) return;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = 'en-US';
      utterance.rate = overrideRate ?? rate;

      const voice = pickEnglishVoice();
      if (voice) utterance.voice = voice;

      utterance.onend = () => setSpeakingKey(null);
      utterance.onerror = () => setSpeakingKey(null);

      setSpeakingKey(key);
      window.speechSynthesis.speak(utterance);
    },
    [supported, speakingKey, stop, rate]
  );

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  return { supported, speakingKey, rate, setRate, speak, stop };
}
