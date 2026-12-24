import { Lecture } from '../types';

export const lecture5: Lecture = {
  id: 'lec5',
  number: 5,
  shortLabel: 'Lecture 5',
  titleEn: 'Deep Learning & Convolutional Neural Networks (CNNs)',
  titleAr: 'التعلم العميق والشبكات العصبية الالتفافية (CNNs)',
  instructor: 'Dr. Maha Ibrahim Khaleel',
  course: 'Artificial Intelligence',
  department: 'Computer Techniques Engineering',
  pageCount: 14,
  pdfPath: '/assets/aistudio/Lecture_5_AI__2__d9d879cf.pdf',
  summaryEn:
    'Deep learning vs ML comparison, 3 modes of using DL (Scratch, Transfer Learning, Feature Extraction), CNN structure, 1D/2D/3D CNNs, Kernel/Padding/Stride formulas, Pooling, Flatten, Dense, Classification & Activation functions (ReLU, Sigmoid, Tanh, Softmax).',
  summaryAr:
    'المقارنة بين التعلم العميق وتعلم الآلة، طرق استخدام DL الثلاث، معمارية CNN، أنواعها 1D/2D/3D، قوانين الـ Kernel والـ Padding والـ Stride، طبقات التجميع والتسطيح والكثيفة، ودوال التنشيط (ReLU, Sigmoid, Tanh, Softmax).',
  keyFocusEn: [
    'ML (manual features, CPU, small data) vs DL (auto features, GPU, large data)',
    'Transfer Learning (AlexNet, GoogLeNet) vs From Scratch vs Feature Extraction (+ SVM)',
    'Output formula o = (i − k) / s + 1 and RGB (h×w×3) vs Grayscale (h×w×1)',
    'Activation ranges: ReLU (max(0,x)), Sigmoid (0 to 1 binary), Tanh (−1 to 1), Softmax (multiclass probabilities)',
  ],
  keyFocusAr: [
    'ML (ميزات يدوية، CPU، بيانات صغيرة) مقابل DL (ميزات تلقائية، GPU، بيانات كبيرة)',
    'التعلم بالنقل (AlexNet, GoogLeNet) مقابل التدريب من الصفر مقابل استخراج الميزات',
    'معادلة حجم الخرج o = (i − k) / s + 1 وصور RGB مقابل الرمادية',
    'دوال التنشيط: ReLU وSigmoid (ثنائي) وTanh (من -1 إلى 1) وSoftmax (متعدد الفئات)',
  ],
  sections: [
    {
      id: 'l5-dl-vs-ml',
      page: 1,
      headingEn: '1. Deep Learning & Comparison with Machine Learning (Pages 1–2)',
      headingAr: '1. التعلم العميق والمقارنة مع تعلم الآلة (صفحة 1–2)',
      blocks: [
        {
          type: 'paragraph',
          en: 'Deep Learning (DL) is a branch of machine learning built on multi-layered artificial neural networks. Its rise stems from faster processing power (FLOPS growing from thousands in the 1950s to millions in the 1980s to quadrillions by 2015) and massive datasets.',
          ar: 'التعلم العميق (DL) هو فرع من تعلم الآلة يعتمد على الشبكات العصبية الاصطناعية متعددة الطبقات. ازداد انتشاره بفضل تطور القدرة الحاسوبية (FLOPS) وتوفر البيانات الضخمة.',
        },
        {
          type: 'table',
          caption: {
            en: 'Machine Learning vs Deep Learning (Page 2 — High-Yield Exam Table)',
            ar: 'الفرق بين تعلم الآلة والتعلم العميق (صفحة 2 — جدول امتحاني مهم)',
          },
          headers: [
            { en: 'Machine Learning', ar: 'تعلم الآلة (ML)' },
            { en: 'Deep Learning', ar: 'التعلم العميق (DL)' },
          ],
          rows: [
            [{ en: 'Uses statistical algorithms to find hidden patterns', ar: 'يستخدم خوارزميات إحصائية لاكتشاف الأنماط' }, { en: 'Uses multi-layer artificial neural network architecture', ar: 'يستخدم معمارية الشبكات العصبية الاصطناعية' }],
            [{ en: 'Works on smaller datasets', ar: 'يعمل مع مجموعات بيانات أصغر' }, { en: 'Requires much larger datasets', ar: 'يتطلب مجموعات بيانات أكبر بكثير' }],
            [{ en: 'Better for simpler / low-label tasks', ar: 'أفضل للمهام البسيطة/قليلة الوسوم' }, { en: 'Better for complex tasks (image processing, NLP)', ar: 'أفضل للمهام المعقدة (الصور، معالجة اللغة)' }],
            [{ en: 'Faster to train', ar: 'وقت تدريب أقل' }, { en: 'Takes longer to train', ar: 'وقت تدريب أطول' }],
            [{ en: 'Manual feature extraction from images', ar: 'استخراج يدوي للميزات (Manual Feature Extraction)' }, { en: 'Automatic end-to-end feature extraction', ar: 'استخراج تلقائي للميزات (End-to-End)' }],
            [{ en: 'Less complex; easier to interpret results', ar: 'أقل تعقيداً وسهل التفسير' }, { en: 'More complex ("black box"); hard to interpret', ar: 'أكثر تعقيداً ويعمل كصندوق أسود' }],
            [{ en: 'Runs on CPU with modest compute', ar: 'يعمل على معالج CPU وقدرة أقل' }, { en: 'Requires high-performance GPU hardware', ar: 'يتطلب حواسيب عالية الأداء مع GPU' }],
          ],
        },
      ],
    },
    {
      id: 'l5-modes',
      page: 3,
      headingEn: '2. Three Modes of Using Deep Learning Models (Pages 3–4)',
      headingAr: '2. الطرق الثلاث لاستخدام نماذج التعلم العميق (صفحة 3–4)',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            {
              en: 'Training from Scratch: gather a huge labeled dataset and design a network architecture. Good for new applications or many classes, but least common since training takes days or weeks.',
              ar: 'التدريب من الصفر: جمع بيانات موسومة ضخمة وتصميم معمارية كاملة. مناسب للتطبيقات الجديدة لكنه الأقل شيوعاً لأن التدريب يستغرق أياماً أو أسابيع.',
            },
            {
              en: 'Transfer Learning (Most Common): fine-tune a pretrained network (e.g., AlexNet, GoogLeNet) on new classes (e.g., cats vs dogs instead of 1000 objects). Needs far less data (thousands vs millions) and trains in minutes or hours.',
              ar: 'التعلم بالنقل (الأكثر شيوعاً): إعادة ضبط نموذج مدرب مسبقاً (مثل AlexNet أو GoogLeNet) لبيانات وفئات جديدة. يحتاج بيانات أقل بكثير ووقت تدريب أقصر (دقائق أو ساعات).',
            },
            {
              en: 'Feature Extraction: specialized method where learned features are extracted from network layers and fed into a classic ML model such as SVM.',
              ar: 'استخراج الميزات: سحب الميزات المتعلمة من طبقات الشبكة وإدخالها في نموذج تعلم آلة تقليدي مثل SVM.',
            },
          ],
        },
      ],
    },
    {
      id: 'l5-cnn-basics',
      page: 4,
      headingEn: '3. CNN Architecture, Image Representation & Types (Pages 4–7)',
      headingAr: '3. الشبكات العصبية الالتفافية (CNN)، تمثيل الصور، وأنواعها (صفحة 4–7)',
      blocks: [
        {
          type: 'paragraph',
          en: 'A Convolutional Neural Network (CNN / ConvNet) is a feed-forward deep learning architecture (often 20–30 layers, or tens to hundreds) designed for structured grid data like images, as well as audio, time-series, and signals.',
          ar: 'الشبكة العصبية الالتفافية (CNN / ConvNet) هي شبكة تغذية أمامية عميقة (غالباً 20–30 طبقة أو أكثر) مصممة لمعالجة البيانات المنظمة في مصفوفات كالصور والصوت والسلاسل الزمنية.',
        },
        {
          type: 'diagramNote',
          title: { en: 'General CNN Pipeline (Page 4)', ar: 'المعمارية العامة لشبكة CNN (صفحة 4)' },
          steps: [
            { en: 'Feature Learning: Input → (Convolution + ReLU → Pooling) repeated', ar: 'تعلم الميزات: الدخل ← (التفاف + ReLU ← تجميع)' },
            { en: 'Classification: Flatten → Fully Connected (Dense) → Softmax → Output Classes', ar: 'التصنيف: تسطيح (Flatten) ← متصلة بالكامل (Dense) ← Softmax' },
          ],
        },
        {
          type: 'list',
          items: [
            { en: 'Three common core layers (p.5): (1) Convolution Layer, (2) Pooling Layer, (3) Fully Connected / Dense Layer', ar: 'الطبقات الثلاث الشائعة (ص5): (1) طبقة الالتفاف، (2) طبقة التجميع، (3) الطبقة المتصلة بالكامل / الكثيفة' },
            { en: 'Image array shape: h × w × d (height × width × depth/channels)', ar: 'أبعاد مصفوفة الصورة: h × w × d (الارتفاع × العرض × البعد/القنوات)' },
            { en: 'Example RGB color image: 6 × 6 × 3 · Example Grayscale image: 4 × 4 × 1', ar: 'مثال صورة ملونة RGB: 6×6×3 · مثال صورة رمادية: 4×4×1' },
            { en: 'Filters detect simple features first (brightness, edges) then build complex object-level features', ar: 'تكتشف الفلاتر ميزات بسيطة أولاً (الإضاءة والحواف) ثم تبني ميزات معقدة أعلى' },
          ],
        },
        {
          type: 'table',
          caption: {
            en: 'Types of CNNs (Pages 6–7)',
            ar: 'أنواع شبكات CNN (صفحة 6–7)',
          },
          headers: [
            { en: 'Type', ar: 'النوع' },
            { en: 'Kernel Movement', ar: 'اتجاه حركة الفلتر' },
            { en: 'Typical Use', ar: 'الاستخدام الشائع' },
          ],
          rows: [
            [{ en: '1D CNN', ar: '1D CNN' }, { en: 'Moves in 1 direction', ar: 'يتحرك في اتجاه واحد' }, { en: 'Time-series data', ar: 'بيانات السلاسل الزمنية' }],
            [{ en: '2D CNN (Most common)', ar: '2D CNN (الأكثر شيوعاً)' }, { en: 'Moves in 2 directions', ar: 'يتحرك في اتجاهين' }, { en: 'Image labeling & processing', ar: 'تصنيف ومعالجة الصور' }],
            [{ en: '3D CNN', ar: '3D CNN' }, { en: 'Moves in 3 directions', ar: 'يتحرك في ثلاثة اتجاهات' }, { en: '3D medical scans (CT, MRI)', ar: 'الصور ثلاثية الأبعاد (CT و MRI)' }],
          ],
        },
        {
          type: 'paragraph',
          en: 'CNN applications (p.7): recognizing images with minimal preprocessing, handwriting recognition, computer vision, banking (reading digits on checks), and postal services (reading zip codes on envelopes).',
          ar: 'تطبيقات CNN (ص7): التعرف على الصور بأقل معالجة مسبقة، قراءة خط اليد، الرؤية الحاسوبية، المصارف (قراءة أرقام الشيكات)، والخدمات البريدية (قراءة الرموز البريدية).',
        },
      ],
    },
    {
      id: 'l5-conv-math',
      page: 8,
      headingEn: '4. Convolution Layer, Kernel, Padding & Stride (Pages 8–10)',
      headingAr: '4. طبقة الالتفاف والفلتر والحشو والخطوة (صفحة 8–10)',
      blocks: [
        {
          type: 'list',
          items: [
            { en: '3 Convolution parameters (p.8): Input image, Feature detector (kernel/filter), and Feature map', ar: 'معاملات عملية الالتفاف الثلاثة (ص8): الصورة المدخلة، كاشف الميزات (الفلتر)، وخريطة الميزات' },
            { en: 'Kernel / Filter (p.9): small matrix sliding over input using element-wise multiply & sum to extract patterns (edges, textures)', ar: 'النواة / الفلتر (Kernel): مصفوفة صغيرة تنزلق على المدخلات بضرب عنصر بعنصر وجمع النواتج لاكتشاف الحواف والأنماط' },
            { en: 'Zero Padding (p.9): adds border zeros around input to preserve spatial info and prevent excessive shrinking', ar: 'الحشو الصفري (Zero Padding): إضافة أصفار حول حواف الصورة للحفاظ على المعلومات المكانية ومنع تقلص الأبعاد' },
            { en: 'Stride s (p.10): step size of the filter as it moves across input; larger stride causes more down-sampling', ar: 'الخطوة (Stride): مقدار خطوة حركة الفلتر؛ كلما زادت قلّت أبعاد المخرج' },
          ],
        },
        {
          type: 'formula',
          label: { en: 'Output Spatial Resolution Formula (Page 10 — Calculation MCQ Favorite!)', ar: 'معادلة حساب حجم المخرج (صفحة 10 — مهمة جداً للمسائل!)' },
          expression: 'o = (i - k) / s + 1',
          variables: [
            { en: 'i = input matrix size (e.g., 5 or 6)', ar: 'i = حجم مصفوفة المدخلات' },
            { en: 'k = kernel / filter size (e.g., 3)', ar: 'k = حجم الفلتر (Kernel)' },
            { en: 's = stride value (e.g., 1 or 2)', ar: 's = قيمة الخطوة (Stride)' },
            { en: 'o = output matrix size (with padding p=0). With padding p: o = (i + 2p − k) / s + 1', ar: 'o = حجم مصفوفة المخرج (عند p=0). ومع الحشو: o = (i + 2p − k) / s + 1' },
          ],
        },
        {
          type: 'examNote',
          title: { en: 'Worked Slide Examples (Pages 9–10)', ar: 'أمثلة محلولة من السلايد (صفحة 9–10)' },
          en: 'Page 9 (f=3, s=1, p=0, i=6): o = (6−3)/1 + 1 = 4 → 4×4 output. Top-left cell: 4·1 + 9·0 + 2·(−1) + 5·1 + 6·0 + 2·(−1) + 2·1 + 4·0 + 5·(−1) = 2. Page 10 (s=2): o = floor((6−3)/2) + 1 = 2 → 2×2 output; second cell = 2·1 + 5·0 + 3·(−1) + 2·1 + 4·0 + 3·(−1) + 5·1 + 4·0 + 2·(−1) = 1.',
          ar: 'صفحة 9 (i=6, k=3, s=1, p=0): المخرج 4×4 وأول خلية تساوي 2 بضرب كل عنصر بقيمة الفلتر المقابلة وجمع النواتج. صفحة 10 (s=2): المخرج 2×2 والخلية الثانية تساوي 1.',
        },
      ],
    },
    {
      id: 'l5-layers-activations',
      page: 11,
      headingEn: '5. Pooling, Dense, Classification, Flatten & Activation Layers (Pages 11–14)',
      headingAr: '5. طبقات التجميع والكثيفة والتصنيف والتسطيح ودوال التنشيط (صفحة 11–14)',
      blocks: [
        {
          type: 'list',
          items: [
            { en: '(2) Pooling Layer (p.11): down-samples feature maps while preserving important info. Max Pooling picks the maximum value in each window; Average Pooling computes the mean.', ar: '(2) طبقة التجميع (Pooling): تقلص الأبعاد المكانية مع حفظ المعلومات الهامة. Max Pooling تختار أعلى قيمة؛ Average Pooling تحسب المتوسط.' },
            { en: '(3) Dense / Fully-Connected Layer (p.12): every neuron connects to every neuron in the previous layer; captures global dependencies for high-level decisions.', ar: '(3) الطبقة الكثيفة / المتصلة بالكامل (Dense): كل عصبون مرتبط بكل عصبون في الطبقة السابقة لاتخاذ القرارات النهائية.' },
            { en: '(4) Classification Layer (p.12): outputs a K-dimensional probability vector (K = number of classes), usually via Softmax.', ar: '(4) طبقة التصنيف: تنتج متجهاً من K بعداً (عدد الفئات) يحتوي احتمالات كل فئة عبر دالة Softmax غالباً.' },
            { en: '(5) Flatten Layer (p.12–13): converts 2D/3D feature maps into a 1D flat vector before feeding into Dense layers.', ar: '(5) طبقة التسطيح (Flatten): تحول خرائط الميزات متعددة الأبعاد إلى متجه أحادي البعد.' },
            { en: '(6) Activation Layer (p.13–14): introduces non-linearity so the network can learn complex patterns.', ar: '(6) طبقة التنشيط: تضيف اللاخطية (Non-linearity) لتمكين الشبكة من تعلم أنماط معقدة.' },
          ],
        },
        {
          type: 'table',
          caption: {
            en: 'Four Activation Functions (Pages 13–14)',
            ar: 'دوال التنشيط الأربع (صفحة 13–14)',
          },
          headers: [
            { en: 'Function', ar: 'الدالة' },
            { en: 'Formula', ar: 'المعادلة' },
            { en: 'Range & Primary Use', ar: 'المدى والاستخدام الأساسي' },
          ],
          rows: [
            [
              { en: 'ReLU (Rectified Linear Unit)', ar: 'ReLU' },
              { en: 'f(x) = x if x > 0, else 0', ar: 'x إذا x > 0، و0 إذا x ≤ 0' },
              { en: '[0, ∞) · Simple, sparse activations, adds non-linearity', ar: 'بسيطة وفعالة وتضيف اللاخطية وتدعم التنشيط المتفرق' },
            ],
            [
              { en: 'Sigmoid', ar: 'Sigmoid' },
              { en: 'f(x) = 1 / (1 + e^(−x))', ar: '1 / (1 + e^(−x))' },
              { en: '(0, 1) · Output layer for binary classification', ar: 'من 0 إلى 1 · طبقة الخرج للتصنيف الثنائي (Binary)' },
            ],
            [
              { en: 'Tanh (Hyperbolic Tangent)', ar: 'Tanh' },
              { en: 'f(x) = (e^x − e^(−x)) / (e^x + e^(−x))', ar: '(e^x − e^(−x)) / (e^x + e^(−x))' },
              { en: '(−1, 1) · Similar to sigmoid, zero-centered', ar: 'من -1 إلى 1 · تشبه Sigmoid لكنها متمركزة حول الصفر' },
            ],
            [
              { en: 'Softmax', ar: 'Softmax' },
              { en: 'f(x_i) = e^(s_i) / Σ e^(s_j)', ar: 'e^(s_i) / Σ e^(s_j)' },
              { en: 'Probabilities summing to 1 · Output layer for multiclass classification', ar: 'تحول القيم الخام إلى احتمالات · التصنيف متعدد الفئات (Multiclass)' },
            ],
          ],
        },
        {
          type: 'examNote',
          title: { en: 'Slide Formula Typo Check (Page 14)', ar: 'تنبيه على خطأ مطبعي بالمعادلة (صفحة 14)' },
          en: 'On page 14, the Tanh slide prints a minus sign in the denominator "(e^x − e^−x)/(e^x − e^−x)". The mathematically correct formula is (e^x − e^−x)/(e^x + e^−x), with PLUS in the denominator. Also note pages 13–14 are numbered "10" and "20" in the PDF footer.',
          ar: 'في صفحة 14 طُبعت دالة Tanh بإشارة سالب في المقام سهواً. المعادلة الرياضية الصحيحة هي (e^x − e^−x) / (e^x + e^−x) بعلامة (+) في المقام.',
        },
      ],
    },
  ],
};
