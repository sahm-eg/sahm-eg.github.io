/* SAHM — شات داخل الموقع
 * مساعد آلي يجيب من بيانات الموقع نفسها (الخدمات، الأسعار، المدد، الدفع...)،
 * ويجمع تفاصيل الطلب ثم يسلّمها للفريق عبر واتساب. لا يحتاج خادماً.
 */
(function () {
  const api = window.SAHM_API;
  const cfg = window.SAHM_CONFIG;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STORE_KEY = "sahm_chat_v1";

  const TEXT = {
    ar: {
      title: "مساعد SAHM",
      status: "مساعد آلي · يرد فوراً",
      placeholder: "اكتب سؤالك هنا...",
      send: "إرسال",
      close: "إغلاق الشات",
      open: "فتح الشات",
      nudge: "هل تحتاج مساعدة في اختيار الخدمة؟",
      greeting:
        "أهلاً بك في SAHM 👋\nأنا المساعد الآلي للموقع. أجيبك عن الخدمات والأسعار والمدد، وأجهّز طلبك وأرسله لفريقنا عبر واتساب.",
      quick: ["الخدمات", "الأسعار", "مدة التنفيذ", "الدفع", "ابدأ طلب", "تواصل مع الفريق"],
      quickKeys: ["services", "price", "time", "payment", "order", "human"],
      hello: "أهلاً بك! كيف أقدر أساعدك؟ اختر موضوعاً أو اكتب سؤالك.",
      servicesIntro: "نقدّم سبع خدمات في مسارين. اضغط على أي خدمة لأعرض لك تفاصيلها:",
      priceIntro: "الأسعار المبدئية لكل خدمة (السعر النهائي بعد مراجعة تفاصيل طلبك):",
      timeIntro: "المدة المتوقعة لكل خدمة (تتأكد بعد مراجعة الطلب):",
      price: "السعر",
      time: "المدة",
      openPage: "افتح صفحة الخدمة",
      orderThis: "اطلب هذه الخدمة",
      payment: "الدفع بالاتفاق مع العميل: نحدد معك طريقة الدفع والموعد المناسب لك قبل البدء في التنفيذ.",
      revisions: "نوفر جولات تعديل ضمن النطاق المتفق عليه (غالباً جولتان مجانيتان للخدمات المكتبية والتصاميم) حتى تكون راضياً عن النتيجة.",
      privacy: "ملفاتك وبياناتك سرية تماماً ولا نشاركها مع أي طرف خارجي.",
      social: "تجدنا على إنستجرام وفيسبوك:",
      contact: "يسعدنا تواصلك مباشرة مع الفريق. اختر الطريقة المناسبة:",
      whatsapp: "تواصل عبر واتساب",
      emailBtn: "راسلنا بالبريد",
      thanks: "العفو! لو احتجت أي شيء آخر أنا هنا.",
      fallback:
        "لم أفهم سؤالك تماماً. يمكنك اختيار موضوع من الأزرار، أو التواصل مع الفريق مباشرة لنجيبك بدقة.",
      orderStart: "بكل سرور! سأسألك أربعة أسئلة سريعة. ما الخدمة التي تريدها؟",
      orderDetails: "ممتاز. اكتب نبذة عن المطلوب (مثلاً: عدد الكلمات أو الشرائح، فكرة الموقع، اللغة).",
      orderName: "ما اسمك؟",
      orderContact: "ما رقم الواتساب أو البريد الذي نتواصل معك عليه؟",
      orderBadService: "لم أتعرف على الخدمة. اختر واحدة من الأزرار:",
      orderBadInput: "من فضلك اكتب إجابة أوضح.",
      orderCancel: "إلغاء الطلب",
      orderCancelled: "تم إلغاء الطلب. يمكنك البدء من جديد في أي وقت.",
      orderDone: "تم تجهيز طلبك ✓\nأرسله الآن لفريقنا عبر واتساب بضغطة واحدة، أو أكمله من صفحة الطلب.",
      orderSendWa: "أرسل الطلب عبر واتساب",
      orderOpenForm: "أكمل في صفحة الطلب",
      orderNew: "طلب جديد",
      orderDoneOnline:
        "تم تجهيز طلبك ✓\nاضغط «ارفع الطلب الآن» ليصل فريقنا ويكون قيد الانتظار لحين مراجعته والموافقة عليه، وبعدها نناقش التفاصيل معك في شات الطلب.",
      orderSubmit: "ارفع الطلب الآن",
      orderSubmitting: "جارٍ رفع طلبك…",
      orderSubmitted: (code) =>
        `تم رفع طلبك ✓\nكود الطلب: ${code}\nحالته الآن «قيد الانتظار» لحين مراجعة الفريق. احتفظ بالكود وتابع حالته وتحدث معنا من صفحة التتبع.`,
      orderSubmitError: "تعذّر رفع الطلب الآن. تأكد من الاتصال وحاول مرة أخرى، أو أرسله عبر واتساب.",
      orderTrack: "تتبّع طلبك",
      brief: (d) =>
        [
          "مرحباً SAHM، لدي طلب خدمة جديد (من شات الموقع):",
          `• الاسم: ${d.name}`,
          `• وسيلة التواصل: ${d.contact}`,
          `• الخدمة: ${d.service}`,
          `• التفاصيل: ${d.details}`,
        ].join("\n"),
      aboutService: (title) => `أريد معرفة المزيد عن خدمة ${title}`,
      humanWa: "مرحباً SAHM، أحتاج مساعدة من الفريق.",
      newChat: "محادثة جديدة",
    },
    en: {
      title: "SAHM Assistant",
      status: "Automated assistant · instant replies",
      placeholder: "Type your question...",
      send: "Send",
      close: "Close chat",
      open: "Open chat",
      nudge: "Need help choosing a service?",
      greeting:
        "Welcome to SAHM 👋\nI'm the site's automated assistant. I can answer questions about services, prices and timelines, and prepare your request and send it to our team on WhatsApp.",
      quick: ["Services", "Prices", "Turnaround", "Payments", "Start a request", "Talk to the team"],
      quickKeys: ["services", "price", "time", "payment", "order", "human"],
      hello: "Hello! How can I help? Pick a topic or type your question.",
      servicesIntro: "We offer seven services in two tracks. Tap any service to see its details:",
      priceIntro: "Starting prices for each service (the final price follows a review of your brief):",
      timeIntro: "Expected turnaround for each service (confirmed after we review your brief):",
      price: "Price",
      time: "Turnaround",
      openPage: "Open service page",
      orderThis: "Request this service",
      payment: "Payment is arranged directly with the client: we agree on the payment method and timing that suit you before we start.",
      revisions: "We include revision rounds within the agreed scope (usually two free rounds for office services and designs) until you are happy.",
      privacy: "Your files and data are strictly confidential and never shared with any third party.",
      social: "You can find us on Instagram and Facebook:",
      contact: "We'd be happy to talk to you directly. Choose a channel:",
      whatsapp: "Chat on WhatsApp",
      emailBtn: "Email us",
      thanks: "You're welcome! I'm here if you need anything else.",
      fallback:
        "I didn't quite get that. You can pick a topic from the buttons, or contact the team directly for an accurate answer.",
      orderStart: "Happy to help! I'll ask four quick questions. Which service do you need?",
      orderDetails: "Great. Briefly describe what you need (e.g. word or slide count, website idea, language).",
      orderName: "What's your name?",
      orderContact: "What WhatsApp number or email should we reach you on?",
      orderBadService: "I didn't recognise that service. Please pick one of the buttons:",
      orderBadInput: "Please write a clearer answer.",
      orderCancel: "Cancel request",
      orderCancelled: "Request cancelled. You can start again any time.",
      orderDone: "Your request is ready ✓\nSend it to our team on WhatsApp in one tap, or finish it on the request page.",
      orderSendWa: "Send request on WhatsApp",
      orderOpenForm: "Finish on the request page",
      orderNew: "New request",
      orderDoneOnline:
        "Your request is ready ✓\nTap “Submit request now” to send it to our team. It will be pending until we review and approve it, then we discuss the details with you in the order chat.",
      orderSubmit: "Submit request now",
      orderSubmitting: "Submitting your request…",
      orderSubmitted: (code) =>
        `Your request is in ✓\nOrder code: ${code}\nIts status is “Pending” until the team reviews it. Keep the code and track it, and chat with us, from the tracking page.`,
      orderSubmitError: "We couldn't submit your request right now. Check your connection and try again, or send it via WhatsApp.",
      orderTrack: "Track your order",
      brief: (d) =>
        [
          "Hello SAHM, I have a new service request (from the site chat):",
          `• Name: ${d.name}`,
          `• Contact: ${d.contact}`,
          `• Service: ${d.service}`,
          `• Details: ${d.details}`,
        ].join("\n"),
      aboutService: (title) => `I'd like to know more about ${title}`,
      humanWa: "Hello SAHM, I need help from the team.",
      newChat: "New chat",
    },
  };

  /* ---------- Matching helpers ---------- */
  function norm(s) {
    return String(s)
      .toLowerCase()
      .replace(/[ً-ْـ]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[^؀-ۿa-z0-9\s@.+]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function has(text, keywords) {
    const tokens = text.split(" ");
    return keywords.some((k) => {
      const nk = norm(k);
      if (!nk) return false;
      if (/^[a-z]+$/.test(nk)) return new RegExp(nk.length <= 3 ? `\\b${nk}\\b` : `\\b${nk}`).test(text);
      // الكلمات العربية القصيرة تُطابَق ككلمة كاملة (مع "ال") حتى لا يطابق "كام" كلمة "كامل"
      if (nk.length <= 3) return tokens.some((tok) => tok === nk || tok === `ال${nk}`);
      return text.includes(nk);
    });
  }

  const SERVICE_KEYS = {
    translation: ["ترجم", "translat"],
    "data-entry": ["ادخال بيانات", "ادخال", "بيانات", "اكسل", "excel", "data entry", "spreadsheet", "sheets"],
    "report-writing": ["تقرير", "تقارير", "report", "research", "بحث"],
    powerpoint: ["باوربوينت", "بوربوينت", "عرض تقديمي", "شرائح", "powerpoint", "slides", "ppt", "deck", "presentation"],
    "graphic-design": ["جرافيك", "لوجو", "شعار", "هوية", "بوستر", "سوشيال", "تصميم صور", "graphic", "logo", "branding", "poster", "social media design", "flyer"],
    "web-design": ["موقع", "مواقع", "ويب", "website", "web design", "landing"],
    "app-design": ["تطبيق", "تطبيقات", "app design", "mobile app", "application"],
  };

  const INTENTS = [
    ["thanks", ["شكرا", "شكرن", "thanks", "thank you"]],
    ["order", ["اطلب", "ابدا طلب", "ابدأ طلب", "عايز اطلب", "اريد ان اطلب", "اريد طلب", "order", "start a request", "hire", "i want to request", "place"]],
    ["human", ["واتس", "واتساب", "تواصل", "رقم", "ايميل", "بريد", "موظف", "انسان", "مسؤول", "اتصل", "contact", "whatsapp", "email", "human", "agent", "phone", "call", "team"]],
    ["social", ["انستجرام", "انستغرام", "فيسبوك", "فيس بوك", "instagram", "facebook", "social"]],
    ["price", ["سعر", "اسعار", "كام", "بكام", "تكلف", "كلفه", "price", "cost", "how much", "pricing", "rate"]],
    ["time", ["مده", "وقت", "كم يوم", "تسليم", "ميعاد", "موعد", "متي", "turnaround", "how long", "deadline", "delivery time", "how fast"]],
    ["payment", ["دفع", "ادفع", "الدفع", "payment", "pay "]],
    ["revisions", ["تعديل", "مراجع", "revision", "revise", "edits"]],
    ["privacy", ["سريه", "خصوصي", "امان", "امن", "confiden", "privacy", "secure", "safe"]],
    ["services", ["خدمات", "خدمه", "تقدمون", "تعملون", "ماذا", "services", "what do you", "offer"]],
    ["hello", ["سلام", "مرحب", "اهلا", "هلا", "صباح", "مساء", "hello", "hi", "hey", "good morning", "good evening"]],
  ];

  function matchService(text) {
    const content = api.getContent();
    for (const item of content.servicesSection.items) {
      const keys = SERVICE_KEYS[item.id] || [];
      if (has(text, keys) || norm(text) === norm(item.title)) return item;
    }
    return null;
  }

  function detectIntent(text) {
    for (const [name, keys] of INTENTS) if (has(text, keys)) return name;
    return null;
  }

  /* ---------- State ---------- */
  let state = { messages: [], flow: null, userSpoke: false };
  let lang = api.getLang();
  let isOpen = false;
  let busy = false;

  function load() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
      if (saved && Array.isArray(saved.messages)) state = saved;
    } catch (_) {}
  }
  function save() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  /* ---------- DOM ---------- */
  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "chat-launcher";
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.innerHTML =
    '<span class="chat-launcher-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg></span><span class="chat-unread" aria-hidden="true"></span>';

  const nudge = document.createElement("div");
  nudge.className = "chat-nudge";
  nudge.hidden = true;

  const panel = document.createElement("section");
  panel.className = "chat-panel";
  panel.id = "chatPanel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.hidden = true;
  panel.innerHTML = `
    <header class="chat-head">
      <span class="chat-avatar"><img src="assets/sahm-logo.png" alt="" /></span>
      <div class="chat-head-text">
        <strong class="chat-title"></strong>
        <span class="chat-status"><i class="chat-dot" aria-hidden="true"></i><span class="chat-status-text"></span></span>
      </div>
      <button type="button" class="chat-reset" data-chat-reset></button>
      <button type="button" class="chat-close" aria-label=""><span aria-hidden="true">×</span></button>
    </header>
    <div class="chat-log" role="log" aria-live="polite"></div>
    <div class="chat-quick" aria-label="quick replies"></div>
    <form class="chat-form" autocomplete="off">
      <input class="chat-input" type="text" maxlength="400" />
      <button type="submit" class="chat-send"><span class="chat-send-label"></span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12 3.5 13.9z"/></svg></button>
    </form>`;

  document.body.append(panel, nudge, launcher);

  const log = panel.querySelector(".chat-log");
  const quick = panel.querySelector(".chat-quick");
  const form = panel.querySelector(".chat-form");
  const input = panel.querySelector(".chat-input");
  const T = () => TEXT[lang];

  function applyLabels() {
    const t = T();
    panel.setAttribute("aria-label", t.title);
    panel.querySelector(".chat-title").textContent = t.title;
    panel.querySelector(".chat-status-text").textContent = t.status;
    panel.querySelector(".chat-reset").textContent = t.newChat;
    panel.querySelector(".chat-close").setAttribute("aria-label", t.close);
    panel.querySelector(".chat-send-label").textContent = t.send;
    input.placeholder = t.placeholder;
    launcher.setAttribute("aria-label", t.open);
    nudge.textContent = t.nudge;
  }

  /* ---------- Rendering ---------- */
  function actionNode(action) {
    let node;
    if (action.kind === "link") {
      node = document.createElement("a");
      node.href = action.href;
      if (/^https?:/.test(action.href)) {
        node.target = "_blank";
        node.rel = "noopener";
      }
    } else {
      node = document.createElement("button");
      node.type = "button";
      node.dataset.kind = action.kind;
      if (action.value !== undefined) node.dataset.value = action.value;
    }
    node.className = `chat-action ${action.tone ? `tone-${action.tone}` : ""}`;
    node.textContent = action.label;
    return node;
  }

  function messageNode(msg) {
    const row = document.createElement("div");
    row.className = `chat-msg from-${msg.from}`;
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.textContent = msg.text;
    row.appendChild(bubble);
    if (msg.actions && msg.actions.length) {
      const box = document.createElement("div");
      box.className = "chat-actions";
      msg.actions.forEach((a) => box.appendChild(actionNode(a)));
      row.appendChild(box);
    }
    return row;
  }

  function scrollLog() {
    log.scrollTop = log.scrollHeight;
  }

  function renderAll() {
    log.innerHTML = "";
    state.messages.forEach((m) => log.appendChild(messageNode(m)));
    renderQuick();
    scrollLog();
  }

  function renderQuick() {
    quick.innerHTML = "";
    const t = T();
    if (state.flow) {
      if (state.flow.step === "service") {
        api.getContent().servicesSection.items.forEach((item) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "chat-chip";
          b.dataset.kind = "pick-service";
          b.dataset.value = item.id;
          b.textContent = item.title;
          quick.appendChild(b);
        });
      }
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "chat-chip chip-ghost";
      cancel.dataset.kind = "cancel";
      cancel.textContent = t.orderCancel;
      quick.appendChild(cancel);
      return;
    }
    t.quick.forEach((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chat-chip";
      b.dataset.kind = "topic";
      b.dataset.value = t.quickKeys[i];
      b.textContent = label;
      quick.appendChild(b);
    });
  }

  function addMessage(msg) {
    state.messages.push(msg);
    save();
    log.appendChild(messageNode(msg));
    scrollLog();
  }

  function botSay(text, actions, delay) {
    const wait = reduceMotion ? 0 : delay === undefined ? 450 : delay;
    busy = true;
    const typing = document.createElement("div");
    typing.className = "chat-msg from-bot chat-typing";
    typing.innerHTML = '<div class="chat-bubble"><i></i><i></i><i></i></div>';
    if (wait) {
      log.appendChild(typing);
      scrollLog();
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        typing.remove();
        addMessage({ from: "bot", text, actions: actions || [] });
        busy = false;
        renderQuick();
        resolve();
      }, wait);
    });
  }

  /* ---------- Answers ---------- */
  function serviceActions(item) {
    const t = T();
    return [
      { kind: "link", href: `#/services/${item.id}`, label: t.openPage, tone: "primary" },
      { kind: "order-service", value: item.title, label: t.orderThis },
    ];
  }

  function describeService(item) {
    const t = T();
    return `${item.title}\n${item.summary}\n${t.price}: ${item.priceHint} · ${t.time}: ${item.turnaround}`;
  }

  function contactActions() {
    const t = T();
    const actions = [
      { kind: "link", href: api.buildWhatsAppUrl(t.humanWa), label: t.whatsapp, tone: "wa" },
    ];
    if (cfg.email) actions.push({ kind: "link", href: `mailto:${cfg.email}`, label: t.emailBtn });
    return actions;
  }

  async function answerTopic(topic) {
    const t = T();
    const items = api.getContent().servicesSection.items;
    if (topic === "services") {
      await botSay(
        t.servicesIntro,
        items.map((i) => ({ kind: "service-info", value: i.id, label: i.title }))
      );
    } else if (topic === "price") {
      await botSay(`${t.priceIntro}\n${items.map((i) => `• ${i.title}: ${i.priceHint}`).join("\n")}`, [
        { kind: "link", href: "#/services", label: api.getContent().nav.services },
      ]);
    } else if (topic === "time") {
      await botSay(`${t.timeIntro}\n${items.map((i) => `• ${i.title}: ${i.turnaround}`).join("\n")}`);
    } else if (topic === "payment") {
      await botSay(t.payment);
    } else if (topic === "revisions") {
      await botSay(t.revisions);
    } else if (topic === "privacy") {
      await botSay(t.privacy);
    } else if (topic === "social") {
      const actions = [];
      if (cfg.social && cfg.social.instagram) actions.push({ kind: "link", href: cfg.social.instagram, label: "Instagram" });
      if (cfg.social && cfg.social.facebook) actions.push({ kind: "link", href: cfg.social.facebook, label: "Facebook" });
      await botSay(t.social, actions);
    } else if (topic === "human") {
      await botSay(t.contact, contactActions());
    } else if (topic === "thanks") {
      await botSay(t.thanks);
    } else if (topic === "order") {
      startOrder();
    } else {
      await botSay(t.hello);
    }
  }

  /* ---------- Order flow ---------- */
  function startOrder(serviceItem) {
    state.flow = { step: serviceItem ? "details" : "service", data: serviceItem ? { service: serviceItem.title } : {} };
    save();
    return botSay(serviceItem ? T().orderDetails : T().orderStart);
  }

  async function handleFlow(text) {
    const t = T();
    const flow = state.flow;
    const clean = text.trim();
    if (has(norm(clean), ["الغاء", "إلغاء", "cancel", "stop"])) return cancelFlow();

    if (flow.step === "service") {
      const item = matchService(norm(clean));
      if (!item) return botSay(t.orderBadService);
      flow.data.service = item.title;
      flow.step = "details";
      save();
      return botSay(t.orderDetails);
    }
    if (clean.length < 2) return botSay(t.orderBadInput);
    if (flow.step === "details") {
      flow.data.details = clean;
      flow.step = "name";
      save();
      return botSay(t.orderName);
    }
    if (flow.step === "name") {
      flow.data.name = clean;
      flow.step = "contact";
      save();
      return botSay(t.orderContact);
    }
    if (flow.step === "contact") {
      if (clean.length < 5) return botSay(t.orderBadInput);
      flow.data.contact = clean;
      const data = flow.data;
      state.flow = null;
      save();
      const online = Boolean(window.SAHM_BACKEND && window.SAHM_BACKEND.enabled() && window.SAHM_ORDERS);
      return botSay(online ? t.orderDoneOnline : t.orderDone, [
        ...(online ? [{ kind: "submit-order", value: JSON.stringify(data), label: t.orderSubmit, tone: "primary" }] : []),
        { kind: "link", href: api.buildWhatsAppUrl(t.brief(data)), label: t.orderSendWa, tone: "wa" },
        { kind: "prefill", value: JSON.stringify(data), label: t.orderOpenForm },
        { kind: "topic", value: "order", label: t.orderNew },
      ]);
    }
  }

  function cancelFlow() {
    state.flow = null;
    save();
    return botSay(T().orderCancelled, [], 250);
  }

  /* ---------- Handling user input ---------- */
  async function handleUserText(text) {
    const clean = text.trim();
    if (!clean || busy) return;
    state.userSpoke = true;
    addMessage({ from: "user", text: clean });

    if (state.flow) {
      await handleFlow(clean);
      return;
    }

    const normalized = norm(clean);
    const service = matchService(normalized);
    const intent = detectIntent(normalized);

    if (intent === "order") {
      await startOrder(service);
      return;
    }
    if (service) {
      await botSay(describeService(service), serviceActions(service));
      return;
    }
    if (intent) {
      await answerTopic(intent);
      return;
    }
    await botSay(T().fallback, contactActions());
  }

  async function greet() {
    state.messages = [];
    state.flow = null;
    state.userSpoke = false;
    save();
    log.innerHTML = "";
    await botSay(T().greeting, [], 0);
  }

  /* ---------- Open / close ---------- */
  function openChat() {
    if (isOpen) return;
    isOpen = true;
    panel.hidden = false;
    void panel.offsetWidth;
    panel.classList.add("is-open");
    document.body.classList.add("chat-open");
    launcher.setAttribute("aria-expanded", "true");
    launcher.classList.add("is-hidden-mobile");
    nudge.hidden = true;
    launcher.classList.remove("has-unread");
    try {
      sessionStorage.setItem(`${STORE_KEY}_seen`, "1");
    } catch (_) {}
    setTimeout(() => input.focus({ preventScroll: true }), 60);
    scrollLog();
  }

  function closeChat() {
    if (!isOpen) return;
    isOpen = false;
    panel.classList.remove("is-open");
    document.body.classList.remove("chat-open");
    launcher.setAttribute("aria-expanded", "false");
    launcher.classList.remove("is-hidden-mobile");
    setTimeout(() => {
      if (!isOpen) panel.hidden = true;
    }, reduceMotion ? 0 : 200);
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener("click", () => (isOpen ? closeChat() : openChat()));
  panel.querySelector(".chat-close").addEventListener("click", closeChat);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) closeChat();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = "";
    handleUserText(value);
  });

  panel.addEventListener("click", (e) => {
    const target = e.target.closest("[data-kind], [data-chat-reset]");
    if (!target || busy) return;
    if (target.hasAttribute("data-chat-reset")) {
      greet();
      renderQuick();
      return;
    }
    const kind = target.dataset.kind;
    const value = target.dataset.value;
    const items = api.getContent().servicesSection.items;

    if (kind === "topic") {
      const label = target.textContent;
      state.userSpoke = true;
      addMessage({ from: "user", text: label });
      answerTopic(value);
    } else if (kind === "service-info") {
      const item = items.find((i) => i.id === value);
      if (!item) return;
      addMessage({ from: "user", text: item.title });
      botSay(describeService(item), serviceActions(item));
    } else if (kind === "order-service") {
      const item = items.find((i) => i.title === value);
      addMessage({ from: "user", text: T().orderThis + ": " + value });
      startOrder(item);
    } else if (kind === "pick-service") {
      const item = items.find((i) => i.id === value);
      if (!item) return;
      addMessage({ from: "user", text: item.title });
      state.flow.data.service = item.title;
      state.flow.step = "details";
      save();
      botSay(T().orderDetails);
    } else if (kind === "cancel") {
      cancelFlow();
    } else if (kind === "submit-order") {
      let data;
      try {
        data = JSON.parse(value);
      } catch (_) {
        return;
      }
      target.disabled = true;
      botSay(T().orderSubmitting, [], 200);
      window.SAHM_ORDERS.submit({
        name: data.name,
        contact: data.contact,
        service: data.service,
        details: data.details,
        links: "",
        timeline: "",
      }).then(
        (res) => botSay(T().orderSubmitted(res.code), [{ kind: "link", href: `#/track/${res.code}`, label: T().orderTrack, tone: "primary" }], 250),
        () => {
          target.disabled = false;
          botSay(T().orderSubmitError, [], 250);
        }
      );
    } else if (kind === "prefill") {
      try {
        const data = JSON.parse(value);
        api.prefillOrder(data);
        closeChat();
        api.goTo("#/contact");
      } catch (_) {}
    }
  });

  /* روابط الصفحات داخل الشات تغلق الشات على الموبايل */
  panel.addEventListener("click", (e) => {
    const link = e.target.closest("a.chat-action");
    if (link && link.getAttribute("href").startsWith("#/") && window.innerWidth < 640) closeChat();
  });

  /* ---------- Public API ---------- */
  window.SAHM_CHAT = {
    open: openChat,
    close: closeChat,
    openAbout(serviceTitle) {
      openChat();
      const item = api.getContent().servicesSection.items.find((i) => i.title === serviceTitle);
      handleUserText(T().aboutService(serviceTitle)).then(() => {
        if (!item) return;
      });
    },
  };

  /* ---------- Init ---------- */
  load();
  applyLabels();
  if (!state.messages.length) {
    state.messages = [];
    botSay(T().greeting, [], 0);
  } else {
    renderAll();
  }
  renderQuick();

  // أعد ضبط النصوص عند تبديل اللغة (والمحادثة الجديدة تبدأ بلغة الصفحة)
  document.addEventListener("sahm:rendered", () => {
    const next = api.getLang();
    if (next === lang) return;
    lang = next;
    applyLabels();
    if (!state.userSpoke) greet();
    else renderQuick();
  });

  // تلميح صغير مرة واحدة في الجلسة
  let seen = false;
  try {
    seen = sessionStorage.getItem(`${STORE_KEY}_seen`) === "1";
  } catch (_) {}
  if (!seen) {
    launcher.classList.add("has-unread");
    setTimeout(() => {
      if (!isOpen) nudge.hidden = false;
    }, 7000);
    setTimeout(() => {
      nudge.hidden = true;
    }, 17000);
    nudge.addEventListener("click", openChat);
  }
})();
