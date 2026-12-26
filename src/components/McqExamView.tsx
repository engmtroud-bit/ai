import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Languages,
  Printer,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { LECTURES, LECTURE_MAP } from '../data';
import { MCQ_BANK } from '../data/mcqBank';
import { AUTHOR_CREDIT, CLOSING_WISDOM_QUOTE } from '../data/quotes';
import { useSpeech } from '../hooks/useSpeech';
import { LectureId, McqQuestion, StudyProgress } from '../types';
import { PrintableMcqSheet } from './PrintableMcqSheet';

export interface McqInitialConfig {
  lectureFilter?: LectureId | 'all';
  pool?: 'all' | 'wrong' | 'bookmarked' | 'tricky';
  mode?: 'practice' | 'exam';
  nonce?: number;
}

interface McqExamViewProps {
  progress: StudyProgress;
  initialConfig?: McqInitialConfig;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onToggleBookmark: (questionId: string) => void;
  onSetShowMcqArabic: (show: boolean) => void;
  onAddQuizRecord: (record: { label: string; score: number; total: number; percentage: number }) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function McqExamView({
  progress,
  initialConfig,
  onRecordAnswer,
  onToggleBookmark,
  onSetShowMcqArabic,
  onAddQuizRecord,
}: McqExamViewProps) {
  const [phase, setPhase] = useState<'setup' | 'running' | 'results' | 'printable'>('setup');
  const [lectureFilter, setLectureFilter] = useState<LectureId | 'all'>('all');
  const [pool, setPool] = useState<'all' | 'wrong' | 'bookmarked' | 'tricky'>('all');
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [countOption, setCountOption] = useState<'10' | '15' | '30' | '50' | 'all'>('15');
  const [shuffleQuestions, setShuffleQuestions] = useState(true);

  const [sessionQuestions, setSessionQuestions] = useState<McqQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const showArabic = progress.showMcqArabic;
  const { speakingKey, speakingLang, speak, speakBoth, stop } = useSpeech(0.9);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sessionLabel, setSessionLabel] = useState('');

  useEffect(() => {
    if (!initialConfig) return;
    if (initialConfig.lectureFilter) setLectureFilter(initialConfig.lectureFilter);
    if (initialConfig.pool) setPool(initialConfig.pool);
    if (initialConfig.mode) setMode(initialConfig.mode);
    setPhase('setup');
  }, [initialConfig]);

  const matchingPool = useMemo(() => {
    let list = MCQ_BANK;
    if (lectureFilter !== 'all') {
      list = list.filter((q) => q.lectureId === lectureFilter);
    }
    if (pool === 'wrong') {
      list = list.filter((q) => progress.wrongIds.includes(q.id));
    } else if (pool === 'bookmarked') {
      list = list.filter((q) => progress.bookmarkedMcqIds.includes(q.id));
    } else if (pool === 'tricky') {
      list = list.filter((q) => q.difficulty === 'tricky' || q.difficulty === 'calculation');
    }
    return list;
  }, [lectureFilter, pool, progress.wrongIds, progress.bookmarkedMcqIds]);

  const startSession = (customQuestions?: McqQuestion[], customLabel?: string) => {
    const source = customQuestions ?? matchingPool;
    if (source.length === 0) return;

    const ordered = shuffleQuestions ? shuffleArray(source) : [...source];
    const limit =
      customQuestions || countOption === 'all' ? ordered.length : Math.min(Number(countOption), ordered.length);
    const selected = ordered.slice(0, limit);

    setSessionQuestions(selected);
    setCurrentIndex(0);
    setAnswers({});
    setSecondsLeft(selected.length * 60); // 1 min per question in Exam mode
    setSessionLabel(
      customLabel ??
        `${lectureFilter === 'all' ? 'All Lectures' : LECTURE_MAP[lectureFilter].shortLabel} · ${
          mode === 'exam' ? 'Timed Exam' : 'Practice'
        }`
    );
    setPhase('running');
  };

