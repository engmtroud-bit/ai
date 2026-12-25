export type LectureId = 'lec1' | 'lec2' | 'lec3' | 'lec4' | 'lec5';

export type NavTab = 'overview' | 'lectures' | 'mcq' | 'review' | 'glossary';

export type ReadingMode = 'bilingual' | 'english' | 'recall';

export interface BilingualItem {
  en: string;
  ar: string;
}

export type ContentBlock =
  | {
      type: 'paragraph';
      en: string;
      ar: string;
    }
  | {
      type: 'subheading';
      en: string;
      ar: string;
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: BilingualItem[];
    }
  | {
      type: 'table';
      caption?: BilingualItem;
      headers: BilingualItem[];
      rows: BilingualItem[][];
    }
  | {
      type: 'formula';
      label?: BilingualItem;
      expression: string;
      variables?: BilingualItem[];
    }
  | {
      type: 'examNote';
      title: BilingualItem;
      en: string;
      ar: string;
    }
  | {
      type: 'diagramNote';
      title: BilingualItem;
      steps: BilingualItem[];
    };

export interface LectureSection {
  id: string;
  page: number;
  headingEn: string;
  headingAr: string;
  blocks: ContentBlock[];
}

export interface Lecture {
  id: LectureId;
  number: number;
  shortLabel: string;
  titleEn: string;
  titleAr: string;
  instructor: string;
  course: string;
  department: string;
  pageCount: number;
  pdfPath: string;
  summaryEn: string;
  summaryAr: string;
  keyFocusEn: string[];
  keyFocusAr: string[];
  sections: LectureSection[];
}

export interface McqQuestion {
  id: string;
  lectureId: LectureId;
  page: number;
  topicEn: string;
  topicAr: string;
  difficulty: 'core' | 'tricky' | 'calculation';
  questionEn: string;
  questionAr: string;
  options: BilingualItem[];
  correctIndex: number;
  explanationEn: string;
  explanationAr: string;
}

export interface Flashcard {
  id: string;
  lectureId: LectureId;
  page: number;
  termEn: string;
  termAr: string;
  definitionEn: string;
  definitionAr: string;
}

export interface GlossaryEntry {
  id: string;
  lectureId: LectureId;
  page: number;
  termEn: string;
  termAr: string;
  noteEn: string;
  noteAr: string;
}

export interface QuizAttemptRecord {
  id: string;
  date: string;
  label: string;
  score: number;
  total: number;
  percentage: number;
}

export interface SavedHighlight {
  key: string;
  lectureId: LectureId;
  sectionId: string;
  page: number;
  textEn: string;
  textAr: string;
  createdAt: string;
}

export interface SavedNote {
  key: string;
  lectureId: LectureId;
  sectionId: string;
  page: number;
  labelEn: string;
  noteText: string;
  updatedAt: string;
}

export interface StudyProgress {
  studiedSections: string[];
  answeredCorrectIds: string[];
  wrongIds: string[];
  bookmarkedMcqIds: string[];
  masteredFlashcardIds: string[];
  reviewFlashcardIds: string[];
  quizHistory: QuizAttemptRecord[];
  readingMode: ReadingMode;
  darkMode: boolean;
  showMcqArabic: boolean;
  examDate: string;
  dailyMcqGoal: number;
  dailyAnsweredDate: string;
  dailyAnsweredCount: number;
  highlights: SavedHighlight[];
  notes: SavedNote[];
}
