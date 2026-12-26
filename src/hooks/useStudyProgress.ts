import { useEffect, useState } from 'react';
import { QuizAttemptRecord, ReadingMode, SavedHighlight, SavedNote, StudyProgress } from '../types';

const STORAGE_KEY = 'ai_exam_studio_progress_v1';

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_PROGRESS: StudyProgress = {
  studiedSections: [],
  answeredCorrectIds: [],
  wrongIds: [],
  bookmarkedMcqIds: [],
  masteredFlashcardIds: [],
  reviewFlashcardIds: [],
  quizHistory: [],
  readingMode: 'bilingual',
  darkMode: false,
  showMcqArabic: true,
  examDate: '',
  dailyMcqGoal: 15,
  dailyAnsweredDate: getTodayKey(),
  dailyAnsweredCount: 0,
  highlights: [],
  notes: [],
};

function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    const today = getTodayKey();
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      studiedSections: Array.isArray(parsed.studiedSections) ? parsed.studiedSections : [],
      answeredCorrectIds: Array.isArray(parsed.answeredCorrectIds) ? parsed.answeredCorrectIds : [],
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      bookmarkedMcqIds: Array.isArray(parsed.bookmarkedMcqIds) ? parsed.bookmarkedMcqIds : [],
      masteredFlashcardIds: Array.isArray(parsed.masteredFlashcardIds) ? parsed.masteredFlashcardIds : [],
      reviewFlashcardIds: Array.isArray(parsed.reviewFlashcardIds) ? parsed.reviewFlashcardIds : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      showMcqArabic: typeof parsed.showMcqArabic === 'boolean' ? parsed.showMcqArabic : true,
      dailyMcqGoal: typeof parsed.dailyMcqGoal === 'number' && parsed.dailyMcqGoal > 0 ? parsed.dailyMcqGoal : 15,
      dailyAnsweredDate: today,
      dailyAnsweredCount:
        parsed.dailyAnsweredDate === today && typeof parsed.dailyAnsweredCount === 'number'
          ? parsed.dailyAnsweredCount
          : 0,
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const handleBeforePrint = () => {
      root.classList.remove('dark');
    };
    const handleAfterPrint = () => {
      if (progress.darkMode) {
        root.classList.add('dark');
      }
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [progress.darkMode]);

  const toggleSectionStudied = (sectionId: string) => {
    setProgress((prev) => {
      const exists = prev.studiedSections.includes(sectionId);
      return {
        ...prev,
        studiedSections: exists
          ? prev.studiedSections.filter((id) => id !== sectionId)
          : [...prev.studiedSections, sectionId],
      };
    });
  };

  const recordMcqAnswer = (questionId: string, isCorrect: boolean) => {
    const today = getTodayKey();
    setProgress((prev) => {
      const dailyCount = prev.dailyAnsweredDate === today ? prev.dailyAnsweredCount + 1 : 1;
      if (isCorrect) {
        return {
          ...prev,
          answeredCorrectIds: prev.answeredCorrectIds.includes(questionId)
            ? prev.answeredCorrectIds
            : [...prev.answeredCorrectIds, questionId],
          wrongIds: prev.wrongIds.filter((id) => id !== questionId),
          dailyAnsweredDate: today,
          dailyAnsweredCount: dailyCount,
        };
      }
      return {
        ...prev,
        wrongIds: prev.wrongIds.includes(questionId) ? prev.wrongIds : [...prev.wrongIds, questionId],
        dailyAnsweredDate: today,
        dailyAnsweredCount: dailyCount,
      };
    });
  };

  const toggleBookmarkMcq = (questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedMcqIds.includes(questionId);
      return {
        ...prev,
        bookmarkedMcqIds: exists
          ? prev.bookmarkedMcqIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedMcqIds, questionId],
      };
    });
  };

  const markFlashcard = (cardId: string, status: 'mastered' | 'review') => {
    setProgress((prev) => ({
      ...prev,
      masteredFlashcardIds:
        status === 'mastered'
          ? [...new Set([...prev.masteredFlashcardIds, cardId])]
          : prev.masteredFlashcardIds.filter((id) => id !== cardId),
      reviewFlashcardIds:
        status === 'review'
          ? [...new Set([...prev.reviewFlashcardIds, cardId])]
          : prev.reviewFlashcardIds.filter((id) => id !== cardId),
    }));
  };

  const addQuizRecord = (record: Omit<QuizAttemptRecord, 'id' | 'date'>) => {
    setProgress((prev) => ({
      ...prev,
      quizHistory: [
        {
          ...record,
          id: `${Date.now()}`,
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        },
        ...prev.quizHistory,
      ].slice(0, 12),
    }));
  };

  const setReadingMode = (mode: ReadingMode) => {
    setProgress((prev) => ({ ...prev, readingMode: mode }));
  };

  const setShowMcqArabic = (show: boolean) => {
    setProgress((prev) => ({ ...prev, showMcqArabic: show }));
  };

  const setExamDate = (date: string) => {
    setProgress((prev) => ({ ...prev, examDate: date }));
  };

  const setDailyMcqGoal = (goal: number) => {
    setProgress((prev) => ({ ...prev, dailyMcqGoal: Math.max(5, Math.min(60, goal)) }));
  };

  const toggleHighlight = (item: Omit<SavedHighlight, 'createdAt'>) => {
    setProgress((prev) => {
      const exists = prev.highlights.some((h) => h.key === item.key);
      if (exists) {
        return { ...prev, highlights: prev.highlights.filter((h) => h.key !== item.key) };
      }
      return {
        ...prev,
        highlights: [
          {
            ...item,
            createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          },
          ...prev.highlights,
        ],
      };
    });
  };

  const removeHighlight = (key: string) => {
    setProgress((prev) => ({ ...prev, highlights: prev.highlights.filter((h) => h.key !== key) }));
  };

  const saveNote = (item: Omit<SavedNote, 'updatedAt'>) => {
    const trimmed = item.noteText.trim();
    setProgress((prev) => {
      if (!trimmed) {
        return { ...prev, notes: prev.notes.filter((n) => n.key !== item.key) };
      }
      const existing = prev.notes.some((n) => n.key === item.key);
      const record: SavedNote = {
        ...item,
        noteText: trimmed,
        updatedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      };
      return {
        ...prev,
        notes: existing
          ? prev.notes.map((n) => (n.key === item.key ? record : n))
          : [record, ...prev.notes],
      };
    });
  };

  const deleteNote = (key: string) => {
    setProgress((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.key !== key) }));
  };

  const toggleDarkMode = () => {
    setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const resetAllProgress = () => {
    setProgress({
      ...DEFAULT_PROGRESS,
      readingMode: progress.readingMode,
      darkMode: progress.darkMode,
      showMcqArabic: progress.showMcqArabic,
    });
  };

  return {
    progress,
    toggleSectionStudied,
    recordMcqAnswer,
    toggleBookmarkMcq,
    markFlashcard,
    addQuizRecord,
    setReadingMode,
    setShowMcqArabic,
    setExamDate,
    setDailyMcqGoal,
    toggleHighlight,
    removeHighlight,
    saveNote,
    deleteNote,
    toggleDarkMode,
    resetAllProgress,
  };
}
