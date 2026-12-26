import { ArrowRight, BookOpen, CheckCircle2, Layers, Moon, RotateCcw, Sun } from 'lucide-react';
import { LECTURES } from '../data';
import { MCQ_BANK } from '../data/mcqBank';
import { FLASHCARDS } from '../data/reviewData';
import { LectureId, StudyProgress } from '../types';
import { StudyControlPanel } from './StudyControlPanel';

interface OverviewViewProps {
  progress: StudyProgress;
  onOpenLecture: (id: LectureId) => void;
  onPracticeLecture: (id: LectureId) => void;
  onStartMcqMode: (mode: 'all' | 'wrong' | 'exam') => void;
  onOpenReview: (section: 'tables' | 'flashcards' | 'cnn-lab' | 'exam-night') => void;
  onSetExamDate: (date: string) => void;
  onSetDailyGoal: (goal: number) => void;
  onToggleDarkMode: () => void;
  onResetProgress: () => void;
}

const STUDY_PLAN_STEPS = [
  {
    step: '01',
    titleEn: 'Read Bilingual + Check Original Slides',
    titleAr: 'اقرأ ثنائي اللغة ثم راجع الـ PDF الأصلي',
    descEn: 'Understand every concept in Arabic first while keeping the exact English keywords in sight. Open the embedded PDF tab for diagrams.',
    descAr: 'افهم الفكرة بالعربية مع بقاء المصطلحات الإنكليزية أمام عينيك، وافتح تبويب PDF الأصلي لمراجعة الرسومات والمخططات.',
  },
  {
    step: '02',
    titleEn: 'Drill English MCQs (Active Recall)',
    titleAr: 'تدرّب على أسئلة MCQ باللغة الإنكليزية',
    descEn: 'Keep questions in English just like the real exam, and tap the Arabic hint button only when a vocabulary word blocks you.',
    descAr: 'أبقِ السؤال بالإنكليزية تماماً كالامتحان الحقيقي، واضغط زر "ترجمة السؤال" فقط عند مصطلح صعب لتدريب سرعة القراءة.',
  },
  {
    step: '03',
    titleEn: 'Lock In Tables, Gates & Formulas',
    titleAr: 'احفظ الجداول والبوابات والقوانين',
    descEn: 'Focus heavily on Biological→ANN mapping (L3 p.3), NN Taxonomy (L3 p.11), Logic Gates (L4 p.5), ML vs DL (L5 p.2), and o = (i − k)/s + 1.',
    descAr: 'ركّز على جدول Soma/Dendrite/Axon/Synapse (مح3 ص3)، تصنيف الشبكات (مح3 ص11)، جداول الحقيقة للبوابات (مح4 ص5)، ML مقابل DL، وحساب CNN.',
  },
  {
    step: '04',
    titleEn: 'Clear Wrong Answers & Run Timed Mock',
    titleAr: 'أعد حل أخطائك وخُض امتحاناً تجريبياً مؤقّتاً',
    descEn: 'Every missed MCQ is saved automatically. Re-drill only wrong items until cleared, then finish with a timed simulation.',
    descAr: 'كل سؤال تخطئ فيه يُحفظ تلقائياً؛ أعد حل أخطائك فقط ثم اختم بامتحان محاكاة مؤقّت.',
  },
];

