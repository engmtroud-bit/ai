import { ArrowRight, Calendar, CheckCircle2, Target } from 'lucide-react';
import { LECTURES } from '../data';
import { MCQ_BANK } from '../data/mcqBank';
import { FLASHCARDS } from '../data/reviewData';
import { LectureId, StudyProgress } from '../types';

interface StudyControlPanelProps {
  progress: StudyProgress;
  onSetExamDate: (date: string) => void;
  onSetDailyGoal: (goal: number) => void;
  onOpenLecture: (id: LectureId) => void;
  onPracticeLecture: (id: LectureId) => void;
  onOpenFlashcards: () => void;
}

interface DayTask {
  dayLabel: string;
  titleEn: string;
  titleAr: string;
  actionLabel: string;
  onAction: () => void;
}

function getDaysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

function formatFutureDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export function StudyControlPanel({
  progress,
  onSetExamDate,
  onSetDailyGoal,
  onOpenLecture,
  onPracticeLecture,
  onOpenFlashcards,
}: StudyControlPanelProps) {
  const daysLeft = getDaysUntil(progress.examDate);
  const dailyRatio = Math.min(100, Math.round((progress.dailyAnsweredCount / progress.dailyMcqGoal) * 100));

  // Per-lecture readiness calculation: Read 40% + MCQs 40% + Flashcards 20%
  const lectureStats = LECTURES.map((lec) => {
    const readDone = lec.sections.filter((s) => progress.studiedSections.includes(s.id)).length;
    const readTotal = lec.sections.length;
    const lecMcqs = MCQ_BANK.filter((q) => q.lectureId === lec.id);
    const mcqDone = lecMcqs.filter((q) => progress.answeredCorrectIds.includes(q.id)).length;
    const mcqWrong = lecMcqs.filter((q) => progress.wrongIds.includes(q.id)).length;
    const lecCards = FLASHCARDS.filter((c) => c.lectureId === lec.id);
    const cardDone = lecCards.filter((c) => progress.masteredFlashcardIds.includes(c.id)).length;

    const readiness = Math.round(
      (readDone / Math.max(1, readTotal)) * 40 +
        (mcqDone / Math.max(1, lecMcqs.length)) * 40 +
        (cardDone / Math.max(1, lecCards.length)) * 20
    );

    return { lec, readDone, readTotal, mcqDone, mcqTotal: lecMcqs.length, mcqWrong, cardDone, cardTotal: lecCards.length, readiness };
  });

  const overallReadiness = Math.round(
    lectureStats.reduce((sum, item) => sum + item.readiness, 0) / lectureStats.length
  );

  // Build smart day-by-day plan based on remaining days
  const planDays: DayTask[] = (() => {
    const d = daysLeft ?? 5;
    if (d === 1) {
      return [
        {
          dayLabel: 'Morning',
          titleEn: 'Lectures 1 & 2 (Read + 30 MCQs)',
          titleAr: 'المحاضرة 1 و 2: قراءة ثنائية اللغة + حل أسئلتها',
          actionLabel: 'Open L1',
          onAction: () => onOpenLecture('lec1'),
        },
        {
          dayLabel: 'Afternoon',
          titleEn: 'Lectures 3, 4 & 5 (ANN, Logic Gates & CNN)',
          titleAr: 'المحاضرات 3 و 4 و 5: الجداول + البوابات المنطقية + قوانين CNN',
          actionLabel: 'Open L4',
          onAction: () => onOpenLecture('lec4'),
        },
        {
          dayLabel: 'Evening',
          titleEn: 'Full 75-Question Review & Wrong Answers',
          titleAr: 'مراجعة سريعة وحل الأسئلة الخاطئة فقط',
          actionLabel: 'Practice L5',
          onAction: () => onPracticeLecture('lec5'),
        },
      ];
    }
    if (d <= 3) {
      return [
        {
          dayLabel: 'Day 1',
          titleEn: 'Lecture 1 + Lecture 2 (Notes & MCQs)',
          titleAr: 'المحاضرة 1 + المحاضرة 2 (قراءة وحل 30 سؤالاً)',
          actionLabel: 'Start L1',
          onAction: () => onOpenLecture('lec1'),
        },
        {
          dayLabel: 'Day 2',
          titleEn: 'Lectures 3, 4 & 5 (Tables, Gates & CNN)',
          titleAr: 'المحاضرات 3 و 4 و 5 (جداول وبوابات ومختبر CNN)',
          actionLabel: 'Start L3',
          onAction: () => onOpenLecture('lec3'),
        },
        {
          dayLabel: `Day ${d}`,
          titleEn: 'Flashcards + Timed Mock Exam + Clear Errors',
          titleAr: 'بطاقات الحفظ + امتحان تجريبي مؤقّت + مراجعة الأخطاء',
          actionLabel: 'Flashcards',
          onAction: onOpenFlashcards,
        },
      ];
    }
    return [
      {
        dayLabel: 'Day 1',
        titleEn: 'Lecture 1: Intro, History & AI Types',
        titleAr: 'المحاضرة 1: المقدمة والتاريخ وأنواع AI + 15 سؤالاً',
        actionLabel: 'Study L1',
        onAction: () => onOpenLecture('lec1'),
      },
      {
        dayLabel: 'Day 2',
        titleEn: 'Lecture 2: ML Types & Traditional vs ML',
        titleAr: 'المحاضرة 2: أنواع تعلم الآلة والمقارنة + 15 سؤالاً',
        actionLabel: 'Study L2',
        onAction: () => onOpenLecture('lec2'),
      },
      {
        dayLabel: 'Day 3',
        titleEn: 'Lecture 3: Biological vs ANN & Taxonomy',
        titleAr: 'المحاضرة 3: العصبون وجدول التصنيف ص11 + 15 سؤالاً',
        actionLabel: 'Study L3',
        onAction: () => onOpenLecture('lec3'),
      },
      {
        dayLabel: 'Day 4',
        titleEn: 'Lecture 4: Logic Gates & Truth Tables',
        titleAr: 'المحاضرة 4: البوابات المنطقية وجداول الحقيقة + 15 سؤالاً',
        actionLabel: 'Study L4',
        onAction: () => onOpenLecture('lec4'),
      },
      {
        dayLabel: 'Day 5',
        titleEn: 'Lecture 5: DL, CNN Math & Activations',
        titleAr: 'المحاضرة 5: التعلم العميق وحسابات CNN + 15 سؤالاً',
        actionLabel: 'Study L5',
        onAction: () => onOpenLecture('lec5'),
      },
      {
        dayLabel: d > 5 ? `Days 6–${d}` : 'Final Review',
        titleEn: 'Flashcards, Wrong Answers & Timed Mock',
        titleAr: 'بطاقات الحفظ، تصفير الأخطاء، وامتحان تجريبي كامل',
        actionLabel: 'Flashcards',
        onAction: onOpenFlashcards,
      },
    ];
  })();

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 sm:space-y-6 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
            Study Control &amp; Exam Planner
          </h2>
          <p className="ar-text text-sm text-slate-600 dark:text-slate-400">
            اضبط موعد امتحانك وهدفك اليومي وتابع نسبة جاهزيتك الدقيقة لكل محاضرة من المحاضرات الخمس.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-left sm:text-right">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall Readiness</p>
            <p className="font-display text-2xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
              {overallReadiness}%
            </p>
          </div>
        </div>
      </div>

      {/* Exam Date & Daily Goal Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="exam-date-input"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <Calendar className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              Exam Date · موعد الامتحان
            </label>
            {daysLeft !== null && (
              <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                {daysLeft} {daysLeft === 1 ? 'day left' : 'days left'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id="exam-date-input"
              type="date"
              value={progress.examDate}
              onChange={(e) => onSetExamDate(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none sm:flex-none sm:py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="flex items-center gap-1.5">
              {[1, 3, 5, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSetExamDate(formatFutureDate(d))}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700 sm:py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <Target className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              Today&apos;s MCQ Goal · هدف الأسئلة اليومي
            </span>
            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              {progress.dailyAnsweredCount} / {progress.dailyMcqGoal} today
            </span>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={progress.dailyMcqGoal}
              onChange={(e) => onSetDailyGoal(Number(e.target.value))}
              className="flex-1 accent-emerald-600"
              aria-label="Daily MCQ goal"
            />
            <span className="w-16 text-right font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {progress.dailyMcqGoal} Q/day
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
              style={{ width: `${dailyRatio}%` }}
            />
          </div>
        </div>
      </div>

      {/* Per-Lecture Mastery Checklist — mobile cards */}
      <div className="space-y-3 md:hidden">
        {lectureStats.map((st) => (
          <div
            key={st.lec.id}
            className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-800/30"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{st.lec.shortLabel}</p>
                <p className="ar-text text-xs text-slate-500 dark:text-slate-400">{st.lec.titleAr}</p>
              </div>
              <span className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums shrink-0">
                {st.readiness}%
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={`h-full transition-all duration-300 ${
                  st.readiness >= 80
                    ? 'bg-emerald-600 dark:bg-emerald-500'
                    : 'bg-blue-700 dark:bg-blue-500'
                }`}
                style={{ width: `${st.readiness}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                <span>Read {st.readDone}/{st.readTotal}</span>
                <span>MCQ {st.mcqDone}/{st.mcqTotal}</span>
                <span>Cards {st.cardDone}/{st.cardTotal}</span>
              </div>

              {st.readDone < st.readTotal ? (
                <button
                  type="button"
                  onClick={() => onOpenLecture(st.lec.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  Read
                  <ArrowRight className="h-3 w-3" />
                </button>
              ) : st.mcqDone < st.mcqTotal ? (
                <button
                  type="button"
                  onClick={() => onPracticeLecture(st.lec.id)}
                  className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-2.5 py-1.5 text-xs font-semibold text-white dark:bg-blue-600 whitespace-nowrap shrink-0"
                >
                  Quiz
                  <ArrowRight className="h-3 w-3" />
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Ready
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Per-Lecture Mastery Checklist — desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block dark:border-slate-800">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              <th className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">Lecture · المحاضرة</th>
              <th className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">Read · القراءة</th>
              <th className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">MCQs · الأسئلة</th>
              <th className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">Cards · البطاقات</th>
              <th className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">Readiness</th>
              <th className="px-4 py-2.5 text-right font-semibold text-slate-800 dark:text-slate-200">Next Step</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {lectureStats.map((st) => (
              <tr key={st.lec.id} className="bg-white dark:bg-slate-900">
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{st.lec.shortLabel}</div>
                  <div className="ar-text text-xs text-slate-500 dark:text-slate-400">{st.lec.titleAr}</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs tabular-nums">
                  {st.readDone}/{st.readTotal}
                </td>
                <td className="px-4 py-3 font-mono text-xs tabular-nums">
                  <span>{st.mcqDone}/{st.mcqTotal}</span>
                  {st.mcqWrong > 0 && (
                    <span className="ml-1.5 text-rose-600 dark:text-rose-400">({st.mcqWrong} err)</span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs tabular-nums">
                  {st.cardDone}/{st.cardTotal}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full transition-all duration-300 ${
                          st.readiness >= 80
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : 'bg-blue-700 dark:bg-blue-500'
                        }`}
                        style={{ width: `${st.readiness}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums">{st.readiness}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  {st.readDone < st.readTotal ? (
                    <button
                      type="button"
                      onClick={() => onOpenLecture(st.lec.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      Read
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ) : st.mcqDone < st.mcqTotal ? (
                    <button
                      type="button"
                      onClick={() => onPracticeLecture(st.lec.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 whitespace-nowrap"
                    >
                      Quiz
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Ready
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Generated Day-by-Day Schedule */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Suggested Schedule ({daysLeft ?? 5}-day plan)
          </h3>
          <span className="ar-text text-xs text-slate-500 dark:text-slate-400">
            توزيع مقترح للمادة حسب عدد الأيام المتبقية
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {planDays.map((item) => (
            <div
              key={item.dayLabel}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="space-y-1">
                <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {item.dayLabel}
                </span>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.titleEn}</p>
                <p className="ar-text text-xs text-slate-600 dark:text-slate-400">{item.titleAr}</p>
              </div>
              <button
                type="button"
                onClick={item.onAction}
                className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                {item.actionLabel}
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
