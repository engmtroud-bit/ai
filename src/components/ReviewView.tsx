import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Highlighter,
  Printer,
  RotateCw,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LECTURES, LECTURE_MAP } from '../data';
import { FLASHCARDS } from '../data/reviewData';
import { useSpeech } from '../hooks/useSpeech';
import { LectureId, StudyProgress } from '../types';

export type ReviewSection = 'tables' | 'flashcards' | 'cnn-lab' | 'exam-night';

interface ReviewViewProps {
  initialSection: ReviewSection;
  progress: StudyProgress;
  onMarkFlashcard: (cardId: string, status: 'mastered' | 'review') => void;
  onRemoveHighlight: (key: string) => void;
  onDeleteNote: (key: string) => void;
  onJumpToLecture: (lectureId: LectureId) => void;
}

const DEFAULT_POOL_MATRIX = [
  [3, 2, 0, 0],
  [0, 7, 1, 3],
  [5, 2, 3, 0],
  [0, 9, 2, 3],
];

type GateId = 'AND' | 'OR' | 'NOT' | 'BUFFER' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

interface GateSpec {
  id: GateId;
  name: string;
  formula: string;
  inputs: 1 | 2;
  badge?: string;
  ruleEn: string;
  ruleAr: string;
  eval: (a: number, b: number) => number;
}

const LOGIC_GATES: GateSpec[] = [
  {
    id: 'AND',
    name: 'AND',
    formula: 'F = A · B',
    inputs: 2,
    ruleEn: 'Logical multiplication. Output is 1 only when ALL inputs are 1.',
    ruleAr: 'الضرب المنطقي: يكون الخرج 1 فقط عندما تكون جميع المدخلات 1.',
    eval: (a, b) => (a === 1 && b === 1 ? 1 : 0),
  },
  {
    id: 'OR',
    name: 'OR',
    formula: 'F = A + B',
    inputs: 2,
    ruleEn: 'Logical addition. Output is 1 if ANY input is 1; 0 only when all are 0.',
    ruleAr: 'الجمع المنطقي: يكون الخرج 1 إذا كان أي مدخل 1، و0 فقط إذا كان الجميع 0.',
    eval: (a, b) => (a === 1 || b === 1 ? 1 : 0),
  },
  {
    id: 'NOT',
    name: 'NOT (Inverter)',
    formula: "F = A'",
    inputs: 1,
    badge: '1 input',
    ruleEn: 'Inverter / inverting buffer. Complements the single input.',
    ruleAr: 'العاكس: يعكس قيمة المدخل الوحيد (0 يصبح 1 و1 يصبح 0).',
    eval: (a) => (a === 1 ? 0 : 1),
  },
  {
    id: 'BUFFER',
    name: 'Buffer',
    formula: 'F = A',
    inputs: 1,
    badge: '1 input',
    ruleEn: 'Passes the input value unchanged to the output.',
    ruleAr: 'بوابة العزل (Buffer): تنقل قيمة المدخل كما هي إلى الخرج دون عكس.',
    eval: (a) => a,
  },
  {
    id: 'NAND',
    name: 'NAND',
    formula: "F = (A · B)'",
    inputs: 2,
    badge: 'Universal',
    ruleEn: 'Universal gate (AND + NOT). Output is 0 ONLY when ALL inputs are 1.',
    ruleAr: 'بوابة شاملة (عكس AND): يكون الخرج 0 فقط عندما تكون جميع المدخلات 1.',
    eval: (a, b) => (a === 1 && b === 1 ? 0 : 1),
  },
  {
    id: 'NOR',
    name: 'NOR',
    formula: "F = (A + B)'",
    inputs: 2,
    badge: 'Universal',
    ruleEn: 'Universal gate (OR + NOT). Output is 1 ONLY when ALL inputs are 0.',
    ruleAr: 'بوابة شاملة (عكس OR): يكون الخرج 1 فقط عندما تكون جميع المدخلات 0.',
    eval: (a, b) => (a === 0 && b === 0 ? 1 : 0),
  },
  {
    id: 'XOR',
    name: 'XOR',
    formula: "F = A'B + AB' = A ⊕ B",
    inputs: 2,
    badge: '2 inputs only',
    ruleEn: 'Modulo-2 addition. Output is 1 when the two inputs are DIFFERENT.',
    ruleAr: 'جمع معيار 2 (مدخلان فقط): يكون الخرج 1 فقط عندما يختلف المدخلان.',
    eval: (a, b) => (a !== b ? 1 : 0),
  },
  {
    id: 'XNOR',
    name: 'XNOR',
    formula: "F = AB + A'B' = (A ⊕ B)'",
    inputs: 2,
    badge: '2 inputs only',
    ruleEn: 'Equivalence gate (XOR + NOT). Output is 1 when the two inputs are EQUAL.',
    ruleAr: 'بوابة التكافؤ (مدخلان فقط): يكون الخرج 1 فقط عندما يتساوى المدخلان.',
    eval: (a, b) => (a === b ? 1 : 0),
  },
];

