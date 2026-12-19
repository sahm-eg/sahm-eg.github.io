/**
 * ============================================================================
 * SAHM — ملف البيانات والإعدادات المركزي (قابل للتعديل بسهولة لاحقاً)
 * ============================================================================
 * لتعديل بيانات التواصل، الأسعار، الخدمات، أو نماذج الأعمال:
 * قم بتعديل القيم أدناه فقط دون الحاجة لتعديل كود التصميم أو البرمجة.
 */

window.SAHM_CONFIG = {
  brandName: "SAHM",
  defaultLang: "ar", // "ar" للعربية أو "en" للإنجليزية

  // بيانات التواصل
  whatsappNumber: "201131679057", // رقم الواتساب بكود الدولة بدون + أو مسافات
  displayPhone: "+20 113 167 9057",
  email: "sahmdigital79@gmail.com", // اتركه فارغاً لإخفاء البريد من الموقع
  location: {
    ar: "نعمل عن بُعد — نخدم العملاء في كل مكان",
    en: "Remote Worldwide — Serving Clients Globally",
  },

  // روابط حساباتك (ضع الرابط مكان #)
  social: {
    instagram: "https://www.instagram.com/sah.m515/",
    facebook: "https://www.facebook.com/share/1Ci6DMr1vc/",
  },

  // اختياري: ضع رابط Formspree أو Webhook لاستقبال طلبات الفورم مباشرة على الإيميل
  formEndpoint: "",
};

