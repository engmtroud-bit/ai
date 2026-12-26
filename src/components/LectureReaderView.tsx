import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Columns2,
  ExternalLink,
  Eye,
  FileText,
  Highlighter,
  MessageSquarePlus,
  Printer,
  Rows3,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LECTURES, LECTURE_MAP } from '../data';
import { AUTHOR_CREDIT, STUDY_WISDOM_QUOTES } from '../data/quotes';
import { SPEECH_RATES, useSpeech } from '../hooks/useSpeech';
import { ContentBlock, LectureId, ReadingMode, SavedHighlight, SavedNote } from '../types';

interface LectureReaderViewProps {
  selectedLectureId: LectureId;
  onSelectLecture: (id: LectureId) => void;
  readingMode: ReadingMode;
  onChangeReadingMode: (mode: ReadingMode) => void;
  studiedSections: string[];
  onToggleStudied: (sectionId: string) => void;
  highlights: SavedHighlight[];
  notes: SavedNote[];
  onToggleHighlight: (item: Omit<SavedHighlight, 'createdAt'>) => void;
  onSaveNote: (item: Omit<SavedNote, 'updatedAt'>) => void;
  onDeleteNote: (key: string) => void;
  onOpenExamNight: () => void;
  onPracticeThisLecture: (lectureId: LectureId) => void;
}

type FontScale = 'normal' | 'large' | 'xlarge';

const FONT_SCALE_EN: Record<FontScale, string> = {
  normal: 'text-[15px] leading-relaxed',
  large: 'text-[17px] leading-relaxed',
  xlarge: 'text-[19px] leading-loose',
};

const FONT_SCALE_AR: Record<FontScale, string> = {
  normal: 'text-[14.5px] leading-8',
  large: 'text-[16.5px] leading-8',
  xlarge: 'text-[18.5px] leading-9',
};

function ArabicTranslation({
  text,
  readingMode,
  blockKey,
  revealedKeys,
  onReveal,
  fontScale,
  stacked,
  className = '',
}: {
  text: string;
  readingMode: ReadingMode;
  blockKey: string;
  revealedKeys: Record<string, boolean>;
  onReveal: (key: string) => void;
  fontScale: FontScale;
  stacked: boolean;
  className?: string;
}) {
  if (readingMode === 'english') return null;

  if (readingMode === 'recall' && !revealedKeys[blockKey]) {
    return (
      <button
        type="button"
        onClick={() => onReveal(blockKey)}
        className="ar-text no-print mt-1.5 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-blue-700 dark:hover:text-blue-300"
      >
        <Eye className="h-3.5 w-3.5" />
        <span>إظهار الترجمة</span>
      </button>
    );
  }

  return (
    <p
      className={`ar-text text-slate-700 dark:text-slate-300 ${FONT_SCALE_AR[fontScale]} ${
        stacked
          ? 'mt-1.5 rounded-lg bg-slate-50/90 px-3.5 py-2 border border-slate-100 dark:bg-slate-800/45 dark:border-slate-800'
          : ''
      } ${className}`}
    >
      {text}
    </p>
  );
}

function extractEnglishText(blocks: ContentBlock[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.type === 'paragraph' || b.type === 'subheading' || b.type === 'examNote') {
      parts.push(b.en);
    } else if (b.type === 'list') {
      parts.push(b.items.map((i) => i.en).join('. '));
    } else if (b.type === 'diagramNote') {
      parts.push(b.title.en, b.steps.map((s) => s.en).join('. '));
    } else if (b.type === 'table') {
      if (b.caption) parts.push(b.caption.en);
      parts.push(b.rows.map((r) => r.map((c) => c.en).join(', ')).join('. '));
    }
  }
  return parts.join('. ');
}

