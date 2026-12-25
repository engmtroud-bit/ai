import { useCallback, useEffect, useState } from 'react';

export type SpeechRate = 0.75 | 0.9 | 1.0 | 1.2;
export type SpeechLang = 'en' | 'ar';

export const SPEECH_RATES: SpeechRate[] = [0.75, 0.9, 1.0, 1.2];

function pickVoice(lang: SpeechLang): SpeechSynthesisVoice | null {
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

export function useSpeech(initialRate: SpeechRate = 0.9) {
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [speakingLang, setSpeakingLang] = useState<SpeechLang | 'both' | null>(null);
  const [rate, setRate] = useState<SpeechRate>(initialRate);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeakingKey(null);
    setSpeakingLang(null);
  }, [supported]);

  const speak = useCallback(
    (key: string, text: string, lang: SpeechLang = 'en', overrideRate?: SpeechRate) => {
      if (!supported) return;
      if (speakingKey === key && speakingLang === lang) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const cleaned = text.replace(/\s+/g, ' ').trim();
      if (!cleaned) return;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
      utterance.rate = overrideRate ?? rate;

      const voice = pickVoice(lang);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        setSpeakingKey(null);
        setSpeakingLang(null);
      };
      utterance.onerror = () => {
        setSpeakingKey(null);
        setSpeakingLang(null);
      };

      setSpeakingKey(key);
      setSpeakingLang(lang);
      window.speechSynthesis.speak(utterance);
    },
    [supported, speakingKey, speakingLang, stop, rate]
  );

  const speakBoth = useCallback(
    (key: string, enText: string, arText: string, overrideRate?: SpeechRate) => {
      if (!supported) return;
      if (speakingKey === key && speakingLang === 'both') {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const cleanEn = enText.replace(/\s+/g, ' ').trim();
      const cleanAr = arText.replace(/\s+/g, ' ').trim();
      if (!cleanEn && !cleanAr) return;

      const useRate = overrideRate ?? rate;
      setSpeakingKey(key);
      setSpeakingLang('both');

      const playArabic = () => {
        if (!cleanAr) {
          setSpeakingKey(null);
          setSpeakingLang(null);
          return;
        }
        const arUtt = new SpeechSynthesisUtterance(cleanAr);
        arUtt.lang = 'ar-SA';
        arUtt.rate = useRate;
        const arVoice = pickVoice('ar');
        if (arVoice) arUtt.voice = arVoice;
        arUtt.onend = () => {
          setSpeakingKey(null);
          setSpeakingLang(null);
        };
        arUtt.onerror = () => {
          setSpeakingKey(null);
          setSpeakingLang(null);
        };
        window.speechSynthesis.speak(arUtt);
      };

      if (cleanEn) {
        const enUtt = new SpeechSynthesisUtterance(cleanEn);
        enUtt.lang = 'en-US';
        enUtt.rate = useRate;
        const enVoice = pickVoice('en');
        if (enVoice) enUtt.voice = enVoice;
        enUtt.onend = () => {
          playArabic();
        };
        enUtt.onerror = () => {
          setSpeakingKey(null);
          setSpeakingLang(null);
        };
        window.speechSynthesis.speak(enUtt);
      } else {
        playArabic();
      }
    },
    [supported, speakingKey, speakingLang, stop, rate]
  );

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  return { supported, speakingKey, speakingLang, rate, setRate, speak, speakBoth, stop };
}
