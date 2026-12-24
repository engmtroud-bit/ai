import { Lecture } from '../types';

export const lecture2: Lecture = {
  id: 'lec2',
  number: 2,
  shortLabel: 'Lecture 2',
  titleEn: 'Machine Learning',
  titleAr: 'تعلم الآلة (Machine Learning)',
  instructor: 'Dr. Maha Ibrahim Khaleel',
  course: 'Artificial Intelligence',
  department: 'Computer Techniques Engineering',
  pageCount: 12,
  pdfPath: '/assets/aistudio/Lecture_2_AI_e30e7837.pdf',
  summaryEn:
    'Core ML pipeline, why ML matters, applications, challenges, the five learning paradigms (Supervised, Unsupervised, Reinforcement, Semi-Supervised, Self-Supervised), and Traditional Programming vs ML.',
  summaryAr:
    'خطوات بناء نموذج تعلم الآلة، وأهميته، وتطبيقاته، وتحدياته، والأنواع الخمسة للتعلم (الخاضع للإشراف، غير الخاضع للإشراف، المعزز، شبه الخاضع، والذاتي)، والمقارنة بين البرمجة التقليدية وتعلم الآلة.',
  keyFocusEn: [
    '5 ML pipeline stages (Data, Algorithm, Training, Prediction, Evaluation)',
    'Classification vs Regression & Clustering vs Dimensionality Reduction vs Association Rules',
    'RL algorithms (Q-learning, SARSA, Deep Q-learning) & Positive vs Negative RL',
    'Traditional Programming (Input + Program = Output) vs ML (patterns & probabilistic output)',
  ],
  keyFocusAr: [
    'مراحل تعلم الآلة الخمس (البيانات، الخوارزمية، التدريب، التنبؤ، التقييم)',
    'التصنيف مقابل الانحدار، والعنقدة مقابل تقليل الأبعاد مقابل قواعد الترابط',
    'خوارزميات التعلم المعزز (Q-learning, SARSA, Deep Q-learning) والتعزيز الإيجابي والسلبي',
    'البرمجة التقليدية مقابل تعلم الآلة',
  ],
  sections: [
    {
      id: 'l2-intro',
      page: 1,
      headingEn: '1. What is ML & Why It Matters (Pages 1–2)',
      headingAr: '1. مفهوم تعلم الآلة وأهميته (صفحة 1–2)',
      blocks: [
        {
          type: 'paragraph',
          en: 'Machine Learning (ML) is a subfield of AI that builds algorithms allowing computers to learn patterns from data and improve with experience—without explicitly coding rules for every single task.',
          ar: 'تعلم الآلة (ML) هو فرع من الذكاء الاصطناعي يركز على بناء خوارزميات تمكّن الحاسوب من تعلم الأنماط من البيانات والتحسن مع الخبرة دون برمجة صريحة لكل مهمة.',
        },
        {
          type: 'diagramNote',
          title: { en: 'Working of Machine Learning (Page 1)', ar: 'آلية عمل تعلم الآلة (صفحة 1)' },
          steps: [
            { en: 'Input Raw Data', ar: 'إدخال البيانات الخام' },
            { en: 'Model Training (Interpretation → Algorithm → Processing)', ar: 'تدريب النموذج (تفسير ← خوارزمية ← معالجة)' },
            { en: 'Output (e.g., Elephant / Camel / Cow)', ar: 'المخرجات (تصنيف أو تنبؤ)' },
          ],
        },
        {
          type: 'subheading',
          en: 'Four Reasons ML Is Needed (Pages 1–2)',
          ar: 'أسباب الحاجة إلى تعلم الآلة (صفحة 1–2)',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            { en: 'Solving Complex Problems: image/speech recognition, language translation, medical diagnosis', ar: 'حل المشكلات المعقدة: التعرف على الصور والكلام، الترجمة، التشخيص الطبي' },
            { en: 'Handling Large Amounts of Data: financial fraud detection, traffic & demand prediction', ar: 'معالجة كميات ضخمة من البيانات: كشف الاحتيال المالي، توقع المرور والطلب' },
            { en: 'Automating Repetitive Tasks: spam filtering, support chatbots, invoice/document processing', ar: 'أتمتة المهام المتكررة: كشف البريد المزعج، روبوتات الدعم، معالجة الفواتير' },
            { en: 'Personalizing User Experiences: music recommendations, shopping suggestions', ar: 'تخصيص تجربة المستخدم: اقتراح الأغاني والمنتجات حسب السلوك' },
          ],
        },
      ],
    },
    {
      id: 'l2-pipeline-challenges',
      page: 3,
      headingEn: '2. How Machines Learn, Applications & Challenges (Pages 2–4)',
      headingAr: '2. كيف تتعلم الآلة، التطبيقات والتحديات (صفحة 2–4)',
      blocks: [
        {
          type: 'diagramNote',
          title: { en: 'ML Model Flow (Page 3)', ar: 'مخطط بناء نموذج تعلم الآلة (صفحة 3)' },
          steps: [
            { en: '1. Problem Statement → 2. Data Collection → 3. Data Preprocessing', ar: 'تحديد المشكلة ← جمع البيانات ← المعالجة المسبقة' },
            { en: '4. Select Algorithm → 5. Training → 6. Evaluate', ar: 'اختيار الخوارزمية ← التدريب ← التقييم' },
            { en: 'If Accuracy is less → loop back to Select Algorithm · Else → Output', ar: 'إذا كانت الدقة منخفضة نعود لاختيار الخوارزمية · وإلا نحصل على المخرجات' },
          ],
        },
        {
          type: 'subheading',
          en: '5 Basic Learning Steps (Page 3)',
          ar: 'الخطوات الخمس الأساسية للتعلم (صفحة 3)',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            { en: 'Data: text, images, numbers — quality and relevance are critical', ar: 'البيانات: نصوص أو صور أو أرقام — الجودة والصلة بالمشكلة أساسيتان' },
            { en: 'Algorithm: chosen per task (classification, regression, clustering)', ar: 'الخوارزمية: تُختار حسب المهمة (تصنيف، انحدار، عنقدة)' },
            { en: 'Training: learns patterns from training data to build the model', ar: 'التدريب: تتعلم الخوارزمية الأنماط من بيانات التدريب لبناء النموذج' },
            { en: 'Prediction: applies learned patterns to new data', ar: 'التنبؤ: تطبيق الأنماط المتعلمة على بيانات جديدة' },
            { en: 'Evaluation: tests on unseen data to measure generalization', ar: 'التقييم: اختبار النموذج على بيانات لم يرها من قبل لقياس قدرته على التعميم' },
          ],
        },
        {
          type: 'subheading',
          en: 'Key ML Applications (Page 3)',
          ar: 'أبرز تطبيقات تعلم الآلة (صفحة 3)',
        },
        {
          type: 'list',
          items: [
            { en: 'Healthcare: diagnosis, outcome prediction, treatment support', ar: 'الصحة: التشخيص، توقع النتائج، دعم العلاج' },
            { en: 'Finance: fraud detection, credit risk assessment, trading analysis', ar: 'المالية: كشف الاحتيال، تقييم مخاطر الائتمان، تحليل التداول' },
            { en: 'E-commerce: recommendations, demand forecasting, behavior analysis', ar: 'التجارة الإلكترونية: التوصيات، توقع الطلب، تحليل السلوك' },
            { en: 'Transportation: route optimization, autonomous driving, predictive maintenance', ar: 'النقل: تحسين المسارات، القيادة الذاتية، الصيانة التنبؤية' },
            { en: 'Media: content recommendations, speech & image recognition', ar: 'الإعلام: توصية المحتوى والتعرف على الصوت والصورة' },
            { en: 'Manufacturing: defect detection, equipment monitoring, failure prediction', ar: 'التصنيع: كشف العيوب، مراقبة المعدات، توقع الأعطال' },
          ],
        },
        {
          type: 'subheading',
          en: 'Main Challenges of ML (Pages 3–4)',
          ar: 'التحديات الرئيسية لتعلم الآلة (صفحة 3–4)',
        },
        {
          type: 'list',
          items: [
            { en: 'Data Quality and Bias: poor or biased data yields unfair/inaccurate results', ar: 'جودة البيانات والتحيز: البيانات الضعيفة أو المتحيزة تنتج قرارات غير عادلة أو غير دقيقة' },
            { en: 'Overfitting and Generalization: high training accuracy but poor unseen-data performance', ar: 'فرط التخصيص (Overfitting) والتعميم: أداء ممتاز على التدريب وضعيف على البيانات الجديدة' },
            { en: 'Privacy: handling sensitive or personal information', ar: 'الخصوصية: التعامل مع البيانات الشخصية والحساسة' },
            { en: 'Explainability: complex models are hard to interpret', ar: 'القابلية للتفسير: صعوبة فهم قرارات النماذج المعقدة' },
            { en: 'Deployment and Resources: heavy compute plus ongoing monitoring/maintenance', ar: 'النشر والموارد: حاجة لقدرة حاسوبية كبيرة وصيانة ومراقبة مستمرة' },
          ],
        },
      ],
    },
    {
      id: 'l2-supervised',
      page: 4,
      headingEn: '3. Supervised Machine Learning (Pages 4–6)',
      headingAr: '3. التعلم الخاضع للإشراف (صفحة 4–6)',
      blocks: [
        {
          type: 'paragraph',
          en: 'Supervised Learning trains models on a labeled dataset containing both input features and known correct outputs (for training and validation). It maps inputs to target labels.',
          ar: 'يُدرَّب نموذج التعلم الخاضع للإشراف على مجموعة بيانات موسومة (Labeled Dataset) تحتوي على المدخلات والمخرجات الصحيحة المعروفة (في كل من التدريب والتحقق).',
        },
        {
          type: 'table',
          caption: {
            en: 'Two Main Categories of Supervised Learning (Page 5)',
            ar: 'القسمان الرئيسيان للتعلم الخاضع للإشراف (صفحة 5)',
          },
          headers: [
            { en: 'Category', ar: 'الفئة' },
            { en: 'Output Type & Examples', ar: 'نوع المخرجات والأمثلة' },
            { en: 'Algorithms Listed in Lecture', ar: 'الخوارزميات المذكورة بالمحاضرة' },
          ],
          rows: [
            [
              { en: 'Classification', ar: 'التصنيف (Classification)' },
              { en: 'Categorical / discrete labels (spam vs non-spam, disease risk)', ar: 'فئات متقطعة (بريد مزعج/عادي، خطر المرض)' },
              { en: 'Logistic Regression, Decision Tree, Random Forest, KNN, Naive Bayes, SVM', ar: 'Logistic Regression, Decision Tree, Random Forest, KNN, Naive Bayes, SVM' },
            ],
            [
              { en: 'Regression', ar: 'الانحدار (Regression)' },
              { en: 'Continuous numerical values (house prices, product sales)', ar: 'قيم عددية مستمرة (أسعار المنازل، المبيعات)' },
              { en: 'Linear, Polynomial, Ridge, Lasso Regression; Decision Tree; Random Forest', ar: 'Linear, Polynomial, Ridge, Lasso, Decision Tree, Random Forest' },
            ],
          ],
        },
        {
          type: 'examNote',
          title: { en: 'Classic MCQ Trap', ar: 'فخ امتحاني شائع' },
          en: 'Despite having "Regression" in its name, Logistic Regression is a CLASSIFICATION algorithm! Decision Tree and Random Forest appear under BOTH classification and regression.',
          ar: 'رغم وجود كلمة Regression في اسمها، فإن Logistic Regression هي خوارزمية تصنيف (Classification)! أما Decision Tree وRandom Forest فتُستخدمان في الاثنين معاً.',
        },
        {
          type: 'subheading',
          en: 'Where to Use Supervised Learning (Page 6)',
          ar: 'متى نستخدم التعلم الخاضع للإشراف (صفحة 6)',
        },
        {
          type: 'list',
          items: [
            { en: 'When labeled historical data is available and outcome prediction is needed', ar: 'عند توفر بيانات تاريخية موسومة والحاجة للتنبؤ بالنتائج' },
            { en: 'Ideal for classification (spam detection) and regression (price forecasting)', ar: 'مثالي لمهام التصنيف (كشف السبام) والانحدار (توقع الأسعار)' },
          ],
        },
        {
          type: 'paragraph',
          en: 'Key applications: image/speech/text processing, sentiment analysis, sales/churn/stock/weather forecasting, recommendations, medical diagnosis, fraud detection, credit scoring, autonomous vehicles, quality checks, and gaming AI.',
          ar: 'أبرز التطبيقات: معالجة الصور والكلام والنصوص، تحليل المشاعر، توقع المبيعات والأسهم والطقس، التوصيات، التشخيص الطبي، كشف الاحتيال وتقييم الائتمان، والمركبات ذاتية القيادة.',
        },
      ],
    },
    {
      id: 'l2-unsupervised',
      page: 6,
      headingEn: '4. Unsupervised Machine Learning (Pages 6–7)',
      headingAr: '4. التعلم غير الخاضع للإشراف (صفحة 6–7)',
      blocks: [
        {
          type: 'paragraph',
          en: 'Unsupervised Learning works on unlabeled data with no predefined outputs or supervisor. The algorithm discovers hidden patterns, clusters, or structures directly from the data.',
          ar: 'يعمل التعلم غير الخاضع للإشراف على بيانات غير موسومة (Unlabeled Data) بلا مخرجات مسبقة أو مشرف، حيث تكتشف الخوارزمية الأنماط والمجموعات والعلاقات الخفية ذاتياً.',
        },
        {
          type: 'table',
          caption: {
            en: 'Three Categories Shown in Lecture Diagram & Text (Pages 4 & 7)',
            ar: 'الفئات الثلاث للتعلم غير الخاضع للإشراف (صفحة 4 و7)',
          },
          headers: [
            { en: 'Task', ar: 'المهمة' },
            { en: 'Purpose', ar: 'الهدف' },
            { en: 'Techniques Listed', ar: 'التقنيات المذكورة' },
          ],
          rows: [
            [
              { en: '1. Clustering', ar: '1. العنقدة / التجميع (Clustering)' },
              { en: 'Group similar data points (e.g., customer segmentation)', ar: 'تجميع نقاط البيانات المتشابهة (مثل تقسيم العملاء)' },
              { en: 'K-Means, DBSCAN, Mean-shift', ar: 'K-Means, DBSCAN, Mean-shift' },
            ],
            [
              { en: '2. Dimensionality Reduction', ar: '2. تقليل الأبعاد' },
              { en: 'Reduce number of features while retaining key info', ar: 'تقليص عدد الميزات مع الحفاظ على المعلومات المهمة' },
              { en: 'PCA (Principal Component Analysis), ICA (Independent Component Analysis)', ar: 'PCA و ICA' },
            ],
            [
              { en: '3. Association Rule Learning', ar: '3. تعلم قواعد الترابط' },
              { en: 'Find item relationships (presence of A implies B)', ar: 'اكتشاف العلاقات بين العناصر (ظهور عنصر يدل على آخر)' },
              { en: 'Apriori, FP-growth, Eclat', ar: 'Apriori, FP-growth, Eclat' },
            ],
          ],
        },
        {
          type: 'subheading',
          en: 'Where to Use Unsupervised Learning (Page 7)',
          ar: 'متى نستخدم التعلم غير الخاضع للإشراف (صفحة 7)',
        },
        {
          type: 'list',
          items: [
            { en: 'When data is unlabeled or unstructured', ar: 'عندما تكون البيانات غير موسومة أو غير منظمة' },
            { en: 'Exploratory analysis, clustering, or feature extraction', ar: 'التحليل الاستكشافي أو العنقدة أو استخراج الميزات' },
            { en: 'Marketing, recommendations, and fraud detection where patterns matter more than labels', ar: 'التسويق والتوصيات وكشف الاحتيال حيث تهم الأنماط أكثر من الوسوم' },
          ],
        },
        {
          type: 'paragraph',
          en: 'Applications: clustering/segmentation, anomaly (outlier) detection, dimensionality reduction, marketing/recommendations, and data preprocessing / exploratory data analysis (EDA).',
          ar: 'التطبيقات: التجميع والتقسيم، كشف الشذوذ والقيم المتطرفة، تقليل الأبعاد، التسويق والتوصيات، وتنظيف البيانات والتحليل الاستكشافي (EDA).',
        },
      ],
    },
    {
      id: 'l2-rl-semi-self',
      page: 8,
      headingEn: '5. Reinforcement, Semi-Supervised & Self-Supervised Learning (Pages 8–11)',
      headingAr: '5. التعلم المعزز، شبه الخاضع للإشراف، والتعلم الذاتي (صفحة 8–11)',
      blocks: [
        {
          type: 'subheading',
          en: 'Reinforcement Learning (RL) — Pages 8–9',
          ar: 'التعلم المعزز (RL) — صفحة 8–9',
        },
        {
          type: 'paragraph',
          en: 'An agent learns a sequence of decisions via trial and error by interacting with an environment, receiving rewards or penalties to maximize long-term performance (e.g., playing chess).',
          ar: 'يتدرب الوكيل (Agent) على اتخاذ سلسلة قرارات عبر التجربة والخطأ أثناء التفاعل مع البيئة (Environment)، متلقياً مكافآت أو عقوبات لتعظيم الأداء طويل المدى (مثل الشطرنج).',
        },
        {
          type: 'list',
          items: [
            { en: 'Q-learning: learns optimal action per state based on expected rewards', ar: 'Q-learning: يتعلم أفضل فعل لكل حالة حسب المكافآت المتوقعة' },
            { en: 'SARSA (State-Action-Reward-State-Action): updates values for the action actually taken', ar: 'SARSA: يحدّث القيم بناءً على الفعل المتخذ فعلياً' },
            { en: 'Deep Q-learning: uses neural networks for complex state-action spaces', ar: 'Deep Q-learning: يستخدم الشبكات العصبية للتعامل مع حالات وأفعال معقدة' },
            { en: 'Positive RL: rewards desired behavior (points for correct answers)', ar: 'التعزيز الإيجابي: مكافأة السلوك المرغوب' },
            { en: 'Negative RL: removes negative stimuli to encourage good actions (silencing a buzzer)', ar: 'التعزيز السلبي: إزالة نتيجة مزعجة لتشجيع التصرف الصحيح' },
          ],
        },
        {
          type: 'paragraph',
          en: 'RL applications: gaming/NPCs, robotics, autonomous vehicles, treatment/resource optimization, adaptive recommendations, industrial & energy management.',
          ar: 'التطبيقات: الألعاب، الروبوتات، السيارات ذاتية القيادة، تحسين خطط العلاج والموارد، التوصيات التكيفية، وإدارة الطاقة والتحكم الصناعي.',
        },
        {
          type: 'subheading',
          en: 'Semi-Supervised Learning (Supervised + Unsupervised) — Pages 9–10',
          ar: 'التعلم شبه الخاضع للإشراف — صفحة 9–10',
        },
        {
          type: 'paragraph',
          en: 'Combines a small labeled dataset with a large unlabeled dataset — ideal when manual labeling is expensive (e.g., medical imaging, NLP, speech recognition, image classification, recommendations).',
          ar: 'يجمع بين كمية صغيرة من البيانات الموسومة وكمية كبيرة من غير الموسومة، وهو مثالي عندما تكون عملية الوسم مكلفة أو بطيئة (مثل الصور الطبية ومعالجة اللغة والكلام).',
        },
        {
          type: 'list',
          items: [
            { en: 'Graph-based Learning: propagates labels across data relationships', ar: 'التعلم المبني على الرسوم البيانية' },
            { en: 'Label Propagation: iteratively assigns labels to unlabeled samples', ar: 'نشر التسميات (Label Propagation)' },
            { en: 'Co-training: two models train and label data for each other', ar: 'التدريب المشترك (Co-training): نموذجان يعلّمان بعضهما' },
            { en: 'Self-training: uses model predictions as pseudo-labels', ar: 'التدريب الذاتي (Self-training): استخدام تنبؤات النموذج كوسوم مؤقتة' },
            { en: 'GANs (Generative Adversarial Networks): generate synthetic data', ar: 'شبكات GANs: توليد بيانات اصطناعية لتحسين التعلم' },
          ],
        },
        {
          type: 'subheading',
          en: 'Self-Supervised Learning (SSL) — Pages 10–11',
          ar: 'التعلم الخاضع للإشراف الذاتي (SSL) — صفحة 10–11',
        },
        {
          type: 'paragraph',
          en: 'Models create their own supervisory labels directly from raw data by predicting masked or missing parts from surrounding context — no manual human annotation needed (e.g., BERT, GPT).',
          ar: 'يولّد النموذج وسومه تلقائياً من البيانات الخام عبر التنبؤ بأجزاء مخفية من السياق المحيط دون وسم بشري يدوي (مثل BERT وGPT).',
        },
        {
          type: 'list',
          items: [
            { en: 'Techniques: Masked Modeling (BERT), Contrastive Learning (SimCLR, MoCo), Autoencoders, Predictive Coding', ar: 'التقنيات: النمذجة المقنعة (BERT)، التعلم التبايني (SimCLR, MoCo)، Autoencoders، الترميز التنبؤي' },
            { en: 'Where to use (p.11): when manual labeling is impossible/expensive, on large-scale text/audio/image datasets, and for pre-training models fine-tuned later', ar: 'متى يُستخدم (ص11): عندما يكون الوسم اليدوي مستحيلاً أو مكلفاً، ومع البيانات الضخمة والتدريب المسبق للنماذج' },
            { en: 'Applications: NLP, computer vision, speech, video understanding, pre-training large AI models', ar: 'التطبيقات: معالجة اللغة، الرؤية الحاسوبية، الكلام، فهم الفيديو، والتدريب المسبق للنماذج الكبيرة' },
          ],
        },
      ],
    },
    {
      id: 'l2-trad-vs-ml',
      page: 11,
      headingEn: '6. Traditional Programming vs Machine Learning (Pages 11–12)',
      headingAr: '6. البرمجة التقليدية مقابل تعلم الآلة (صفحة 11–12)',
      blocks: [
        {
          type: 'table',
          caption: {
            en: 'Comparison Summary (Pages 11–12)',
            ar: 'ملخص المقارنة (صفحة 11–12)',
          },
          headers: [
            { en: 'Aspect', ar: 'وجه المقارنة' },
            { en: 'Traditional Programming', ar: 'البرمجة التقليدية' },
            { en: 'Machine Learning', ar: 'تعلم الآلة (ML)' },
          ],
          rows: [
            [
              { en: 'Core Formula', ar: 'المعادلة' },
              { en: 'Input + Program (rules) = Output', ar: 'مدخلات + برنامج (قواعد) = مخرجات' },
              { en: 'Input + Data → Training → Model & Predictions', ar: 'بيانات + تدريب ← نموذج يتعلم الأنماط' },
            ],
            [
              { en: 'Logic Type', ar: 'نوع المنطق' },
              { en: 'Rule-based (explicitly coded conditions)', ar: 'قائم على القواعد الصريحة' },
              { en: 'Pattern-based (learned from examples)', ar: 'قائم على الأنماط المتعلمة من الأمثلة' },
            ],
            [
              { en: 'Output Nature', ar: 'طبيعة المخرجات' },
              { en: 'Deterministic (same input → same output)', ar: 'حتمية (نفس المدخل يعطي نفس النتيجة دائماً)' },
              { en: 'Probabilistic (predictions with uncertainty)', ar: 'احتمالية (تنبؤات مرتبطة باحتمال)' },
            ],
            [
              { en: 'Updates', ar: 'التحديث' },
              { en: 'Manual code edits required', ar: 'يتطلب تعديل الكود يدوياً' },
              { en: 'Adapts / retrains as new data arrives', ar: 'يتكيف أو يُعاد تدريبه عند تغير البيانات' },
            ],
            [
              { en: 'Interpretability', ar: 'الشفافية' },
              { en: 'Transparent & easy to debug', ar: 'شفاف وسهل التتبع والتصحيح' },
              { en: 'Can be opaque ("black box" in deep nets)', ar: 'قد يكون غامضاً ("صندوق أسود")' },
            ],
            [
              { en: 'Best For', ar: 'الأفضل لـ' },
              { en: 'Stable, well-defined tasks (payroll, sorting, calculators)', ar: 'مهام ثابتة ومحددة (الرواتب، الفرز، الحاسبات)' },
              { en: 'Complex, data-rich tasks (images, translation, fraud)', ar: 'مهام معقدة وغنية بالبيانات (الصور، الترجمة، الاحتيال)' },
            ],
          ],
        },
        {
          type: 'subheading',
          en: 'Practical Implications (Page 12)',
          ar: 'النتائج والتبعات العملية (صفحة 12)',
        },
        {
          type: 'list',
          items: [
            { en: 'Development: traditional coding defines rules explicitly; ML needs data collection, training, and evaluation', ar: 'التطوير: البرمجة التقليدية تحدد القواعد صراحةً؛ بينما يتطلب ML جمع البيانات والتدريب والتقييم' },
            { en: 'Maintenance: traditional systems edit code; ML systems need retraining when patterns shift', ar: 'الصيانة: تعديل الكود في التقليدية مقابل إعادة التدريب في ML عند تغير الأنماط' },
            { en: 'Data Requirements: traditional works with limited data; ML needs rich high-quality training data', ar: 'متطلبات البيانات: التقليدية تعمل ببيانات محدودة؛ بينما يحتاج ML لبيانات تدريب كافية وعالية الجودة' },
            { en: 'Reliability: traditional gives predictable outputs under fixed rules; ML involves uncertainty and monitoring', ar: 'الموثوقية: مخرجات متوقعة في التقليدية مقابل وجود عدم يقين وحاجة للمراقبة في ML' },
            { en: 'Combined Use: real-world apps mix both — traditional code for fixed logic and ML for prediction/patterns', ar: 'الاستخدام المشترك: تدمج التطبيقات الواقعية الاثنين معاً (التقليدية للمنطق الثابت وML للتنبؤ والأنماط)' },
          ],
        },
      ],
    },
  ],
};