export function ReviewView({
  initialSection,
  progress,
  onMarkFlashcard,
  onRemoveHighlight,
  onDeleteNote,
  onJumpToLecture,
}: ReviewViewProps) {
  const [section, setSection] = useState<ReviewSection>(initialSection);

  // Flashcards state
  const [fcLecture, setFcLecture] = useState<LectureId | 'all'>('all');
  const [fcIndex, setFcIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const { speakingKey, speakingLang, speak, speakBoth } = useSpeech(0.9);

  // CNN Lab state
  const [inputSize, setInputSize] = useState(6);
  const [kernelSize, setKernelSize] = useState(3);
  const [stride, setStride] = useState(1);
  const [padding, setPadding] = useState(0);
  const [poolMatrix, setPoolMatrix] = useState<number[][]>(DEFAULT_POOL_MATRIX);
  const [activeQuad, setActiveQuad] = useState<number>(0);

  // Logic Gates Tester state
  const [selectedGateId, setSelectedGateId] = useState<GateId>('XOR');
  const [gateA, setGateA] = useState<0 | 1>(0);
  const [gateB, setGateB] = useState<0 | 1>(1);
  const activeGate = LOGIC_GATES.find((g) => g.id === selectedGateId) ?? LOGIC_GATES[0];
  const gateOutput = activeGate.eval(gateA, gateB);

  const cards = useMemo(() => {
    const base =
      fcLecture === 'all' ? FLASHCARDS : FLASHCARDS.filter((c) => c.lectureId === fcLecture);
    if (!shuffledOrder) return base;
    const map = new Map(base.map((c) => [c.id, c]));
    return shuffledOrder.map((id) => map.get(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [fcLecture, shuffledOrder]);

  const activeCard = cards[Math.min(fcIndex, Math.max(cards.length - 1, 0))];

  const rawOutput = (inputSize + 2 * padding - kernelSize) / stride + 1;
  const outputSize = Math.max(0, Math.floor(rawOutput));
  const paddedSize = inputSize + 2 * padding;

  const quadCoords = [
    { r: 0, c: 0, label: 'Top-Left' },
    { r: 0, c: 2, label: 'Top-Right' },
    { r: 2, c: 0, label: 'Bottom-Left' },
    { r: 2, c: 2, label: 'Bottom-Right' },
  ];

  const poolResults = quadCoords.map(({ r, c }) => {
    const vals = [
      poolMatrix[r][c],
      poolMatrix[r][c + 1],
      poolMatrix[r + 1][c],
      poolMatrix[r + 1][c + 1],
    ];
    const maxVal = Math.max(...vals);
    const avgExact = vals.reduce((a, b) => a + b, 0) / 4;
    return { vals, maxVal, avgExact };
  });

  const handleShuffleCards = () => {
    const ids = cards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setFcIndex(0);
    setIsFlipped(false);
  };

  const randomizePoolMatrix = () => {
    setPoolMatrix(
      Array.from({ length: 4 }, () =>
        Array.from({ length: 4 }, () => Math.floor(Math.random() * 10))
      )
    );
  };

  const updateCell = (r: number, c: number, value: string) => {
    const n = parseInt(value, 10);
    if (Number.isNaN(n)) return;
    setPoolMatrix((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? Math.max(0, Math.min(99, n)) : v)) : row))
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3.5 py-6 sm:space-y-8 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Quick Review, Flashcards &amp; Labs
          </h1>
          <p className="ar-text text-sm text-slate-600 dark:text-slate-400">
            ملخص الجداول الحاسمة للامتحان، بطاقات الحفظ التفاعلية، ومختبر عملي لقوانين CNN وبوابات المنطق (Logic Gates).
          </p>
        </div>

        <div className="flex w-full flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-slate-100 p-1 sm:w-auto sm:flex-wrap dark:bg-slate-900">
          {(
            [
              { id: 'tables', label: 'Cheat Tables' },
              { id: 'flashcards', label: 'Flashcards' },
              { id: 'cnn-lab', label: 'CNN & Logic Labs' },
              {
                id: 'exam-night',
                label: `My Summary (${progress.highlights.length + progress.notes.length})`,
              },
            ] as { id: ReviewSection; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                section === t.id
                  ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {section === 'tables' && (
        <div className="space-y-8">
          {/* Table 1: Bio vs ANN */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                1. Biological vs Artificial Neural Network (L3 · Page 3)
              </h2>
              <span className="ar-text text-xs font-semibold text-blue-700 dark:text-blue-400">
                الأكثر تكراراً في أسئلة الـ MCQ
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { bio: 'Soma', bioAr: 'جسم الخلية', ann: 'Neuron', annAr: 'العصبون' },
                { bio: 'Dendrite', bioAr: 'التشعبات', ann: 'Input', annAr: 'المدخل' },
                { bio: 'Axon', bioAr: 'المحور', ann: 'Output', annAr: 'المخرج' },
                { bio: 'Synapse', bioAr: 'المشبك', ann: 'Weight', annAr: 'الوزن' },
              ].map((pair) => (
                <div
                  key={pair.bio}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50"
                >
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{pair.bio}</p>
                  <p className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    → {pair.ann}
                  </p>
                  <p className="ar-text mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {pair.bioAr} ← {pair.annAr}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Table 2: NN Taxonomy */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              2. Neural Network Taxonomy Matrix (L3 · Page 11)
            </h2>
            <p className="ar-text mb-4 text-xs text-slate-500 dark:text-slate-400">
              تصنيف الشبكات حسب نوع المعمارية وطريقة التعلم — احفظ موقع Boltzmann وCauchy وLVQ وSOFM وNeocognition.
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                    <th className="px-4 py-2.5 font-semibold">Architecture</th>
                    <th className="px-4 py-2.5 font-semibold">Gradient Descent</th>
                    <th className="px-4 py-2.5 font-semibold">Hebbian</th>
                    <th className="px-4 py-2.5 font-semibold">Competitive</th>
                    <th className="px-4 py-2.5 font-semibold">Stochastic</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium">Single-layer feed-forward</td>
                    <td className="px-4 py-3 font-mono text-xs">ADALINE, Hopfield, Perceptron</td>
                    <td className="px-4 py-3 font-mono text-xs">AM, Hopfield</td>
                    <td className="px-4 py-3 font-mono text-xs">LVQ, SOFM</td>
                    <td className="px-4 py-3 text-slate-400">—</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">Multi-layer feed-forward</td>
                    <td className="px-4 py-3 font-mono text-xs">CCM, MLFF, RBF</td>
                    <td className="px-4 py-3 font-mono text-xs">Neocognition</td>
                    <td className="px-4 py-3 text-slate-400">—</td>
                    <td className="px-4 py-3 text-slate-400">—</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">Recurrent Networks</td>
                    <td className="px-4 py-3 font-mono text-xs">RNN</td>
                    <td className="px-4 py-3 font-mono text-xs">BAM, BSB, Hopfield</td>
                    <td className="px-4 py-3 font-mono text-xs">ART</td>
                    <td className="px-4 py-3 font-mono text-xs">Boltzmann &amp; Cauchy machines</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Table 3: Activation Functions */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              3. Activation Functions Cheat Sheet (L5 · Pages 13–14)
            </h2>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                    <th className="px-4 py-2.5 font-semibold">Function</th>
                    <th className="px-4 py-2.5 font-semibold">Range</th>
                    <th className="px-4 py-2.5 font-semibold">Formula</th>
                    <th className="px-4 py-2.5 font-semibold">Main Exam Use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-semibold">ReLU</td>
                    <td className="px-4 py-3 font-mono text-xs">[0, ∞)</td>
                    <td className="px-4 py-3 font-mono text-xs">max(0, x)</td>
                    <td className="px-4 py-3 text-xs">Non-linearity, sparse activations</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold">Sigmoid</td>
                    <td className="px-4 py-3 font-mono text-xs">(0, 1)</td>
                    <td className="px-4 py-3 font-mono text-xs">1 / (1 + e^(−x))</td>
                    <td className="px-4 py-3 text-xs">Binary classification output</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold">Tanh</td>
                    <td className="px-4 py-3 font-mono text-xs">(−1, 1)</td>
                    <td className="px-4 py-3 font-mono text-xs">(e^x − e^(−x)) / (e^x + e^(−x))</td>
                    <td className="px-4 py-3 text-xs">Zero-centered hidden layers</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold">Softmax</td>
                    <td className="px-4 py-3 font-mono text-xs">(0, 1), Σ = 1</td>
                    <td className="px-4 py-3 font-mono text-xs">e^(s_i) / Σ e^(s_j)</td>
                    <td className="px-4 py-3 text-xs">Multiclass classification output</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Table 4: ML vs DL */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              4. Machine Learning vs Deep Learning (L5 · Page 2)
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                <p className="font-semibold text-slate-900 dark:text-slate-100">Machine Learning (ML)</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                  <li>Statistical algorithms · smaller datasets</li>
                  <li>Manual feature extraction</li>
                  <li>Less training time · runs on CPU</li>
                  <li>Easier to interpret results</li>
                </ul>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                <p className="font-semibold text-slate-900 dark:text-slate-100">Deep Learning (DL)</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                  <li>Multi-layer neural nets · huge datasets</li>
                  <li>Automatic end-to-end feature extraction</li>
                  <li>Longer training · requires GPU</li>
                  <li>Complex ("black box") interpretation</li>
                </ul>
              </div>
            </div>
          </section>
          {/* Table 5: Logic Gates Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                5. Logic Gates Quick Table (L4 · Page 5)
              </h2>
              <span className="ar-text text-xs font-semibold text-blue-700 dark:text-blue-400">
                البوابات الشاملة: NAND و NOR · مدخلان فقط: XOR و XNOR
              </span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                    <th className="px-4 py-2.5 font-semibold">Gate</th>
                    <th className="px-4 py-2.5 font-semibold">Formula</th>
                    <th className="px-4 py-2.5 font-semibold">Inputs</th>
                    <th className="px-4 py-2.5 font-semibold">Rule · القاعدة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {LOGIC_GATES.map((g) => (
                    <tr key={g.id}>
                      <td className="px-4 py-2.5 font-semibold whitespace-nowrap">
                        {g.name}
                        {g.badge === 'Universal' && (
                          <span className="ml-2 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                            Universal
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap">{g.formula}</td>
                      <td className="px-4 py-2.5 font-mono text-xs tabular-nums">
                        {g.id === 'XOR' || g.id === 'XNOR'
                          ? '2 only'
                          : g.inputs === 1
                            ? '1'
                            : '2+'}
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        <div>{g.ruleEn}</div>
                        <div className="ar-text text-slate-500 dark:text-slate-400">{g.ruleAr}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {section === 'flashcards' && activeCard && (
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-slate-100 p-1 sm:flex-wrap dark:bg-slate-900">
              <button
                type="button"
                onClick={() => {
                  setFcLecture('all');
                  setShuffledOrder(null);
                  setFcIndex(0);
                  setIsFlipped(false);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  fcLecture === 'all' ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All ({FLASHCARDS.length})
              </button>
              {LECTURES.map((lec) => (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => {
                    setFcLecture(lec.id);
                    setShuffledOrder(null);
                    setFcIndex(0);
                    setIsFlipped(false);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    fcLecture === lec.id ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  L{lec.number}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    speak(
                      activeCard.id,
                      `${activeCard.termEn}. ${activeCard.definitionEn}`,
                      'en'
                    )
                  }
                  title="Listen in English"
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    speakingKey === activeCard.id && speakingLang === 'en'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {speakingKey === activeCard.id && speakingLang === 'en' ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  EN
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speak(
                      activeCard.id,
                      `${activeCard.termAr}. ${activeCard.definitionAr}`,
                      'ar'
                    )
                  }
                  title="الاستماع بالعربية"
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    speakingKey === activeCard.id && speakingLang === 'ar'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {speakingKey === activeCard.id && speakingLang === 'ar' ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  AR
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakBoth(
                      activeCard.id,
                      `${activeCard.termEn}. ${activeCard.definitionEn}`,
                      `${activeCard.termAr}. ${activeCard.definitionAr}`
                    )
                  }
                  title="Read English then Arabic"
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    speakingKey === activeCard.id && speakingLang === 'both'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {speakingKey === activeCard.id && speakingLang === 'both' ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  EN+AR
                </button>
              </div>

              <button
                type="button"
                onClick={handleShuffleCards}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Shuffle
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Card {fcIndex + 1} of {cards.length} · {LECTURE_MAP[activeCard.lectureId].shortLabel} · Page {activeCard.page}
          </p>

          {/* 3D Flip Card */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setIsFlipped((f) => !f);
              }
            }}
            className="flip-perspective cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl"
          >
            <div className={`flip-inner relative min-h-[330px] w-full sm:min-h-[300px] ${isFlipped ? 'is-flipped' : ''}`}>
              {/* Front */}
              <div className="flip-face absolute inset-0 flex flex-col items-center justify-center overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 text-center sm:p-8 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-medium text-slate-400">Front · اضغط للقلب</p>
                <h3 className="mt-3 font-display text-xl font-bold text-slate-900 sm:mt-4 sm:text-2xl dark:text-slate-50">
                  {activeCard.termEn}
                </h3>
                <p className="ar-text mt-3 text-base font-semibold text-blue-700 dark:text-blue-400">
                  {activeCard.termAr}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-slate-400 sm:mt-6">
                  <RotateCw className="h-3.5 w-3.5" />
                  Tap card to reveal definition
                </span>
              </div>

              {/* Back */}
              <div className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center overflow-y-auto rounded-xl border border-blue-200 bg-blue-50/40 p-5 text-center sm:p-8 dark:border-blue-900 dark:bg-blue-950/30">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {activeCard.termEn}
                </p>
                <p className="mt-3 text-sm font-medium leading-relaxed text-slate-900 sm:mt-4 sm:text-base dark:text-slate-100">
                  {activeCard.definitionEn}
                </p>
                <p className="ar-text mt-3 border-t border-blue-200/70 pt-3 text-sm text-slate-700 sm:mt-4 sm:pt-4 dark:border-blue-900/70 dark:text-slate-300">
                  {activeCard.definitionAr}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={fcIndex === 0}
              onClick={() => {
                setFcIndex((i) => Math.max(0, i - 1));
                setIsFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onMarkFlashcard(activeCard.id, 'review');
                  if (fcIndex < cards.length - 1) {
                    setFcIndex((i) => i + 1);
                    setIsFlipped(false);
                  }
                }}
                className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
              >
                Need Review
              </button>
              <button
                type="button"
                onClick={() => {
                  onMarkFlashcard(activeCard.id, 'mastered');
                  if (fcIndex < cards.length - 1) {
                    setFcIndex((i) => i + 1);
                    setIsFlipped(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Got It
              </button>
            </div>

            <button
              type="button"
              disabled={fcIndex === cards.length - 1}
              onClick={() => {
                setFcIndex((i) => Math.min(cards.length - 1, i + 1));
                setIsFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Mastered: {progress.masteredFlashcardIds.length} · Need Review: {progress.reviewFlashcardIds.length}
          </p>
        </div>
      )}

      {section === 'cnn-lab' && (
        <div className="space-y-8">
          {/* Interactive Formula Visualizer */}
          <section className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-white p-4 sm:gap-6 sm:p-6 dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div>
                <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  <SlidersHorizontal className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  CNN Output Size Calculator (L5 · p.10)
                </h2>
                <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
                  جرّب تغيير حجم الصورة والفلتر والخطوة والحشو وشاهد الناتج فوراً مثل مسائل الامتحان.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium tabular-nums">
                    <span>Input Size (i)</span>
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">{inputSize} × {inputSize}</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={12}
                    value={inputSize}
                    onChange={(e) => setInputSize(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium tabular-nums">
                    <span>Kernel / Filter Size (k)</span>
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">{kernelSize} × {kernelSize}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={5}
                    value={kernelSize}
                    onChange={(e) => setKernelSize(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium tabular-nums">
                    <span>Stride (s)</span>
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">{stride}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    value={stride}
                    onChange={(e) => setStride(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium tabular-nums">
                    <span>Zero Padding (p)</span>
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">{padding}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    value={padding}
                    onChange={(e) => setPadding(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:gap-6 sm:p-6 dark:border-slate-800 dark:bg-slate-800/50 lg:col-span-7">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Step-by-step Equation
                </p>
                <p className="font-mono text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100 tabular-nums break-words">
                  {padding === 0
                    ? `o = (i − k) / s + 1 = (${inputSize} − ${kernelSize}) / ${stride} + 1`
                    : `o = (i + 2p − k) / s + 1 = (${inputSize} + 2·${padding} − ${kernelSize}) / ${stride} + 1`}
                </p>
                <p className="font-mono text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                  = {rawOutput.toFixed(2)} → floor = <strong className="text-blue-700 dark:text-blue-400">{outputSize} × {outputSize}</strong>
                </p>
              </div>

              {/* Visual grid preview */}
              <div className="flex flex-wrap items-center justify-around gap-6">
                <div className="space-y-1.5 text-center">
                  <div
                    className="mx-auto grid gap-0.5 rounded border border-slate-300 bg-white p-1 dark:border-slate-600 dark:bg-slate-900"
                    style={{ gridTemplateColumns: `repeat(${Math.min(paddedSize, 12)}, 1fr)`, width: '160px' }}
                  >
                    {Array.from({ length: Math.min(paddedSize, 12) ** 2 }).map((_, idx) => {
                      const size = Math.min(paddedSize, 12);
                      const r = Math.floor(idx / size);
                      const c = idx % size;
                      const isPad = r < padding || c < padding || r >= size - padding || c >= size - padding;
                      const inKernel = r < kernelSize && c < kernelSize;
                      return (
                        <div
                          key={idx}
                          className={`aspect-square rounded-[2px] ${
                            inKernel
                              ? 'bg-blue-600/80'
                              : isPad
                                ? 'bg-slate-200 dark:bg-slate-700'
                                : 'bg-amber-100 dark:bg-amber-900/40'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    Input ({inputSize}×{inputSize}) {padding > 0 ? `+ pad ${padding}` : ''} · Kernel {kernelSize}×{kernelSize}
                  </p>
                </div>

                <span className="font-mono text-xl text-slate-400">→</span>

                <div className="space-y-1.5 text-center">
                  <div
                    className="mx-auto grid gap-0.5 rounded border border-emerald-400 bg-white p-1 dark:border-emerald-700 dark:bg-slate-900"
                    style={{
                      gridTemplateColumns: `repeat(${Math.max(1, Math.min(outputSize, 12))}, 1fr)`,
                      width: '120px',
                    }}
                  >
                    {Array.from({ length: Math.max(1, Math.min(outputSize, 12)) ** 2 }).map((_, idx) => (
                      <div key={idx} className="aspect-square rounded-[2px] bg-emerald-500/75" />
                    ))}
                  </div>
                  <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Output: {outputSize} × {outputSize}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive 4x4 Pooling Lab matching Lecture 5 Page 11 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  2×2 Max Pooling vs Average Pooling (L5 · Page 11 Exact Example)
                </h2>
                <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
                  المصفوفة الافتراضية مطابقة لمثال صفحة 11. عدّل الأرقام أو اضغط أي ربع لرؤية ناتج Max وAverage.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPoolMatrix(DEFAULT_POOL_MATRIX)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Slide Example
                </button>
                <button
                  type="button"
                  onClick={randomizePoolMatrix}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Randomize
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-3 md:gap-8">
              {/* 4x4 Editable Input */}
              <div className="space-y-2 text-center">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">4×4 Convolved Feature</p>
                <div className="mx-auto grid w-fit grid-cols-4 gap-1.5">
                  {poolMatrix.map((row, r) =>
                    row.map((val, c) => {
                      const qIdx = (r >= 2 ? 2 : 0) + (c >= 2 ? 1 : 0);
                      const isActive = qIdx === activeQuad;
                      return (
                        <input
                          key={`${r}-${c}`}
                          type="number"
                          min={0}
                          max={99}
                          value={val}
                          onFocus={() => setActiveQuad(qIdx)}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                          className={`h-11 w-11 rounded-lg border text-center font-mono text-sm font-semibold tabular-nums focus:outline-none sm:h-12 sm:w-12 ${
                            isActive
                              ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                              : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                          }`}
                        />
                      );
                    })
                  )}
                </div>
              </div>

              {/* Max Pooling 2x2 */}
              <div className="space-y-2 text-center">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Max Pooling (2×2)</p>
                <div className="mx-auto grid w-fit grid-cols-2 gap-2">
                  {poolResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveQuad(idx)}
                      className={`h-14 w-14 rounded-lg border font-mono text-lg font-bold tabular-nums transition-colors sm:h-16 sm:w-16 sm:text-xl ${
                        activeQuad === idx
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {res.maxVal}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  max({poolResults[activeQuad].vals.join(', ')}) = {poolResults[activeQuad].maxVal}
                </p>
              </div>

              {/* Average Pooling 2x2 */}
              <div className="space-y-2 text-center">
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">Average Pooling (2×2)</p>
                <div className="mx-auto grid w-fit grid-cols-2 gap-2">
                  {poolResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveQuad(idx)}
                      className={`h-14 w-14 rounded-lg border font-mono text-base font-bold tabular-nums transition-colors sm:h-16 sm:w-16 sm:text-lg ${
                        activeQuad === idx
                          ? 'border-amber-600 bg-amber-50 text-amber-800 dark:border-amber-500 dark:bg-amber-950/50 dark:text-amber-300'
                          : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {Math.floor(res.avgExact)}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ({poolResults[activeQuad].vals.join('+')})/4 = {poolResults[activeQuad].avgExact.toFixed(2)} (slide rounds to {Math.floor(poolResults[activeQuad].avgExact)})
                </p>
              </div>
            </div>
          </section>
          {/* Interactive Logic Gates Tester & Truth Table (Lecture 4) */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  Interactive Logic Gates &amp; Truth Table Tester (L4 · Pages 1–5)
                </h2>
                <p className="ar-text text-xs text-slate-500 dark:text-slate-400">
                  اختر أي بوابة منطقية وغيّر قيم المدخلات A و B لرؤية الخرج الفوري والصف المطابق في جدول الحقيقة.
                </p>
              </div>
              <div className="flex w-full flex-nowrap gap-1 overflow-x-auto no-scrollbar rounded-lg bg-slate-100 p-1 sm:w-auto sm:flex-wrap dark:bg-slate-800">
                {LOGIC_GATES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGateId(g.id)}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:py-1 ${
                      selectedGateId === g.id
                        ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-950 dark:text-blue-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {g.id === 'BUFFER' ? 'Buffer' : g.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/50 lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-50">
                      {activeGate.name} Gate
                    </p>
                    <p className="font-mono text-xs font-semibold text-blue-700 sm:text-sm dark:text-blue-400 break-words">
                      {activeGate.formula}
                    </p>
                  </div>
                  {activeGate.badge && (
                    <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {activeGate.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2 py-4 sm:gap-4">
                  <div className="flex flex-col gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setGateA((v) => (v === 1 ? 0 : 1))}
                      className={`inline-flex w-16 items-center justify-between rounded-lg border px-2.5 py-2.5 font-mono text-xs font-bold transition-colors sm:w-28 sm:px-4 sm:text-sm ${
                        gateA === 1
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      <span>A</span>
                      <span className="tabular-nums">{gateA}</span>
                    </button>

                    {activeGate.inputs === 2 && (
                      <button
                        type="button"
                        onClick={() => setGateB((v) => (v === 1 ? 0 : 1))}
                        className={`inline-flex w-16 items-center justify-between rounded-lg border px-2.5 py-2.5 font-mono text-xs font-bold transition-colors sm:w-28 sm:px-4 sm:text-sm ${
                          gateB === 1
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        <span>B</span>
                        <span className="tabular-nums">{gateB}</span>
                      </button>
                    )}
                  </div>

                  <span className="font-mono text-base text-slate-400 sm:text-xl">→</span>

                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-slate-300 bg-white font-mono text-xs font-bold text-slate-800 sm:h-20 sm:w-24 sm:text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100">
                    {activeGate.id === 'BUFFER' ? 'BUF' : activeGate.id}
                  </div>

                  <span className="font-mono text-base text-slate-400 sm:text-xl">→</span>

                  <div
                    className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 font-mono transition-colors sm:h-20 sm:w-24 ${
                      gateOutput === 1
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-slate-300 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    <span className="text-[9px] font-semibold uppercase tracking-wide sm:text-[10px]">Out F</span>
                    <span className="text-xl font-bold sm:text-2xl tabular-nums">{gateOutput}</span>
                  </div>
                </div>

                <div className="space-y-1 border-t border-slate-200 pt-3 text-xs dark:border-slate-700">
                  <p className="text-slate-700 dark:text-slate-300">{activeGate.ruleEn}</p>
                  <p className="ar-text text-slate-600 dark:text-slate-400">{activeGate.ruleAr}</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 lg:col-span-5">
                <table className="w-full border-collapse text-center font-mono text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs dark:border-slate-800 dark:bg-slate-800/60">
                      <th className="px-4 py-2.5">A</th>
                      {activeGate.inputs === 2 && <th className="px-4 py-2.5">B</th>}
                      <th className="px-4 py-2.5">Output (F)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(activeGate.inputs === 1
                      ? ([
                          [0, 0],
                          [1, 0],
                        ] as const)
                      : ([
                          [0, 0],
                          [0, 1],
                          [1, 0],
                          [1, 1],
                        ] as const)
                    ).map(([a, b]) => {
                      const out = activeGate.eval(a, b);
                      const isActive =
                        activeGate.inputs === 1 ? a === gateA : a === gateA && b === gateB;
                      return (
                        <tr
                          key={`${a}-${b}`}
                          onClick={() => {
                            setGateA(a as 0 | 1);
                            if (activeGate.inputs === 2) setGateB(b as 0 | 1);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-blue-50 font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-200'
                              : 'bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="px-4 py-2.5 tabular-nums">{a}</td>
                          {activeGate.inputs === 2 && <td className="px-4 py-2.5 tabular-nums">{b}</td>}
                          <td
                            className={`px-4 py-2.5 tabular-nums ${
                              out === 1 ? 'text-emerald-700 dark:text-emerald-400' : ''
                            }`}
                          >
                            {out}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {section === 'exam-night' && (
        <div className="space-y-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Exam Night Summary · ملخص ليلة الامتحان
              </h2>
              <p className="ar-text text-xs text-slate-600 dark:text-slate-400">
                جميع الفقرات التي ظللتها وملاحظاتك الشخصية مجمعة هنا حسب المحاضرة، وجاهزة للطباعة أو الحفظ كـ PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>

          {progress.highlights.length === 0 && progress.notes.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <Highlighter className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                No highlights or personal notes yet
              </p>
              <p className="ar-text mt-1 text-xs text-slate-500 dark:text-slate-400">
                افتح أي محاضرة واضغط زر Highlight (تظليل) أو Add Note (ملاحظة) على أي فقرة مهمة لتظهر هنا تلقائياً.
              </p>
              <button
                type="button"
                onClick={() => onJumpToLecture('lec1')}
                className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
              >
                Open Lecture 1
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {LECTURES.map((lec) => {
                const lecHighlights = progress.highlights.filter((h) => h.lectureId === lec.id);
                const lecNotes = progress.notes.filter((n) => n.lectureId === lec.id);
                if (lecHighlights.length === 0 && lecNotes.length === 0) return null;

                return (
                  <section
                    key={lec.id}
                    className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div>
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                          {lec.shortLabel}: {lec.titleEn}
                        </h3>
                        <p className="ar-text text-xs font-semibold text-blue-700 dark:text-blue-400">
                          {lec.titleAr}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpToLecture(lec.id)}
                        className="no-print text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                      >
                        Go to lecture →
                      </button>
                    </div>

                    {lecHighlights.length > 0 && (
                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                          Highlighted Passages ({lecHighlights.length})
                        </p>
                        {lecHighlights.map((hl) => (
                          <div
                            key={hl.key}
                            className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/30"
                          >
                            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
                              <span className="font-mono tabular-nums">
                                Page {hl.page} · {hl.createdAt}
                              </span>
                              <button
                                type="button"
                                onClick={() => onRemoveHighlight(hl.key)}
                                aria-label="Remove highlight"
                                className="no-print hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="text-sm text-slate-900 dark:text-slate-100">{hl.textEn}</p>
                            <p className="ar-text mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                              {hl.textAr}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {lecNotes.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                          Personal Notes ({lecNotes.length})
                        </p>
                        {lecNotes.map((n) => (
                          <div
                            key={n.key}
                            className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900 dark:bg-blue-950/30"
                          >
                            <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="truncate font-medium">
                                p.{n.page} · {n.labelEn}
                              </span>
                              <button
                                type="button"
                                onClick={() => onDeleteNote(n.key)}
                                aria-label="Delete note"
                                className="no-print shrink-0 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="ar-text text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                              {n.noteText}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
