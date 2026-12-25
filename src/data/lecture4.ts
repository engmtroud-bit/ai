import { Lecture } from '../types';

export const lecture4: Lecture = {
  id: 'lec4',
  number: 4,
  shortLabel: 'Lecture 4',
  titleEn: 'Logic Gates',
  titleAr: 'البوابات المنطقية (Logic Gates)',
  instructor: 'Dr. Maha Ibrahim Khaleel',
  course: 'Artificial Intelligence',
  department: 'Computer Techniques Engineering',
  pageCount: 5,
  pdfPath: '/assets/aistudio/Lecture_4_AI_c08f0e6d.pdf',
  summaryEn:
    'Boolean algebra foundations and all seven main logic gates (AND, OR, NOT, NOR, NAND, XOR, XNOR) plus Buffer — including Boolean expressions, properties, universal gates, and complete truth tables.',
  summaryAr:
    'أساسيات الجبر البوليني وجميع البوابات المنطقية السبع الرئيسية (AND, OR, NOT, NOR, NAND, XOR, XNOR) إضافة إلى البوابة Buffer مع التعبيرات المنطقية والخصائص والبوابات الشاملة وجداول الحقيقة الكاملة.',
  keyFocusEn: [
    'Universal logic gates: NOR and NAND',
    'Modulo-2 addition & max 2 inputs: XOR (X = A′B + AB′)',
    'Equivalence gate: XNOR (Y = AB + A′B′ = (A ⊕ B)′)',
    'Exact truth tables & algebraic functions for all gates + Buffer',
  ],
  keyFocusAr: [
    'البوابات المنطقية الشاملة (Universal): NOR و NAND',
    'الجمع modulo-2 ومدخلان فقط: XOR (X = A′B + AB′)',
    'بوابة التكافؤ (Equivalence): XNOR (Y = AB + A′B′ = (A ⊕ B)′)',
    'جداول الحقيقة والدوال الجبرية لجميع البوابات السبع + Buffer',
  ],
  sections: [
    {
      id: 'l4-intro',
      page: 1,
      headingEn: '1. Introduction to Logic Gates (Page 1)',
      headingAr: '1. مقدمة عن البوابات المنطقية (صفحة 1)',
      blocks: [
        {
          type: 'paragraph',
          en: 'Logic gates are the fundamental building blocks of digital electronics. They perform logical operations on binary inputs and produce a logical output that is either high (1) or low (0).',
          ar: 'البوابات المنطقية هي الوحدات البنائية الأساسية في الإلكترونيات الرقمية؛ تنفذ عمليات منطقية على المدخلات الثنائية وتنتج خرجاً منطقياً يكون إما مرتفعاً (1) أو منخفضاً (0).',
        },
        {
          type: 'list',
          items: [
            { en: 'Operation is based on Boolean algebra (mathematics)', ar: 'يعتمد عمل البوابات المنطقية على الجبر البوليني والرياضيات' },
            { en: 'There are basically seven main types of logic gates used in digital systems', ar: 'يوجد أساساً سبعة أنواع رئيسية من البوابات المنطقية في الأنظمة الرقمية' },
            { en: 'Combining logic gates creates flip-flops, counters, and processors', ar: 'بدمج البوابات المنطقية تُصمم الدوائر المعقدة مثل القلابات (Flip-flops) والعدادات والمعالجات' },
            { en: 'Used daily inside phones, laptops, tablets, and memory devices', ar: 'تُستخدم يومياً في الهواتف والحواسيب المحمولة والأجهزة اللوحية والذاكرة' },
          ],
        },
      ],
    },
    {
      id: 'l4-and-or',
      page: 1,
      headingEn: '2. Basic Gates: AND & OR (Pages 1–2)',
      headingAr: '2. البوابات الأساسية: AND و OR (صفحة 1–2)',
      blocks: [
        {
          type: 'subheading',
          en: 'AND Gate (Logical Multiplication) — Page 1',
          ar: 'بوابة AND (الضرب المنطقي) — صفحة 1',
        },
        {
          type: 'paragraph',
          en: 'Performs logical multiplication of binary inputs. Output is high (1) only when ALL inputs are high (1); otherwise output is low (0). Accepts two or more inputs.',
          ar: 'تنفذ الضرب المنطقي للمدخلات الثنائية. يكون الخرج مرتفعاً (1) فقط عندما تكون جميع المدخلات (1)؛ وإلا يكون (0). تقبل مدخلين أو أكثر.',
        },
        {
          type: 'formula',
          label: { en: 'AND Boolean Expression', ar: 'التعبير المنطقي لبوابة AND' },
          expression: 'X = A . B   (also written F = x · y)',
        },
        {
          type: 'table',
          caption: { en: 'Two-Input AND Truth Table', ar: 'جدول الحقيقة لبوابة AND ذات مدخلين' },
          headers: [
            { en: 'A', ar: 'A' },
            { en: 'B', ar: 'B' },
            { en: 'X = A · B', ar: 'X = A · B' },
          ],
          rows: [
            [{ en: '0', ar: '0' }, { en: '0', ar: '0' }, { en: '0', ar: '0' }],
            [{ en: '0', ar: '0' }, { en: '1', ar: '1' }, { en: '0', ar: '0' }],
            [{ en: '1', ar: '1' }, { en: '0', ar: '0' }, { en: '0', ar: '0' }],
            [{ en: '1', ar: '1' }, { en: '1', ar: '1' }, { en: '1', ar: '1' }],
          ],
        },
        {
          type: 'subheading',
          en: 'OR Gate (Logical Addition) — Pages 1–2',
          ar: 'بوابة OR (الجمع المنطقي) — صفحة 1–2',
        },
        {
          type: 'paragraph',
          en: 'The most widely used digital logic circuit. Output is high (1) if ANY input is high (1). Output is low (0) only when all inputs are 0. Accepts two or more inputs.',
          ar: 'أكثر الدوائر المنطقية الرقمية استخداماً. يكون الخرج مرتفعاً (1) إذا كان أي مدخل (1)، ويكون منخفضاً (0) فقط عندما تكون جميع المدخلات (0). تقبل مدخلين أو أكثر.',
        },
        {
          type: 'formula',
          label: { en: 'OR Boolean Expression', ar: 'التعبير المنطقي لبوابة OR' },
          expression: 'X = A + B   (also written F = x + y)',
        },
        {
          type: 'table',
          caption: { en: 'Two-Input OR Truth Table', ar: 'جدول الحقيقة لبوابة OR ذات مدخلين' },
          headers: [
            { en: 'A', ar: 'A' },
            { en: 'B', ar: 'B' },
            { en: 'Output (A + B)', ar: 'الخرج (A + B)' },
          ],
          rows: [
            [{ en: '0', ar: '0' }, { en: '0', ar: '0' }, { en: '0', ar: '0' }],
            [{ en: '0', ar: '0' }, { en: '1', ar: '1' }, { en: '1', ar: '1' }],
            [{ en: '1', ar: '1' }, { en: '0', ar: '0' }, { en: '1', ar: '1' }],
            [{ en: '1', ar: '1' }, { en: '1', ar: '1' }, { en: '1', ar: '1' }],
          ],
        },
      ],
    },
    {
      id: 'l4-not-nor-nand',
      page: 2,
      headingEn: '3. NOT Gate & Universal Gates: NOR and NAND (Pages 2–4)',
      headingAr: '3. بوابة NOT والبوابات الشاملة: NOR و NAND (صفحة 2–4)',
      blocks: [
        {
          type: 'subheading',
          en: 'NOT Gate (Inverter / Inverting Buffer) — Pages 2–3',
          ar: 'بوابة NOT (العاكس / Inverter) — صفحة 2–3',
        },
        {
          type: 'paragraph',
          en: 'Basic gate with a single input and single output. Known as an inverter or inverting buffer. Output is always the complement (inverse) of the input: low in gives high out, and high in gives low out.',
          ar: 'بوابة أساسية ذات مدخل واحد ومخرج واحد، تُعرف أيضاً بالعاكس (Inverter) أو الموازن العاكس. يكون خرجها دائماً معكوس المدخل (0 ← 1 و1 ← 0).',
        },
        {
          type: 'formula',
          label: { en: 'NOT Boolean Expression', ar: 'التعبير المنطقي لبوابة NOT' },
          expression: "Y = Ā   or   Y = A′   (F = x′)",
        },
        {
          type: 'table',
          caption: { en: 'NOT Truth Table', ar: 'جدول الحقيقة لبوابة NOT' },
          headers: [
            { en: 'A (Input)', ar: 'A (دخل)' },
            { en: 'Y = Ā (Output)', ar: 'Y = Ā (خرج)' },
          ],
          rows: [
            [{ en: '0', ar: '0' }, { en: '1', ar: '1' }],
            [{ en: '1', ar: '1' }, { en: '0', ar: '0' }],
          ],
        },
        {
          type: 'subheading',
          en: 'NOR Gate (Universal Logic Gate) — Page 3',
          ar: 'بوابة NOR (بوابة منطقية شاملة) — صفحة 3',
        },
        {
          type: 'paragraph',
          en: 'Combines OR + NOT and returns the complement of OR. It accepts two or more inputs and gives one output. Output is high (1) ONLY when ALL inputs are low (0).',
          ar: 'بوابة شاملة (Universal) تتكون من دمج OR متبوعة بـ NOT، وتعطي معكوس نتيجة OR. تقبل مدخلين أو أكثر ومخرجاً واحداً، ويكون خرجها (1) فقط عندما تكون جميع المدخلات (0).',
        },
        {
          type: 'formula',
          label: { en: 'NOR Boolean Expression', ar: 'التعبير المنطقي لبوابة NOR' },
          expression: "O = (A + B)′   (F = (x + y)′)",
        },
        {
          type: 'table',
          caption: { en: 'Two-Input NOR Truth Table', ar: 'جدول الحقيقة لبوابة NOR' },
          headers: [
            { en: 'A', ar: 'A' },
            { en: 'B', ar: 'B' },
            { en: "O = (A + B)′", ar: "O = (A + B)′" },
          ],
          rows: [
            [{ en: '0', ar: '0' }, { en: '0', ar: '0' }, { en: '1', ar: '1' }],
            [{ en: '0', ar: '0' }, { en: '1', ar: '1' }, { en: '0', ar: '0' }],
            [{ en: '1', ar: '1' }, { en: '0', ar: '0' }, { en: '0', ar: '0' }],
            [{ en: '1', ar: '1' }, { en: '1', ar: '1' }, { en: '0', ar: '0' }],
          ],
        },
        {
          type: 'subheading',
          en: 'NAND Gate ("Not AND" — Universal Logic Gate) — Pages 3–4',
          ar: 'بوابة NAND ("ليست AND" — بوابة شاملة) — صفحة 3–4',
        },
        {
          type: 'paragraph',
          en: 'Another universal gate combining AND followed by NOT in series. Accepts two or more inputs and produces one output. Output is low (0) ONLY when ALL inputs are high (1); otherwise output is high (1).',
          ar: 'بوابة شاملة أخرى ناتجة عن ربط AND متبوعة بـ NOT على التوالي. تقبل مدخلين أو أكثر، ويكون خرجها منخفضاً (0) فقط عندما تكون جميع المدخلات (1)؛ وفي غير ذلك يكون (1).',
        },
        {
          type: 'formula',
          label: { en: 'NAND Boolean Expression', ar: 'التعبير المنطقي لبوابة NAND' },
          expression: "X = (A . B)′   (F = (xy)′)",
        },
        {
          type: 'table',
          caption: { en: 'Two-Input NAND Truth Table', ar: 'جدول الحقيقة لبوابة NAND' },
          headers: [
            { en: 'A', ar: 'A' },
            { en: 'B', ar: 'B' },
            { en: "X = (A . B)′", ar: "X = (A . B)′" },
          ],
          rows: [
            [{ en: '0', ar: '0' }, { en: '0', ar: '0' }, { en: '1', ar: '1' }],
            [{ en: '0', ar: '0' }, { en: '1', ar: '1' }, { en: '1', ar: '1' }],
            [{ en: '1', ar: '1' }, { en: '0', ar: '0' }, { en: '1', ar: '1' }],
            [{ en: '1', ar: '1' }, { en: '1', ar: '1' }, { en: '0', ar: '0' }],
          ],
        },
        {
          type: 'examNote',
          title: { en: 'High-Yield MCQ Fact', ar: 'حقيقة امتحانية مهمة' },
          en: 'NAND and NOR are the two UNIVERSAL logic gates because any other gate/circuit can be built using only NAND or only NOR gates.',
          ar: 'بوابتا NAND وNOR هما البوابتان الشاملتان (Universal Logic Gates).',
        },
      ],
    },
    {
      id: 'l4-xor-xnor',
      page: 4,
      headingEn: '4. Special Gates: XOR & XNOR (Pages 4–5)',
      headingAr: '4. البوابات الخاصة: XOR و XNOR (صفحة 4–5)',
      blocks: [
        {
          type: 'subheading',
          en: 'XOR Gate (Exclusive-OR) — Page 4',
          ar: 'بوابة XOR (أو الحصرية) — صفحة 4',
        },
        {
          type: 'paragraph',
          en: 'Special logic gate used for modulo-2 addition, arithmetic logic circuits, comparators, and error detection systems. Output is high (1) ONLY when the two inputs are DIFFERENT (dissimilar).',
          ar: 'بوابة خاصة تُستخدم في الجمع modulo-2، والدوائر الحسابية المنطقية، والمقارنات، وأنظمة كشف الأخطاء. يكون الخرج (1) فقط عندما يكون المدخلان مختلفين.',
        },
        {
          type: 'formula',
          label: { en: 'XOR Boolean Expression', ar: 'التعبير المنطقي لبوابة XOR' },
          expression: "X = A′B + AB′   (F = xy′ + x′y = x ⊕ y)",
        },
        {
          type: 'examNote',
          title: { en: 'Input Limit Trap (Page 4)', ar: 'فخ امتحاني (صفحة 4)' },
          en: 'The lecture explicitly emphasizes that XOR (and XNOR) accept ONLY TWO inputs at a time — there is no three-or-more-input XOR gate in this course definition.',
          ar: 'تؤكد المحاضرة صراحةً أن بوابتي XOR وXNOR تقبلان مدخلين فقط (2 inputs only).',
        },
        {
          type: 'table',
          caption: { en: 'XOR Truth Table', ar: 'جدول الحقيقة لبوابة XOR' },
          headers: [
            { en: 'A', ar: 'A' },
            { en: 'B', ar: 'B' },
            { en: "X = A′B + AB′", ar: "X = A′B + AB′" },
          ],
          rows: [
            [{ en: '0', ar: '0' }, { en: '0', ar: '0' }, { en: '0', ar: '0' }],
            [{ en: '0', ar: '0' }, { en: '1', ar: '1' }, { en: '1', ar: '1' }],
            [{ en: '1', ar: '1' }, { en: '0', ar: '0' }, { en: '1', ar: '1' }],
            [{ en: '1', ar: '1' }, { en: '1', ar: '1' }, { en: '0', ar: '0' }],
          ],
        },
        {
          type: 'subheading',
          en: 'XNOR Gate (Equivalence Gate) — Pages 4–5',
          ar: 'بوابة XNOR (بوابة التكافؤ) — صفحة 4–5',
        },
        {
          type: 'paragraph',
          en: 'Combination of XOR followed by NOT (complement of XOR). Sometimes called the Equivalence gate. Output is high (1) ONLY when both inputs are the SAME (both 0 or both 1). Takes only two inputs and produces one output.',
          ar: 'ناتجة عن دمج XOR متبوعة بـ NOT (مكمل XOR)، وتُسمى أحياناً بوابة التكافؤ (Equivalence gate). يكون الخرج (1) فقط عندما يكون المدخلان متشابهين (كلاهما 0 أو كلاهما 1). تقبل مدخلين فقط.',
        },
        {
          type: 'formula',
          label: { en: 'XNOR Boolean Expressions', ar: 'التعبيرات المنطقية لبوابة XNOR' },
          expression: "Y = A ⊙ B   =   AB + A′B′   =   (A ⊕ B)′",
        },
        {
          type: 'table',
          caption: { en: 'XNOR Truth Table', ar: 'جدول الحقيقة لبوابة XNOR' },
          headers: [
            { en: 'A', ar: 'A' },
            { en: 'B', ar: 'B' },
            { en: 'Output (Y)', ar: 'الخرج (Y)' },
          ],
          rows: [
            [{ en: '0', ar: '0' }, { en: '0', ar: '0' }, { en: '1', ar: '1' }],
            [{ en: '0', ar: '0' }, { en: '1', ar: '1' }, { en: '0', ar: '0' }],
            [{ en: '1', ar: '1' }, { en: '0', ar: '0' }, { en: '0', ar: '0' }],
            [{ en: '1', ar: '1' }, { en: '1', ar: '1' }, { en: '1', ar: '1' }],
          ],
        },
      ],
    },
    {
      id: 'l4-summary-table',
      page: 5,
      headingEn: '5. Master Summary: All Logic Gates + Buffer (Page 5)',
      headingAr: '5. الجدول الجامع لجميع البوابات المنطقية + Buffer (صفحة 5)',
      blocks: [
        {
          type: 'table',
          caption: {
            en: 'Algebraic Functions & Key Output Rules (Page 5 Table)',
            ar: 'الدوال الجبرية وقواعد الخرج الأساسية (جدول صفحة 5)',
          },
          headers: [
            { en: 'Gate Name', ar: 'اسم البوابة' },
            { en: 'Algebraic Function', ar: 'الدالة الجبرية' },
            { en: 'Output Rule (High = 1)', ar: 'متى يكون الخرج = 1' },
          ],
          rows: [
            [{ en: 'AND', ar: 'AND' }, { en: 'F = x · y', ar: 'F = x · y' }, { en: 'Only when ALL inputs = 1', ar: 'فقط عندما تكون كل المدخلات = 1' }],
            [{ en: 'OR', ar: 'OR' }, { en: 'F = x + y', ar: 'F = x + y' }, { en: 'When ANY input = 1', ar: 'عندما يكون أي مدخل = 1' }],
            [{ en: 'Inverter (NOT)', ar: 'العاكس (NOT)' }, { en: "F = x′", ar: "F = x′" }, { en: 'When input x = 0', ar: 'عندما يكون الدخل = 0' }],
            [{ en: 'Buffer', ar: 'الموازن (Buffer)' }, { en: 'F = x', ar: 'F = x' }, { en: 'Same as input (1 → 1, 0 → 0)', ar: 'مطابق للدخل (1 ← 1 و0 ← 0)' }],
            [{ en: 'NAND (Universal)', ar: 'NAND (شاملة)' }, { en: "F = (xy)′", ar: "F = (xy)′" }, { en: 'Except when ALL inputs = 1', ar: 'دائماً ما عدا عندما تكون كلها 1' }],
            [{ en: 'NOR (Universal)', ar: 'NOR (شاملة)' }, { en: "F = (x + y)′", ar: "F = (x + y)′" }, { en: 'Only when ALL inputs = 0', ar: 'فقط عندما تكون كل المدخلات = 0' }],
            [{ en: 'Exclusive-OR (XOR)', ar: 'XOR' }, { en: "F = xy′ + x′y = x ⊕ y", ar: "F = xy′ + x′y = x ⊕ y" }, { en: 'When the 2 inputs are different', ar: 'عندما يختلف المدخلان' }],
            [{ en: 'Exclusive-NOR (XNOR / Equivalence)', ar: 'XNOR (التكافؤ)' }, { en: "F = xy + x′y′ = (x ⊕ y)′", ar: "F = xy + x′y′ = (x ⊕ y)′" }, { en: 'When the 2 inputs are equal', ar: 'عندما يتساوى المدخلان' }],
          ],
        },
        {
          type: 'examNote',
          title: { en: 'Slide Print Note (Page 5)', ar: 'ملاحظة على طباعة السلايد (صفحة 5)' },
          en: 'In the small bottom chart on page 5, the prime symbol (′) visually looks like a superscript "1" (e.g., x¹ instead of x′). Remember it means complement (NOT).',
          ar: 'في الجدول الصغير أسفل صفحة 5 يظهر رمز النفي (′) شبيهاً بالرقم (1) العلوي — تذكّر أنه يعني النفي المنطقي (NOT / complement).',
        },
      ],
    },
  ],
};
