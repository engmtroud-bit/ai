/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GlossaryView } from './components/GlossaryView';
import { LectureReaderView } from './components/LectureReaderView';
import { McqExamView, McqInitialConfig } from './components/McqExamView';
import { OverviewView } from './components/OverviewView';
import { ReviewSection, ReviewView } from './components/ReviewView';
import { SpeechToast } from './components/SpeechToast';
import { TopBar } from './components/TopBar';
import { AUTHOR_CREDIT } from './data/quotes';
import { useStudyProgress } from './hooks/useStudyProgress';
import { LectureId, NavTab } from './types';

export default function App() {
  const {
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
  } = useStudyProgress();

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [selectedLectureId, setSelectedLectureId] = useState<LectureId>('lec1');
  const [reviewSection, setReviewSection] = useState<ReviewSection>('tables');
  const [mcqConfig, setMcqConfig] = useState<McqInitialConfig | undefined>(undefined);

  const navigateTop = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLecture = (id: LectureId) => {
    setSelectedLectureId(id);
    navigateTop('lectures');
  };

  const handleStartMcqMode = (mode: 'all' | 'wrong' | 'exam') => {
    setMcqConfig({
      lectureFilter: 'all',
      pool: mode === 'wrong' ? 'wrong' : 'all',
      mode: mode === 'exam' ? 'exam' : 'practice',
      nonce: Date.now(),
    });
    navigateTop('mcq');
  };

  const handlePracticeLecture = (lectureId: LectureId) => {
    setMcqConfig({
      lectureFilter: lectureId,
      pool: 'all',
      mode: 'practice',
      nonce: Date.now(),
    });
    navigateTop('mcq');
  };

  const handleOpenReview = (sec: ReviewSection) => {
    setReviewSection(sec);
    navigateTop('review');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        darkMode={progress.darkMode}
        onToggleDarkMode={toggleDarkMode}
        onSelectTab={navigateTop}
        onStartQuickQuiz={() => handleStartMcqMode('exam')}
      />

      <main className="pb-8 md:pb-16">
        {activeTab === 'overview' && (
          <OverviewView
            progress={progress}
            onOpenLecture={handleOpenLecture}
            onPracticeLecture={handlePracticeLecture}
            onStartMcqMode={handleStartMcqMode}
            onOpenReview={handleOpenReview}
            onSetExamDate={setExamDate}
            onSetDailyGoal={setDailyMcqGoal}
            onToggleDarkMode={toggleDarkMode}
            onResetProgress={resetAllProgress}
          />
        )}

        {activeTab === 'lectures' && (
          <LectureReaderView
            selectedLectureId={selectedLectureId}
            onSelectLecture={setSelectedLectureId}
            readingMode={progress.readingMode}
            onChangeReadingMode={setReadingMode}
            studiedSections={progress.studiedSections}
            onToggleStudied={toggleSectionStudied}
            highlights={progress.highlights}
            notes={progress.notes}
            onToggleHighlight={toggleHighlight}
            onSaveNote={saveNote}
            onDeleteNote={deleteNote}
            onOpenExamNight={() => handleOpenReview('exam-night')}
            onPracticeThisLecture={handlePracticeLecture}
          />
        )}

        {activeTab === 'mcq' && (
          <McqExamView
            progress={progress}
            initialConfig={mcqConfig}
            onRecordAnswer={recordMcqAnswer}
            onToggleBookmark={toggleBookmarkMcq}
            onSetShowMcqArabic={setShowMcqArabic}
            onAddQuizRecord={addQuizRecord}
          />
        )}

        {activeTab === 'review' && (
          <ReviewView
            initialSection={reviewSection}
            progress={progress}
            onMarkFlashcard={markFlashcard}
            onRemoveHighlight={removeHighlight}
            onDeleteNote={deleteNote}
            onJumpToLecture={handleOpenLecture}
          />
        )}

        {activeTab === 'glossary' && <GlossaryView />}
      </main>

      <footer className="site-footer border-t border-slate-200 bg-white pt-6 pb-24 text-center text-xs text-slate-500 md:py-6 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>AI Exam Studio · Computer Techniques Engineering · Lectures 1–5</span>
          <span className="ar-text font-semibold text-blue-700 dark:text-blue-400">{AUTHOR_CREDIT}</span>
        </div>
      </footer>

      <SpeechToast />
    </div>
  );
}
