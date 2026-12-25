import { BookOpen, ClipboardCheck, Home, Layers, Moon, Search, Sun } from 'lucide-react';
import { NavTab } from '../types';

interface TopBarProps {
  activeTab: NavTab;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectTab: (tab: NavTab) => void;
  onStartQuickQuiz: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: typeof Home }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: Home },
  { id: 'lectures', label: 'Lectures', shortLabel: 'Lectures', icon: BookOpen },
  { id: 'mcq', label: 'MCQ Exam', shortLabel: 'MCQ', icon: ClipboardCheck },
  { id: 'review', label: 'Review', shortLabel: 'Review', icon: Layers },
  { id: 'glossary', label: 'Glossary', shortLabel: 'Glossary', icon: Search },
];

export function TopBar({
  activeTab,
  darkMode,
  onToggleDarkMode,
  onSelectTab,
  onStartQuickQuiz,
}: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            AI Exam Studio
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
                    isActive
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-3.5 h-0.5 bg-blue-700 dark:bg-blue-400" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onStartQuickQuiz}
              className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:px-4 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:ring-offset-slate-950 whitespace-nowrap shrink-0"
            >
              Start Quiz
            </button>
          </div>
        </div>
      </header>

      {/* Fixed bottom thumb-friendly navigation bar for mobile phones */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/95 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold transition-colors ${
                  isActive
                    ? 'text-blue-700 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <span className="absolute inset-x-3 top-0 h-0.5 rounded-b-full bg-blue-700 dark:bg-blue-400" />
                )}
                <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className="leading-none whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