  const finishSession = () => {
    let correct = 0;
    sessionQuestions.forEach((q) => {
      const picked = answers[q.id];
      const isRight = picked === q.correctIndex;
      if (isRight) correct += 1;
      if (mode === 'exam' && picked !== undefined) {
        onRecordAnswer(q.id, isRight);
      }
    });
    const percentage = Math.round((correct / sessionQuestions.length) * 100);
    onAddQuizRecord({
      label: sessionLabel,
      score: correct,
      total: sessionQuestions.length,
      percentage,
    });
    setPhase('results');
  };

  // Countdown timer for exam mode
  useEffect(() => {
    if (phase !== 'running' || mode !== 'exam') return;
    if (secondsLeft <= 0) {
      finishSession();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mode, secondsLeft]);

  const currentQuestion = sessionQuestions[currentIndex];
  const selectedChoice = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isAnswered = selectedChoice !== undefined;

  const handleSelectOption = (optIdx: number) => {
    if (!currentQuestion) return;
    if (mode === 'practice' && isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }));
    if (mode === 'practice') {
      onRecordAnswer(currentQuestion.id, optIdx === currentQuestion.correctIndex);
    }
  };

  // Keyboard shortcuts (A/B/C/D and arrows)
  useEffect(() => {
    if (phase !== 'running' || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['a', 'b', 'c', 'd'].includes(key)) {
        handleSelectOption(key.charCodeAt(0) - 97);
      } else if (e.key === 'ArrowRight' && currentIndex < sessionQuestions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentQuestion, currentIndex, isAnswered, mode]);

  useEffect(() => {
    stop();
  }, [currentIndex, phase, stop]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'printable') {
    return (
      <PrintableMcqSheet
        initialLectureFilter={lectureFilter}
        onBack={() => setPhase('setup')}
      />
    );
  }

  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              MCQ Practice &amp; Mock Exam
            </h1>
            <p className="ar-text mt-1 text-sm text-slate-600 dark:text-slate-400">
              بنك كامل يضم {MCQ_BANK.length} سؤالاً باللغة الإنكليزية مع الترجمة العربية تحت كل سؤال، ويمكنك عرضها جميعاً وطباعتها كملف PDF أو ورق A4.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPhase('printable')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-blue-600 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 sm:w-auto dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" />
            Print All {MCQ_BANK.length} MCQs · طباعة الأسئلة
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            {/* Lecture filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                1. Choose Lectures · اختر المحاضرات
              </label>
              <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setLectureFilter('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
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
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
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
            </div>

            {/* Pool filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                2. Question Set · نوع الأسئلة
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'all', title: 'All Questions', ar: 'جميع الأسئلة' },
                    { id: 'tricky', title: 'Tricky & Calculations', ar: 'أسئلة فخية وحسابية' },
                    { id: 'wrong', title: `Wrong (${progress.wrongIds.length})`, ar: 'الأخطاء السابقة' },
                    { id: 'bookmarked', title: `Saved (${progress.bookmarkedMcqIds.length})`, ar: 'الأسئلة المحفوظة' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPool(item.id)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                      pool === item.id
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <p className="text-xs font-semibold">{item.title}</p>
                    <p className="ar-text text-[11px] text-slate-500 dark:text-slate-400">{item.ar}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                3. Mode · وضع الاختبار
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('practice')}
                  className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    mode === 'practice'
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <p className="text-xs font-semibold">Practice Mode</p>
                  <p className="ar-text text-[11px] text-slate-500 dark:text-slate-400">
                    تصحيح فوري وشرح + ترجمة
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('exam')}
                  className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    mode === 'exam'
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <p className="text-xs font-semibold">Timed Exam Simulation</p>
                  <p className="ar-text text-[11px] text-slate-500 dark:text-slate-400">
                    مؤقّت · تظهر النتيجة بالنهاية
                  </p>
                </button>
              </div>
            </div>

            {/* Translation display preference */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                4. Question Language · لغة الأسئلة والخيارات
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSetShowMcqArabic(true)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    showArabic
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <p className="text-xs font-semibold">English + Arabic</p>
                  <p className="ar-text text-[11px] text-slate-500 dark:text-slate-400">
                    السؤال والخيارات مترجمة دائماً
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onSetShowMcqArabic(false)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    !showArabic
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <p className="text-xs font-semibold">English Only</p>
                  <p className="ar-text text-[11px] text-slate-500 dark:text-slate-400">
                    اختبار ذاتي مثل الامتحان
                  </p>
                </button>
              </div>
            </div>

            {/* Count + Shuffle */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['10', '15', '30', '50', 'all'] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setCountOption(cnt)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold tabular-nums whitespace-nowrap ${
                      countOption === cnt
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {cnt === 'all' ? `All (${matchingPool.length})` : cnt}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShuffleQuestions((s) => !s)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  shuffleQuestions
                    ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                <Shuffle className="h-3.5 w-3.5" />
                Shuffle {shuffleQuestions ? 'On' : 'Off'}
              </button>
            </div>

            <button
              type="button"
              disabled={matchingPool.length === 0}
              onClick={() => startSession()}
              className="w-full rounded-lg bg-blue-700 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {matchingPool.length === 0
                ? 'No questions in this selection'
                : `Start ${mode === 'exam' ? 'Timed Exam' : 'Practice'} (${
                    countOption === 'all' ? matchingPool.length : Math.min(Number(countOption), matchingPool.length)
                  } Questions)`}
            </button>
          </div>

          {/* Right sidebar: Tips + Recent Scores */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Exam Controls &amp; Shortcuts
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li>Press keys <kbd className="font-mono font-semibold text-slate-900 dark:text-slate-100">A B C D</kbd> to pick an answer quickly.</li>
                <li>Press <kbd className="font-mono font-semibold text-slate-900 dark:text-slate-100">← / →</kbd> to navigate between questions.</li>
                <li>Use <span className="font-semibold text-slate-900 dark:text-slate-100">Translate</span> on any question only when stuck on a word.</li>
                <li className="ar-text pt-1 border-t border-slate-100 dark:border-slate-800">
                  التدريب الأفضل: حاول فهم السؤال بالإنكليزية أولاً، ولا تكشف الترجمة إلا عند الحاجة.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Recent Attempts
              </h2>
              {progress.quizHistory.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No completed quizzes yet. Your scores will be saved here automatically.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                  {progress.quizHistory.slice(0, 5).map((rec) => (
                    <div key={rec.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200">{rec.label}</p>
                        <p className="text-slate-400 tabular-nums">{rec.date}</p>
                      </div>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          rec.percentage >= 70
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {rec.score}/{rec.total} ({rec.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    const correctCount = sessionQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
    const totalCount = sessionQuestions.length;
    const pct = Math.round((correctCount / totalCount) * 100);
    const missedQuestions = sessionQuestions.filter((q) => answers[q.id] !== q.correctIndex);

    const byLecture = LECTURES.map((lec) => {
      const subset = sessionQuestions.filter((q) => q.lectureId === lec.id);
      const right = subset.filter((q) => answers[q.id] === q.correctIndex).length;
      return { lec, total: subset.length, right };
    }).filter((x) => x.total > 0);

    return (
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{sessionLabel}</p>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
              Score: {correctCount} / {totalCount} ({pct}%)
            </h1>
            <p className="ar-text text-sm font-semibold text-blue-700 dark:text-blue-400">
              {pct >= 85 ? 'ممتاز جداً! جاهز للامتحان' : pct >= 65 ? 'جيد جداً — راجع الأخطاء للوصول للعلامة الكاملة' : 'بداية ممتازة — راجع المحاضرات وأعد المحاولة'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {byLecture.map(({ lec, total, right }) => (
              <div key={lec.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{lec.shortLabel}</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {right}/{total}
                </p>
              </div>
            ))}
          </div>

          <div className="no-print mt-6 flex flex-wrap gap-3">
            {missedQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => startSession(missedQuestions, 'Retry Missed Questions')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry Missed ({missedQuestions.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Review · طباعة المراجعة
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Back to Exam Setup
            </button>
          </div>
        </div>

        {/* Review All Questions */}
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
            Detailed Bilingual Review
          </h2>
          {sessionQuestions.map((q, idx) => {
            const picked = answers[q.id];
            const isRight = picked === q.correctIndex;
            return (
              <article
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Q{idx + 1} · {LECTURE_MAP[q.lectureId].shortLabel} · Page {q.page}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isRight ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isRight ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {isRight ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <p className="mt-2 font-semibold text-slate-900 dark:text-slate-100">{q.questionEn}</p>
                <p className="ar-text text-sm text-slate-600 dark:text-slate-400">{q.questionAr}</p>
                <div className="mt-3 space-y-1 text-xs">
                  {!isRight && (
                    <p className="text-rose-700 dark:text-rose-400">
                      Your answer: {picked !== undefined ? `${OPTION_LETTERS[picked]}. ${q.options[picked].en}` : 'Skipped'}
                    </p>
                  )}
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Correct answer: {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex].en} ({q.options[q.correctIndex].ar})
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{q.explanationEn}</p>
                  <p className="ar-text text-slate-600 dark:text-slate-400">{q.explanationAr}</p>
                </div>
              </article>
            );
          })}

          <div className="print-card rounded-xl border border-dashed border-blue-200 bg-blue-50/40 px-5 py-4 text-center dark:border-blue-900/60 dark:bg-blue-950/20">
            <p className="ar-text text-center text-sm font-semibold text-blue-950 dark:text-blue-100">
              {CLOSING_WISDOM_QUOTE}
            </p>
            <p className="ar-text mt-1.5 text-center text-xs font-bold text-blue-700 dark:text-blue-400">
              {AUTHOR_CREDIT}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Running quiz stage
  const isBookmarked = progress.bookmarkedMcqIds.includes(currentQuestion.id);
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      {/* Quiz Top Bar — two tidy rows on phones, single row on desktop */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pb-4 dark:border-slate-800">
        <div className="flex items-center justify-between gap-3 sm:justify-start">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-md py-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap"
            >
              ← Exit
            </button>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              Q{currentIndex + 1}/{sessionQuestions.length} · {answeredCount} done
            </span>
          </div>

          <div className="flex items-center gap-2 sm:hidden">
            {mode === 'exam' && (
              <span
                className={`inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums ${
                  secondsLeft < 60 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {formatTime(secondsLeft)}
              </span>
            )}
            <button
              type="button"
              onClick={() => onToggleBookmark(currentQuestion.id)}
              aria-label="Bookmark question"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                isBookmarked
                  ? 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-3">
          {mode === 'exam' && (
            <span
              className={`hidden items-center gap-1.5 font-mono text-xs font-semibold sm:inline-flex tabular-nums ${
                secondsLeft < 60 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatTime(secondsLeft)}
            </span>
          )}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                const opts = currentQuestion.options
                  .map((o, i) => `${OPTION_LETTERS[i]}: ${o.en}`)
                  .join('. ');
                speak(currentQuestion.id, `${currentQuestion.questionEn}. ${opts}`, 'en');
              }}
              title="Listen in English"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                speakingKey === currentQuestion.id && speakingLang === 'en'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {speakingKey === currentQuestion.id && speakingLang === 'en' ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              EN
            </button>
            <button
              type="button"
              onClick={() => {
                const optsAr = currentQuestion.options
                  .map((o, i) => `${OPTION_LETTERS[i]}: ${o.ar}`)
                  .join('. ');
                speak(currentQuestion.id, `${currentQuestion.questionAr}. ${optsAr}`, 'ar');
              }}
              title="الاستماع بالعربية"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                speakingKey === currentQuestion.id && speakingLang === 'ar'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {speakingKey === currentQuestion.id && speakingLang === 'ar' ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              AR
            </button>
            <button
              type="button"
              onClick={() => {
                const optsEn = currentQuestion.options
                  .map((o, i) => `${OPTION_LETTERS[i]}: ${o.en}`)
                  .join('. ');
                const optsAr = currentQuestion.options
                  .map((o, i) => `${OPTION_LETTERS[i]}: ${o.ar}`)
                  .join('. ');
                speakBoth(
                  currentQuestion.id,
                  `${currentQuestion.questionEn}. ${optsEn}`,
                  `${currentQuestion.questionAr}. ${optsAr}`
                );
              }}
              title="Read English then Arabic"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                speakingKey === currentQuestion.id && speakingLang === 'both'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {speakingKey === currentQuestion.id && speakingLang === 'both' ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              EN+AR
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSetShowMcqArabic(!showArabic)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              showArabic
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            {showArabic ? 'EN + AR (مترجم)' : 'إظهار الترجمة'}
          </button>
          <button
            type="button"
            onClick={() => onToggleBookmark(currentQuestion.id)}
            aria-label="Bookmark question"
            className={`hidden items-center justify-center rounded-lg border p-2 transition-colors sm:inline-flex ${
              isBookmarked
                ? 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full bg-blue-700 transition-all duration-200 dark:bg-blue-500"
          style={{ width: `${((currentIndex + 1) / sessionQuestions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400 tabular-nums">
          {LECTURE_MAP[currentQuestion.lectureId].shortLabel} · Page {currentQuestion.page} · {currentQuestion.topicEn}
          {currentQuestion.difficulty !== 'core' ? ` · ${currentQuestion.difficulty === 'calculation' ? 'Calculation' : 'Tricky'}` : ''}
        </p>

        <h2 className="mt-2.5 font-display text-lg font-bold leading-snug text-slate-900 sm:mt-3 sm:text-2xl dark:text-slate-50">
          {currentQuestion.questionEn}
        </h2>

        {showArabic && (
          <p className="ar-text mt-2 rounded-lg bg-slate-50 px-3.5 py-2 text-sm font-medium text-blue-800 sm:px-4 sm:py-2.5 dark:bg-slate-800/70 dark:text-blue-300">
            {currentQuestion.questionAr}
          </p>
        )}

        {/* Options */}
        <div className="mt-6 space-y-3">
          {currentQuestion.options.map((opt, idx) => {
            const isPicked = selectedChoice === idx;
            const isCorrect = idx === currentQuestion.correctIndex;
            let stateClasses =
              'border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-600 dark:hover:bg-slate-800/70';

            if (mode === 'practice' && isAnswered) {
              if (isCorrect) {
                stateClasses =
                  'border-emerald-500 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100';
              } else if (isPicked && !isCorrect) {
                stateClasses =
                  'border-rose-500 bg-rose-50/80 text-rose-950 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-100';
              } else {
                stateClasses =
                  'border-slate-200 bg-white opacity-60 dark:border-slate-800 dark:bg-slate-900';
              }
            } else if (isPicked) {
              stateClasses =
                'border-blue-600 bg-blue-50/70 text-blue-950 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-100';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`flex w-full items-start gap-3.5 rounded-lg border px-4 py-3.5 text-left transition-colors ${stateClasses}`}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 font-mono text-xs font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-300">
                  {OPTION_LETTERS[idx]}
                </span>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{opt.en}</span>
                    {mode === 'practice' && isAnswered && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="h-4 w-4" />
                        Correct
                      </span>
                    )}
                    {mode === 'practice' && isAnswered && isPicked && !isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                        <XCircle className="h-4 w-4" />
                        Wrong
                      </span>
                    )}
                  </div>
                  {showArabic && opt.ar !== opt.en && (
                    <p className="ar-text text-xs text-slate-600 dark:text-slate-400">{opt.ar}</p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Instant Explanation in Practice Mode */}
        {mode === 'practice' && isAnswered && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Explanation · الشرح
            </p>
            <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
              {currentQuestion.explanationEn}
            </p>
            <p className="ar-text mt-1 text-sm text-slate-700 dark:text-slate-300">
              {currentQuestion.explanationAr}
            </p>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => i - 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 sm:py-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Previous
        </button>

        {currentIndex === sessionQuestions.length - 1 ? (
          <button
            type="button"
            onClick={finishSession}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-5 py-3 text-xs font-semibold text-white hover:bg-blue-800 sm:py-2.5 dark:bg-blue-600"
          >
            Finish &amp; View Results
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => i + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-5 py-3 text-xs font-semibold text-white hover:bg-slate-800 sm:py-2.5 dark:bg-slate-100 dark:text-slate-900"
          >
            Next Question
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Question Index Strip */}
      <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-4 dark:border-slate-800">
        {sessionQuestions.map((q, idx) => {
          const picked = answers[q.id];
          let cls =
            'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400';
          if (idx === currentIndex) {
            cls = 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600';
          } else if (picked !== undefined) {
            if (mode === 'practice') {
              cls =
                picked === q.correctIndex
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300';
            } else {
              cls = 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300';
            }
          }
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`h-9 w-9 rounded-md border font-mono text-xs font-semibold transition-colors sm:h-8 sm:w-8 tabular-nums ${cls}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