function extractArabicText(blocks: ContentBlock[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.type === 'paragraph' || b.type === 'subheading' || b.type === 'examNote') {
      parts.push(b.ar);
    } else if (b.type === 'list') {
      parts.push(b.items.map((i) => i.ar).join('. '));
    } else if (b.type === 'diagramNote') {
      parts.push(b.title.ar, b.steps.map((s) => s.ar).join('. '));
    } else if (b.type === 'table') {
      if (b.caption) parts.push(b.caption.ar);
      parts.push(b.rows.map((r) => r.map((c) => c.ar).join('، ')).join('. '));
    }
  }
  return parts.join('. ');
}

export function LectureReaderView({
  selectedLectureId,
  onSelectLecture,
  readingMode,
  onChangeReadingMode,
  studiedSections,
  onToggleStudied,
  highlights,
  notes,
  onToggleHighlight,
  onSaveNote,
  onDeleteNote,
  onOpenExamNight,
  onPracticeThisLecture,
}: LectureReaderViewProps) {
  const lecture = LECTURE_MAP[selectedLectureId];
  const lectureIdx = LECTURES.findIndex((l) => l.id === selectedLectureId);
  const prevLecture = lectureIdx > 0 ? LECTURES[lectureIdx - 1] : null;
  const nextLecture = lectureIdx < LECTURES.length - 1 ? LECTURES[lectureIdx + 1] : null;

  const [viewMode, setViewMode] = useState<'notes' | 'pdf'>('notes');
  const [bilingualLayout, setBilingualLayout] = useState<'stacked' | 'side'>('stacked');
  const [fontScale, setFontScale] = useState<FontScale>('normal');
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const { speakingKey, speakingLang, rate, setRate, speak, speakBoth, stop } = useSpeech(0.9);
  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [outlineOpen, setOutlineOpen] = useState(false);

  const highlightSet = useMemo(() => new Set(highlights.map((h) => h.key)), [highlights]);
  const noteMap = useMemo(() => new Map(notes.map((n) => [n.key, n])), [notes]);

  const openNoteEditor = (key: string) => {
    const existing = noteMap.get(key);
    setEditingNoteKey(key);
    setNoteDraft(existing ? existing.noteText : '');
  };

  const renderAnnotationControls = (
    itemKey: string,
    secId: string,
    page: number,
    textEn: string,
    textAr: string
  ) => {
    const isHighlighted = highlightSet.has(itemKey);
    const savedNote = noteMap.get(itemKey);
    const isEditing = editingNoteKey === itemKey;

    return (
      <div className="mt-2 space-y-2">
        <div className="no-print flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => speak(itemKey, textEn, 'en')}
            title="Read in English"
            className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap sm:min-h-0 sm:px-2 sm:py-0.5 ${
              speakingKey === itemKey && speakingLang === 'en'
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            {speakingKey === itemKey && speakingLang === 'en' ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
            {speakingKey === itemKey && speakingLang === 'en' ? 'Stop' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => speak(itemKey, textAr, 'ar')}
            title="قراءة بالعربية"
            className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap sm:min-h-0 sm:px-2 sm:py-0.5 ${
              speakingKey === itemKey && speakingLang === 'ar'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-500 hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            {speakingKey === itemKey && speakingLang === 'ar' ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
            {speakingKey === itemKey && speakingLang === 'ar' ? 'إيقاف' : 'AR'}
          </button>

          <button
            type="button"
            onClick={() => speakBoth(itemKey, textEn, textAr)}
            title="Read English then Arabic"
            className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap sm:min-h-0 sm:px-2 sm:py-0.5 ${
              speakingKey === itemKey && speakingLang === 'both'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            {speakingKey === itemKey && speakingLang === 'both' ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
            {speakingKey === itemKey && speakingLang === 'both' ? 'Stop' : 'EN+AR'}
          </button>

          <button
            type="button"
            onClick={() =>
              onToggleHighlight({
                key: itemKey,
                lectureId: lecture.id,
                sectionId: secId,
                page,
                textEn,
                textAr,
              })
            }
            className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap sm:min-h-0 sm:px-2 sm:py-0.5 ${
              isHighlighted
                ? 'border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200'
                : 'border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <Highlighter className="h-3 w-3" />
            {isHighlighted ? 'Highlighted' : 'Highlight'}
          </button>

          <button
            type="button"
            onClick={() => (isEditing ? setEditingNoteKey(null) : openNoteEditor(itemKey))}
            className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap sm:min-h-0 sm:px-2 sm:py-0.5 ${
              savedNote
                ? 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-700 dark:bg-blue-950/50 dark:text-blue-200'
                : 'border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <MessageSquarePlus className="h-3 w-3" />
            {savedNote ? 'Edit Note' : 'Add Note'}
          </button>
        </div>

        {savedNote && !isEditing && (
          <div className="flex items-start justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-slate-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-slate-200">
            <p className="ar-text flex-1 whitespace-pre-wrap">{savedNote.noteText}</p>
            <button
              type="button"
              onClick={() => onDeleteNote(itemKey)}
              aria-label="Delete note"
              className="no-print shrink-0 text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {isEditing && (
          <div className="no-print space-y-2 rounded-lg border border-blue-200 bg-blue-50/40 p-3 dark:border-blue-900 dark:bg-blue-950/20">
            <textarea
              rows={2}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="اكتب ملاحظتك الشخصية أو تلميح الحفظ لهذه الفقرة..."
              className="ar-text w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingNoteKey(null)}
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveNote({
                    key: itemKey,
                    lectureId: lecture.id,
                    sectionId: secId,
                    page,
                    labelEn: textEn.slice(0, 90),
                    noteText: noteDraft,
                  });
                  setEditingNoteKey(null);
                }}
                className="rounded-md bg-blue-700 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600"
              >
                Save Note
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const isStacked = readingMode !== 'bilingual' || bilingualLayout === 'stacked';

  useEffect(() => {
    stop();
  }, [selectedLectureId, stop]);

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleSpeakEn = (sectionId: string, headingEn: string, blocks: ContentBlock[]) => {
    speak(sectionId, `${headingEn}. ${extractEnglishText(blocks)}`, 'en');
  };

  const handleToggleSpeakAr = (sectionId: string, headingAr: string, blocks: ContentBlock[]) => {
    speak(sectionId, `${headingAr}. ${extractArabicText(blocks)}`, 'ar');
  };

  const handleToggleSpeakBoth = (
    sectionId: string,
    headingEn: string,
    headingAr: string,
    blocks: ContentBlock[]
  ) => {
    speakBoth(
      sectionId,
      `${headingEn}. ${extractEnglishText(blocks)}`,
      `${headingAr}. ${extractArabicText(blocks)}`
    );
  };

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return lecture.sections;
    return lecture.sections.filter((sec) => {
      if (
        sec.headingEn.toLowerCase().includes(q) ||
        sec.headingAr.toLowerCase().includes(q) ||
        String(sec.page) === q
      ) {
        return true;
      }
      return JSON.stringify(sec.blocks).toLowerCase().includes(q);
    });
  }, [lecture, searchQuery]);

  const renderBlock = (block: ContentBlock, secId: string, page: number, bIdx: number) => {
    const key = `${secId}-${bIdx}`;
    const isHl = highlightSet.has(key);

    switch (block.type) {
      case 'subheading':
        return (
          <div key={key} className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {block.en}
            </h4>
            {readingMode !== 'english' && (
              <ArabicTranslation
                text={block.ar}
                readingMode={readingMode}
                blockKey={key}
                revealedKeys={revealedKeys}
                onReveal={toggleReveal}
                fontScale={fontScale}
                stacked={false}
                className="mt-0.5 font-semibold text-blue-700 dark:text-blue-400"
              />
            )}
          </div>
        );

      case 'paragraph':
        return (
          <div
            key={key}
            className={`rounded-lg transition-colors ${
              isHl ? 'bg-amber-50/90 p-3 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/70' : ''
            }`}
          >
            <div
              className={
                isStacked
                  ? 'space-y-1'
                  : 'grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8'
              }
            >
              <p className={`text-slate-900 dark:text-slate-100 ${FONT_SCALE_EN[fontScale]}`}>
                {block.en}
              </p>
              <ArabicTranslation
                text={block.ar}
                readingMode={readingMode}
                blockKey={key}
                revealedKeys={revealedKeys}
                onReveal={toggleReveal}
                fontScale={fontScale}
                stacked={isStacked}
              />
            </div>
            {renderAnnotationControls(key, secId, page, block.en, block.ar)}
          </div>
        );

      case 'list': {
        const ListTag = block.ordered ? 'ol' : 'ul';
        return (
          <ListTag
            key={key}
            className={`space-y-4 ${block.ordered ? 'list-decimal pl-5' : 'list-disc pl-5'} marker:text-slate-400`}
          >
            {block.items.map((item, i) => {
              const itemKey = `${key}-${i}`;
              const itemHl = highlightSet.has(itemKey);
              return (
                <li
                  key={itemKey}
                  className={`rounded-lg text-slate-900 transition-colors dark:text-slate-100 ${
                    itemHl ? 'bg-amber-50/90 p-2.5 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/70' : ''
                  }`}
                >
                  <div
                    className={
                      isStacked
                        ? 'space-y-1'
                        : 'grid grid-cols-1 gap-2 lg:grid-cols-2 lg:gap-8'
                    }
                  >
                    <span className={`block ${FONT_SCALE_EN[fontScale]}`}>{item.en}</span>
                    <ArabicTranslation
                      text={item.ar}
                      readingMode={readingMode}
                      blockKey={itemKey}
                      revealedKeys={revealedKeys}
                      onReveal={toggleReveal}
                      fontScale={fontScale}
                      stacked={isStacked}
                    />
                  </div>
                  {renderAnnotationControls(itemKey, secId, page, item.en, item.ar)}
                </li>
              );
            })}
          </ListTag>
        );
      }

      case 'table':
        return (
          <div key={key} className="space-y-2 pt-2">
            {block.caption && (
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {block.caption.en}
                </p>
                {readingMode !== 'english' && (
                  <p className="ar-text text-xs font-medium text-blue-700 dark:text-blue-400">
                    {block.caption.ar}
                  </p>
                )}
              </div>
            )}
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                    {block.headers.map((h, i) => (
                      <th key={i} className="px-2.5 py-2 text-xs font-semibold text-slate-900 sm:px-4 sm:py-2.5 sm:text-sm dark:text-slate-100">
                        <div>{h.en}</div>
                        {readingMode === 'bilingual' && (
                          <div className="ar-text text-[11px] font-normal text-slate-500 sm:text-xs dark:text-slate-400">
                            {h.ar}
                          </div>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="bg-white dark:bg-slate-900">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-2.5 py-2 align-top text-xs text-slate-900 sm:px-4 sm:py-3 sm:text-sm dark:text-slate-100 ${
                            cIdx === 0 ? 'font-medium' : ''
                          }`}
                        >
                          <div className="leading-relaxed">{cell.en}</div>
                          {readingMode === 'bilingual' && cell.ar !== cell.en && (
                            <div className="ar-text mt-1 text-[11px] text-slate-600 sm:text-xs dark:text-slate-400">
                              {cell.ar}
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'formula':
        return (
          <div
            key={key}
            className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50"
          >
            {block.label && (
              <div className="mb-2 space-y-0.5 text-xs">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {block.label.en}
                </p>
                {readingMode !== 'english' && (
                  <p className="ar-text font-medium text-blue-700 dark:text-blue-400">
                    {block.label.ar}
                  </p>
                )}
              </div>
            )}
            <p className="font-mono text-lg sm:text-xl font-semibold tracking-wide text-slate-900 dark:text-slate-50 tabular-nums break-words">
              {block.expression}
            </p>
            {block.variables && (
              <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {block.variables.map((v, i) => (
                  <li key={i} className="space-y-0.5">
                    <span className="font-mono block">{v.en}</span>
                    {readingMode !== 'english' && (
                      <span className="ar-text block text-slate-600 dark:text-slate-400">{v.ar}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );

      case 'diagramNote':
        return (
          <div
            key={key}
            className="rounded-lg border border-blue-200/80 bg-blue-50/40 p-4 dark:border-blue-900/60 dark:bg-blue-950/20"
          >
            <div className="mb-2 space-y-0.5">
              <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                {block.title.en}
              </p>
              {readingMode !== 'english' && (
                <p className="ar-text text-xs font-medium text-blue-700 dark:text-blue-400">
                  {block.title.ar}
                </p>
              )}
            </div>
            <div className="space-y-2.5">
              {block.steps.map((st, i) => (
                <div key={i} className="space-y-1 text-sm">
                  <p className="font-medium text-slate-900 dark:text-slate-100">{st.en}</p>
                  {readingMode !== 'english' && (
                    <ArabicTranslation
                      text={st.ar}
                      readingMode={readingMode}
                      blockKey={`${key}-st-${i}`}
                      revealedKeys={revealedKeys}
                      onReveal={toggleReveal}
                      fontScale={fontScale}
                      stacked={false}
                      className="text-slate-700 dark:text-slate-300"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'examNote':
        return (
          <div
            key={key}
            className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/70 dark:bg-amber-950/30"
          >
            <div className="mb-2 space-y-0.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <AlertCircle className="h-3.5 w-3.5" />
                {block.title.en}
              </p>
              {readingMode !== 'english' && (
                <p className="ar-text text-xs font-semibold text-amber-800 dark:text-amber-300">
                  {block.title.ar}
                </p>
              )}
            </div>
            <div className="space-y-1.5 text-sm">
              <p className="text-amber-950 dark:text-amber-100">{block.en}</p>
              {readingMode !== 'english' && (
                <ArabicTranslation
                  text={block.ar}
                  readingMode={readingMode}
                  blockKey={key}
                  revealedKeys={revealedKeys}
                  onReveal={toggleReveal}
                  fontScale={fontScale}
                  stacked={false}
                  className="text-amber-950/90 dark:text-amber-100/90"
                />
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      {/* Lecture selector bar */}
      <div className="no-print flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
        <div className="flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-slate-100 p-1 sm:flex-wrap dark:bg-slate-900">
          {LECTURES.map((lec) => {
            const active = lec.id === selectedLectureId;
            return (
              <button
                key={lec.id}
                type="button"
                onClick={() => {
                  onSelectLecture(lec.id);
                  setSearchQuery('');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {lec.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('notes')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 whitespace-nowrap shrink-0 ${
                viewMode === 'notes'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Notes
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pdf')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 whitespace-nowrap shrink-0 ${
                viewMode === 'pdf'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              PDF
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenExamNight}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 sm:px-3 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200 whitespace-nowrap shrink-0"
          >
            <Highlighter className="h-3.5 w-3.5" />
            <span>Summary ({highlights.length + notes.length})</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print or save PDF"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:px-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onPracticeThisLecture(lecture.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:px-3.5 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            L{lecture.number} MCQs
          </button>
        </div>
      </div>

      {/* Lecture Header */}
      <div className="space-y-1.5">
        <p className="text-[11px] text-slate-500 sm:text-xs dark:text-slate-400 tabular-nums">
          {lecture.course} · {lecture.department} · {lecture.instructor} · {lecture.pageCount} pages
        </p>
        <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          {lecture.shortLabel}: {lecture.titleEn}
        </h1>
        <p className="ar-text text-base font-semibold text-blue-700 sm:text-lg dark:text-blue-400">
          {lecture.titleAr}
        </p>
      </div>

      {viewMode === 'pdf' ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Original Lecture PDF ({lecture.pageCount} pages)
              </p>
              <p className="ar-text text-xs text-slate-500 sm:hidden dark:text-slate-400">
                على الهاتف يُفضّل فتح الملف بملء الشاشة لتكبير الصفحات والتمرير بسهولة.
              </p>
            </div>
            <a
              href={lecture.pdfPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 sm:w-auto sm:border sm:border-slate-300 sm:bg-white sm:py-1.5 sm:text-slate-700 sm:hover:bg-slate-50 dark:sm:border-slate-700 dark:sm:bg-slate-900 dark:sm:text-slate-200"
            >
              Open PDF in Full Screen
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
            <iframe
              src={lecture.pdfPath}
              title={`${lecture.shortLabel} Original PDF`}
              className="h-[62vh] w-full bg-slate-100 sm:h-[74vh] dark:bg-slate-950"
            />
          </div>
        </div>
      ) : (
        <>
          {/* Reading Mode, Layout, Font Scale & Search Toolbar */}
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(
                  [
                    { id: 'bilingual', label: 'EN + AR' },
                    { id: 'english', label: 'English Only' },
                    { id: 'recall', label: 'Click for AR' },
                  ] as { id: ReadingMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onChangeReadingMode(m.id);
                      setRevealedKeys({});
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      readingMode === m.id
                        ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-950 dark:text-blue-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {readingMode === 'bilingual' && (
                <div className="hidden items-center gap-1 rounded-lg bg-slate-100 p-1 lg:flex dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setBilingualLayout('stacked')}
                    title="Arabic directly underneath English"
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      bilingualLayout === 'stacked'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Rows3 className="h-3.5 w-3.5" />
                    تحت النص
                  </button>
                  <button
                    type="button"
                    onClick={() => setBilingualLayout('side')}
                    title="Side-by-side columns"
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      bilingualLayout === 'side'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" />
                    بجانبه
                  </button>
                </div>
              )}

              <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(
                  [
                    { id: 'normal', label: 'A' },
                    { id: 'large', label: 'A+' },
                    { id: 'xlarge', label: 'A++' },
                  ] as { id: FontScale; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setFontScale(s.id)}
                    className={`rounded-md px-2 py-1 text-xs font-semibold ${
                      fontScale === s.id
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div
                className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
                title="English & Arabic audio reading speed"
              >
                <Volume2 className="mx-1 h-3.5 w-3.5 text-slate-500" />
                {SPEECH_RATES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRate(r)}
                    className={`rounded-md px-1.5 py-1 font-mono text-[11px] font-semibold tabular-nums ${
                      rate === r
                        ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-950 dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full lg:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search terms or page..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Complete Section Jump Index — collapsible on phones */}
          <div className="no-print rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setOutlineOpen((o) => !o)}
              className="flex w-full items-center justify-between gap-2 text-left text-xs sm:pointer-events-none"
            >
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Lecture Outline · {lecture.sections.length} sections ({lecture.pageCount} pages)
              </span>
              <span className="ar-text text-blue-700 sm:text-slate-500 dark:text-blue-400 dark:sm:text-slate-400 shrink-0">
                <span className="sm:hidden">{outlineOpen ? 'إخفاء ▲' : 'عرض الأقسام ▼'}</span>
                <span className="hidden sm:inline">اضغط للانتقال السريع</span>
              </span>
            </button>
            <div className={`${outlineOpen ? 'mt-2.5 flex' : 'hidden'} flex-wrap gap-2 sm:mt-2.5 sm:flex`}>
              {lecture.sections.map((sec) => {
                const done = studiedSections.includes(sec.id);
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={() => setOutlineOpen(false)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {done && <Check className="h-3 w-3" />}
                    <span>p.{sec.page}</span>
                    <span className="max-w-[160px] truncate sm:max-w-[180px]">{sec.headingEn}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Complete Stacked Lecture Sections */}
          <div className="space-y-4 sm:space-y-6">
            {filteredSections.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                No matching sections found for &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredSections.map((sec) => {
                const isStudied = studiedSections.includes(sec.id);
                const isSpeakingEn = speakingKey === sec.id && speakingLang === 'en';
                const isSpeakingAr = speakingKey === sec.id && speakingLang === 'ar';
                const isSpeakingBoth = speakingKey === sec.id && speakingLang === 'both';
                return (
                  <article
                    id={sec.id}
                    key={sec.id}
                    className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-4 sm:scroll-mt-24 sm:p-7 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:mb-6 sm:flex-row sm:items-start sm:justify-between dark:border-slate-800">
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                          {lecture.shortLabel} · Page {sec.page}
                        </p>
                        <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-50">
                          {sec.headingEn}
                        </h3>
                        {readingMode !== 'english' && (
                          <p className="ar-text text-sm font-semibold text-blue-700 dark:text-blue-400">
                            {sec.headingAr}
                          </p>
                        )}
                      </div>

                      <div className="no-print flex flex-wrap items-center gap-1.5 shrink-0 self-start">
                        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                          <button
                            type="button"
                            onClick={() => handleToggleSpeakEn(sec.id, sec.headingEn, sec.blocks)}
                            title="Listen in English"
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                              isSpeakingEn
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                            }`}
                          >
                            {isSpeakingEn ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                            EN
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSpeakAr(sec.id, sec.headingAr, sec.blocks)}
                            title="الاستماع بالعربية"
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                              isSpeakingAr
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                            }`}
                          >
                            {isSpeakingAr ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                            AR
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSpeakBoth(sec.id, sec.headingEn, sec.headingAr, sec.blocks)}
                            title="Read English then Arabic sequentially"
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                              isSpeakingBoth
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                            }`}
                          >
                            {isSpeakingBoth ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                            EN+AR
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleStudied(sec.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            isStudied
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {isStudied ? 'Studied' : 'Mark studied'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-6">
                      {sec.blocks.map((block, bIdx) => renderBlock(block, sec.id, sec.page, bIdx))}
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Closing Motivational Quote & Student Credit */}
          <div className="print-card rounded-xl border border-dashed border-blue-200 bg-blue-50/40 px-5 py-4 text-center dark:border-blue-900/60 dark:bg-blue-950/20">
            <p className="ar-text text-center text-sm font-semibold text-blue-950 dark:text-blue-100">
              {STUDY_WISDOM_QUOTES[(lecture.number - 1) % STUDY_WISDOM_QUOTES.length]}
            </p>
            <p className="ar-text mt-1.5 text-center text-xs font-bold text-blue-700 dark:text-blue-400">
              {AUTHOR_CREDIT}
            </p>
          </div>

          {/* Prev / Next Lecture Footer */}
          <div className="no-print flex flex-col items-stretch justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 dark:border-slate-800">
            {prevLecture ? (
              <button
                type="button"
                onClick={() => {
                  onSelectLecture(prevLecture.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 sm:w-auto sm:py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span className="truncate">{prevLecture.shortLabel}: {prevLecture.titleEn}</span>
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}

            <button
              type="button"
              onClick={() => onPracticeThisLecture(lecture.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-xs font-semibold text-white hover:bg-blue-800 sm:w-auto sm:py-2.5 dark:bg-blue-600"
            >
              Finish Reading → Test {lecture.shortLabel} MCQs
            </button>

            {nextLecture ? (
              <button
                type="button"
                onClick={() => {
                  onSelectLecture(nextLecture.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 sm:w-auto sm:py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <span className="truncate">{nextLecture.shortLabel}: {nextLecture.titleEn}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
          </div>
        </>
      )}
    </div>
  );
}