export function OverviewView({
  progress,
  onOpenLecture,
  onPracticeLecture,
  onStartMcqMode,
  onOpenReview,
  onSetExamDate,
  onSetDailyGoal,
  onToggleDarkMode,
  onResetProgress,
}: OverviewViewProps) {
  const totalSections = LECTURES.reduce((acc, lec) => acc + lec.sections.length, 0);
  const studiedCount = progress.studiedSections.length;
  const totalMcqs = MCQ_BANK.length;
  const masteredMcqs = progress.answeredCorrectIds.length;
  const wrongCount = progress.wrongIds.length;
  const totalFlashcards = FLASHCARDS.length;
  const masteredCards = progress.masteredFlashcardIds.length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:space-y-12 sm:px-6 sm:py-12">
      {/* Hero section */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Artificial Intelligence · Dr. Maha Ibrahim Khaleel · Lectures 1–5
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              Study in original English, master fast with Arabic support.
            </h1>
            <p className="ar-text text-base text-slate-600 dark:text-slate-300">
              مساحة مذاكرة متكاملة لامتحان الـ MCQ: المحاضرات الكاملة (1–5) باللغة الإنكليزية مع ترجمة عربية، قراءة صوتية باللغتين، ملفات الـ PDF الأصلية، بنك من {totalMcqs} سؤالاً قابلاً للطباعة، بطاقات حفظ، ومختبر تفاعلي للبوابات المنطقية وCNN.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => onStartMcqMode('exam')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 sm:w-auto sm:py-2.5 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              Take Timed Mock Exam
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenLecture('lec1')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:w-auto sm:py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-4 w-4" />
              Read Lectures
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              aria-label="Toggle dark mode"
            >
              {progress.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>{progress.darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Right balanced panel: Missing Lecture 4 notice + quick launch */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Quick Focus Shortcuts
              </h2>
              <span className="ar-text text-xs font-medium text-slate-500 dark:text-slate-400">
                وصول سريع للمراجعة
              </span>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onOpenReview('tables')}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:hover:border-blue-800 dark:hover:bg-blue-950/30"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    High-Yield Exam Tables
                  </p>
                  <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
                    جداول المقارنة والتصنيف المهمة للـ MCQ
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onOpenReview('cnn-lab')}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:hover:border-blue-800 dark:hover:bg-blue-950/30"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Interactive CNN &amp; Logic Gates Lab
                  </p>
                  <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
                    مختبر البوابات المنطقية وجداول الحقيقة + قوانين CNN
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onOpenReview('exam-night')}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:border-amber-300 hover:bg-amber-50/50 dark:border-slate-800 dark:hover:border-amber-800 dark:hover:bg-amber-950/30"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Exam Night Summary ({progress.highlights.length + progress.notes.length})
                  </p>
                  <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
                    جميع الفقرات المظللة وملاحظاتك الشخصية
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onStartMcqMode('wrong')}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:hover:border-blue-800 dark:hover:bg-blue-950/30"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Review Wrong Answers ({wrongCount})
                  </p>
                  <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
                    أعد حل الأسئلة التي أخطأت فيها فقط
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>
            </div>
          </div>

          <p className="ar-text mt-5 border-t border-slate-100 pt-3 text-xs text-emerald-700 dark:border-slate-800 dark:text-emerald-400">
            مكتملة: جميع المحاضرات 1–5 مرفقة مع نطق صوتي باللغتين الإنكليزية والعربية.
          </p>
        </div>
      </section>

      {/* Progress strip — 2x2 on phones, 4 columns on desktop */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">Sections Studied</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50 tabular-nums">
            {studiedCount} / {totalSections}
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 sm:mt-3 dark:bg-slate-800">
            <div
              className="h-full bg-blue-700 transition-all duration-300 dark:bg-blue-500"
              style={{ width: `${Math.round((studiedCount / totalSections) * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">MCQs Mastered</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50 tabular-nums">
            {masteredMcqs} / {totalMcqs}
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 sm:mt-3 dark:bg-slate-800">
            <div
              className="h-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
              style={{ width: `${Math.round((masteredMcqs / totalMcqs) * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">Wrong To Review</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50 tabular-nums">
            {wrongCount}
          </p>
          <p className="ar-text mt-1.5 text-[11px] text-slate-500 sm:mt-2 sm:text-xs dark:text-slate-400">
            {wrongCount === 0 ? 'لا توجد أخطاء معلّقة' : 'تحتاج إلى إعادة تدريب'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">Flashcards Mastered</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50 tabular-nums">
            {masteredCards} / {totalFlashcards}
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 sm:mt-3 dark:bg-slate-800">
            <div
              className="h-full bg-blue-700 transition-all duration-300 dark:bg-blue-500"
              style={{ width: `${Math.round((masteredCards / totalFlashcards) * 100)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Study Control & Exam Planner */}
      <StudyControlPanel
        progress={progress}
        onSetExamDate={onSetExamDate}
        onSetDailyGoal={onSetDailyGoal}
        onOpenLecture={onOpenLecture}
        onPracticeLecture={onPracticeLecture}
        onOpenFlashcards={() => onOpenReview('flashcards')}
      />

      {/* Recommended Strategy ("ماذا تقترح للامتحان؟") */}
      <section className="space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Recommended MCQ Exam Strategy
            </h2>
            <p className="ar-text text-sm text-slate-600 dark:text-slate-400">
              الخطة المقترحة للدراسة الفعالة واجتياز امتحان الاختيار من متعدد (MCQ) بأعلى درجة
            </p>
          </div>
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 self-start sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset progress
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STUDY_PLAN_STEPS.map((item) => (
            <article
              key={item.step}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                Step {item.step}
              </span>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {item.titleEn}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {item.descEn}
              </p>
              <p className="ar-text mt-auto border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                {item.descAr}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Lectures Grid */}
      <section className="space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Lectures Library
            </h2>
            <p className="ar-text text-sm text-slate-600 dark:text-slate-400">
              اختر محاضرة لقراءة الشرح ثنائي اللغة أو تصفح ملف الـ PDF الأصلي
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            5 PDFs · 52 pages · {totalMcqs} MCQs
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {LECTURES.map((lec) => {
            const lecSectionsStudied = lec.sections.filter((s) =>
              progress.studiedSections.includes(s.id)
            ).length;
            const lecMcqCount = MCQ_BANK.filter((q) => q.lectureId === lec.id).length;
            const lecMasteredCount = MCQ_BANK.filter(
              (q) => q.lectureId === lec.id && progress.answeredCorrectIds.includes(q.id)
            ).length;

            return (
              <article
                key={lec.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {lec.shortLabel} · {lec.pageCount} pages · {lecMcqCount} MCQs
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      {lecSectionsStudied}/{lec.sections.length} read
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-50">
                      {lec.titleEn}
                    </h3>
                    <p className="ar-text mt-0.5 text-sm font-semibold text-blue-700 dark:text-blue-400">
                      {lec.titleAr}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {lec.summaryEn}
                  </p>
                  <p className="ar-text text-sm text-slate-600 dark:text-slate-300">
                    {lec.summaryAr}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:mt-6 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Quiz mastery: {lecMasteredCount}/{lecMcqCount}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenLecture(lec.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Open Lecture
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
