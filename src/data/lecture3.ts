import { Lecture } from '../types';

export const lecture3: Lecture = {
  id: 'lec3',
  number: 3,
  shortLabel: 'Lecture 3',
  titleEn: 'Fundamentals of Artificial Neural Network (ANN)',
  titleAr: 'أساسيات الشبكات العصبية الاصطناعية (ANN)',
  instructor: 'Dr. Maha Ibrahim Khaleel',
  course: 'Artificial Intelligence',
  department: 'Computer Techniques Engineering',
  pageCount: 11,
  pdfPath: '/assets/aistudio/Lecture_3_AI_a384ecf7.pdf',
  summaryEn:
    'Biological neuron anatomy and signal flow, mapping between biological and artificial networks, ANN properties and applications, directed graph representation, architectures, learning methods, and taxonomy table.',
  summaryAr:
    'تشريح العصبون البيولوجي وتدفق الإشارة، جدول المقارنة بين الشبكة البيولوجية والاصطناعية، خصائص وتطبيقات ANN، التمثيل برسم بياني موجه، المعماريات، طرق التعلم، وجدول التصنيف الشامل.',
  keyFocusEn: [
    'Biological → ANN table (Soma=Neuron, Dendrite=Input, Axon=Output, Synapse=Weight)',
    'Neuron parts (Axon Hillock, Myelin Sheath, Nodes of Ranvier ≈ 1 µm, Terminal Buttons)',
    'Architectures: Single-layer feed-forward, Multi-layer feed-forward (l-m-n), Recurrent (≥1 feedback loop)',
    'Full Taxonomy Table on Page 11 (Architecture × Learning Rule)',
  ],
  keyFocusAr: [
    'جدول التحويل (Soma=Neuron, Dendrite=Input, Axon=Output, Synapse=Weight)',
    'أجزاء العصبون (Axon Hillock، غمد المايلين، عقد رانفييه ≈ 1 ميكرومتر، الأزرار الطرفية)',
    'المعماريات: طبقة واحدة، متعددة الطبقات (l-m-n)، متكررة (تحتوي حلقة تغذية راجعة واحدة على الأقل)',
    'جدول التصنيف في صفحة 11 (نوع المعمارية × قاعدة التعلم)',
  ],
  sections: [
    {
      id: 'l3-bio-neuron',
      page: 1,
      headingEn: '1. Introduction & Biological Neuron Model (Pages 1–3)',
      headingAr: '1. المقدمة ونموذج العصبون البيولوجي (صفحة 1–3)',
      blocks: [
        {
          type: 'paragraph',
          en: 'An Artificial Neural Network (ANN / NN) models interconnected artificial neurons using a connectionist mathematical approach to simulate human brain learning. Like people, ANNs learn by example. The human brain contains over a billion neural cells operating massively in parallel.',
          ar: 'الشبكة العصبية الاصطناعية (ANN) هي مجموعة مترابطة من العصبونات الاصطناعية تستخدم نموذجاً رياضياً/حوسبياً لمحاكاة التعلم في الدماغ البشري، وتتعلم بالأمثلة. يحتوي الدماغ على أكثر من مليار خلية عصبية تعمل بالتوازي.',
        },
        {
          type: 'table',
          caption: {
            en: 'Biological Neuron Parts & Functions (Page 2)',
            ar: 'أجزاء العصبون البيولوجي ووظائفها (صفحة 2)',
          },
          headers: [
            { en: 'Part', ar: 'الجزء' },
            { en: 'Key Function', ar: 'الوظيفة الأساسية' },
          ],
          rows: [
            [{ en: 'Dendrites', ar: 'التشعبات (Dendrites)' }, { en: 'Branching fibers receiving incoming activations from other neurons', ar: 'ألياف متفرعة تستقبل الإشارات/التنشيط من العصبونات الأخرى' }],
            [{ en: 'Soma (Cell Body)', ar: 'جسم الخلية (Soma)' }, { en: 'Contains nucleus; processes incoming signals & produces neurotransmitters', ar: 'يحتوي النواة؛ يعالج الإشارات الواردة وينتج النواقل العصبية' }],
            [{ en: 'Axon', ar: 'المحور (Axon)' }, { en: 'Single fiber transmitting output signals away from soma to other cells/muscles/glands', ar: 'ليف مفرد ينقل الإشارة بعيداً عن جسم الخلية إلى الخلايا الأخرى' }],
            [{ en: 'Synapse', ar: 'المشبك العصبي (Synapse)' }, { en: 'Connection junction between neurons; electrochemical transmission via neurotransmitters', ar: 'نقطة الاتصال بين عصبونين حيث تنتقل الإشارة كيميائياً عبر النواقل العصبية' }],
            [{ en: 'Axon Hillock', ar: 'هضبة المحور (Axon Hillock)' }, { en: 'Site of summation deciding whether an action potential fires along the axon', ar: 'موقع التجميع الذي يقرر إطلاق جهد الفعل على طول المحور' }],
            [{ en: 'Myelin Sheath', ar: 'غمد المايلين (Myelin Sheath)' }, { en: 'Fatty insulating layer increasing signal speed (signal jumps between gaps)', ar: 'خلايا دهنية عازلة تسرّع نقل الإشارة (تقفز الإشارة بين الفجوات)' }],
            [{ en: 'Nodes of Ranvier', ar: 'عقد رانفييه (Nodes of Ranvier)' }, { en: 'Gaps (~1 µm) between myelin sheath cells aiding rapid impulse propagation', ar: 'فجوات (حوالي 1 ميكرومتر) بين خلايا غمد المايلين تسرّع التوصيل الكهربائي' }],
            [{ en: 'Terminal Buttons', ar: 'الأزرار الطرفية' }, { en: 'Knobs at axon end that release chemical neurotransmitters', ar: 'انتفاخات في نهاية المحور تطلق المواد الكيميائية المسماة نواقل عصبية' }],
          ],
        },
        {
          type: 'subheading',
          en: '2.2 Information Flow in a Neural Cell (Page 3)',
          ar: '2.2 تدفق المعلومات في الخلية العصبية (صفحة 3)',
        },
        {
          type: 'list',
          items: [
            { en: 'Dendrites receive activation signals from other neurons', ar: 'التشعبات تستقبل إشارات التنشيط من العصبونات الأخرى' },
            { en: 'Soma processes incoming activations and converts them into output activations', ar: 'جسم الخلية يعالج الإشارات الواردة ويحوّلها إلى تنشيط خارج' },
            { en: 'Axons serve as transmission lines sending activations outward', ar: 'المحاور تعمل كخطوط نقل لإرسال التنشيط إلى عصبونات أخرى' },
            { en: 'Synapses are junctions allowing signal transmission via diffusion of neurotransmitters', ar: 'المشابك هي الوصلات التي تسمح بنقل الإشارة عبر انتشار النواقل العصبية' },
          ],
        },
        {
          type: 'table',
          caption: {
            en: 'Biological vs Artificial Neural Network Mapping (Page 3 — Very High-Yield MCQ!)',
            ar: 'جدول التطابق بين الشبكة البيولوجية والاصطناعية (صفحة 3 — سؤال امتحاني مضمون!)',
          },
          headers: [
            { en: 'Biological Neural Network', ar: 'الشبكة العصبية البيولوجية' },
            { en: 'Artificial Neural Network', ar: 'الشبكة العصبية الاصطناعية' },
          ],
          rows: [
            [{ en: 'Soma', ar: 'جسم الخلية (Soma)' }, { en: 'Neuron', ar: 'العصبون (Neuron)' }],
            [{ en: 'Dendrite', ar: 'التشعبات (Dendrite)' }, { en: 'Input', ar: 'المدخل (Input)' }],
            [{ en: 'Axon', ar: 'المحور (Axon)' }, { en: 'Output', ar: 'المخرج (Output)' }],
            [{ en: 'Synapse', ar: 'المشبك (Synapse)' }, { en: 'Weight', ar: 'الوزن (Weight)' }],
          ],
        },
      ],
    },
    {
      id: 'l3-ann-props-apps',
      page: 4,
      headingEn: '2. ANN Assumptions, Applications & Properties (Page 4)',
      headingAr: '2. فرضيات وتطبيقات وخصائص الشبكات العصبية الاصطناعية (صفحة 4)',
      blocks: [
        {
          type: 'subheading',
          en: 'Four Core ANN Assumptions (Section 2.3)',
          ar: 'الفرضيات الأربع الأساسية لـ ANN',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            { en: 'Information processing happens in simple elements called neurons', ar: 'تتم معالجة المعلومات في عناصر بسيطة تُسمى العصبونات' },
            { en: 'Signals travel between neurons across connection links', ar: 'تنتقل الإشارات بين العصبونات عبر روابط الاتصال' },
            { en: 'Each link carries an associated weight multiplying the transmitted signal', ar: 'لكل رابط وزن مرتبط يضرب الإشارة المنقولة' },
            { en: 'Each neuron applies an activation function (usually nonlinear) to its weighted input sum to produce output', ar: 'يطبق كل عصبون دالة تنشيط (غير خطية عادةً) على مجموع المدخلات الموزونة لتحديد الخرج' },
          ],
        },
        {
          type: 'subheading',
          en: 'Applications (Section 2.4)',
          ar: 'التطبيقات (القسم 2.4)',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            { en: 'Signal processing', ar: 'معالجة الإشارات' },
            { en: 'Pattern recognition (fingerprints, handwritten words, human faces)', ar: 'تمييز الأنماط (البصمات، الخط اليدوي، الوجوه)' },
            { en: 'Control problems', ar: 'مشكلات التحكم' },
            { en: 'Medicine', ar: 'الطب' },
            { en: 'Speech production', ar: 'إنتاج الكلام' },
            { en: 'Speech recognition', ar: 'التعرف على الكلام' },
            { en: 'Business', ar: 'الأعمال' },
          ],
        },
        {
          type: 'subheading',
          en: 'Eight Key Properties (Section 2.5)',
          ar: 'الخصائص الثماني الأساسية (القسم 2.5)',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            { en: 'Parallelism', ar: 'التوازي' },
            { en: 'Capacity for adaptation ("learning rather than programming")', ar: 'القدرة على التكيف (التعلم بدلاً من البرمجة)' },
            { en: 'Capacity of generalization', ar: 'القدرة على التعميم' },
            { en: 'No explicit problem definition required', ar: 'لا تتطلب تعريفاً رياضياً صريحاً للمشكلة' },
            { en: 'Abstraction & handling noisy data', ar: 'التجريد وحل المشكلات مع البيانات المشوشة' },
            { en: 'Ease of construction & learning', ar: 'سهولة البناء والتعلم' },
            { en: 'Distributed memory', ar: 'الذاكرة الموزعة' },
            { en: 'Fault tolerance', ar: 'تحمل الأخطاء (Fault tolerance)' },
          ],
        },
      ],
    },
    {
      id: 'l3-graph-arch',
      page: 5,
      headingEn: '3. Graph Representation & Network Architectures (Pages 5–8)',
      headingAr: '3. التمثيل برسم بياني ومعماريات الشبكات (صفحة 5–8)',
      blocks: [
        {
          type: 'subheading',
          en: 'Directed Graph Structure (Section 2.6, Page 5)',
          ar: 'تمثيل الشبكة كرسم بياني موجه (صفحة 5)',
        },
        {
          type: 'formula',
          label: { en: 'Directed Graph Representation & Slide Example (Page 5)', ar: 'التمثيل الرياضي للرسم الموجه ومثال المحاضرة (صفحة 5)' },
          expression: 'G = (V, E)   ·   V = {v1, v2, v3, v4, v5}   ·   E = {e1, e2, e3, e4, e5}',
          variables: [
            { en: 'V (vertices): represent neurons (input / output)', ar: 'V (الرؤوس): تمثل العصبونات (مدخلات/مخرجات)' },
            { en: 'E (edges): represent weighted synaptic links', ar: 'E (الحواف): تمثل الروابط المشبكية المحملة بالأوزان' },
          ],
        },
        {
          type: 'subheading',
          en: 'Classification Chart of ANNs (Page 6)',
          ar: 'مخطط تصنيف الشبكات العصبية (صفحة 6)',
        },
        {
          type: 'list',
          items: [
            { en: 'By Architecture: Single-Layer (e.g., Perceptron) vs Multi-Layer (e.g., Back Propagation)', ar: 'حسب المعمارية: طبقة واحدة (Perceptron) مقابل متعددة الطبقات (Back Propagation)' },
            { en: 'By Learning Method: Supervised, Unsupervised, Reinforced Learning', ar: 'حسب طريقة التعلم: خاضع للإشراف، غير خاضع للإشراف، معزز' },
            { en: 'By Signal Propagation: Feed-forward (Perceptron, Back propagation) vs Recurrent / Feedback (Back propagation, Hopfield)', ar: 'حسب انتشار الإشارة: أمامي (Feed-forward) مقابل متكرر/راجع (Recurrent/Hopfield)' },
          ],
        },
        {
          type: 'table',
          caption: {
            en: 'Three Core Architectures (Sections 2.7–2.9, Pages 6–8)',
            ar: 'المعماريات الثلاث الأساسية (صفحة 6–8)',
          },
          headers: [
            { en: 'Architecture', ar: 'المعمارية' },
            { en: 'Key Structure', ar: 'التركيب الأساسي' },
          ],
          rows: [
            [
              { en: 'Single-Layer Feed-forward', ar: 'أمامية أحادية الطبقة' },
              { en: 'Single layer of weights connecting every input directly to every output (one-way only)', ar: 'طبقة واحدة من الأوزان تربط كل مدخل مباشرة بكل مخرج باتجاه واحد فقط' },
            ],
            [
              { en: 'Multi-Layer Feed-forward (l − m − n)', ar: 'أمامية متعددة الطبقات (l − m − n)' },
              { en: 'Input layer (l), one or more hidden layers (m hidden neurons), and output layer (n)', ar: 'طبقة دخل (l)، وطبقة مخفية واحدة أو أكثر (m)، وطبقة خرج (n)' },
            ],
            [
              { en: 'Recurrent Networks', ar: 'الشبكات المتكررة (Recurrent)' },
              { en: 'Contains at least one feedback loop; neurons can even feed their own output back as input (self-feedback)', ar: 'تحتوي على حلقة تغذية راجعة واحدة على الأقل (وقد يعود خرج العصبون إلى نفسه كدخل)' },
            ],
          ],
        },
      ],
    },
    {
      id: 'l3-learning-taxonomy',
      page: 9,
      headingEn: '4. Learning Methods & Taxonomy Table (Pages 9–11)',
      headingAr: '4. طرق التعلم وجدول التصنيف الشامل (صفحة 9–11)',
      blocks: [
        {
          type: 'paragraph',
          en: 'Neural network learning methods split into 3 basic categories based on (1) presence or absence of a teacher and (2) the information provided for learning. Based on rules used, they subdivide into Hebbian, Gradient Descent, Competitive, and Stochastic learning.',
          ar: 'تُصنف طرق التعلم في الشبكات العصبية إلى 3 أنواع أساسية بناءً على: (1) وجود أو غياب المعلم، (2) نوع المعلومات المقدمة للنظام. وتُفرع حسب القواعد إلى: Hebbian، Gradient Descent، Competitive، وStochastic.',
        },
        {
          type: 'table',
          caption: {
            en: 'Three Basic Learning Paradigms (Pages 9–10)',
            ar: 'الطرق الثلاث الأساسية للتعلم (صفحة 9–10)',
          },
          headers: [
            { en: 'Method', ar: 'الطريقة' },
            { en: 'Basis / Teacher Role', ar: 'الأساس ودور المعلم' },
            { en: 'Sub-rules in Diagram (p.9)', ar: 'القواعد الفرعية (صفحة 9)' },
          ],
          rows: [
            [
              { en: 'Supervised (Error-based)', ar: 'خاضع للإشراف (قائم على الخطأ)' },
              { en: 'Teacher present & supplies expected output; compares actual vs target to generate "error" and adjust weights', ar: 'المعلم موجود ويقدم المخرج المتوقع؛ يقارن الفعلي بالمتوقع لتوليد "الخطأ" وتعديل الأوزان' },
              { en: 'Stochastic; Error Correction / Gradient Descent (LMS, Back Propagation)', ar: 'Stochastic؛ وتصحيح الخطأ / انحدار التدرج (LMS, Back Propagation)' },
            ],
            [
              { en: 'Unsupervised', ar: 'غير خاضع للإشراف' },
              { en: 'No teacher & no target output; discovers structural features in input patterns', ar: 'لا يوجد معلم ولا مخرج متوقع؛ يكتشف الخصائص البنيوية للأنماط ذاتياً' },
              { en: 'Hebbian, Competitive', ar: 'Hebbian و Competitive' },
            ],
            [
              { en: 'Reinforced (Output-based)', ar: 'معزز (قائم على المخرج)' },
              { en: 'Teacher present but only says right/wrong (reward or penalty), NOT the desired output', ar: 'المعلم يخبر الشبكة فقط إن كان الجواب صحيحاً أم خاطئاً (مكافأة/عقوبة) دون إعطاء الجواب المطلوب' },
              { en: 'Reward / penalty feedback', ar: 'تغذية راجعة بالمكافأة أو العقوبة' },
            ],
          ],
        },
        {
          type: 'examNote',
          title: { en: 'Important Slide Note (Page 10)', ar: 'ملاحظة مهمة من السلايد (صفحة 10)' },
          en: 'Supervised and Unsupervised learning are noted as the most popular forms of learning compared to Reinforced learning.',
          ar: 'التعلم الخاضع للإشراف وغير الخاضع للإشراف هما الأكثر شيوعاً مقارنة بالتعلم المعزز.',
        },
        {
          type: 'table',
          caption: {
            en: 'Taxonomy of Neural Networks by Architecture & Learning Method (Page 11 — Memorize for MCQs!)',
            ar: 'تصنيف الشبكات العصبية حسب المعمارية وطريقة التعلم (صفحة 11 — مهم جداً للامتحان!)',
          },
          headers: [
            { en: 'Architecture Type', ar: 'نوع المعمارية' },
            { en: 'Gradient Descent', ar: 'Gradient Descent' },
            { en: 'Hebbian', ar: 'Hebbian' },
            { en: 'Competitive', ar: 'Competitive' },
            { en: 'Stochastic', ar: 'Stochastic' },
          ],
          rows: [
            [
              { en: 'Single-layer feed-forward', ar: 'طبقة واحدة أمامية' },
              { en: 'ADALINE, Hopfield, Perceptron', ar: 'ADALINE, Hopfield, Perceptron' },
              { en: 'AM, Hopfield', ar: 'AM, Hopfield' },
              { en: 'LVQ, SOFM', ar: 'LVQ, SOFM' },
              { en: '—', ar: '—' },
            ],
            [
              { en: 'Multi-layer feed-forward', ar: 'متعددة الطبقات أمامية' },
              { en: 'CCM, MLFF, RBF', ar: 'CCM, MLFF, RBF' },
              { en: 'Neocognition', ar: 'Neocognition' },
              { en: '—', ar: '—' },
              { en: '—', ar: '—' },
            ],
            [
              { en: 'Recurrent Networks', ar: 'شبكات متكررة' },
              { en: 'RNN', ar: 'RNN' },
              { en: 'BAM, BSB, Hopfield', ar: 'BAM, BSB, Hopfield' },
              { en: 'ART', ar: 'ART' },
              { en: 'Boltzmann & Cauchy machines', ar: 'Boltzmann & Cauchy machines' },
            ],
          ],
        },
      ],
    },
  ],
};
