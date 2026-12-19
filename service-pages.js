/**
 * محتوى صفحة كل خدمة (يُضاف لبيانات الخدمات الأساسية في data.js)
 * المفتاح = id الخدمة نفسه في data.js
 */
window.SAHM_SERVICE_PAGES = {
  ar: {
    labels: {
      home: "الرئيسية",
      services: "الخدمات",
      price: "السعر المبدئي",
      time: "مدة التنفيذ",
      overview: "عن الخدمة",
      deliverables: "ما الذي تستلمه",
      idealFor: "مناسبة لمن؟",
      youProvide: "ما نحتاجه منك",
      steps: "كيف نعمل معك",
      faq: "أسئلة عن هذه الخدمة",
      other: "خدمات أخرى قد تهمك",
      orderBtn: "اطلب هذه الخدمة",
      chatBtn: "اسأل المساعد",
      sideTitle: "جاهز تبدأ؟",
      sideText: "أرسل تفاصيل طلبك ونرد عليك بالسعر النهائي والمدة خلال ساعات.",
      back: "كل الخدمات",
      details: "عرض التفاصيل",
      notFoundTitle: "هذه الخدمة غير موجودة",
      notFoundText: "ربما تغيّر الرابط. تصفّح كل خدماتنا من الصفحة التالية.",
    },
    items: {
      translation: {
        overview:
          "نترجم مستنداتك بين العربية والإنجليزية بأيدٍ بشرية، مع الحفاظ على المعنى والنبرة والمصطلحات المتخصصة، ثم نراجع الملف لغوياً قبل التسليم.",
        idealFor: [
          "الشركات التي تجهّز عقوداً أو عروضاً أو ملفات تعريفية بلغتين",
          "الطلاب والباحثون الذين يحتاجون ملخصات أو أوراقاً مترجمة",
          "أصحاب المتاجر والمواقع الذين يريدون محتوى بلغتين",
        ],
        youProvide: [
          "الملف الأصلي (Word أو PDF أو نص)",
          "اللغة المطلوبة واتجاه الترجمة",
          "أي مصطلحات تفضّل استخدامها أو تجنّبها",
        ],
        faq: [
          {
            q: "هل تحافظون على تنسيق الملف الأصلي؟",
            a: "نعم، نحافظ على ترتيب العناوين والجداول والفقرات قدر الإمكان ونسلّمه بنفس البنية.",
          },
          {
            q: "هل يمكن تعديل الترجمة بعد التسليم؟",
            a: "نوفر جولات تعديل ضمن النطاق المتفق عليه حتى تكون راضياً عن النتيجة.",
          },
        ],
      },
      "data-entry": {
        overview:
          "ننقل بياناتك من ملفات ورقية أو صور أو مستندات متفرقة إلى جداول منظمة، وننظّف الموجود منها ونزيل التكرار ونوحّد الصيغ لتصبح جاهزة للاستخدام.",
        idealFor: [
          "الشركات التي لديها قوائم عملاء أو منتجات غير منظمة",
          "من يحتاج تفريغ استبيانات أو فواتير أو سجلات",
          "الفرق التي تريد جداول Excel أو Google Sheets مرتبة",
        ],
        youProvide: [
          "ملفات المصدر (صور أو PDF أو جداول)",
          "شكل الجدول النهائي أو الأعمدة المطلوبة",
          "أي قواعد للتنسيق مثل صيغة التاريخ أو الأرقام",
        ],
        faq: [
          {
            q: "هل بياناتي آمنة؟",
            a: "نتعامل مع الملفات بسرية تامة ولا نشاركها مع أي طرف خارجي.",
          },
          {
            q: "في أي صيغة يتم تسليم الجداول؟",
            a: "نسلّم الملف بصيغة Excel أو Google Sheets أو CSV حسب ما يناسبك.",
          },
        ],
      },
      "report-writing": {
        overview:
          "نحوّل أفكارك وملاحظاتك وأرقامك إلى تقرير مكتوب بوضوح: بنية منظمة، لغة احترافية، وتنسيق بصري مريح للقراءة، سواء كان تقرير أعمال أو بحثاً أو ملخص مشروع.",
        idealFor: [
          "المديرون الذين يحتاجون تقارير دورية أو تنفيذية",
          "الطلاب والباحثون الذين يجهّزون أبحاثاً وملخصات",
          "أصحاب المشاريع الذين يعدّون ملفات للمستثمرين أو الشركاء",
        ],
        youProvide: [
          "الموضوع والجمهور المستهدف",
          "البيانات أو الملاحظات أو المراجع المتاحة",
          "الطول المتوقع وأي قالب تفضّله",
        ],
        faq: [
          {
            q: "هل تكتبون التقرير من الصفر؟",
            a: "نعم، يمكننا الكتابة من نقاطك الأساسية أو تطوير مسودة لديك وتحسينها.",
          },
          {
            q: "هل أستلم نسخة قابلة للتعديل؟",
            a: "نسلّمك نسخة قابلة للتعديل مع نسخة PDF جاهزة للطباعة.",
          },
        ],
      },
      powerpoint: {
        overview:
          "نحوّل المحتوى النصي أو الأفكار الخام إلى شرائح مصمّمة بعناية: تسلسل واضح للأفكار، ألوان متناسقة مع هويتك، ورسوم بيانية وإنفوجرافيك تسهّل الفهم.",
        idealFor: [
          "رواد الأعمال الذين يجهّزون عرضاً للمستثمرين",
          "الشركات التي تقدّم عروضاً للعملاء أو الإدارة",
          "الطلاب والمحاضرون الذين يحتاجون عرضاً احترافياً",
        ],
        youProvide: [
          "المحتوى أو الملاحظات (حتى لو كانت غير مرتبة)",
          "الشعار وألوان الهوية إن وُجدت",
          "عدد الشرائح التقريبي ووقت العرض",
        ],
        faq: [
          {
            q: "هل أستطيع تعديل الشرائح بنفسي لاحقاً؟",
            a: "نعم، نسلّم ملف PPTX قابلاً للتعديل مع نسخة PDF.",
          },
          {
            q: "هل تصممون العرض بالإنجليزية أيضاً؟",
            a: "نعم، نصمّم بالعربية أو الإنجليزية أو بلغتين.",
          },
        ],
      },
      "graphic-design": {
        overview:
          "نصمّم لك هوية بصرية وتصاميم تعبّر عن علامتك بوضوح: شعارات وألوان وخطوط متناسقة، وتصاميم جاهزة للسوشيال ميديا والإعلانات والطباعة، بأسلوب احترافي يلفت الانتباه ويبني الثقة.",
        idealFor: [
          "المشاريع الجديدة التي تحتاج شعاراً وهوية متكاملة",
          "أصحاب الصفحات والمتاجر الذين يحتاجون تصاميم سوشيال ميديا منتظمة",
          "الشركات التي تجهّز إعلانات أو بوسترات أو مواد مطبوعة",
        ],
        youProvide: [
          "اسم النشاط والنص المطلوب على التصميم",
          "الشعار أو الألوان إن وُجدت، أو الأسلوب الذي يعجبك",
          "المقاس ومكان الاستخدام (سوشيال ميديا، طباعة، إعلان)",
        ],
        faq: [
          {
            q: "هل أستلم الملفات المفتوحة للتعديل؟",
            a: "نعم، نسلّم الملفات المفتوحة القابلة للتعديل بالإضافة إلى نسخ PNG وPDF جاهزة للنشر أو الطباعة.",
          },
          {
            q: "هل يمكنني طلب تعديلات على التصميم؟",
            a: "نعم، نوفر جولات تعديل ضمن النطاق المتفق عليه حتى تكون راضياً عن النتيجة.",
          },
        ],
      },
      "web-design": {
        overview:
          "نصمّم ونبني موقعاً سريعاً يعمل بسلاسة على الموبايل والكمبيوتر، يعبّر عن نشاطك ويقود الزائر إلى التواصل معك، مع دعم العربية والإنجليزية وتحسين أساسي لمحركات البحث.",
        idealFor: [
          "الشركات والمشاريع الجديدة التي تريد حضوراً رقمياً",
          "أصحاب الخدمات الذين يحتاجون صفحة هبوط لجذب العملاء",
          "المصممون والمستقلون الذين يريدون معرض أعمال",
        ],
        youProvide: [
          "فكرة الموقع وهدفه والصفحات المطلوبة",
          "الشعار والألوان والمحتوى أو نساعدك في كتابته",
          "أمثلة مواقع تعجبك",
        ],
        faq: [
          {
            q: "هل الموقع يدعم العربية والإنجليزية؟",
            a: "نعم، مع تبديل اللغة واتجاه الصفحة تلقائياً بين RTL وLTR.",
          },
          {
            q: "هل تربطون النماذج والواتساب؟",
            a: "نعم، نربط نموذج التواصل وزر الواتساب ونساعدك في الاستضافة.",
          },
        ],
      },
      "app-design": {
        overview:
          "نبدأ بفهم فكرتك ثم نرسم تدفق المستخدم وتصميم الشاشات، وبعدها نبني نسخة أولية عملية لتجربتها قبل التوسع، مع التركيز على سهولة الاستخدام وسرعة الأداء.",
        idealFor: [
          "أصحاب الأفكار الذين يريدون تحويلها لنموذج أولي",
          "الشركات التي تحتاج تطبيق ويب أو موبايل لعملياتها",
          "المشاريع الناشئة التي تجهّز نسخة تجريبية للعرض",
        ],
        youProvide: [
          "وصف الفكرة والمشكلة التي يحلّها التطبيق",
          "المزايا الأساسية المطلوبة في النسخة الأولى",
          "أي تطبيقات مشابهة تعجبك كمرجع",
        ],
        faq: [
          {
            q: "هل تصممون فقط أم تبنون التطبيق أيضاً؟",
            a: "نقدّم الاثنين: تصميم الواجهات وتجربة المستخدم، وبناء نسخة أولية أو خطة تنفيذ تقنية.",
          },
          {
            q: "كم تستغرق النسخة الأولى؟",
            a: "تتراوح المدة غالباً بين 7 و21 يوماً حسب حجم المزايا، ونؤكدها معك بعد مراجعة الطلب.",
          },
        ],
      },
    },
  },
  en: {
    labels: {
      home: "Home",
      services: "Services",
      price: "Starting price",
      time: "Turnaround",
      overview: "About this service",
      deliverables: "What you receive",
      idealFor: "Who it's for",
      youProvide: "What we need from you",
      steps: "How we work with you",
      faq: "Questions about this service",
      other: "Other services you may need",
      orderBtn: "Request this service",
      chatBtn: "Ask the assistant",
      sideTitle: "Ready to start?",
      sideText: "Send your brief and we will reply with the final price and timeline within hours.",
      back: "All services",
      details: "View details",
      notFoundTitle: "This service was not found",
      notFoundText: "The link may have changed. Browse all our services from the next page.",
    },
    items: {
      translation: {
        overview:
          "We translate your documents between Arabic and English by hand, keeping the meaning, tone and technical terms intact, then proofread everything before delivery.",
        idealFor: [
          "Companies preparing contracts, proposals or profiles in two languages",
          "Students and researchers who need translated summaries or papers",
          "Store and website owners who want bilingual content",
        ],
        youProvide: [
          "The source file (Word, PDF or plain text)",
          "The target language and direction",
          "Any terms you prefer or want us to avoid",
        ],
        faq: [
          {
            q: "Do you keep the original formatting?",
            a: "Yes. We keep headings, tables and paragraphs in the same structure as far as possible.",
          },
          {
            q: "Can the translation be revised after delivery?",
            a: "We include revision rounds within the agreed scope until you are happy with the result.",
          },
        ],
      },
      "data-entry": {
        overview:
          "We move your data from paper files, images or scattered documents into clean tables, remove duplicates and unify formats so everything is ready to use.",
        idealFor: [
          "Companies with messy customer or product lists",
          "Anyone who needs surveys, invoices or records typed up",
          "Teams that want tidy Excel or Google Sheets files",
        ],
        youProvide: [
          "Source files (images, PDFs or sheets)",
          "The final table layout or the columns you need",
          "Formatting rules such as date or number formats",
        ],
        faq: [
          {
            q: "Is my data safe?",
            a: "We handle every file in strict confidence and never share it with a third party.",
          },
          {
            q: "Which format do you deliver in?",
            a: "Excel, Google Sheets or CSV, whichever suits you.",
          },
        ],
      },
      "report-writing": {
        overview:
          "We turn your ideas, notes and numbers into a clearly written report: organised structure, professional language and a layout that is easy to read, whether it is a business report, research paper or project summary.",
        idealFor: [
          "Managers who need periodic or executive reports",
          "Students and researchers preparing papers and summaries",
          "Founders preparing files for investors or partners",
        ],
        youProvide: [
          "The topic and the target audience",
          "Available data, notes or references",
          "The expected length and any template you prefer",
        ],
        faq: [
          {
            q: "Do you write the report from scratch?",
            a: "Yes. We can write from your key points or improve a draft you already have.",
          },
          {
            q: "Will I get an editable copy?",
            a: "You receive an editable copy plus a print-ready PDF.",
          },
        ],
      },
      powerpoint: {
        overview:
          "We turn text or raw ideas into carefully designed slides: a clear flow of ideas, colours that match your identity, and charts and infographics that make the message easy to follow.",
        idealFor: [
          "Founders preparing an investor deck",
          "Companies presenting to clients or management",
          "Students and lecturers who need a professional presentation",
        ],
        youProvide: [
          "Your content or notes (even if unorganised)",
          "Your logo and brand colours, if you have them",
          "The approximate slide count and presentation time",
        ],
        faq: [
          {
            q: "Can I edit the slides myself later?",
            a: "Yes. We deliver an editable PPTX file together with a PDF copy.",
          },
          {
            q: "Do you design in English too?",
            a: "Yes. We design in Arabic, English or both.",
          },
        ],
      },
      "graphic-design": {
        overview:
          "We design a visual identity and creative pieces that express your brand clearly: a consistent logo, colours and fonts, plus designs ready for social media, ads and print, in a professional style that grabs attention and builds trust.",
        idealFor: [
          "New businesses that need a logo and a complete identity",
          "Page and store owners who need regular social media designs",
          "Companies preparing ads, posters or printed materials",
        ],
        youProvide: [
          "Your business name and the text to appear on the design",
          "Your logo or colours if you have them, or a style you like",
          "The size and where it will be used (social media, print, ad)",
        ],
        faq: [
          {
            q: "Do I receive the editable source files?",
            a: "Yes. We deliver the editable source files together with PNG and PDF copies ready to publish or print.",
          },
          {
            q: "Can I request revisions to the design?",
            a: "Yes. We include revision rounds within the agreed scope until you are happy with the result.",
          },
        ],
      },
      "web-design": {
        overview:
          "We design and build a fast website that works smoothly on mobile and desktop, reflects your business and guides visitors to contact you, with Arabic and English support and basic SEO.",
        idealFor: [
          "Companies and new projects that need an online presence",
          "Service providers who need a landing page to attract clients",
          "Designers and freelancers who want a portfolio site",
        ],
        youProvide: [
          "The idea, goal and pages you need",
          "Your logo, colours and content, or we help write it",
          "Examples of websites you like",
        ],
        faq: [
          {
            q: "Does the website support Arabic and English?",
            a: "Yes, with a language switch and automatic RTL/LTR direction.",
          },
          {
            q: "Do you connect forms and WhatsApp?",
            a: "Yes. We connect the contact form and WhatsApp button and help with hosting.",
          },
        ],
      },
      "app-design": {
        overview:
          "We start by understanding your idea, then map the user flow and design the screens, and build a working first version you can try before expanding, focusing on ease of use and speed.",
        idealFor: [
          "Idea owners who want a first prototype",
          "Companies that need a web or mobile app for their operations",
          "Startups preparing a demo version",
        ],
        youProvide: [
          "A description of the idea and the problem it solves",
          "The core features needed in the first version",
          "Similar apps you like as a reference",
        ],
        faq: [
          {
            q: "Do you only design, or build the app too?",
            a: "Both: UI/UX design, plus a first version or a technical implementation plan.",
          },
          {
            q: "How long does the first version take?",
            a: "Usually 7 to 21 days depending on the features, and we confirm it after reviewing your brief.",
          },
        ],
      },
    },
  },
};
