import { useMemo, useState } from 'react';
import { Search, Volume2, VolumeX } from 'lucide-react';
import { LECTURES, LECTURE_MAP } from '../data';
import { GLOSSARY_ENTRIES } from '../data/reviewData';
import { useSpeech } from '../hooks/useSpeech';
import { LectureId } from '../types';

export function GlossaryView() {
  const [query, setQuery] = useState('');
  const [lectureFilter, setLectureFilter] = useState<LectureId | 'all'>('all');
  const { speakingKey, speakingLang, speak } = useSpeech(0.9);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (lectureFilter !== 'all' && entry.lectureId !== lectureFilter) return false;
      if (!q) return true;
      return (
        entry.termEn.toLowerCase().includes(q) ||
        entry.termAr.includes(q) ||
        entry.noteEn.toLowerCase().includes(q) ||
        entry.noteAr.includes(q)
      );
    });
  }, [query, lectureFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3.5 py-6 sm:space-y-6 sm:px-6 sm:py-8">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Bilingual Exam Glossary
        </h1>
        <p className="ar-text mt-1 text-sm text-slate-600 dark:text-slate-400">
          قاموس سريع لأهم {GLOSSARY_ENTRIES.length} مصطلحاً علمياً وارداً في محاضرات المادة (1–5) مع نطق صوتي بالإنكليزية والعربية. ابحث باللغتين.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-slate-100 p-1 sm:flex-wrap dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setLectureFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              lectureFilter === 'all' ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            All ({GLOSSARY_ENTRIES.length})
          </button>
          {LECTURES.map((lec) => (
            <button
              key={lec.id}
              type="button"
              onClick={() => setLectureFilter(lec.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                lectureFilter === lec.id ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              L{lec.number}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English or Arabic term..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:py-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Mobile card list (zero horizontal scroll on phones) */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No terms match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filtered.map((item) => {
            const isSpeakingEn = speakingKey === item.id && speakingLang === 'en';
            const isSpeakingAr = speakingKey === item.id && speakingLang === 'ar';
            return (
              <article
                key={item.id}
                className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      aria-label={`Pronounce ${item.termEn}`}
                      onClick={() => speak(item.id, `${item.termEn}. ${item.noteEn}`, 'en')}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isSpeakingEn
                          ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                      }`}
                    >
                      {isSpeakingEn ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 break-words">
                      {item.termEn}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                    L{LECTURE_MAP[item.lectureId].number} · p.{item.page}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <span className="ar-text text-sm font-semibold text-blue-700 dark:text-blue-400">
                    {item.termAr}
                  </span>
                  <button
                    type="button"
                    aria-label={`نطق ${item.termAr}`}
                    onClick={() => speak(item.id, `${item.termAr}. ${item.noteAr}`, 'ar')}
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isSpeakingAr
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {isSpeakingAr ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                </div>

                <div className="space-y-1 border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                  <p className="text-slate-700 dark:text-slate-300">{item.noteEn}</p>
                  <p className="ar-text text-slate-500 dark:text-slate-400">{item.noteAr}</p>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Desktop 4-column table */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
              <th className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">English Term</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100">المصطلح العربي</th>
              <th className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">Meaning · الشرح</th>
              <th className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No terms match &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const isSpeakingEn = speakingKey === item.id && speakingLang === 'en';
                const isSpeakingAr = speakingKey === item.id && speakingLang === 'ar';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Pronounce ${item.termEn}`}
                          onClick={() => speak(item.id, `${item.termEn}. ${item.noteEn}`, 'en')}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                            isSpeakingEn
                              ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                          }`}
                        >
                          {isSpeakingEn ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        </button>
                        <span>{item.termEn}</span>
                      </div>
                    </td>
                    <td className="ar-text px-4 py-3 text-right font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <span>{item.termAr}</span>
                        <button
                          type="button"
                          aria-label={`نطق ${item.termAr}`}
                          onClick={() => speak(item.id, `${item.termAr}. ${item.noteAr}`, 'ar')}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                            isSpeakingAr
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                          }`}
                        >
                          {isSpeakingAr ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      <div>{item.noteEn}</div>
                      <div className="ar-text mt-0.5 text-slate-500 dark:text-slate-400">{item.noteAr}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                      L{LECTURE_MAP[item.lectureId].number} · p.{item.page}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
