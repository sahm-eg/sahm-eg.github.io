/* SAHM — واجهة العميل لنظام الطلبات:
   رفع الطلب → قيد الانتظار → موافقة الفريق + شات → قيد التنفيذ → تم الانتهاء والتسليم */
(function () {
  const api = window.SAHM_API;
  const B = window.SAHM_BACKEND;
  const pages = window.SAHM_SERVICE_PAGES;
  if (!api || !B) return;

  const byId = (id) => document.getElementById(id);
  const lang = () => api.getLang();
  const FINAL = new Set(["delivered", "rejected", "cancelled"]);
  const CHAT_OPEN = new Set(["approved", "in_progress", "delivered"]);

  /* ======================= النصوص ======================= */
  const TX = {
    ar: {
      trackTitle: "تتبّع طلبك",
      trackSub: "أدخل كود الطلب ووسيلة التواصل التي سجّلت بها لمتابعة حالة طلبك والتحدث مع الفريق.",
      codeLabel: "كود الطلب",
      contactLabel: "رقم الواتساب أو البريد المسجّل في الطلب",
      find: "عرض طلبي",
      finding: "جارٍ البحث…",
      notFound: "لم نجد طلباً بهذه البيانات. تأكد من الكود ومن رقم الواتساب أو البريد الذي كتبته في الطلب.",
      netErr: "تعذّر الاتصال الآن. تأكد من الإنترنت وحاول مرة أخرى.",
      myOrders: "طلباتك على هذا الجهاز",
      open: "فتح",
      remove: "إزالة",
      disabledTitle: "تتبّع الطلبات غير مفعّل بعد",
      disabledText: "يمكنك حالياً إرسال طلبك عبر واتساب وسيرد عليك الفريق مباشرة.",
      disabledBtn: "اطلب عبر واتساب",
      loading: "جارٍ تحميل طلبك…",
      steps: ["استلمنا طلبك", "قيد الانتظار والمراجعة", "الموافقة ومناقشة التفاصيل", "قيد التنفيذ", "تم الانتهاء والتسليم"],
      status: {
        pending: "قيد الانتظار",
        approved: "تمت الموافقة · نناقش التفاصيل",
        in_progress: "قيد التنفيذ",
        delivered: "تم الانتهاء والتسليم",
        rejected: "تعذّر قبول الطلب",
        cancelled: "تم إلغاء الطلب",
      },
      sys: {
        pending: "تم رفع الطلب وهو الآن قيد الانتظار لحين مراجعة الفريق",
        approved: "وافق الفريق على الطلب — الشات مفتوح الآن لمناقشة التفاصيل",
        in_progress: "بدأ التنفيذ — الطلب الآن قيد التنفيذ",
        delivered: "تم الانتهاء والتسليم",
        rejected: "تعذّر قبول الطلب",
        cancelled: "تم إلغاء الطلب",
      },
      banner: {
        pending: ["طلبك قيد الانتظار", "رفعنا طلبك بنجاح، وفريقنا سيراجعه ويوافق عليه (غالباً خلال 24 ساعة). بمجرد الموافقة يُفتح لك الشات هنا لنناقش التفاصيل معاً. لا داعي لانتظارك على الصفحة — احتفظ بالكود وارجع في أي وقت."],
        approved: ["وافق الفريق على طلبك 🎉", "الشات مفتوح الآن. ناقشنا هنا التفاصيل والمتطلبات وسنبدأ التنفيذ فور اتفاقنا."],
        in_progress: ["طلبك قيد التنفيذ", "الفريق يعمل على مشروعك الآن. يمكنك إرسال أي إضافة أو ملاحظة من الشات."],
        delivered: ["تم الانتهاء والتسليم ✅", "تم تسليم مشروعك. إن احتجت تعديلاً ضمن نطاق الاتفاق فراسلنا من الشات."],
        rejected: ["تعذّر قبول الطلب", "نعتذر، لم نتمكن من قبول هذا الطلب بصيغته الحالية. يمكنك تعديله وإرسال طلب جديد أو التواصل معنا."],
        cancelled: ["تم إلغاء الطلب", "أُلغي هذا الطلب بناءً على طلبك. يمكنك إرسال طلب جديد في أي وقت."],
      },
      teamNote: "ملاحظة الفريق",
      quote: "السعر المتفق عليه",
      due: "موعد التسليم المتوقع",
      deliveryNote: "تفاصيل التسليم",
      checklistTitle: "جهّز هذه الأشياء لنبدأ أسرع",
      infoTitle: "تفاصيل الطلب",
      fService: "الخدمة",
      fTimeline: "الموعد المطلوب",
      fDetails: "التفاصيل",
      fLinks: "رابط الملفات",
      fCreated: "تاريخ الطلب",
      fName: "الاسم",
      chatTitle: "شات الطلب",
      chatLocked: "سيُفتح الشات بعد أن يوافق الفريق على طلبك، وسنناقش معك التفاصيل هنا.",
      chatEmpty: "ابدأ المحادثة بكتابة رسالتك…",
      chatPlaceholder: "اكتب رسالتك للفريق…",
      send: "إرسال",
      you: "أنت",
      team: "فريق SAHM",
      chips: ["أضفت ملفات جديدة في الرابط", "ممكن نعدّل الموعد؟", "ما مرحلة التنفيذ الآن؟"],
      copyLink: "نسخ رابط التتبع",
      myAccount: "حسابي وكل طلباتي",
      copied: "تم النسخ ✓",
      shareWa: "أرسل الرابط لنفسك واتساب",
      notify: "فعّل التنبيهات",
      cancelOrder: "إلغاء الطلب",
      cancelConfirm: "هل تريد إلغاء هذا الطلب؟",
      contactTeam: "تواصل واتساب",
      newOrder: "طلب جديد",
      back: "طلب آخر",
      rateTitle: "كيف كانت تجربتك؟",
      rateText: "تقييمك يساعدنا نتطور. (اختياري)",
      ratePlaceholder: "اكتب رأيك (اختياري)…",
      rateSend: "إرسال التقييم",
      rated: "شكراً لتقييمك!",
      sendErr: "تعذّر الإرسال، حاول مرة أخرى.",
      locked: "الشات مغلق حالياً.",
      successTitle: "تم رفع طلبك بنجاح!",
      successMsg: "طلبك الآن «قيد الانتظار» لحين مراجعة فريقنا والموافقة عليه. بعد الموافقة يُفتح شات الطلب لنناقش التفاصيل، وتتابع كل مرحلة حتى «قيد التنفيذ» ثم «تم الانتهاء والتسليم».",
      yourCode: "كود طلبك — احتفظ به",
      trackNow: "تتبّع طلبك",
      what: "ماذا يحدث بعد ذلك؟",
      next: ["يراجع الفريق طلبك (غالباً خلال 24 ساعة)", "تصلك الموافقة ويُفتح الشات لنناقش التفاصيل", "نبدأ التنفيذ وتتابع الحالة لحظة بلحظة", "نسلّمك المشروع ويظهر «تم الانتهاء والتسليم»"],
      shareText: (code, link) => `طلبي في SAHM — الكود: ${code}\nلمتابعة الحالة: ${link}`,
      helpWa: (code) => `مرحباً SAHM، بخصوص طلبي رقم ${code}`,
      errors: {
        network: "تعذّر الاتصال الآن. تأكد من الإنترنت وحاول مرة أخرى.",
        too_many_orders: "أرسلت عدة طلبات خلال وقت قصير. انتظر قليلاً أو تواصل معنا عبر واتساب.",
        too_many_messages: "رسائل كثيرة خلال وقت قصير. انتظر قليلاً.",
        chat_locked: "الشات لم يُفتح بعد؛ سيُفتح بعد موافقة الفريق.",
        default: "حدث خطأ غير متوقع. حاول مرة أخرى أو تواصل معنا عبر واتساب.",
      },
    },
    en: {
      trackTitle: "Track your order",
      trackSub: "Enter your order code and the contact you used to follow your order's status and chat with the team.",
      codeLabel: "Order code",
      contactLabel: "WhatsApp number or email used in the order",
      find: "Show my order",
      finding: "Searching…",
      notFound: "We couldn't find an order with these details. Check the code and the WhatsApp number or email you used.",
      netErr: "Couldn't connect right now. Check your internet and try again.",
      myOrders: "Your orders on this device",
      open: "Open",
      remove: "Remove",
      disabledTitle: "Order tracking isn't enabled yet",
      disabledText: "For now you can send your request on WhatsApp and the team will reply directly.",
      disabledBtn: "Order on WhatsApp",
      loading: "Loading your order…",
      steps: ["Order received", "Pending review", "Approved & discussing details", "In progress", "Completed & delivered"],
      status: {
        pending: "Pending",
        approved: "Approved · discussing details",
        in_progress: "In progress",
        delivered: "Completed & delivered",
        rejected: "Couldn't be accepted",
        cancelled: "Cancelled",
      },
      sys: {
        pending: "Order submitted — now pending the team's review",
        approved: "The team approved the order — chat is now open to discuss the details",
        in_progress: "Work started — the order is now in progress",
        delivered: "Completed & delivered",
        rejected: "The order couldn't be accepted",
        cancelled: "Order cancelled",
      },
      banner: {
        pending: ["Your order is pending", "We received your order. Our team will review and approve it (usually within 24 hours). Once approved, the chat opens here so we can discuss the details. No need to wait on this page — keep the code and come back anytime."],
        approved: ["The team approved your order 🎉", "The chat is open now. We'll go over the details and requirements here and start work as soon as we agree."],
        in_progress: ["Your order is in progress", "The team is working on your project now. Send any additions or notes from the chat."],
        delivered: ["Completed & delivered ✅", "Your project has been delivered. If you need a revision within the agreed scope, message us in the chat."],
        rejected: ["We couldn't accept this order", "Sorry, we couldn't accept this order as submitted. You can adjust it and send a new request, or contact us."],
        cancelled: ["Order cancelled", "This order was cancelled at your request. You can submit a new one anytime."],
      },
      teamNote: "Team note",
      quote: "Agreed price",
      due: "Expected delivery",
      deliveryNote: "Delivery details",
      checklistTitle: "Get these ready so we can start faster",
      infoTitle: "Order details",
      fService: "Service",
      fTimeline: "Requested timeline",
      fDetails: "Details",
      fLinks: "Files link",
      fCreated: "Order date",
      fName: "Name",
      chatTitle: "Order chat",
      chatLocked: "The chat opens once the team approves your order, and we'll discuss the details with you here.",
      chatEmpty: "Start the conversation by writing your message…",
      chatPlaceholder: "Write your message to the team…",
      send: "Send",
      you: "You",
      team: "SAHM Team",
      chips: ["I added new files in the link", "Can we adjust the deadline?", "What stage are you at now?"],
      copyLink: "Copy tracking link",
      myAccount: "My account & all orders",
      copied: "Copied ✓",
      shareWa: "Send the link to myself on WhatsApp",
      notify: "Enable notifications",
      cancelOrder: "Cancel order",
      cancelConfirm: "Do you want to cancel this order?",
      contactTeam: "WhatsApp us",
      newOrder: "New order",
      back: "Another order",
      rateTitle: "How was your experience?",
      rateText: "Your rating helps us improve. (Optional)",
      ratePlaceholder: "Write your feedback (optional)…",
      rateSend: "Send rating",
      rated: "Thanks for your rating!",
      sendErr: "Couldn't send, please try again.",
      locked: "The chat is currently closed.",
      successTitle: "Your order was submitted!",
      successMsg: "Your order is now “Pending” until our team reviews and approves it. After approval the order chat opens to discuss the details, and you can follow each stage up to “In progress” and then “Completed & delivered”.",
      yourCode: "Your order code — keep it",
      trackNow: "Track your order",
      what: "What happens next?",
      next: ["The team reviews your order (usually within 24 hours)", "You get approval and the chat opens to discuss details", "We start work and you follow the status live", "We deliver and it shows “Completed & delivered”"],
      shareText: (code, link) => `My SAHM order — code: ${code}\nTrack status: ${link}`,
      helpWa: (code) => `Hello SAHM, regarding my order ${code}`,
      errors: {
        network: "Couldn't connect right now. Check your internet and try again.",
        too_many_orders: "You sent several orders in a short time. Please wait a bit or contact us on WhatsApp.",
        too_many_messages: "Too many messages in a short time. Please wait a moment.",
        chat_locked: "The chat isn't open yet; it opens after the team approves.",
        default: "Something went wrong. Please try again or contact us on WhatsApp.",
      },
    },
  };
  const T = () => TX[lang()];

  /* ======================= أدوات ======================= */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function linkify(s) {
    return esc(s).replace(/(https?:\/\/[^\s<]+)/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
  }
  function fmt(ts) {
    try {
      return new Date(ts).toLocaleString(lang() === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
    } catch (_) {
      return String(ts);
    }
  }
  function errorText(err) {
    const e = T().errors;
    const code = err && err.code;
    if (code === "network") return e.network;
    if (e[code]) return e[code];
    if (/^invalid_/.test(code || "")) return lang() === "ar" ? "راجع بيانات الطلب وتأكد أنها مكتملة وصحيحة." : "Please check that the order details are complete and valid.";
    return e.default;
  }
  function normCode(v) {
    let c = String(v || "").trim().toUpperCase().replace(/\s+/g, "");
    if (/^[A-Z2-9]{6}$/.test(c)) c = "SAHM-" + c;
    return c;
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise((resolve) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (_) {}
      ta.remove();
      resolve();
    });
  }
  const isUuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s || "");
  function trackUrl(code, secret) {
    const base = location.href.split("#")[0];
    return `${base}#/track/${code}${isUuid(secret) ? "/" + secret : ""}`;
  }
  function checklistFor(serviceTitle) {
    const item = api.getContent().servicesSection.items.find((s) => s.title === serviceTitle);
    const list = item && pages[lang()].items[item.id] && pages[lang()].items[item.id].youProvide;
    return list || [];
  }
  function lastMsgId(messages) {
    return messages && messages.length ? messages[messages.length - 1].id : 0;
  }
  const sigOf = (data) => `${data.order.status}|${lastMsgId(data.messages)}`;
  function notify(body) {
    try {
      if ("Notification" in window && Notification.permission === "granted" && document.hidden) new Notification("SAHM", { body });
    } catch (_) {}
  }

  /* ======================= رفع الطلب ======================= */
  let successState = null;

  async function submit(payload) {
    const res = await B.createOrder({ ...payload, lang: lang() });
    B.my.add({ code: res.code, secret: res.secret, service: payload.service, name: payload.name, at: Date.now() });
    B.my.setSeen(res.code, ""); // فارغة: أول متابعة تسجّل الحالة الحالية بدون إشعار كاذب
    successState = { res, service: payload.service };
    return res;
  }

  function renderSuccessBox() {
    if (!successState) return;
    const t = T();
    const { res, service } = successState;
    byId("successTitle").textContent = t.successTitle;
    byId("successMsg").textContent = t.successMsg;
    byId("successWaLink").hidden = true;
    const link = trackUrl(res.code, res.secret);
    const list = checklistFor(service);
    const box = byId("orderTrackBox");
    box.hidden = false;
    box.innerHTML = `
      <div class="track-code-card">
        <span class="track-code-label">${t.yourCode}</span>
        <strong class="track-code" dir="ltr">${esc(res.code)}</strong>
        <div class="track-code-actions">
          <a class="btn btn-primary" href="#/track/${esc(res.code)}">${t.trackNow}</a>
          <a class="btn btn-outline-dark" href="#/account">${t.myAccount}</a>
          <button type="button" class="btn btn-outline-dark" data-copy-link="${esc(link)}">${t.copyLink}</button>
          <a class="btn btn-outline-dark" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t.shareText(res.code, link))}">${t.shareWa}</a>
        </div>
      </div>
      <div class="track-next">
        <h4>${t.what}</h4>
        <ol>${t.next.map((x) => `<li>${x}</li>`).join("")}</ol>
      </div>
      ${list.length ? `<div class="track-next"><h4>${t.checklistTitle}</h4><ul class="track-check">${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}`;
  }

  function clearSuccess() {
    successState = null;
    const box = byId("orderTrackBox");
    box.hidden = true;
    box.innerHTML = "";
    byId("successWaLink").hidden = false;
  }

  /* ======================= صفحة التتبع ======================= */
  const host = () => byId("trackPage");
  const view = { code: null, secret: null, data: null, sig: "", orderSig: "", msgCount: -1, timer: null, tick: 0, sending: false, draft: "" };
  let lookupError = "";

  function onTrackPage() {
    return window.SAHM_ROUTER && window.SAHM_ROUTER.parseHash().page === "track";
  }

  function stopPoll() {
    if (view.timer) clearInterval(view.timer);
    view.timer = null;
  }
  function startPoll() {
    stopPoll();
    view.tick = 0;
    view.timer = setInterval(() => {
      if (!onTrackPage()) return stopPoll();
      view.tick++;
      if (document.hidden && view.tick % 4 !== 0) return;
      refresh(false);
    }, 5000);
  }

  function pageShell(inner, cls) {
    const t = T();
    return `<div class="container ${cls || ""}">
      <div class="section-head"><span class="section-eyebrow">SAHM</span><h2 class="section-title">${t.trackTitle}</h2><p class="section-subtitle">${t.trackSub}</p></div>
      ${inner}
    </div>`;
  }

  function statusLabel(status) {
    return T().status[status] || status;
  }

  function renderLookup(prefill, error) {
    stopPoll();
    view.code = null;
    view.data = null;
    const t = T();
    const h = host();
    if (!B.enabled()) {
      h.innerHTML = pageShell(`<div class="tk-card tk-empty"><h3>${t.disabledTitle}</h3><p>${t.disabledText}</p><a class="btn btn-whatsapp btn-lg" target="_blank" rel="noopener" href="${api.buildWhatsAppUrl(lang() === "ar" ? "مرحباً SAHM، أريد طلب خدمة." : "Hello SAHM, I'd like to request a service.")}">${t.disabledBtn}</a></div>`, "tk-narrow");
      return;
    }
    const mine = B.my.list();
    const seen = B.my.getSeen();
    h.innerHTML = pageShell(
      `<form class="tk-card tk-lookup" id="tkLookupForm" novalidate>
        <div class="form-group"><label for="tkCode">${t.codeLabel}</label><input id="tkCode" type="text" dir="ltr" autocomplete="off" placeholder="SAHM-XXXXXX" value="${esc(prefill || "")}" /></div>
        <div class="form-group"><label for="tkContact">${t.contactLabel}</label><input id="tkContact" type="text" autocomplete="off" /></div>
        <div class="form-error" id="tkLookupError" role="alert" ${error ? "" : "hidden"}>${esc(error || "")}</div>
        <button type="submit" class="btn btn-primary btn-lg btn-block btn-shine" id="tkLookupBtn">${t.find}</button>
      </form>
      ${
        mine.length
          ? `<div class="tk-mine"><h3>${t.myOrders}</h3><ul>${mine
              .map((o) => {
                const st = seen[o.code] ? seen[o.code].split("|")[0] : "";
                return `<li>
                  <a class="tk-mine-main" href="#/track/${esc(o.code)}"><strong dir="ltr">${esc(o.code)}</strong><span>${esc(o.service || "")}</span></a>
                  ${st ? `<span class="tk-chip st-${esc(st)}">${esc(statusLabel(st))}</span>` : ""}
                  <button type="button" class="tk-link-btn" data-remove-order="${esc(o.code)}">${t.remove}</button>
                </li>`;
              })
              .join("")}</ul></div>`
          : ""
      }`,
      "tk-narrow"
    );
  }

  function stageIndex(status) {
    return { pending: 1, approved: 2, in_progress: 3, delivered: 4 }[status];
  }

  function stepperHtml(status) {
    const t = T();
    const stage = stageIndex(status);
    if (stage === undefined) return "";
    return `<ol class="tk-steps" aria-label="${t.trackTitle}">${t.steps
      .map((label, i) => {
        const done = i < stage || status === "delivered";
        const current = i === stage && status !== "delivered";
        return `<li class="${done ? "done" : ""} ${current ? "current" : ""}"><span class="tk-step-dot">${done ? "✓" : i + 1}</span><span class="tk-step-label">${label}</span></li>`;
      })
      .join("")}</ol>`;
  }

  function starsHtml(value, interactive) {
    return Array.from({ length: 5 }, (_, i) => {
      const n = i + 1;
      const on = n <= value;
      return interactive
        ? `<button type="button" class="tk-star ${on ? "on" : ""}" data-star="${n}" aria-label="${n}">★</button>`
        : `<span class="tk-star ${on ? "on" : ""}">★</span>`;
    }).join("");
  }

  function bannerHtml(o) {
    const t = T();
    const [title, text] = t.banner[o.status];
    const extras = [];
    if (o.quote) extras.push(`<div><span>${t.quote}</span><strong>${esc(o.quote)}</strong></div>`);
    if (o.due) extras.push(`<div><span>${t.due}</span><strong>${esc(o.due)}</strong></div>`);
    let body = `<h2>${title}</h2><p>${text}</p>`;
    if (extras.length) body += `<div class="tk-facts">${extras.join("")}</div>`;
    if (o.team_note) body += `<div class="tk-note"><span>${t.teamNote}</span><p>${linkify(o.team_note)}</p></div>`;
    if (o.status === "delivered" && o.delivery_note) body += `<div class="tk-note tk-delivery"><span>${t.deliveryNote}</span><p>${linkify(o.delivery_note)}</p></div>`;

    if (o.status === "approved") {
      const list = checklistFor(o.service);
      if (list.length) body += `<div class="tk-note"><span>${t.checklistTitle}</span><ul class="track-check">${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    }
    if (o.status === "delivered") {
      body += o.rating
        ? `<div class="tk-rate done"><div class="tk-stars">${starsHtml(o.rating, false)}</div><p>${t.rated}${o.review ? " — " + esc(o.review) : ""}</p></div>`
        : `<div class="tk-rate"><strong>${t.rateTitle}</strong><p>${t.rateText}</p><div class="tk-stars" id="tkStars" data-value="0">${starsHtml(0, true)}</div><textarea id="tkReview" rows="2" placeholder="${t.ratePlaceholder}"></textarea><button type="button" class="btn btn-primary btn-sm" data-rate-send>${t.rateSend}</button></div>`;
    }
    if (o.status === "rejected" || o.status === "cancelled") body += `<div class="tk-actions-row"><a class="btn btn-primary" href="#/contact">${t.newOrder}</a></div>`;
    return `<section class="tk-banner st-${o.status}">${body}</section>`;
  }

  function infoHtml(o) {
    const t = T();
    const row = (k, v) => (v ? `<div class="tk-row"><dt>${k}</dt><dd>${v}</dd></div>` : "");
    return `<section class="tk-card tk-info"><h3>${t.infoTitle}</h3><dl>
      ${row(t.fName, esc(o.client_name))}
      ${row(t.fService, esc(o.service))}
      ${row(t.fTimeline, esc(o.timeline))}
      ${row(t.fCreated, esc(fmt(o.created_at)))}
      ${row(t.fDetails, `<span class="tk-pre">${linkify(o.details)}</span>`)}
      ${row(t.fLinks, o.links ? linkify(o.links) : "")}
    </dl></section>`;
  }

  function headHtml(o) {
    const t = T();
    const notif = "Notification" in window && Notification.permission === "default";
    return `<header class="tk-head">
      <div class="tk-head-main"><span class="tk-code" dir="ltr">${esc(o.code)}</span><h1>${esc(o.service)}</h1><span class="tk-chip big st-${o.status}">${statusLabel(o.status)}</span></div>
      <div class="tk-head-tools">
        <button type="button" class="btn btn-ghost btn-sm" data-copy-track>${t.copyLink}</button>
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${api.buildWhatsAppUrl(t.helpWa(o.code))}">${t.contactTeam}</a>
        ${notif ? `<button type="button" class="btn btn-ghost btn-sm" data-enable-notify>${t.notify}</button>` : ""}
        ${o.status === "pending" ? `<button type="button" class="btn btn-ghost btn-sm tk-danger" data-cancel-order>${t.cancelOrder}</button>` : ""}
      </div>
    </header>`;
  }

  function buildSkeleton() {
    const t = T();
    const input = byId("tkInput");
    if (input) view.draft = input.value;
    host().innerHTML = `<div class="container tk-wrap">
      <div id="tkHead"></div>
      <div id="tkStepper"></div>
      <div class="tk-grid">
        <div class="tk-main">
          <div id="tkBanner"></div>
          <section class="tk-card tk-chat" id="tkChat">
            <div class="tk-chat-head"><h3>${t.chatTitle}</h3><span class="tk-live"><i></i>${lang() === "ar" ? "مباشر" : "Live"}</span></div>
            <div class="tk-log" id="tkLog" aria-live="polite"></div>
            <div class="tk-locked" id="tkLocked">${t.chatLocked}</div>
            <div class="tk-chips" id="tkChips">${t.chips.map((c) => `<button type="button" class="tk-chip-btn" data-fill="${esc(c)}">${esc(c)}</button>`).join("")}</div>
            <form class="tk-form" id="tkForm">
              <textarea id="tkInput" rows="1" maxlength="2000" placeholder="${t.chatPlaceholder}"></textarea>
              <button type="submit" class="btn btn-primary" id="tkSend">${t.send}</button>
            </form>
            <div class="form-error" id="tkChatError" role="alert" hidden></div>
          </section>
        </div>
        <aside class="tk-side"><div id="tkInfo"></div></aside>
      </div>
    </div>`;
    const inputNew = byId("tkInput");
    inputNew.value = view.draft || "";
    view.orderSig = "";
    view.msgCount = -1;
  }

  function renderLog(messages, order) {
    const t = T();
    const log = byId("tkLog");
    if (!log) return;
    const nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    const html = messages
      .map((m) => {
        if (m.sender === "system") {
          const key = String(m.body).replace("status:", "");
          return `<div class="tk-sys"><span>${esc(t.sys[key] || m.body)}</span><time>${esc(fmt(m.created_at))}</time></div>`;
        }
        const mine = m.sender === "client";
        return `<div class="tk-msg ${mine ? "me" : "team"}"><div class="tk-bubble">${linkify(m.body)}</div><div class="tk-meta">${mine ? t.you : t.team} · ${esc(fmt(m.created_at))}</div></div>`;
      })
      .join("");
    log.innerHTML = html;
    if (nearBottom || view.msgCount === -1) log.scrollTop = log.scrollHeight;
  }

  function applyChatState(order) {
    const open = CHAT_OPEN.has(order.status);
    const locked = byId("tkLocked");
    const form = byId("tkForm");
    const chips = byId("tkChips");
    if (!locked) return;
    locked.hidden = open;
    form.hidden = !open;
    chips.hidden = !open;
    locked.textContent = order.status === "rejected" || order.status === "cancelled" ? T().locked : T().chatLocked;
  }

  function apply(data, force) {
    const o = data.order;
    const prev = view.data;
    view.data = data;
    const orderSig = JSON.stringify(o);
    if (force || orderSig !== view.orderSig) {
      byId("tkHead").innerHTML = headHtml(o);
      byId("tkStepper").innerHTML = stepperHtml(o.status);
      // لا نعيد بناء التقييم أثناء الكتابة
      const typing = byId("tkReview") && document.activeElement === byId("tkReview");
      if (!typing) byId("tkBanner").innerHTML = bannerHtml(o);
      byId("tkInfo").innerHTML = infoHtml(o);
      view.orderSig = orderSig;
    }
    applyChatState(o);
    if (force || data.messages.length !== view.msgCount) {
      renderLog(data.messages, o);
      view.msgCount = data.messages.length;
    }
    // تنبيه عند حدوث جديد أثناء فتح الصفحة
    if (prev && !force) {
      if (prev.order.status !== o.status) notify(`${T().banner[o.status][0]} — ${o.code}`);
      else if (lastMsgId(data.messages) !== lastMsgId(prev.messages) && data.messages[data.messages.length - 1].sender === "team") notify(`${T().team}: ${o.code}`);
    }
    B.my.setSeen(o.code, sigOf(data));
    unreadCodes.delete(o.code);
    renderNavBadge();
  }

  async function refresh(force) {
    if (!view.code || !onTrackPage()) return;
    try {
      const data = await B.getOrder(view.code, view.secret);
      if (data && view.code === data.order.code && onTrackPage()) apply(data, Boolean(force));
    } catch (_) {
      /* نتجاهل أخطاء الشبكة المؤقتة أثناء المتابعة التلقائية */
    }
  }

  async function loadOrder(code, key) {
    if (view.code === code && view.data) {
      buildSkeleton();
      apply(view.data, true);
      startPoll();
      refresh(false);
      return;
    }
    const saved = B.my.find(code);
    const secret = key || (saved && saved.secret) || "";
    if (!secret) return renderLookup(code, "");
    stopPoll();
    host().innerHTML = `<div class="container tk-narrow"><div class="tk-card tk-empty"><div class="tk-spinner"></div><p>${T().loading}</p></div></div>`;
    let data;
    try {
      data = await B.getOrder(code, secret);
    } catch (e) {
      if (window.SAHM_ROUTER.parseHash().id !== code) return;
      return renderLookup(code, errorText(e));
    }
    const route = window.SAHM_ROUTER.parseHash();
    if (route.page !== "track" || route.id !== code) return;
    if (!data) {
      if (saved) B.my.remove(code);
      return renderLookup(code, T().notFound);
    }
    view.code = code;
    view.secret = secret;
    view.data = null;
    B.my.add({ code, secret, service: data.order.service, name: data.order.client_name, at: (saved && saved.at) || Date.now() });
    buildSkeleton();
    apply(data, true);
    startPoll();
  }

  function renderRoute() {
    const route = window.SAHM_ROUTER ? window.SAHM_ROUTER.parseHash() : { page: "" };
    if (route.page !== "track") {
      stopPoll();
      return;
    }
    if (!B.enabled()) return renderLookup();
    if (route.id) {
      loadOrder(route.id, route.key);
    } else {
      renderLookup("", lookupError);
      lookupError = "";
    }
  }

  /* ======================= تفاعلات الصفحة ======================= */
  async function sendChat() {
    if (view.sending || !view.data) return;
    const input = byId("tkInput");
    const body = input.value.trim();
    const errEl = byId("tkChatError");
    errEl.hidden = true;
    if (!body) return;
    view.sending = true;
    byId("tkSend").disabled = true;
    try {
      await B.sendMessage(view.code, view.secret, body);
      input.value = "";
      view.draft = "";
      input.style.height = "";
      const data = await B.getOrder(view.code, view.secret);
      if (data) apply(data, false);
      const log = byId("tkLog");
      if (log) log.scrollTop = log.scrollHeight;
    } catch (e) {
      errEl.textContent = errorText(e);
      errEl.hidden = false;
    } finally {
      view.sending = false;
      const s = byId("tkSend");
      if (s) s.disabled = false;
    }
  }

  document.addEventListener("submit", async (e) => {
    if (e.target.id === "tkForm") {
      e.preventDefault();
      sendChat();
    }
    if (e.target.id === "tkLookupForm") {
      e.preventDefault();
      const t = T();
      const code = normCode(byId("tkCode").value);
      const contact = byId("tkContact").value.trim();
      const errEl = byId("tkLookupError");
      errEl.hidden = true;
      if (!/^SAHM-[A-Z2-9]{6}$/.test(code) || contact.length < 5) {
        errEl.textContent = t.notFound;
        errEl.hidden = false;
        return;
      }
      const btn = byId("tkLookupBtn");
      btn.disabled = true;
      btn.textContent = t.finding;
      try {
        const data = await B.getOrder(code, contact);
        if (!data) throw Object.assign(new Error("nf"), { code: "not_found" });
        B.my.add({ code, secret: contact, service: data.order.service, name: data.order.client_name, at: Date.now() });
        view.code = null;
        view.data = null;
        api.goTo("#/track/" + code);
      } catch (err) {
        errEl.textContent = err.code === "not_found" ? t.notFound : errorText(err);
        errEl.hidden = false;
        btn.disabled = false;
        btn.textContent = t.find;
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target && e.target.id === "tkInput" && e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      sendChat();
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "tkInput") {
      e.target.style.height = "auto";
      e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
    }
  });

  document.addEventListener("click", async (e) => {
    const t = T();
    const copyBtn = e.target.closest("[data-copy-track],[data-copy-link]");
    if (copyBtn) {
      const link = copyBtn.hasAttribute("data-copy-link") ? copyBtn.getAttribute("data-copy-link") : trackUrl(view.code, view.secret);
      const original = copyBtn.textContent;
      await copyText(link);
      copyBtn.textContent = t.copied;
      setTimeout(() => (copyBtn.textContent = original), 1800);
      return;
    }
    const fill = e.target.closest("[data-fill]");
    if (fill) {
      const input = byId("tkInput");
      input.value = fill.getAttribute("data-fill");
      input.focus();
      return;
    }
    if (e.target.closest("[data-enable-notify]")) {
      try {
        await Notification.requestPermission();
      } catch (_) {}
      if (view.data) apply(view.data, true);
      return;
    }
    if (e.target.closest("[data-cancel-order]")) {
      if (!confirm(t.cancelConfirm)) return;
      try {
        await B.cancelOrder(view.code, view.secret);
        const data = await B.getOrder(view.code, view.secret);
        if (data) apply(data, true);
      } catch (err) {
        alert(errorText(err));
      }
      return;
    }
    const rm = e.target.closest("[data-remove-order]");
    if (rm) {
      B.my.remove(rm.getAttribute("data-remove-order"));
      renderLookup();
      renderNavBadge();
      return;
    }
    const star = e.target.closest("[data-star]");
    if (star) {
      const box = byId("tkStars");
      const n = Number(star.getAttribute("data-star"));
      box.dataset.value = String(n);
      box.querySelectorAll(".tk-star").forEach((s, i) => s.classList.toggle("on", i < n));
      return;
    }
    if (e.target.closest("[data-rate-send]")) {
      const n = Number(byId("tkStars").dataset.value);
      if (!n) return;
      try {
        await B.rateOrder(view.code, view.secret, n, byId("tkReview").value.trim());
        const data = await B.getOrder(view.code, view.secret);
        if (data) apply(data, true);
      } catch (err) {
        alert(errorText(err));
      }
    }
  });

  /* ======================= شارة الإشعارات في القائمة ======================= */
  const unreadCodes = new Set();
  function renderNavBadge() {
    const badge = byId("navTrackBadge");
    if (!badge) return;
    const n = unreadCodes.size;
    badge.hidden = n === 0;
    badge.textContent = String(n);
  }

  async function bgPoll() {
    if (!B.enabled() || document.hidden) return;
    const list = B.my.list().slice(0, 8);
    if (!list.length) return;
    const seen = B.my.getSeen();
    for (const o of list) {
      if (onTrackPage() && view.code === o.code) continue;
      const prev = seen[o.code];
      if (prev && FINAL.has(prev.split("|")[0])) continue;
      try {
        const data = await B.getOrder(o.code, o.secret);
        if (!data) continue;
        const sig = sigOf(data);
        if (!prev) B.my.setSeen(o.code, sig);
        else if (sig !== prev) {
          if (!unreadCodes.has(o.code)) notify(`${T().banner[data.order.status][0]} — ${o.code}`);
          unreadCodes.add(o.code);
        }
      } catch (_) {
        return;
      }
    }
    renderNavBadge();
  }

  /* ======================= ربط الأحداث العامة ======================= */
  document.addEventListener("sahm:route", renderRoute);
  document.addEventListener("sahm:rendered", () => {
    renderSuccessBox();
    renderRoute();
  });
  window.addEventListener("hashchange", () => {
    // عند عودة العميل لنفس الصفحة بعد المغادرة
    if (window.SAHM_ROUTER.parseHash().page !== "track") stopPoll();
  });

  window.SAHM_ORDERS = { submit, showSuccess: renderSuccessBox, clearSuccess, errorText };

  // قبل ربط قاعدة البيانات نخفي روابط التتبع ودخول الفريق من القوائم
  if (!B.enabled()) {
    document.querySelectorAll('.nav-track, a[href="#/track"], .footer-team-link').forEach((a) => {
      (a.closest("li") || a).hidden = true;
    });
  }

  renderRoute();
  if (B.enabled()) {
    setTimeout(bgPoll, 1500);
    setInterval(bgPoll, 30000);
  }
})();
