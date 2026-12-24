import { Lecture } from '../types';

export const lecture1: Lecture = {
  id: 'lec1',
  number: 1,
  shortLabel: 'Lecture 1',
  titleEn: 'Introduction to Artificial Intelligence',
  titleAr: 'مقدمة في الذكاء الاصطناعي',
  instructor: 'Dr. Maha Ibrahim Khaleel',
  course: 'Artificial Intelligence',
  department: 'Computer Techniques Engineering',
  pageCount: 10,
  pdfPath: '/assets/aistudio/Lecture_1_AI_39c0c805.pdf',
  summaryEn:
    'Key terms, four AI approaches, goals, pros/cons, foundational disciplines, historical timeline, AI vs ML vs DL hierarchy, real-world domains, and AI types.',
  summaryAr:
    'المصطلحات الأساسية، المناهج الأربعة للذكاء الاصطناعي، الأهداف، المزايا والعيوب، الأسس العلمية، الخط الزمني التاريخي، التسلسل الهرمي AI > ML > DL، التطبيقات، وأنواع الذكاء الاصطناعي.',
  keyFocusEn: [
    'Four classical definitions (Thinking vs Acting × Humanly vs Rationally)',
    'Timeline milestones (1956 Dartmouth, AI Winters, Deep Blue 1997, AlphaGo 2016, ChatGPT 2022)',
    'AI > ML > DL nested relationship',
    'Functionality types (4) vs Capability types (3)',
  ],
  keyFocusAr: [
    'المناهج الأربعة الكلاسيكية (التفكير/التصرف × البشري/العقلاني)',
    'المحطات الزمنية (1956 دارتموث، شتاء AI، Deep Blue 1997، AlphaGo 2016، ChatGPT 2022)',
    'العلاقة المتداخلة: AI > ML > DL',
    'الأنواع حسب الوظيفة (4) مقابل الأنواع حسب القدرات (3)',
  ],
  sections: [
    {
      id: 'l1-intro',
      page: 1,
      headingEn: '1. Core Concept & Four Classical Approaches',
      headingAr: '1. المفهوم الأساسي والمناهج الكلاسيكية الأربعة',
      blocks: [
        {
          type: 'paragraph',
          en: 'The term Artificial Intelligence (AI) combines "Artificial" (man-made) and "Intelligence" (thinking power), meaning a man-made thinking power. AI formally began as a field in 1956, though studying intelligence itself spans roughly 2000 years.',
          ar: 'يجمع مصطلح الذكاء الاصطناعي بين Artificial (من صنع الإنسان) وIntelligence (قوة التفكير)، أي "قوة تفكير من صنع الإنسان". بدأ التخصص رسمياً عام 1956، بينما تعود دراسة الذكاء إلى نحو 2000 عام.',
        },
        {
          type: 'paragraph',
          en: 'As a computer science branch, AI focuses on engineering intelligent programs and machines able to handle tasks where humans currently outperform computers—without restricting itself solely to biologically observable techniques.',
          ar: 'بوصفه فرعاً من علوم الحاسوب، يركز الذكاء الاصطناعي على بناء آلات وبرامج ذكية تؤدي مهام يتفوق فيها البشر حالياً، دون أن يقتصر على الطرق الملاحظة بيولوجياً.',
        },
        {
          type: 'table',
          caption: {
            en: 'Four Classical AI Categories (Thinking vs Acting · Humanly vs Rationally)',
            ar: 'التصنيفات الكلاسيكية الأربعة (التفكير مقابل التصرف · بشرياً مقابل عقلانياً)',
          },
          headers: [
            { en: 'Category', ar: 'الفئة' },
            { en: 'Key Method / Example', ar: 'المنهج أو المثال' },
          ],
          rows: [
            [
              { en: 'Thinking like humans', ar: 'التفكير مثل البشر' },
              { en: 'Cognitive modeling (e.g., GPS — General Problem Solver)', ar: 'النمذجة المعرفية (مثل GPS: حلال المشكلات العام)' },
            ],
            [
              { en: 'Acting like humans', ar: 'التصرف مثل البشر' },
              { en: 'Turing Test (NLP, Knowledge Representation)', ar: 'اختبار تورينغ (معالجة اللغة الطبيعية، تمثيل المعرفة)' },
            ],
            [
              { en: 'Thinking rationally', ar: 'التفكير بعقلانية' },
              { en: 'Laws of Thought (Logic, Syllogisms)', ar: 'قوانين التفكير (المنطق، القياس المنطقي)' },
            ],
            [
              { en: 'Acting rationally', ar: 'التصرف بعقلانية' },
              { en: 'Rational Agent approach — most widely used modern definition', ar: 'منهج الوكيل العقلاني — التعريف الحديث الأكثر شيوعاً' },
            ],
          ],
        },
        {
          type: 'examNote',
          title: { en: 'MCQ Focus', ar: 'نقطة امتحانية' },
          en: 'Most common modern definition = Rational Agent (acting rationally). Turing Test = acting like humans. Syllogisms/Logic = thinking rationally.',
          ar: 'أكثر تعريف حديث شيوعاً = الوكيل العقلاني (التصرف بعقلانية). اختبار تورينغ = التصرف مثل البشر. المنطق والقياس المنطقي = التفكير بعقلانية.',
        },
      ],
    },
    {
      id: 'l1-goals-pros-cons',
      page: 2,
      headingEn: '2. Goals, Advantages & Disadvantages',
      headingAr: '2. الأهداف والمزايا والعيوب',
      blocks: [
        {
          type: 'subheading',
          en: 'Main Goals of AI (Page 2)',
          ar: 'الأهداف الرئيسية للذكاء الاصطناعي (صفحة 2)',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            { en: 'Replicate human intelligence', ar: 'محاكاة الذكاء البشري' },
            { en: 'Solve knowledge-intensive tasks', ar: 'حل المهام كثيفة المعرفة' },
            { en: 'Create an intelligent link between perception and action', ar: 'ربط ذكي بين الإدراك والفعل' },
            { en: 'Build machines for human-level tasks (proving theorems, playing chess)', ar: 'بناء آلات لمهام بشرية كإثبات النظريات ولعب الشطرنج' },
          ],
        },
        {
          type: 'subheading',
          en: 'Advantages (Page 2)',
          ar: 'المزايا / الإيجابيات (صفحة 2)',
        },
        {
          type: 'list',
          items: [
            { en: 'High accuracy with fewer errors (decisions guided by prior experience/data)', ar: 'دقة عالية وأخطاء أقل بالاعتماد على البيانات والخبرات السابقة' },
            { en: 'High speed and rapid decision-making (e.g., beating chess champions)', ar: 'سرعة عالية في اتخاذ القرارات (مثل التفوق في الشطرنج)' },
            { en: 'High reliability (repeatable accurate execution)', ar: 'موثوقية عالية في تكرار نفس المهمة بدقة' },
            { en: 'Safety in risky environments (bomb defusal, deep ocean exploration)', ar: 'العمل في البيئات الخطرة مثل تفكيك القنابل واستكشاف أعماق البحار' },
            { en: 'Digital assistants (e.g., e-commerce product guidance)', ar: 'المساعدة الرقمية في مواقع التجارة الإلكترونية' },
            { en: 'Public utilities (self-driving cars, facial recognition, NLP)', ar: 'مرافق عامة مثل القيادة الذاتية والتعرف على الوجوه ومعالجة اللغة' },
          ],
        },
        {
          type: 'subheading',
          en: 'Disadvantages (Page 3)',
          ar: 'العيوب / السلبيات (صفحة 3)',
        },
        {
          type: 'list',
          items: [
            { en: 'High cost of hardware, software, and ongoing maintenance', ar: 'التكلفة العالية للأجهزة والبرمجيات والصيانة المستمرة' },
            { en: 'Cannot think outside the box (restricted to trained/programmed scope)', ar: 'لا يفكر خارج الصندوق (مقيد بما دُرِّب أو بُرمج عليه)' },
            { en: 'No feelings or emotions (no genuine emotional bond)', ar: 'غياب المشاعر والعواطف' },
            { en: 'Increasing dependency on machines reduces human mental reliance', ar: 'زيادة الاعتماد على الآلات قد تضعف القدرات الذهنية البشرية' },
            { en: 'No original human-like creativity or imagination', ar: 'غياب الإبداع والخيال الأصيل' },
          ],
        },
      ],
    },
    {
      id: 'l1-foundations-history',
      page: 3,
      headingEn: '3. Foundations & Historical Timeline',
      headingAr: '3. الأسس العلمية والتاريخ الزمني',
      blocks: [
        {
          type: 'subheading',
          en: 'Foundations of AI (Page 3)',
          ar: 'الأسس العلمية للذكاء الاصطناعي (صفحة 3)',
        },
        {
          type: 'table',
          headers: [
            { en: 'Field', ar: 'المجال' },
            { en: 'Core Contribution', ar: 'الإسهام الرئيسي' },
          ],
          rows: [
            [{ en: 'Philosophy', ar: 'الفلسفة' }, { en: 'Logic, reasoning, knowledge, ethics', ar: 'المنطق، الاستدلال، المعرفة، الأخلاقيات' }],
            [{ en: 'Mathematics', ar: 'الرياضيات' }, { en: 'Computation, logic, probability, statistics', ar: 'الحوسبة، المنطق، الاحتمالات، الإحصاء' }],
            [{ en: 'Economics', ar: 'الاقتصاد' }, { en: 'Decision theory, utility, game theory', ar: 'نظرية القرار، المنفعة، نظرية الألعاب' }],
            [{ en: 'Neuroscience', ar: 'علم الأعصاب' }, { en: 'Brain as an information processor', ar: 'الدماغ كوحدة معالجة' }],
            [{ en: 'Linguistics', ar: 'اللسانيات' }, { en: 'Language processing and meaning', ar: 'معالجة اللغة والمعنى' }],
            [{ en: 'Computer Engineering', ar: 'هندسة الحاسوب' }, { en: 'Hardware platforms for AI algorithms', ar: 'الأجهزة المادية لتشغيل خوارزميات AI' }],
            [{ en: 'Control Theory', ar: 'نظرية التحكم' }, { en: 'Agents optimizing objective functions', ar: 'الوكلاء الذين يعظمون الأهداف' }],
          ],
        },
        {
          type: 'subheading',
          en: 'Brief History of AI (Page 4)',
          ar: 'نبذة تاريخية (صفحة 4)',
        },
        {
          type: 'table',
          headers: [
            { en: 'Era', ar: 'الحقبة' },
            { en: 'Highlights', ar: 'أبرز الأحداث' },
          ],
          rows: [
            [{ en: 'Gestation (1943–1955)', ar: 'التمهيد (1943–1955)' }, { en: 'McCulloch & Pitts neural model; Turing 1950 paper', ar: 'نموذج ماكولوك وبيتس العصبي؛ ورقة تورينغ 1950' }],
            [{ en: 'Birth (1956)', ar: 'الولادة (1956)' }, { en: 'Dartmouth Workshop — John McCarthy coins "Artificial Intelligence"', ar: 'ورشة دارتموث — جون مكارثي يصوغ المصطلح' }],
            [{ en: 'Early Enthusiasm (1956–1974)', ar: 'الحماس المبكر (1956–1974)' }, { en: 'Bold predictions; ELIZA chatbot & SHRDLU', ar: 'توقعات كبيرة؛ برنامجا ELIZA وSHRDLU' }],
            [{ en: 'First AI Winter (1974–1980)', ar: 'شتاء AI الأول (1974–1980)' }, { en: 'Funding cuts; Combinatorial Explosion problem', ar: 'خفض التمويل ومشكلة الانفجار التوافقي' }],
            [{ en: 'Expert Systems (1980–1987)', ar: 'الأنظمة الخبيرة (1980–1987)' }, { en: 'Rule-based commercial success (e.g., MYCIN)', ar: 'نجاح الأنظمة القائمة على القواعد مثل MYCIN' }],
            [{ en: 'Second AI Winter (1987–1993)', ar: 'شتاء AI الثاني (1987–1993)' }, { en: 'Collapse of the LISP machine market', ar: 'انهيار سوق حواسيب LISP' }],
            [{ en: 'Modern AI (1993–Present)', ar: 'الحديث (1993–الآن)' }, { en: "Moore's Law compute, big data, Backpropagation, Deep Learning", ar: 'قانون مور، البيانات الضخمة، الانتشار العكسي، التعلم العميق' }],
            [{ en: 'Key Milestones', ar: 'محطات فارقة' }, { en: 'Deep Blue (1997), ImageNet (2009), AlphaGo (2016), ChatGPT (2022)', ar: 'Deep Blue (1997)، ImageNet (2009)، AlphaGo (2016)، ChatGPT (2022)' }],
          ],
        },
      ],
    },
    {
      id: 'l1-subfields-hierarchy',
      page: 4,
      headingEn: '4. Core Subfields & AI vs ML vs DL',
      headingAr: '4. الفروع الأساسية والعلاقة بين AI و ML و DL',
      blocks: [
        {
          type: 'subheading',
          en: 'Six Core Subfields of AI (Page 4)',
          ar: 'الفروع الستة الأساسية للذكاء الاصطناعي (صفحة 4)',
        },
        {
          type: 'list',
          items: [
            { en: 'Search & Planning — pathfinding, GPS navigation, puzzles', ar: 'البحث والتخطيط — إيجاد المسارات وملاحة GPS' },
            { en: 'Knowledge Representation & Reasoning — storing facts and inferring new ones', ar: 'تمثيل المعرفة والاستدلال — حفظ الحقائق واستنتاج الجديد' },
            { en: 'Machine Learning — Supervised, Unsupervised, Reinforcement', ar: 'تعلم الآلة — خاضع للإشراف، غير خاضع، معزز' },
            { en: 'Natural Language Processing (NLP) — understanding & generating human language', ar: 'معالجة اللغة الطبيعية — فهم وتوليد اللغة البشرية' },
            { en: 'Computer Vision — interpreting images and video', ar: 'الرؤية الحاسوبية — تفسير الصور والفيديو' },
            { en: 'Robotics — physical perception and action', ar: 'الروبوتات — الإدراك والفعل في العالم المادي' },
          ],
        },
        {
          type: 'diagramNote',
          title: { en: 'Critical Hierarchy: AI > ML > DL (Pages 4–5)', ar: 'العلاقة الهرمية الحاسمة: AI > ML > DL (صفحة 4–5)' },
          steps: [
            { en: 'AI (broad umbrella): any technique mimicking human intelligence', ar: 'AI (المظلة الكبرى): أي تقنية تحاكي الذكاء البشري' },
            { en: 'ML (subset of AI): systems learning from data instead of explicit coding', ar: 'ML (جزء من AI): أنظمة تتعلم من البيانات بدلاً من البرمجة الصريحة' },
            { en: 'DL (subset of ML): multi-layered neural networks (image recognition, LLMs like ChatGPT)', ar: 'DL (جزء من ML): شبكات عصبية متعددة الطبقات (الصور وChatGPT)' },
          ],
        },
      ],
    },
    {
      id: 'l1-applications',
      page: 5,
      headingEn: '5. Real-World Applications of AI (Pages 5–7)',
      headingAr: '5. تطبيقات الذكاء الاصطناعي (صفحة 5–7)',
      blocks: [
        {
          type: 'table',
          headers: [
            { en: 'Domain', ar: 'المجال' },
            { en: 'Slide Examples', ar: 'أمثلة المحاضرة' },
          ],
          rows: [
            [{ en: 'Astronomy', ar: 'الفلك' }, { en: 'Complex universe origins and behavior', ar: 'دراسة نشأة الكون ومشكلاته المعقدة' }],
            [{ en: 'Healthcare', ar: 'الصحة' }, { en: 'Faster diagnosis; early worsening alerts', ar: 'تشخيص أسرع وإنذار مبكر بتدهور المريض' }],
            [{ en: 'Gaming', ar: 'الألعاب' }, { en: 'Strategic games like chess', ar: 'الألعاب الاستراتيجية كالشطرنج' }],
            [{ en: 'Finance', ar: 'المالية' }, { en: 'Algorithmic trading, chatbots, automation', ar: 'التداول الخوارزمي وروبوتات المحادثة والأتمتة' }],
            [{ en: 'Data Security', ar: 'أمن البيانات' }, { en: 'Cyber-attack & bug detection (AEG bot, AI2 Platform)', ar: 'كشف الهجمات والثغرات (AEG bot, AI2 Platform)' }],
            [{ en: 'Social Media', ar: 'التواصل الاجتماعي' }, { en: 'Trends, hashtags, massive profile analytics (Facebook, Twitter, Snapchat)', ar: 'تحليل الترندات والوسوم والملفات الضخمة' }],
            [{ en: 'Travel & Transport', ar: 'السفر والنقل' }, { en: 'Hotel/flight/route suggestions & chatbots', ar: 'اقتراح الفنادق والرحلات وأفضل المسارات' }],
            [{ en: 'Automotive', ar: 'السيارات' }, { en: 'TeslaBot virtual assistant & self-driving cars', ar: 'مساعد TeslaBot والقيادة الذاتية' }],
            [{ en: 'Robotics', ar: 'الروبوتات' }, { en: 'Humanoid robots: Erica & Sophia', ar: 'روبوتات شبيهة بالبشر: Erica وSophia' }],
            [{ en: 'Entertainment', ar: 'الترفيه' }, { en: 'Netflix & Amazon content recommendations', ar: 'توصيات المحتوى في Netflix وAmazon' }],
            [{ en: 'Agriculture', ar: 'الزراعة' }, { en: 'Crop/soil monitoring, agricultural robotics', ar: 'مراقبة المحاصيل والروبوتات الزراعية' }],
            [{ en: 'E-commerce', ar: 'التجارة الإلكترونية' }, { en: 'Size, color, brand product recommendations', ar: 'اقتراح المنتجات حسب الحجم واللون والماركة' }],
            [{ en: 'Education', ar: 'التعليم' }, { en: 'Automated grading & chatbot teaching assistants', ar: 'أتمتة التصحيح ومساعدات التدريس الذكية' }],
          ],
        },
      ],
    },
    {
      id: 'l1-types',
      page: 8,
      headingEn: '6. Types of AI (Pages 7–10)',
      headingAr: '6. أنواع الذكاء الاصطناعي (صفحة 7–10)',
      blocks: [
        {
          type: 'subheading',
          en: 'Based on Functionality (4 Types)',
          ar: 'حسب الوظيفة (4 أنواع)',
        },
        {
          type: 'table',
          headers: [
            { en: 'Type', ar: 'النوع' },
            { en: 'Memory & Behavior', ar: 'الذاكرة والسلوك' },
            { en: 'Examples / Status', ar: 'أمثلة / الحالة' },
          ],
          rows: [
            [
              { en: 'Reactive Machines', ar: 'الآلات التفاعلية' },
              { en: 'No stored memory or past experiences; reacts only to current state', ar: 'بلا ذاكرة أو تجارب سابقة؛ تستجيب للحاضر فقط' },
              { en: "IBM Deep Blue, Google AlphaGo", ar: 'IBM Deep Blue وGoogle AlphaGo' },
            ],
            [
              { en: 'Limited Memory', ar: 'الذاكرة المحدودة' },
              { en: 'Stores recent data/experiences for a short time', ar: 'تخزن البيانات والتجارب لفترة قصيرة' },
              { en: 'Self-driving cars', ar: 'السيارات ذاتية القيادة' },
            ],
            [
              { en: 'Theory of Mind', ar: 'نظرية العقل' },
              { en: 'Understands human emotions, beliefs, and social interaction', ar: 'تفهم مشاعر البشر ومعتقداتهم وتتفاعل اجتماعياً' },
              { en: 'Not yet developed', ar: 'لم يتم تطويرها بعد' },
            ],
            [
              { en: 'Self-Awareness', ar: 'الوعي الذاتي' },
              { en: 'Consciousness, sentiments, smarter than humans', ar: 'وعي ومشاعر وذكاء يفوق الإنسان' },
              { en: 'Hypothetical future concept', ar: 'مفهوم افتراضي مستقبلي' },
            ],
          ],
        },
        {
          type: 'subheading',
          en: 'Based on Capabilities (3 Types)',
          ar: 'حسب القدرات (3 أنواع)',
        },
        {
          type: 'table',
          headers: [
            { en: 'Type', ar: 'النوع' },
            { en: 'Definition', ar: 'التعريف' },
            { en: 'Examples / Status', ar: 'أمثلة / الحالة' },
          ],
          rows: [
            [
              { en: 'Weak / Narrow AI (ANI)', ar: 'الذكاء الضيق / الضعيف (ANI)' },
              { en: 'Dedicated to one specific task; most common today', ar: 'مخصص لمهمة واحدة محددة؛ الأكثر انتشاراً حالياً' },
              { en: "Apple Siri, IBM Watson, chess, speech/image recognition, self-driving cars", ar: 'Siri وIBM Watson والشطرنج والقيادة الذاتية' },
            ],
            [
              { en: 'General AI (AGI)', ar: 'الذكاء العام (AGI)' },
              { en: 'Performs any intellectual task at human level', ar: 'يؤدي أي مهمة فكرية بكفاءة الإنسان' },
              { en: 'Still under research (does not exist yet)', ar: 'لا يزال قيد البحث' },
            ],
            [
              { en: 'Super AI (ASI)', ar: 'الذكاء الفائق (ASI)' },
              { en: 'Surpasses human intelligence in reasoning, planning, judgment', ar: 'يتجاوز ذكاء الإنسان في كل المجالات المعرفية' },
              { en: 'Hypothetical concept', ar: 'مفهوم افتراضي' },
            ],
          ],
        },
        {
          type: 'examNote',
          title: { en: 'Slide Typo Watch (Page 8)', ar: 'تنبيه على خطأ مطبعي في السلايد (صفحة 8)' },
          en: 'On page 8, the top chart shows "Limited Theory" (correct term: Limited Memory) and repeats "(ANI)" under General AI (standard acronym: AGI). Always trust the detailed definitions on pages 8–9.',
          ar: 'في صفحة 8 ورد "Limited Theory" بدلاً من "Limited Memory"، وتكرر اختصار (ANI) تحت General AI (الصحيح AGI). اعتمد على الشرح النصي في صفحتي 8–9.',
        },
      ],
    },
  ],
};