window.SAHM_CONTENT = {
  ar: {
    meta: {
      title: "SAHM | خدمات رقمية ومكتبية بدقة وسرعة",
      description:
        "SAHM شريكك لإنجاز الترجمة، إدخال البيانات، كتابة التقارير، تصميم الباوربوينت، وتصميم المواقع والتطبيقات.",
    },
    nav: {
      home: "الرئيسية",
      services: "الخدمات",
      process: "آلية العمل",
      portfolio: "أعمالنا",
      faq: "الأسئلة الشائعة",
      contact: "اطلب خدمة",
      track: "تتبّع طلبك",
      team: "دخول الفريق",
      langBtn: "EN",
      langAria: "التبديل إلى الإنجليزية",
    },
    hero: {
      eyebrow: "متاحون الآن لاستلام مشاريع جديدة",
      titleStart: "نُطلق أعمالك بسرعة ودقة",
      titleHighlight: "السهم",
      subtitle:
        "في SAHM نحول أفكارك ومهامك اليومية إلى نتائج احترافية؛ من الترجمة وتنظيم البيانات والتقارير وعروض الباوربوينت وتصميم الجرافيك، حتى تصميم المواقع والتطبيقات.",
      primaryCta: "اطلب خدمتك الآن",
      secondaryCta: "استعرض الخدمات",
      trustPoints: [
        "سرية تامة للملفات",
        "تسليم في الموعد المحدد",
        "تعديلات مرنة حتى الرضا",
      ],
      showcaseTitle: "منظومة خدمات SAHM",
      showcaseSubtitle: "اضغط على أي خدمة لفتح صفحتها",
      floatBadges: {
        top: "⚡ تسليم سريع ودقيق",
        bottom: "🔒 سرية 100% للملفات",
      },
      stageModes: [
        {
          id: "ppt",
          label: "عروض وتقارير",
          caption: "تصميم شرائح باوربوينت وتقارير تنفيذية جذابة",
          tag: "PPTX • PDF",
        },
        {
          id: "web",
          label: "مواقع وتطبيقات",
          caption: "واجهات عصرية متجاوبة بالعربية والإنجليزية",
          tag: "UI/UX • WEB",
        },
        {
          id: "lang",
          label: "ترجمة وبيانات",
          caption: "ترجمة احترافية وتنظيم جداول بدقة عالية",
          tag: "AR ⇄ EN • DATA",
        },
      ],
      marqueeItems: [
        "الترجمة الاحترافية",
        "إدخال وتنظيم البيانات",
        "كتابة وتنسيق التقارير",
        "تصميم عروض الباوربوينت",
        "تصميم الجرافيك والهوية البصرية",
        "تصميم وتطوير المواقع",
        "تصميم وبناء التطبيقات",
      ],
      stats: [
        { value: "7", label: "خدمات متكاملة" },
        { value: "24h", label: "سرعة الرد المبدئي" },
        { value: "100%", label: "التزام بالخصوصية" },
      ],
    },
    servicesSection: {
      eyebrow: "خدماتنا",
      title: "كل ما يحتاجه عملك في مكان واحد",
      subtitle:
        "قسّمنا خدماتنا لمسارين واضحين لتسهيل اختيار الخدمة المناسبة لمشروعك. افتح أي خدمة لترى تفاصيلها كاملة.",
      detailsBtn: "عرض التفاصيل",
      tabs: {
        all: "كل الخدمات (7)",
        business: "خدمات الأعمال والمحتوى",
        tech: "تصميم المواقع والتطبيقات",
      },
      deliverablesLabel: "ما الذي تستلمه:",
      turnaroundLabel: "المدة المتوقعة:",
      orderBtn: "اطلب هذه الخدمة",
      categories: {
        business: {
          title: "خدمات الأعمال والمحتوى",
          description: "دقة لغوية، تنظيم بيانات، وتصميم عروض وتقارير مقنعة.",
        },
        tech: {
          title: "الخدمات التقنية والرقمية",
          description: "مواقع وتطبيقات عصرية سريعة مصممة لتحقيق أهداف مشروعك.",
        },
      },
      items: [
        {
          id: "translation",
          category: "business",
          icon: "languages",
          title: "الترجمة الاحترافية",
          priceHint: "تبدأ من $10",
          summary:
            "ترجمة بشرية دقيقة بين العربية والإنجليزية تحافظ على المعنى والسياق والمصطلحات التخصصية.",
          deliverables: [
            "مراجعة لغوية وإملائية كاملة",
            "الحفاظ على تنسيق الملف الأصلي",
            "ملف Word أو PDF جاهز للاستخدام",
          ],
          turnaround: "24 – 48 ساعة",
        },
        {
          id: "data-entry",
          category: "business",
          icon: "table",
          title: "إدخال وتنظيم البيانات",
          priceHint: "تبدأ من $15",
          summary:
            "تفريغ وتنظيف وتنسيق قواعد البيانات وجداول Excel وGoogle Sheets بدقة عالية وخالية من التكرار.",
          deliverables: [
            "تنظيف البيانات وإزالة التكرارات",
            "تنظيم الجداول والمعادلات الأساسية",
            "سرية تامة لبيانات الشركة والعملاء",
          ],
          turnaround: "1 – 3 أيام",
        },
        {
          id: "report-writing",
          category: "business",
          icon: "file-text",
          title: "كتابة وتنسيق التقارير",
          priceHint: "تبدأ من $20",
          summary:
            "صياغة وهيكلة تقارير الأعمال والأبحاث وملخصات المشاريع بأسلوب واضح ومقنع مع تنسيق بصري احترافي.",
          deliverables: [
            "فهرس وعناوين منظمة ومخططات واضحة",
            "تدقيق لغوي وصياغة احترافية",
            "نسخة قابلة للتعديل + PDF للطباعة",
          ],
          turnaround: "2 – 4 أيام",
        },
        {
          id: "powerpoint",
          category: "business",
          icon: "presentation",
          title: "تصميم عروض الباوربوينت",
          priceHint: "تبدأ من $25",
          summary:
            "تحويل أفكارك أو ملفاتك النصية إلى شرائح تقديمية جذابة بصرياً تعكس هويتك وتخطف انتباه الجمهور.",
          deliverables: [
            "تصميم مخصص متناسق مع ألوان الهوية",
            "إنفوجرافيك ورسوم بيانية واضحة",
            "ملف PPTX مفتوح المصدر + PDF",
          ],
          turnaround: "2 – 4 أيام",
        },
        {
          id: "graphic-design",
          category: "business",
          icon: "pen",
          title: "تصميم الجرافيك والهوية البصرية",
          priceHint: "حسب المتطلبات",
          summary:
            "تصميم شعارات وهوية بصرية وتصاميم سوشيال ميديا وبوسترات وإعلانات بأسلوب احترافي يميّز علامتك ويوصل رسالتك بصرياً.",
          deliverables: [
            "تصميم مخصص يعكس شخصية علامتك وألوانها",
            "مقاسات جاهزة للسوشيال ميديا والطباعة",
            "ملفات مفتوحة قابلة للتعديل + نسخ PNG وPDF",
          ],
          turnaround: "2 – 5 أيام",
        },
        {
          id: "web-design",
          category: "tech",
          icon: "globe",
          title: "تصميم وتطوير المواقع",
          priceHint: "حسب المتطلبات",
          summary:
            "بناء مواقع تعريفية، صفحات هبوط، ومعارض أعمال سريعة ومتجاوبة مع جميع الشاشات وتدعم العربية والإنجليزية.",
          deliverables: [
            "تصميم عصري متجاوب (موبايل + كمبيوتر)",
            "دعم RTL/LTR وتحسين لمحركات البحث",
            "ربط نماذج التواصل والواتساب والاستضافة",
          ],
          turnaround: "5 – 14 يوم",
        },
        {
          id: "app-design",
          category: "tech",
          icon: "smartphone",
          title: "تصميم وبناء التطبيقات",
          priceHint: "حسب المتطلبات",
          summary:
            "تصميم واجهات وتجربة مستخدم (UI/UX) وتطوير تطبيقات ويب وموبايل عملية تركز على سهولة الاستخدام والأداء.",
          deliverables: [
            "مخططات الشاشات وتدفق المستخدم (UX Flow)",
            "تصميم واجهات تفاعلية احترافية",
            "خطة تنفيذ تقنية أو بناء النسخة الأولية",
          ],
          turnaround: "7 – 21 يوم",
        },
      ],
    },
    whySection: {
      eyebrow: "لماذا SAHM؟",
      title: "جودة تقدر تعتمد عليها في كل تسليم",
      items: [
        {
          icon: "shield",
          title: "سرية وخصوصية تامة",
          desc: "نتعامل مع مستنداتك وبيانات شركتك بأعلى درجات الأمان ولا نشارك أي ملفات مع أطراف خارجية.",
        },
        {
          icon: "zap",
          title: "سرعة مع دقة",
          desc: "التزام صارم بالمواعيد المتفق عليها مع مراجعة شاملة قبل تسليم أي ملف أو كود.",
        },
        {
          icon: "layers",
          title: "مرونة وتعديلات",
          desc: "نوفر جولات مراجعة وتعديل مدمجة لضمان خروج النتيجة النهائية تماماً كما تتصورها.",
        },
        {
          icon: "message",
          title: "تواصل مباشر وواضح",
          desc: "تحديثات مستمرة خطوة بخطوة بدون تعقيد، سواء عبر الواتساب أو البريد الإلكتروني.",
        },
      ],
    },
    processSection: {
      eyebrow: "كيف نعمل",
      title: "4 خطوات بسيطة من الطلب حتى التسليم",
      steps: [
        {
          num: "01",
          title: "إرسال التفاصيل",
          desc: "تختار الخدمة وتوضح المتطلبات والملفات والوقت المتوقع عبر النموذج أو الواتساب.",
        },
        {
          num: "02",
          title: "الاتفاق على السعر والمدة",
          desc: "نراجع طلبك ونرد عليك بعرض واضح يشمل التكلفة والمدة وما ستستلمه بالضبط.",
        },
        {
          num: "03",
          title: "التنفيذ والمراجعة",
          desc: "نبدأ العمل ونشاركك مسودة أو معاينة للمراجعة وإبداء أي ملاحظات أو تعديلات.",
        },
        {
          num: "04",
          title: "التسليم النهائي",
          desc: "تستلم الملفات النهائية جاهزة للاستخدام مع دعم فني بعد التسليم.",
        },
      ],
    },
    portfolioSection: {
      eyebrow: "نماذج الأعمال",
      title: "لمحة مما نقدمه في SAHM",
      subtitle:
        "نماذج توضيحية لمستوى التنسيق والجودة التي نقدمها. اضغط على أي كارت لرؤية التفاصيل.",
      filters: {
        all: "الكل",
        business: "أعمال ومحتوى",
        tech: "مواقع وتطبيقات",
      },
      previewBtn: "عرض التفاصيل",
      modalClose: "إغلاق",
      modalOrder: "اطلب مشروعاً مشابهاً",
      items: [
        {
          id: "p1",
          category: "business",
          tag: "تصميم باوربوينت",
          accent: "blue",
          title: "عرض تقديمي استثماري (Pitch Deck)",
          summary: "18 شريحة احترافية لشركة ناشئة مع رسوم بيانية وإنفوجرافيك مخصص.",
          details:
            "تم تحويل ملف نصي من 12 صفحة إلى عرض تقديمي متكامل بهوية بصرية موحدة، شمل جداول مقارنة، خريطة نمو مالي، وأيقونات مخصصة قابلة للتعديل.",
          metrics: "18 شريحة • تسليم خلال 72 ساعة",
        },
        {
          id: "p2",
          category: "tech",
          tag: "تصميم موقع",
          accent: "emerald",
          title: "منصة حجز استشارات ثنائية اللغة",
          summary: "موقع تعريفي متجاوب بالعربية والإنجليزية مع نظام حجز مواعيد سريع.",
          details:
            "تصميم وتطوير واجهة أمامية سريعة التحميل، تدعم التحويل التلقائي بين RTL وLTR، مع تحسين كامل للظهور على محركات البحث وربط مباشر بواتساب الأعمال.",
          metrics: "عربي / إنجليزي • متجاوب 100%",
        },
        {
          id: "p3",
          category: "business",
          tag: "تقرير وبيانات",
          accent: "amber",
          title: "تقرير أداء ربعي + لوحة Excel",
          summary: "تنظيف 8,500 سجل بيانات وإعداد تقرير تنفيذي منسق للإدارة.",
          details:
            "توحيد صيغ البيانات وإزالة التكرارات وبناء جداول محورية (Pivot Tables) ثم تلخيص النتائج في تقرير PDF من 14 صفحة جاهز لاجتماع مجلس الإدارة.",
          metrics: "8,500 سجل • تقرير 14 صفحة",
        },
        {
          id: "p4",
          category: "tech",
          tag: "تصميم تطبيق",
          accent: "violet",
          title: "تطبيق متابعة المهام والطلبات",
          summary: "تصميم تجربة مستخدم (UI/UX) لـ 22 شاشة تطبيق موبايل لإدارة الفرق.",
          details:
            "بناء تدفق مستخدم سلس من تسجيل الدخول حتى متابعة الإحصائيات الفورية، مع دليل ألوان ومكونات (Design System) جاهز للمطورين.",
          metrics: "22 شاشة • Figma Prototype",
        },
        {
          id: "p5",
          category: "business",
          tag: "ترجمة متخصصة",
          accent: "cyan",
          title: "ترجمة ملف تعريفي وبروفايل شركة",
          summary: "ترجمة 6,000 كلمة من الإنجليزية إلى العربية بصياغة تسويقية احترافية.",
          details:
            "ترجمة دقيقة لملف شركة هندسية مع الحفاظ على المصطلحات الفنية وإعادة تنسيق الملف العربي ليكون جاهزاً للنشر الرقمي والطباعة.",
          metrics: "6,000 كلمة • تدقيق لغوي مزدوج",
        },
        {
          id: "p6",
          category: "tech",
          tag: "صفحة هبوط",
          accent: "rose",
          title: "صفحة هبوط لمنتج رقمي",
          summary: "صفحة تسويقية عالية التحويل مع مقارنة باقات وأسئلة شائعة تفاعلية.",
          details:
            "تصميم يركز على وضوح العرض وسرعة التصفح على الهاتف، مع تتبع التحويلات ونموذج تسجيل بريد إلكتروني خفيف وسريع.",
          metrics: "سرعة تحميل 98/100 • تصميم متجاوب",
        },
      ],
    },
    faqSection: {
      eyebrow: "الأسئلة الشائعة",
      title: "إجابات سريعة قبل أن تبدأ",
      items: [
        {
          q: "كيف يتم تحديد السعر ومدة التنفيذ؟",
          a: "يعتمد السعر والمدة على حجم العمل وتفاصيله (عدد الكلمات، عدد الشرائح، أو مميزات الموقع). بعد إرسال طلبك نرد عليك بعرض سعر نهائي واضح قبل بدء العمل.",
        },
        {
          q: "هل الملفات والبيانات التي أرسلها تظل سرية؟",
          a: "نعم بالتأكيد. جميع ملفات الترجمة وإدخال البيانات والتقارير تُعامل بسرية تامة ولا يتم مشاركتها أو نشرها دون إذن كتابي منك.",
        },
        {
          q: "كم عدد التعديلات المتاحة بعد التسليم؟",
          a: "نوفر تعديلات مرنة ضمن نطاق المتفق عليه لضمان رضاك الكامل عن النتيجة النهائية (عادة جولتا مراجعة مجانية للخدمات المكتبية والتصاميم).",
        },
        {
          q: "كيف يتم الدفع؟",
          a: "الدفع بالاتفاق مع العميل: نحدد معك طريقة الدفع والموعد المناسب لك قبل البدء في التنفيذ.",
        },
        {
          q: "هل تقدمون المواقع والتطبيقات بالعربي والإنجليزي؟",
          a: "نعم، نصمم ونطور المواقع والتطبيقات بدعم كامل للغتين العربية (RTL) والإنجليزية (LTR) بسلاسة تامة.",
        },
      ],
    },
    orderSection: {
      eyebrow: "ابدأ مشروعك",
      title: "اطلب خدمتك أو احصل على عرض سعر",
      subtitle:
        "املأ البيانات التالية وسنتواصل معك خلال ساعات بتفاصيل السعر والمدة المناسبة.",
      directTitle: "أو تواصل معنا مباشرة",
      directDesc:
        "راسلنا على واتساب أو عبر صفحاتنا على إنستجرام وفيسبوك، ونرد عليك في أقرب وقت.",
      phoneLabel: "الهاتف / واتساب",
      emailLabel: "البريد الإلكتروني",
      locationLabel: "نطاق العمل",
      socialLabel: "تابعنا على",
      form: {
        nameLabel: "الاسم الكامل",
        namePlaceholder: "مثال: أحمد محمد",
        contactLabel: "البريد الإلكتروني أو رقم الواتساب",
        contactPlaceholder: "example@email.com أو 010...",
        serviceLabel: "الخدمة المطلوبة",
        serviceOptions: [
          "الترجمة الاحترافية",
          "إدخال وتنظيم البيانات",
          "كتابة وتنسيق التقارير",
          "تصميم عروض الباوربوينت",
          "تصميم الجرافيك والهوية البصرية",
          "تصميم وتطوير المواقع",
          "تصميم وبناء التطبيقات",
          "أكثر من خدمة / مشروع متكامل",
        ],
        timelineLabel: "الموعد المتوقع للتسليم",
        timelineOptions: [
          "عاجل (خلال 24–48 ساعة)",
          "خلال أسبوع",
          "خلال 2–4 أسابيع",
          "مرن حسب الاتفاق",
        ],
        detailsLabel: "تفاصيل المشروع",
        detailsPlaceholder:
          "اكتب نبذة عن المطلوب (مثلاً: عدد الكلمات، عدد الشرائح، فكرة الموقع، اللغة المطلوبة)...",
        linksLabel: "رابط الملفات (اختياري)",
        linksPlaceholder: "رابط Google Drive أو WeTransfer أو Dropbox لملفاتك",
        submitBtn: "إرسال الطلب",
        whatsappBtn: "إرسال عبر واتساب مباشرة",
        successTitle: "تم تجهيز طلبك بنجاح!",
        successMsg:
          "أرسل طلبك الآن عبر واتساب بضغطة واحدة ليصلنا مباشرة، وسنرد عليك في أقرب وقت.",
        resetBtn: "إرسال طلب آخر",
      },
    },
    footer: {
      tagline:
        "SAHM — شريكك لإنجاز الخدمات المكتبية والرقمية بدقة، سرعة، واحترافية.",
      quickLinks: "روابط سريعة",
      contactTitle: "بيانات التواصل",
      rights: "جميع الحقوق محفوظة.",
    },
  },

  en: {
    meta: {
      title: "SAHM | Digital & Business Services with Precision",
      description:
        "SAHM delivers translation, data entry, report writing, PowerPoint design, and website & app design.",
    },
    nav: {
      home: "Home",
      services: "Services",
      process: "Process",
      portfolio: "Portfolio",
      faq: "FAQ",
      contact: "Request Service",
      track: "Track Order",
      team: "Team login",
      langBtn: "عربي",
      langAria: "Switch to Arabic",
    },
    hero: {
      eyebrow: "Available Now for New Projects",
      titleStart: "Launch Work Faster with",
      titleHighlight: "Arrow-Sharp Precision",
      subtitle:
        "At SAHM, we turn your tasks and ideas into polished deliverables—from translation, data entry, reports, PowerPoint decks, and graphic design to modern websites and apps.",
      primaryCta: "Request a Service",
      secondaryCta: "Explore Services",
      trustPoints: [
        "Strict file confidentiality",
        "On-time delivery",
        "Flexible revisions",
      ],
      showcaseTitle: "SAHM Service Suite",
      showcaseSubtitle: "Tap any service to open its page",
      floatBadges: {
        top: "⚡ Fast & Precise Delivery",
        bottom: "🔒 100% File Privacy",
      },
      stageModes: [
        {
          id: "ppt",
          label: "Decks & Reports",
          caption: "Executive PowerPoint slides & structured reports",
          tag: "PPTX • PDF",
        },
        {
          id: "web",
          label: "Web & Apps",
          caption: "Responsive bilingual websites & UI/UX apps",
          tag: "UI/UX • WEB",
        },
        {
          id: "lang",
          label: "Translation & Data",
          caption: "Human localization & clean spreadsheet systems",
          tag: "AR ⇄ EN • DATA",
        },
      ],
      marqueeItems: [
        "Professional Translation",
        "Data Entry & Organization",
        "Report Writing & Formatting",
        "PowerPoint Deck Design",
        "Graphic Design & Branding",
        "Website Design & Dev",
        "App Design & Dev",
      ],
      stats: [
        { value: "7", label: "Core Services" },
        { value: "24h", label: "Initial Response" },
        { value: "100%", label: "Data Privacy" },
      ],
    },
    servicesSection: {
      eyebrow: "Our Services",
      title: "Everything Your Business Needs in One Place",
      subtitle:
        "Organized into two clear tracks so you can quickly pick the exact expertise you need.",
      tabs: {
        all: "All Services (7)",
        business: "Business & Content",
        tech: "Web & App Design",
      },
      deliverablesLabel: "What you receive:",
      turnaroundLabel: "Estimated turnaround:",
      orderBtn: "Order This Service",
      detailsBtn: "View details",
      categories: {
        business: {
          title: "Business & Content Services",
          description:
            "Accurate language, clean spreadsheets, and persuasive documents.",
        },
        tech: {
          title: "Digital & Tech Services",
          description:
            "Fast, responsive websites and intuitive apps built for real growth.",
        },
      },
      items: [
        {
          id: "translation",
          category: "business",
          icon: "languages",
          title: "Professional Translation",
          priceHint: "From $10",
          summary:
            "Accurate human translation between Arabic and English that preserves tone, context, and domain terminology.",
          deliverables: [
            "Full grammar and proofreading review",
            "Original document layout preserved",
            "Ready-to-use Word or PDF file",
          ],
          turnaround: "24 – 48 hours",
        },
        {
          id: "data-entry",
          category: "business",
          icon: "table",
          title: "Data Entry & Organization",
          priceHint: "From $15",
          summary:
            "Fast, accurate digitization, cleaning, and structuring of spreadsheets and databases in Excel or Google Sheets.",
          deliverables: [
            "Deduplicated, standardized datasets",
            "Clean formatting and core formulas",
            "Strict confidentiality for client records",
          ],
          turnaround: "1 – 3 days",
        },
        {
          id: "report-writing",
          category: "business",
          icon: "file-text",
          title: "Report Writing & Formatting",
          priceHint: "From $20",
          summary:
            "Structured business reports, research summaries, and executive briefs written clearly and styled cleanly.",
          deliverables: [
            "Clear hierarchy, index, and visual tables",
            "Polished, executive-ready language",
            "Editable source doc + print-ready PDF",
          ],
          turnaround: "2 – 4 days",
        },
        {
          id: "powerpoint",
          category: "business",
          icon: "presentation",
          title: "PowerPoint Deck Design",
          priceHint: "From $25",
          summary:
            "Transform raw notes or documents into visually compelling slide decks tailored to your brand and audience.",
          deliverables: [
            "Custom slide layouts matched to your brand",
            "Clear infographics and charts",
            "Editable PPTX + high-res PDF",
          ],
          turnaround: "2 – 4 days",
        },
        {
          id: "graphic-design",
          category: "business",
          icon: "pen",
          title: "Graphic Design & Branding",
          priceHint: "Custom Quote",
          summary:
            "Logos, brand identities, social media designs, posters, and ads crafted professionally to make your brand stand out and your message clear.",
          deliverables: [
            "Custom design that reflects your brand and colours",
            "Ready-made sizes for social media and print",
            "Editable source files + PNG and PDF copies",
          ],
          turnaround: "2 – 5 days",
        },
        {
          id: "web-design",
          category: "tech",
          icon: "globe",
          title: "Website Design & Development",
          priceHint: "Custom Quote",
          summary:
            "Responsive business websites, landing pages, and portfolios built for speed, conversion, and Arabic/English support.",
          deliverables: [
            "Mobile-first responsive design",
            "Full RTL/LTR bilingual & SEO setup",
            "Forms, WhatsApp & hosting integration",
          ],
          turnaround: "5 – 14 days",
        },
        {
          id: "app-design",
          category: "tech",
          icon: "smartphone",
          title: "App Design & Development",
          priceHint: "Custom Quote",
          summary:
            "Intuitive UI/UX design and practical web/mobile app builds focused on usability and clean architecture.",
          deliverables: [
            "User flows and wireframes",
            "Interactive UI prototypes",
            "Technical roadmap or MVP build",
          ],
          turnaround: "7 – 21 days",
        },
      ],
    },
    whySection: {
      eyebrow: "Why SAHM?",
      title: "Reliability Built Into Every Delivery",
      items: [
        {
          icon: "shield",
          title: "Strict Confidentiality",
          desc: "Your documents, spreadsheets, and business ideas stay private and are never shared with third parties.",
        },
        {
          icon: "zap",
          title: "Speed Meets Accuracy",
          desc: "Clear deadlines paired with thorough quality checks before any file or build is handed over.",
        },
        {
          icon: "layers",
          title: "Flexible Revisions",
          desc: "Included feedback rounds so the final deliverable matches your expectations down to the details.",
        },
        {
          icon: "message",
          title: "Direct Communication",
          desc: "Straightforward updates at every milestone via WhatsApp or email without unnecessary friction.",
        },
      ],
    },
    processSection: {
      eyebrow: "How It Works",
      title: "4 Simple Steps from Brief to Delivery",
      steps: [
        {
          num: "01",
          title: "Share Your Brief",
          desc: "Pick a service and send your requirements, sample files, and target deadline.",
        },
        {
          num: "02",
          title: "Confirm Scope & Quote",
          desc: "We review your brief and reply with a clear price, timeline, and deliverable list.",
        },
        {
          num: "03",
          title: "Execution & Review",
          desc: "We build or craft your deliverable and share a preview for your feedback.",
        },
        {
          num: "04",
          title: "Final Handover",
          desc: "Receive polished, ready-to-use files with post-delivery support.",
        },
      ],
    },
    portfolioSection: {
      eyebrow: "Portfolio",
      title: "A Glimpse of What SAHM Delivers",
      subtitle:
        "Illustrative samples of the formatting and quality we deliver. Tap any card to see the details.",
      filters: {
        all: "All",
        business: "Business & Content",
        tech: "Web & Apps",
      },
      previewBtn: "View Details",
      modalClose: "Close",
      modalOrder: "Request Similar Project",
      items: [
        {
          id: "p1",
          category: "business",
          tag: "PowerPoint Design",
          accent: "blue",
          title: "Startup Investor Pitch Deck",
          summary:
            "18 bespoke slides with custom financial charts and clean visual hierarchy.",
          details:
            "Transformed a 12-page plain text brief into a cohesive investor deck featuring comparison matrices, traction charts, and fully editable vector icons.",
          metrics: "18 Slides • 72h Delivery",
        },
        {
          id: "p2",
          category: "tech",
          tag: "Website Design",
          accent: "emerald",
          title: "Bilingual Consulting Platform",
          summary:
            "Responsive Arabic & English business site with streamlined booking flow.",
          details:
            "Built a fast front-end supporting instant RTL/LTR switching, structured SEO metadata, and direct WhatsApp lead routing.",
          metrics: "AR / EN • 100% Responsive",
        },
        {
          id: "p3",
          category: "business",
          tag: "Data & Reporting",
          accent: "amber",
          title: "Quarterly Ops Report & Excel Sheet",
          summary:
            "Cleaned 8,500 records and authored a 14-page executive summary.",
          details:
            "Standardized raw spreadsheets, removed duplicates, built pivot dashboards, and compiled insights into a print-ready management report.",
          metrics: "8,500 Records • 14-Page PDF",
        },
        {
          id: "p4",
          category: "tech",
          tag: "App Design",
          accent: "violet",
          title: "Team Task & Order Tracker App",
          summary:
            "End-to-end UI/UX across 22 mobile screens for operations teams.",
          details:
            "Crafted user flows from onboarding to live status dashboards along with a reusable component library ready for development.",
          metrics: "22 Screens • Figma Prototype",
        },
        {
          id: "p5",
          category: "business",
          tag: "Translation",
          accent: "cyan",
          title: "Corporate Company Profile Translation",
          summary:
            "6,000-word English-to-Arabic localization preserving technical accuracy.",
          details:
            "Localized an engineering firm's profile with consistent industry terminology and mirrored layout formatting ready for digital distribution.",
          metrics: "6,000 Words • Dual Proofread",
        },
        {
          id: "p6",
          category: "tech",
          tag: "Landing Page",
          accent: "rose",
          title: "Digital Product Launch Page",
          summary:
            "High-converting landing page with pricing comparison and interactive FAQ.",
          details:
            "Designed for clarity and mobile speed with lightweight animations and an instant quote capture form.",
          metrics: "98/100 Speed • Mobile-First",
        },
      ],
    },
    faqSection: {
      eyebrow: "FAQ",
      title: "Quick Answers Before You Start",
      items: [
        {
          q: "How are pricing and timelines determined?",
          a: "Pricing depends on scope (word count, slide count, or site/app features). Once you submit a brief, we send a clear quote and timeline before starting.",
        },
        {
          q: "Are my files and business data kept confidential?",
          a: "Yes. All translation, data entry, and report files are treated with strict confidentiality and are never shared with third parties.",
        },
        {
          q: "How many revisions are included?",
          a: "Flexible revisions within the agreed scope are included so the final deliverable meets your expectations.",
        },
        {
          q: "How does payment work?",
          a: "Payment is arranged directly with the client: we agree on the payment method and timing that suit you before we start.",
        },
        {
          q: "Can you build websites and apps in both Arabic and English?",
          a: "Yes! We design and build fully bilingual experiences supporting both Arabic (RTL) and English (LTR).",
        },
      ],
    },
    orderSection: {
      eyebrow: "Start a Project",
      title: "Request a Service or Custom Quote",
      subtitle:
        "Fill out the brief below and we will get back to you promptly with pricing and timeline details.",
      directTitle: "Or Reach Out Directly",
      directDesc:
        "Message us on WhatsApp or through our Instagram and Facebook pages, and we will reply as soon as possible.",
      phoneLabel: "Phone / WhatsApp",
      emailLabel: "Email",
      locationLabel: "Availability",
      socialLabel: "Follow us on",
      form: {
        nameLabel: "Full Name",
        namePlaceholder: "e.g., Alex Morgan",
        contactLabel: "Email or WhatsApp Number",
        contactPlaceholder: "example@email.com or +20...",
        serviceLabel: "Service Needed",
        serviceOptions: [
          "Professional Translation",
          "Data Entry & Organization",
          "Report Writing & Formatting",
          "PowerPoint Deck Design",
          "Graphic Design & Branding",
          "Website Design & Development",
          "App Design & Development",
          "Multiple Services / Full Project",
        ],
        timelineLabel: "Target Timeline",
        timelineOptions: [
          "Urgent (24–48 hours)",
          "Within 1 week",
          "Within 2–4 weeks",
          "Flexible",
        ],
        detailsLabel: "Project Details",
        detailsPlaceholder:
          "Briefly describe your task (word count, slide count, website goals, preferred language)...",
        linksLabel: "Files link (optional)",
        linksPlaceholder: "A Google Drive, WeTransfer or Dropbox link to your files",
        submitBtn: "Submit Request",
        whatsappBtn: "Send via WhatsApp Directly",
        successTitle: "Your request is ready!",
        successMsg:
          "Send your brief now through WhatsApp in one click so it reaches us directly, and we will reply as soon as possible.",
        resetBtn: "Submit Another Request",
      },
    },
    footer: {
      tagline:
        "SAHM — Your partner for business and digital services delivered with speed and precision.",
      quickLinks: "Quick Links",
      contactTitle: "Contact",
      rights: "All rights reserved.",
    },
  },
};
