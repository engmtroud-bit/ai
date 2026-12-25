import { AlertCircle, Loader2, Volume2, VolumeX, X } from 'lucide-react';
import {
  dismissGlobalSpeechError,
  stopGlobalSpeech,
  useSpeechStatus,
} from '../hooks/useSpeech';

export function SpeechToast() {
  const { speakingKey, speakingLang, isLoading, error } = useSpeechStatus();

  if (!error && !speakingKey) return null;

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-3 md:bottom-5">
      {error ? (
        <div
          role="alert"
          className="pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 shadow-lg dark:border-red-900/70 dark:bg-red-950/95 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <span className="ar-text flex-1 leading-relaxed">{error}</span>
          <button
            type="button"
            onClick={dismissGlobalSpeechError}
            aria-label="إغلاق التنبيه"
            className="rounded-md p-0.5 text-red-600 hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-900/60"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-slate-200 bg-white/95 px-4 py-2 text-xs font-medium text-slate-800 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100">
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          )}
          <span className="ar-text whitespace-nowrap">
            {isLoading
              ? speakingLang === 'ar'
                ? 'جاري تجهيز الصوت العربي...'
                : speakingLang === 'both'
                  ? 'جاري تجهيز الصوت (EN + AR)...'
                  : 'Preparing audio...'
              : speakingLang === 'ar'
                ? 'جاري القراءة بالعربية'
                : speakingLang === 'both'
                  ? 'جاري القراءة (إنكليزي + عربي)'
                  : 'Reading in English'}
          </span>
          <button
            type="button"
            onClick={stopGlobalSpeech}
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <VolumeX className="h-3 w-3" />
            إيقاف
          </button>
        </div>
      )}
    </div>
  );
}
