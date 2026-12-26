import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  ListChecks,
  Printer,
  Sparkles,
} from 'lucide-react';
import { LECTURES, LECTURE_MAP } from '../data';
import { MCQ_BANK } from '../data/mcqBank';
import {
  AUTHOR_CREDIT,
  CLOSING_WISDOM_QUOTE,
  STUDY_WISDOM_QUOTES,
} from '../data/quotes';
import { LectureId, McqQuestion } from '../types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

interface PrintableMcqSheetProps {
  initialLectureFilter?: LectureId | 'all';
  onBack: () => void;
}

export function PrintableMcqSheet({
  initialLectureFilter = 'all',
  onBack,
}: PrintableMcqSheetProps) {
  const [lectureFilter, setLectureFilter] = useState<LectureId | 'all'>(initialLectureFilter);
  const [showArabic, setShowArabic] = useState(true);
  const [showAnswersInline, setShowAnswersInline] = useState(true);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);

  const handlePrint = () => {
    const root = document.documentElement;
    root.classList.remove('dark');
    window.requestAnimationFrame(() => {
      window.print();
    });
  };

  const questions = useMemo(() => {
    if (lectureFilter === 'all') return MCQ_BANK;
    return MCQ_BANK.filter((q) => q.lectureId === lectureFilter);
  }, [lectureFilter]);

  // Balanced chunks per printed A4 sheet: 5 questions without explanations, 4 with explanations
  const pageSize = showAnswersInline ? 4 : 5;
  const questionPages = useMemo(() => {
    const pages: { items: McqQuestion[]; startIndex: number; pageNum: number }[] = [];
    for (let i = 0; i < questions.length; i += pageSize) {
      pages.push({
        items: questions.slice(i, i + pageSize),
        startIndex: i,
        pageNum: Math.floor(i / pageSize) + 1,
      });
    }
    return pages;
  }, [questions, pageSize]);

  const sheetTitleEn =
    lectureFilter === 'all'
      ? `Artificial Intelligence — ${questions.length} MCQ Exam Bank`
      : `${LECTURE_MAP[lectureFilter].titleEn} — ${questions.length} MCQs`;

  const sheetTitleAr =
    lectureFilter === 'all'
      ? `بنك أسئلة الذكاء الاصطناعي (${questions.length} سؤال اختيار من متعدد مع الترجمة العربية)`
      : `${LECTURE_MAP[lectureFilter].titleAr} (${questions.length} سؤالاً مترجماً)`;

  const totalLogicalPages = questionPages.length + (includeAnswerKey ? 1 : 0);

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-3.5 py-5 sm:px-6 sm:py-8">
      {/* Control Toolbar (hidden when printing) */}
      <div className="no-print space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Ready to print · <strong className="text-slate-900 dark:text-slate-100">{questions.length}</strong> questions · {totalLogicalPages} pages
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF · طباعة
          </button>
        </div>

        {/* Lecture Filter Pills */}
        <div className="flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-slate-100 p-1 sm:flex-wrap dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setLectureFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
              lectureFilter === 'all'
                ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-950 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            All ({MCQ_BANK.length})
          </button>
          {LECTURES.map((lec) => {
            const cnt = MCQ_BANK.filter((q) => q.lectureId === lec.id).length;
            return (
              <button
                key={lec.id}
                type="button"
                onClick={() => setLectureFilter(lec.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
                  lectureFilter === lec.id
                    ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-950 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                L{lec.number} ({cnt})
              </button>
            );
          })}
        </div>

        {/* Print Options */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowArabic((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              showArabic
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            {showArabic ? 'الترجمة العربية: ظاهرة' : 'الترجمة العربية: مخفية'}
          </button>

          <button
            type="button"
            onClick={() => setShowAnswersInline((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              showAnswersInline
                ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            {showAnswersInline ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showAnswersInline ? 'الحل والشرح: ظاهر أسفل كل سؤال' : 'الحل والشرح: مخفي (ورقة اختبار)'}
          </button>

          <button
            type="button"
            onClick={() => setIncludeAnswerKey((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              includeAnswerKey
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            {includeAnswerKey ? 'مفتاح الإجابات: صفحة أخيرة' : 'بدون مفتاح إجابات'}
          </button>
        </div>
        <p className="ar-text text-[11px] text-slate-500 dark:text-slate-400">
          اضغط زر الطباعة ثم اختر «حفظ كملف PDF» أو اطبعه مباشرة على ورق A4. تحتوي نهاية كل ورقة على حكمة أو عبارة تشجيعية لإكمال القراءة، وتنتهي الورقة الأخيرة بتوقيع {AUTHOR_CREDIT}.
        </p>
      </div>

      {/* Printable Header (top of page 1) */}
      <div className="print-card rounded-xl border border-slate-300 bg-white p-5 sm:p-6 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-1 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Computer Techniques Engineering · Artificial Intelligence</span>
            <span>Instructor: Dr. Maha Ibrahim Khaleel</span>
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50">
            {sheetTitleEn}
          </h1>
          {showArabic && (
            <p className="ar-text text-sm font-semibold text-blue-700 dark:text-blue-400">
              {sheetTitleAr}
            </p>
          )}
        </div>

        {!showAnswersInline && (
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-slate-700 sm:grid-cols-3 dark:text-slate-300">
            <div className="border-b border-dotted border-slate-400 pb-1">
              Name / الاسم:
            </div>
            <div className="border-b border-dotted border-slate-400 pb-1">
              Date / التاريخ:
            </div>
            <div className="border-b border-dotted border-slate-400 pb-1">
              Score / الدرجة: _____ / {questions.length}
            </div>
          </div>
        )}
      </div>

      {/* Paginated Question Sheets — each sheet ends with a unique motivational quote */}
      <div className="space-y-6">
        {questionPages.map((pg, pageIdx) => {
          const quote = STUDY_WISDOM_QUOTES[pageIdx % STUDY_WISDOM_QUOTES.length];
          const isLastQuestionPage = pageIdx === questionPages.length - 1;

          return (
            <section
              key={pg.pageNum}
              className={`space-y-3 sm:space-y-3.5 ${pageIdx > 0 ? 'print-page-break' : ''}`}
            >
              {pg.items.map((q, localIdx) => {
                const idx = pg.startIndex + localIdx;
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-sm font-bold leading-snug text-slate-900 sm:text-[14.5px] dark:text-slate-50">
                          <span className="mr-1.5 font-mono text-blue-700 dark:text-blue-400 tabular-nums">
                            {idx + 1}.
                          </span>
                          {q.questionEn}
                        </p>
                        {showArabic && (
                          <p className="ar-text text-[12.5px] font-medium leading-relaxed text-slate-700 dark:text-slate-300">
                            {q.questionAr}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        L{LECTURE_MAP[q.lectureId].number} · p.{q.page}
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = optIdx === q.correctIndex;
                        const highlightCorrect = showAnswersInline && isCorrect;
                        return (
                          <div
                            key={optIdx}
                            className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                              highlightCorrect
                                ? 'print-correct border-2 border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
                                : 'print-option border-slate-200 bg-slate-50/50 text-slate-800 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-200'
                            }`}
                          >
                            <span className="font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
                              {OPTION_LETTERS[optIdx]})
                            </span>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-start justify-between gap-1.5">
                                <span className={highlightCorrect ? 'font-bold' : 'font-medium'}>
                                  {opt.en}
                                </span>
                                {highlightCorrect && (
                                  <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    صح
                                  </span>
                                )}
                              </div>
                              {showArabic && opt.ar !== opt.en && (
                                <p className="ar-text text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                                  {opt.ar}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {showAnswersInline && (
                      <div className="print-explanation mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50/40 px-3 py-1.5 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/20">
                        <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                          Answer: {OPTION_LETTERS[q.correctIndex]} — {q.explanationEn}
                        </p>
                        {showArabic && (
                          <p className="ar-text mt-0.5 text-slate-700 dark:text-slate-300">
                            {q.explanationAr}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Page-end motivational quote strip (always visible when printing) */}
              <div className="print-quote flex flex-col gap-1.5 rounded-xl border border-dashed border-blue-200 bg-blue-50/40 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between dark:border-blue-900/60 dark:bg-blue-950/20">
                <p className="ar-text flex-1 text-xs font-medium text-blue-900 dark:text-blue-200">
                  <Sparkles className="ml-1.5 inline h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  {quote}
                </p>
                <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap self-end sm:self-center">
                  صفحة {pg.pageNum} / {totalLogicalPages}
                </span>
              </div>

              {/* Closing credit if answer key is disabled and this is the very end */}
              {isLastQuestionPage && !includeAnswerKey && (
                <div className="print-quote rounded-xl border border-slate-300 bg-slate-50 px-5 py-4 text-center dark:border-slate-700 dark:bg-slate-900">
                  <p className="ar-text text-center text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {CLOSING_WISDOM_QUOTE}
                  </p>
                  <p className="print-credit ar-text mt-2 text-center text-sm font-bold text-blue-700 dark:text-blue-400">
                    {AUTHOR_CREDIT}
                  </p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Separate Answer Key Page with final motivational closing & credit */}
      {includeAnswerKey && (
        <section className="print-page-break print-card space-y-6 rounded-xl border border-slate-300 bg-white p-5 sm:p-6 dark:border-slate-700 dark:bg-slate-900">
          <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
            <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-50">
              Answer Key · مفتاح الإجابات ({questions.length} Questions)
            </h2>
            <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
              استخدم هذا المفتاح لتصحيح إجاباتك بعد حل الورقة
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-10">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800/70 tabular-nums"
              >
                <span className="text-slate-500 dark:text-slate-400">{idx + 1}.</span>
                <span className="font-bold text-blue-700 dark:text-blue-400">
                  {OPTION_LETTERS[q.correctIndex]}
                </span>
              </div>
            ))}
          </div>

          {/* Final closing wisdom + student credit */}
          <div className="print-quote mt-8 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 px-5 py-5 text-center dark:border-blue-800 dark:bg-blue-950/30">
            <p className="ar-text text-center text-sm font-semibold leading-relaxed text-blue-950 dark:text-blue-100">
              <Sparkles className="ml-1.5 inline h-4 w-4 text-blue-600 dark:text-blue-400" />
              {CLOSING_WISDOM_QUOTE}
            </p>
            <p className="print-credit ar-text mt-3 text-center text-base font-bold text-blue-700 dark:text-blue-400">
              {AUTHOR_CREDIT}
            </p>
            <p className="mt-1 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              صفحة {totalLogicalPages} / {totalLogicalPages}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
