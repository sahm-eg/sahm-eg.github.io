/* SAHM — حسابات العملاء: تسجيل دخول + صفحة "حسابي" (طلباتي، بياناتي، طلب جديد بضغطة)
   الحساب عبر Supabase Auth (بريد + كلمة سر). كلمات السر لا تُخزَّن في الموقع إطلاقاً؛ تذهب مباشرة لـ Supabase. */
(function () {
  const api = window.SAHM_API;
  const B = window.SAHM_BACKEND;
  if (!api || !B) return;
  const C = B.customer;

  const byId = (id) => document.getElementById(id);
  const lang = () => api.getLang();
  const PROFILE_KEY = "sahm_customer_profile_v1";
  const ACTIVE = new Set(["pending", "approved", "in_progress"]);

  /* ======================= النصوص ======================= */
  const TX = {
    ar: {
      navOut: "دخول",
      navIn: "حسابي",
      title: "حسابي",
      eyebrow: "حساب العميل",
      authTitle: "حسابك على SAHM",
      authSub: "سجّل دخولك لتتابع كل طلباتك وحالتها وتتحدث مع الفريق من مكان واحد، وتطلب خدمة جديدة بضغطة.",
      tabLogin: "تسجيل الدخول",
      tabSignup: "حساب جديد",
      fName: "الاسم",
      fPhone: "رقم الواتساب",
      fPhoneOpt: "رقم الواتساب (اختياري)",
      fEmail: "البريد الإلكتروني",
      fPass: "كلمة السر",
      fPassNew: "كلمة سر (6 أحرف أو أكثر)",
      show: "إظهار",
      hide: "إخفاء",
      doLogin: "دخول",
      doSignup: "إنشاء الحساب",
      working: "لحظة…",
      noteSignup: "بإنشاء حساب ستظهر كل طلباتك هنا، والطلبات التي رفعتها من هذا الجهاز قبل التسجيل تُربط بحسابك تلقائياً.",
      noteLogin: "ليس لديك حساب؟ اختر «حساب جديد». ولا تحتاج حساباً لرفع طلب، فالحساب لتسهيل المتابعة فقط.",
      guestTrack: "أو تتبّع طلب بالكود دون حساب",
      confirmSent: "أرسلنا لك رسالة تأكيد على بريدك. افتح الرابط فيها ثم سجّل دخولك هنا.",
      sessionEnded: "انتهت جلستك. سجّل دخولك مرة أخرى.",
      hello: (n) => (n ? `أهلاً ${n}` : "أهلاً بك"),
      newOrder: "طلب جديد",
      logout: "تسجيل الخروج",
      statTotal: "كل طلباتي",
      statActive: "قيد المتابعة",
      statDone: "تم تسليمها",
      myOrders: "طلباتي",
      loading: "جارٍ تحميل طلباتك…",
      loadErr: "تعذّر تحميل طلباتك الآن.",
      retry: "إعادة المحاولة",
      emptyTitle: "لا توجد طلبات بعد",
      emptyText: "ابدأ بطلب أول خدمة، وستظهر هنا مع حالتها ومحادثة الفريق.",
      browse: "استعرض الخدمات",
      openOrder: "فتح الطلب والشات",
      newBadge: "جديد",
      rateMe: "قيّم تجربتك ★",
      quote: "السعر المتفق عليه",
      due: "موعد التسليم",
      hint: {
        pending: "قيد الانتظار — فريقنا يراجع طلبك وسنردّ عليك قريباً.",
        approved: "تمت الموافقة — الشات مفتوح لمناقشة التفاصيل.",
        in_progress: "قيد التنفيذ — نعمل على مشروعك الآن.",
        delivered: "تم الانتهاء والتسليم.",
        rejected: "تعذّر قبول هذا الطلب بصيغته الحالية.",
        cancelled: "تم إلغاء هذا الطلب.",
      },
      status: {
        pending: "قيد الانتظار",
        approved: "تمت الموافقة",
        in_progress: "قيد التنفيذ",
        delivered: "تم الانتهاء والتسليم",
        rejected: "تعذّر قبوله",
        cancelled: "تم الإلغاء",
      },
      claimSummary: "طلب سابق لا يظهر هنا؟",
      claimText: "اكتب كود الطلب ورقم الواتساب أو البريد الذي استخدمته فيه لنربطه بحسابك.",
      claimCode: "كود الطلب",
      claimContact: "الواتساب أو البريد المسجّل في الطلب",
      claimBtn: "ربط الطلب",
      claimOk: "تم ربط الطلب بحسابك ✓",
      claimNo: "لم نجد طلباً بهذه البيانات. تأكد من الكود ومن الرقم أو البريد.",
      claimTaken: "هذا الطلب مرتبط بحساب آخر.",
      profileTitle: "بياناتي",
      profileHint: "تُملأ تلقائياً في نموذج الطلب.",
      email: "البريد (لا يتغيّر)",
      save: "حفظ",
      saved: "تم الحفظ ✓",
      passTitle: "تغيير كلمة السر",
      passNew: "كلمة السر الجديدة",
      passRepeat: "تأكيد كلمة السر",
      passBtn: "تغيير كلمة السر",
      passOk: "تم تغيير كلمة السر ✓",
      disabledTitle: "الحسابات غير مفعّلة بعد",
      disabledText: "يمكنك حالياً إرسال طلبك عبر واتساب وسيردّ عليك الفريق مباشرة.",
      disabledBtn: "اطلب عبر واتساب",
      hintOut: "لديك حساب؟",
      hintOutLink: "سجّل دخولك",
      hintOutTail: "لتتابع كل طلباتك في مكان واحد.",
      hintIn: (n) => `✓ ستطلب بحسابك${n ? " (" + n + ")" : ""} — سيظهر الطلب في «حسابي» تلقائياً.`,
      myAccount: "حسابي",
      errors: {
        badCreds: "البريد أو كلمة السر غير صحيحة.",
        exists: "هذا البريد مسجّل من قبل. جرّب تسجيل الدخول.",
        notConfirmed: "لم يُؤكَّد البريد بعد. افتح رسالة التأكيد على بريدك أولاً.",
        weak: "كلمة السر ضعيفة؛ استخدم 6 أحرف أو أكثر.",
        rate: "محاولات كثيرة خلال وقت قصير. انتظر قليلاً ثم أعد المحاولة.",
        signupOff: "إنشاء الحسابات متوقف مؤقتاً. تواصل معنا عبر واتساب.",
        badEmail: "اكتب بريداً إلكترونياً صحيحاً.",
        name: "اكتب اسمك (حرفان على الأقل).",
        phone: "رقم الواتساب غير صحيح.",
        same: "اختر كلمة سر مختلفة عن الحالية.",
        mismatch: "كلمتا السر غير متطابقتين.",
        network: "تعذّر الاتصال الآن. تأكد من الإنترنت وحاول مرة أخرى.",
        default: "حدث خطأ غير متوقع. حاول مرة أخرى.",
      },
    },
    en: {
      navOut: "Sign in",
      navIn: "My account",
      title: "My account",
      eyebrow: "Client account",
      authTitle: "Your SAHM account",
      authSub: "Sign in to follow all your orders, chat with the team, and request a new service in one click.",
      tabLogin: "Sign in",
      tabSignup: "Create account",
      fName: "Name",
      fPhone: "WhatsApp number",
      fPhoneOpt: "WhatsApp number (optional)",
      fEmail: "Email",
      fPass: "Password",
      fPassNew: "Password (6+ characters)",
      show: "Show",
      hide: "Hide",
      doLogin: "Sign in",
      doSignup: "Create account",
      working: "One moment…",
      noteSignup: "With an account all your orders show up here, and orders you placed from this device before signing up are linked automatically.",
      noteLogin: "No account yet? Choose “Create account”. You don't need one to place an order — it just makes following up easier.",
      guestTrack: "Or track an order by code, no account needed",
      confirmSent: "We sent a confirmation email. Open the link in it, then sign in here.",
      sessionEnded: "Your session ended. Please sign in again.",
      hello: (n) => (n ? `Hello ${n}` : "Welcome"),
      newOrder: "New order",
      logout: "Sign out",
      statTotal: "All orders",
      statActive: "In progress",
      statDone: "Delivered",
      myOrders: "My orders",
      loading: "Loading your orders…",
      loadErr: "Couldn't load your orders right now.",
      retry: "Try again",
      emptyTitle: "No orders yet",
      emptyText: "Start with your first service — it will appear here with its status and the team chat.",
      browse: "Browse services",
      openOrder: "Open order & chat",
      newBadge: "New",
      rateMe: "Rate your experience ★",
      quote: "Agreed price",
      due: "Delivery",
      hint: {
        pending: "Pending — our team is reviewing your order and will reply soon.",
        approved: "Approved — the chat is open to discuss the details.",
        in_progress: "In progress — we're working on your project.",
        delivered: "Completed & delivered.",
        rejected: "We couldn't accept this order as submitted.",
        cancelled: "This order was cancelled.",
      },
      status: {
        pending: "Pending",
        approved: "Approved",
        in_progress: "In progress",
        delivered: "Completed & delivered",
        rejected: "Not accepted",
        cancelled: "Cancelled",
      },
      claimSummary: "An earlier order isn't listed?",
      claimText: "Enter the order code and the WhatsApp number or email you used, and we'll link it to your account.",
      claimCode: "Order code",
      claimContact: "WhatsApp or email used in the order",
      claimBtn: "Link order",
      claimOk: "Order linked to your account ✓",
      claimNo: "We couldn't find an order with these details. Check the code and the number or email.",
      claimTaken: "This order belongs to another account.",
      profileTitle: "My details",
      profileHint: "Filled in automatically in the order form.",
      email: "Email (can't change)",
      save: "Save",
      saved: "Saved ✓",
      passTitle: "Change password",
      passNew: "New password",
      passRepeat: "Confirm password",
      passBtn: "Change password",
      passOk: "Password changed ✓",
      disabledTitle: "Accounts aren't enabled yet",
      disabledText: "For now you can send your request on WhatsApp and the team will reply directly.",
      disabledBtn: "Order on WhatsApp",
      hintOut: "Have an account?",
      hintOutLink: "Sign in",
      hintOutTail: "to follow all your orders in one place.",
      hintIn: (n) => `✓ You're ordering with your account${n ? " (" + n + ")" : ""} — the order will appear in “My account” automatically.`,
      myAccount: "My account",
      errors: {
        badCreds: "Incorrect email or password.",
        exists: "This email is already registered. Try signing in.",
        notConfirmed: "Email not confirmed yet. Open the confirmation email first.",
        weak: "Password is too weak; use 6 or more characters.",
        rate: "Too many attempts in a short time. Wait a moment and try again.",
        signupOff: "Sign-ups are temporarily paused. Contact us on WhatsApp.",
        badEmail: "Enter a valid email address.",
        name: "Enter your name (at least 2 characters).",
        phone: "The WhatsApp number looks invalid.",
        same: "Choose a password different from the current one.",
        mismatch: "The two passwords don't match.",
        network: "Couldn't connect right now. Check your internet and try again.",
        default: "Something went wrong. Please try again.",
      },
    },
  };
  const T = () => TX[lang()];

  /* ======================= أدوات ======================= */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function fmtDate(ts) {
    try {
      return new Date(ts).toLocaleDateString(lang() === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { dateStyle: "medium" });
    } catch (_) {
      return String(ts);
    }
  }
  function authError(err) {
    const e = T().errors;
    const msg = String((err && (err.code || err.message)) || "");
    if (err && err.code === "network") return e.network;
    if (/invalid login credentials/i.test(msg)) return e.badCreds;
    if (/already (been )?registered|already exists/i.test(msg)) return e.exists;
    if (/not confirmed/i.test(msg)) return e.notConfirmed;
    if (/same password|different from the old/i.test(msg)) return e.same;
    if (/password should|password is too|at least \d+ char|weak/i.test(msg)) return e.weak;
    if (/rate limit|too many|security purposes|after \d+ seconds/i.test(msg)) return e.rate;
    if (/signups? (not allowed|are disabled)|signup is disabled/i.test(msg)) return e.signupOff;
    if (/valid email|invalid.*email|email address.*invalid/i.test(msg)) return e.badEmail;
    return e.default;
  }
  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  const digitsOf = (s) => String(s || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");

  /* ======================= حالة الصفحة ======================= */
  const host = () => byId("accountPage");
  const st = { mode: "login", user: null, orders: null, error: "", flash: "", timer: null, seq: 0, lang: "", view: "", claimTried: new Set(), manualLogout: false };

  const onAccountPage = () => Boolean(window.SAHM_ROUTER && window.SAHM_ROUTER.parseHash().page === "account");

  function readProfile() {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};
    } catch (_) {
      return {};
    }
  }
  function saveProfile(p) {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    } catch (_) {}
  }
  function profile() {
    const cached = readProfile();
    const meta = (st.user && st.user.user_metadata) || {};
    const sess = C.session() || {};
    return {
      name: meta.full_name != null ? meta.full_name : cached.name || "",
      phone: meta.phone != null ? meta.phone : cached.phone || "",
      email: (st.user && st.user.email) || sess.email || cached.email || "",
    };
  }
  const firstName = (n) => String(n || "").trim().split(/\s+/)[0] || "";

  /* ======================= الدخول / التسجيل ======================= */
  function passField(id, label, autocomplete) {
    const t = T();
    return `<div class="form-group"><label for="${id}">${label}</label>
      <div class="ac-pass"><input id="${id}" type="password" dir="ltr" autocomplete="${autocomplete}" />
      <button type="button" class="ac-eye" data-ac-eye="${id}" aria-label="${t.show}">${t.show}</button></div></div>`;
  }

  function renderDisabled() {
    const t = T();
    st.view = "off";
    st.lang = lang();
    host().innerHTML = `<div class="container tk-narrow"><div class="tk-card tk-empty"><h3>${t.disabledTitle}</h3><p>${t.disabledText}</p>
      <a class="btn btn-whatsapp btn-lg" target="_blank" rel="noopener" href="${api.buildWhatsAppUrl(lang() === "ar" ? "مرحباً SAHM، أريد طلب خدمة." : "Hello SAHM, I'd like to request a service.")}">${t.disabledBtn}</a></div></div>`;
  }

  function renderAuth() {
    stopPoll();
    st.view = "auth";
    st.lang = lang();
    const t = T();
    const signup = st.mode === "signup";
    host().innerHTML = `<div class="container tk-narrow ac-auth-wrap">
      <div class="section-head"><span class="section-eyebrow">${t.eyebrow}</span><h2 class="section-title">${t.authTitle}</h2><p class="section-subtitle">${t.authSub}</p></div>
      <div class="tk-card ac-auth">
        <div class="ac-tabs" role="tablist">
          <button type="button" role="tab" class="${signup ? "" : "on"}" aria-selected="${!signup}" data-ac-mode="login">${t.tabLogin}</button>
          <button type="button" role="tab" class="${signup ? "on" : ""}" aria-selected="${signup}" data-ac-mode="signup">${t.tabSignup}</button>
        </div>
        <form id="acAuthForm" novalidate>
          ${
            signup
              ? `<div class="form-row-2">
                  <div class="form-group"><label for="acName">${t.fName}</label><input id="acName" type="text" autocomplete="name" maxlength="120" /></div>
                  <div class="form-group"><label for="acPhone">${t.fPhoneOpt}</label><input id="acPhone" type="tel" dir="ltr" inputmode="tel" autocomplete="tel" maxlength="30" /></div>
                </div>`
              : ""
          }
          <div class="form-group"><label for="acEmail">${t.fEmail}</label><input id="acEmail" type="email" dir="ltr" autocomplete="email" inputmode="email" /></div>
          ${passField("acPass", signup ? t.fPassNew : t.fPass, signup ? "new-password" : "current-password")}
          <div class="form-error" id="acAuthError" role="alert" ${st.error ? "" : "hidden"}>${esc(st.error)}</div>
          <div class="ac-ok" id="acAuthOk" role="status" ${st.flash ? "" : "hidden"}>${esc(st.flash)}</div>
          <button type="submit" class="btn btn-primary btn-lg btn-block btn-shine" id="acAuthBtn">${signup ? t.doSignup : t.doLogin}</button>
        </form>
        <p class="ac-note">${signup ? t.noteSignup : t.noteLogin}</p>
      </div>
      <p class="ac-guest"><a href="#/track">${t.guestTrack}</a></p>
    </div>`;
    st.error = "";
    st.flash = "";
  }

  async function submitAuth() {
    const t = T();
    const e = t.errors;
    const signup = st.mode === "signup";
    const errEl = byId("acAuthError");
    const btn = byId("acAuthBtn");
    const show = (msg) => {
      errEl.textContent = msg;
      errEl.hidden = false;
    };
    errEl.hidden = true;
    const email = byId("acEmail").value.trim().toLowerCase();
    const pass = byId("acPass").value;
    if (!isEmail(email)) return show(e.badEmail);
    if (pass.length < 6) return show(e.weak);
    let name = "";
    let phone = "";
    if (signup) {
      name = byId("acName").value.trim();
      phone = byId("acPhone").value.trim();
      if (name.length < 2) return show(e.name);
      if (phone && digitsOf(phone).length < 8) return show(e.phone);
    }
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = t.working;
    try {
      if (signup) {
        saveProfile({ name, phone, email });
        const res = await C.signup(email, pass, { full_name: name, phone });
        if (!res.session) {
          st.mode = "login";
          st.flash = t.confirmSent;
          renderAuth();
        }
        // عند الدخول الفوري يتولى حدث sahm:customer-auth عرض صفحة الحساب
      } else {
        await C.login(email, pass);
      }
    } catch (err) {
      show(authError(err));
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  /* ======================= لوحة العميل ======================= */
  function statusChip(status) {
    return `<span class="tk-chip st-${esc(status)}">${esc(T().status[status] || status)}</span>`;
  }

  function isUnread(o) {
    const seen = B.my.getSeen()[o.code];
    if (!seen || seen === `${o.status}|${o.last_msg_id}`) return false;
    return seen.split("|")[0] !== o.status || o.last_msg_sender === "team";
  }

  function orderCard(o) {
    const t = T();
    const facts = [];
    if (o.quote) facts.push(`<span><em>${t.quote}</em> ${esc(o.quote)}</span>`);
    if (o.due) facts.push(`<span><em>${t.due}</em> ${esc(o.due)}</span>`);
    const unread = isUnread(o);
    const rate = o.status === "delivered" && !o.rating;
    return `<a class="ac-order st-${esc(o.status)} ${unread ? "is-new" : ""}" href="#/track/${esc(o.code)}">
      <div class="ac-order-top"><strong dir="ltr">${esc(o.code)}</strong>${statusChip(o.status)}</div>
      <div class="ac-order-svc">${esc(o.service)}</div>
      <p class="ac-order-hint">${esc(t.hint[o.status] || "")}</p>
      <div class="ac-order-meta"><span>${esc(fmtDate(o.created_at))}</span>${facts.join("")}</div>
      <div class="ac-order-cta">
        ${unread ? `<span class="ac-new">${t.newBadge}</span>` : ""}${rate ? `<span class="ac-rate">${t.rateMe}</span>` : ""}
        <span class="ac-open">${t.openOrder} <i aria-hidden="true">${lang() === "ar" ? "←" : "→"}</i></span>
      </div>
    </a>`;
  }

  function drawOrders() {
    const box = byId("acOrders");
    if (!box) return;
    const t = T();
    const list = st.orders;
    if (st.error && !list) {
      box.innerHTML = `<div class="tk-empty"><p>${esc(st.error)}</p><button type="button" class="btn btn-primary btn-sm" data-ac-retry>${t.retry}</button></div>`;
    } else if (!list) {
      box.innerHTML = `<div class="tk-empty"><div class="tk-spinner"></div><p>${t.loading}</p></div>`;
    } else if (!list.length) {
      box.innerHTML = `<div class="tk-empty"><h3>${t.emptyTitle}</h3><p>${t.emptyText}</p><div class="ac-empty-actions"><a class="btn btn-primary" href="#/contact" data-ac-new>${t.newOrder}</a><a class="btn btn-ghost" href="#/services">${t.browse}</a></div></div>`;
    } else {
      box.innerHTML = `<div class="ac-order-list">${list.map(orderCard).join("")}</div>`;
    }
    const total = list ? list.length : "–";
    const active = list ? list.filter((o) => ACTIVE.has(o.status)).length : "–";
    const done = list ? list.filter((o) => o.status === "delivered").length : "–";
    const set = (id, v) => {
      const el = byId(id);
      if (el) el.textContent = String(v);
    };
    set("acStatTotal", total);
    set("acStatActive", active);
    set("acStatDone", done);
  }

  function fillProfile() {
    const p = profile();
    const form = byId("acProfileForm");
    if (!form) return;
    const setIf = (id, v) => {
      const el = byId(id);
      if (el && !el.dataset.dirty && document.activeElement !== el) el.value = v;
    };
    setIf("acPfName", p.name);
    setIf("acPfPhone", p.phone);
    const hello = byId("acHello");
    if (hello) hello.textContent = T().hello(firstName(p.name));
    const av = byId("acAvatar");
    if (av) av.textContent = (String(p.name || p.email || "S").trim()[0] || "S").toUpperCase();
    const em = byId("acEmailShown");
    if (em) em.textContent = p.email;
    refreshNav();
  }

  function renderDashboard() {
    const t = T();
    const p = profile();
    st.view = "dash";
    st.lang = lang();
    host().innerHTML = `<div class="container ac-wrap">
      <header class="tk-card ac-head">
        <span class="ac-avatar" id="acAvatar" aria-hidden="true"></span>
        <div class="ac-who"><h1 id="acHello"></h1><span dir="ltr" id="acEmailShown"></span></div>
        <div class="ac-head-actions">
          <a class="btn btn-primary" href="#/contact" data-ac-new>${t.newOrder}</a>
          <button type="button" class="btn btn-ghost btn-sm" data-ac-logout>${t.logout}</button>
        </div>
      </header>
      <div class="ac-stats">
        <div class="ac-stat"><strong id="acStatTotal">–</strong><span>${t.statTotal}</span></div>
        <div class="ac-stat st-active"><strong id="acStatActive">–</strong><span>${t.statActive}</span></div>
        <div class="ac-stat st-done"><strong id="acStatDone">–</strong><span>${t.statDone}</span></div>
      </div>
      <div class="ac-grid">
        <section class="tk-card ac-orders">
          <h3>${t.myOrders}</h3>
          <div id="acOrders"></div>
          <details class="ac-claim">
            <summary>${t.claimSummary}</summary>
            <form id="acClaimForm" novalidate>
              <p>${t.claimText}</p>
              <div class="form-row-2">
                <div class="form-group"><label for="acClCode">${t.claimCode}</label><input id="acClCode" dir="ltr" placeholder="SAHM-XXXXXX" autocomplete="off" /></div>
                <div class="form-group"><label for="acClContact">${t.claimContact}</label><input id="acClContact" autocomplete="off" /></div>
              </div>
              <div class="form-error" id="acClaimError" role="alert" hidden></div>
              <div class="ac-ok" id="acClaimOk" role="status" hidden></div>
              <button type="submit" class="btn btn-ghost btn-sm">${t.claimBtn}</button>
            </form>
          </details>
        </section>
        <aside class="ac-side">
          <form class="tk-card" id="acProfileForm" novalidate>
            <h3>${t.profileTitle}</h3>
            <p class="ac-sub">${t.profileHint}</p>
            <div class="form-group"><label for="acPfName">${t.fName}</label><input id="acPfName" type="text" autocomplete="name" maxlength="120" /></div>
            <div class="form-group"><label for="acPfPhone">${t.fPhoneOpt}</label><input id="acPfPhone" type="tel" dir="ltr" inputmode="tel" autocomplete="tel" maxlength="30" /></div>
            <div class="form-group"><label>${t.email}</label><input type="text" dir="ltr" value="${esc(p.email)}" disabled /></div>
            <div class="form-error" id="acPfError" role="alert" hidden></div>
            <div class="ac-ok" id="acPfOk" role="status" hidden></div>
            <button type="submit" class="btn btn-primary btn-sm">${t.save}</button>
          </form>
          <form class="tk-card" id="acPassForm" novalidate>
            <h3>${t.passTitle}</h3>
            ${passField("acPwNew", t.passNew, "new-password")}
            ${passField("acPwRep", t.passRepeat, "new-password")}
            <div class="form-error" id="acPwError" role="alert" hidden></div>
            <div class="ac-ok" id="acPwOk" role="status" hidden></div>
            <button type="submit" class="btn btn-ghost btn-sm">${t.passBtn}</button>
          </form>
        </aside>
      </div>
    </div>`;
    fillProfile();
    drawOrders();
  }

  function syncLocalOrders(orders) {
    // نحفظ طلبات الحساب محلياً ليعمل التتبع والشات والتنبيهات بدون أي تغيير
    orders
      .slice()
      .reverse()
      .forEach((o) => {
        if (!B.my.find(o.code)) B.my.add({ code: o.code, secret: o.secret, service: o.service, name: o.client_name, at: Date.parse(o.created_at) || Date.now() });
      });
  }

  async function loadData(opts) {
    const seq = ++st.seq;
    const silent = Boolean(opts && opts.silent);
    if (!silent) {
      st.error = "";
      drawOrders();
    }
    try {
      const [user, orders0] = await Promise.all([C.getUser().catch((e) => (e.code === "auth" ? Promise.reject(e) : null)), C.myOrders()]);
      let orders = orders0 || [];
      // اربط الطلبات التي رُفعت من هذا الجهاز قبل التسجيل
      const have = new Set(orders.map((o) => o.code));
      let claimed = 0;
      for (const o of B.my.list()) {
        if (have.has(o.code) || !o.secret || st.claimTried.has(o.code)) continue;
        st.claimTried.add(o.code);
        try {
          await C.claimOrder(o.code, o.secret);
          claimed++;
        } catch (e) {
          if (e.code === "auth") throw e;
        }
      }
      if (claimed) orders = (await C.myOrders()) || [];
      if (seq !== st.seq || !C.isLoggedIn()) return;
      if (user) {
        st.user = user;
        const meta = user.user_metadata || {};
        saveProfile({ name: meta.full_name || "", phone: meta.phone || "", email: user.email || "" });
      }
      st.orders = orders;
      st.error = "";
      syncLocalOrders(orders);
      if (onAccountPage() && st.view === "dash") {
        drawOrders();
        fillProfile();
      }
    } catch (e) {
      if (e && e.code === "auth") return; // حدث الخروج سيعيد رسم الصفحة
      if (seq !== st.seq) return;
      if (!st.orders) st.error = e && e.code === "network" ? T().errors.network : T().loadErr;
      if (onAccountPage() && st.view === "dash") drawOrders();
    }
  }

  function startPoll() {
    stopPoll();
    st.timer = setInterval(() => {
      if (!onAccountPage() || !C.isLoggedIn()) return stopPoll();
      if (document.hidden) return;
      loadData({ silent: true });
    }, 20000);
  }
  function stopPoll() {
    if (st.timer) clearInterval(st.timer);
    st.timer = null;
  }

  /* ======================= المسار ======================= */
  function renderRoute() {
    if (!onAccountPage()) {
      stopPoll();
      return;
    }
    if (!B.enabled()) return renderDisabled();
    if (!C.isLoggedIn()) return renderAuth();
    renderDashboard();
    loadData();
    startPoll();
  }

  /* ======================= الشريط العلوي ونموذج الطلب ======================= */
  function refreshNav() {
    const a = byId("navAccount");
    if (!a) return;
    if (!B.enabled()) {
      a.hidden = true;
      document.querySelectorAll("[data-account-footer]").forEach((el) => ((el.closest("li") || el).hidden = true));
      return;
    }
    const txt = byId("navAccountText");
    if (txt) txt.textContent = C.isLoggedIn() ? T().navIn : T().navOut;
    a.classList.toggle("is-in", C.isLoggedIn());
    document.querySelectorAll("[data-account-footer]").forEach((el) => (el.textContent = T().myAccount));
  }

  function prefillOrderForm() {
    if (!C.isLoggedIn()) return;
    const p = profile();
    const n = byId("clientName");
    const c = byId("clientContact");
    if (!n || !c) return;
    let touched = false;
    if (!n.value && p.name) {
      n.value = p.name;
      touched = true;
    }
    if (!c.value && (p.phone || p.email)) {
      c.value = p.phone || p.email;
      touched = true;
    }
    if (touched) byId("orderForm").dispatchEvent(new Event("input", { bubbles: true }));
  }

  function renderOrderHint() {
    const form = byId("orderForm");
    if (!form || !B.enabled()) return;
    let hint = byId("acOrderHint");
    if (!hint) {
      hint = document.createElement("div");
      hint.id = "acOrderHint";
      hint.className = "ac-order-hint-bar";
      form.prepend(hint);
    }
    const t = T();
    if (C.isLoggedIn()) hint.innerHTML = `<span>${esc(t.hintIn(firstName(profile().name)))}</span>`;
    else hint.innerHTML = `<span>${t.hintOut} <a href="#/account">${t.hintOutLink}</a> ${t.hintOutTail}</span>`;
  }

  function refreshChrome() {
    refreshNav();
    renderOrderHint();
    prefillOrderForm();
  }

  /* ======================= التفاعلات ======================= */
  document.addEventListener("submit", async (e) => {
    const id = e.target && e.target.id;
    if (id === "acAuthForm") {
      e.preventDefault();
      submitAuth();
    } else if (id === "acProfileForm") {
      e.preventDefault();
      const t = T();
      const err = byId("acPfError");
      const ok = byId("acPfOk");
      err.hidden = ok.hidden = true;
      const name = byId("acPfName").value.trim();
      const phone = byId("acPfPhone").value.trim();
      if (name.length < 2) {
        err.textContent = t.errors.name;
        err.hidden = false;
        return;
      }
      if (phone && digitsOf(phone).length < 8) {
        err.textContent = t.errors.phone;
        err.hidden = false;
        return;
      }
      try {
        const user = await C.updateProfile({ full_name: name, phone });
        if (user && user.id) st.user = user;
        saveProfile({ name, phone, email: profile().email });
        ["acPfName", "acPfPhone"].forEach((x) => delete byId(x).dataset.dirty);
        ok.textContent = t.saved;
        ok.hidden = false;
        fillProfile();
        refreshChrome();
      } catch (er) {
        if (er.code === "auth") return;
        err.textContent = authError(er);
        err.hidden = false;
      }
    } else if (id === "acPassForm") {
      e.preventDefault();
      const t = T();
      const err = byId("acPwError");
      const ok = byId("acPwOk");
      err.hidden = ok.hidden = true;
      const a = byId("acPwNew").value;
      const b = byId("acPwRep").value;
      if (a.length < 6) {
        err.textContent = t.errors.weak;
        err.hidden = false;
        return;
      }
      if (a !== b) {
        err.textContent = t.errors.mismatch;
        err.hidden = false;
        return;
      }
      try {
        await C.changePassword(a);
        byId("acPwNew").value = byId("acPwRep").value = "";
        ok.textContent = t.passOk;
        ok.hidden = false;
      } catch (er) {
        if (er.code === "auth") return;
        err.textContent = authError(er);
        err.hidden = false;
      }
    } else if (id === "acClaimForm") {
      e.preventDefault();
      const t = T();
      const err = byId("acClaimError");
      const ok = byId("acClaimOk");
      err.hidden = ok.hidden = true;
      let code = byId("acClCode").value.trim().toUpperCase().replace(/\s+/g, "");
      if (/^[A-Z2-9]{6}$/.test(code)) code = "SAHM-" + code;
      const contact = byId("acClContact").value.trim();
      if (!/^SAHM-[A-Z2-9]{6}$/.test(code) || contact.length < 5) {
        err.textContent = t.claimNo;
        err.hidden = false;
        return;
      }
      try {
        await C.claimOrder(code, contact);
        ok.textContent = t.claimOk;
        ok.hidden = false;
        byId("acClCode").value = byId("acClContact").value = "";
        loadData({ silent: true });
      } catch (er) {
        if (er.code === "auth") return;
        err.textContent = er.code === "already_claimed" ? t.claimTaken : er.code === "not_found" ? t.claimNo : authError(er);
        err.hidden = false;
      }
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target && e.target.id && e.target.id.startsWith("acPf")) e.target.dataset.dirty = "1";
  });

  document.addEventListener("click", (e) => {
    const modeBtn = e.target.closest("[data-ac-mode]");
    if (modeBtn) {
      st.mode = modeBtn.getAttribute("data-ac-mode");
      renderAuth();
      return;
    }
    const eye = e.target.closest("[data-ac-eye]");
    if (eye) {
      const input = byId(eye.getAttribute("data-ac-eye"));
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      eye.textContent = show ? T().hide : T().show;
      return;
    }
    if (e.target.closest("[data-ac-logout]")) {
      // نزيل طلبات الحساب من هذا الجهاز لحماية خصوصيتك على الأجهزة المشتركة (تعود عند الدخول مجدداً)
      (st.orders || []).forEach((o) => B.my.remove(o.code));
      // ننظّف بيانات العميل التي عبّأناها في نموذج الطلب حتى لا يراها من يستخدم الجهاز بعده
      const p = profile();
      [["clientName", p.name], ["clientContact", p.phone], ["clientContact", p.email]].forEach(([id, v]) => {
        const el = byId(id);
        if (el && v && el.value === v) el.value = "";
      });
      st.orders = null;
      st.user = null;
      st.mode = "login";
      st.claimTried = new Set();
      try {
        localStorage.removeItem(PROFILE_KEY);
      } catch (_) {}
      st.manualLogout = true;
      C.logout();
      return;
    }
    if (e.target.closest("[data-ac-retry]")) {
      loadData();
      return;
    }
    if (e.target.closest("[data-ac-new]")) {
      // الانتقال لنموذج الطلب يتم عبر الرابط نفسه؛ التعبئة التلقائية تحدث عند فتح الصفحة
      setTimeout(prefillOrderForm, 60);
    }
  });

  document.addEventListener("sahm:customer-auth", () => {
    refreshChrome();
    if (!onAccountPage()) return;
    // خروج بسبب انتهاء الجلسة (وليس بضغطة الخروج): نُنبّه العميل
    if (!C.isLoggedIn() && !st.manualLogout && st.view === "dash") st.flash = T().sessionEnded;
    st.manualLogout = false;
    st.mode = "login"; // الزيارة التالية لنموذج الدخول تبدأ بتبويب "تسجيل الدخول"
    renderRoute();
  });
  document.addEventListener("sahm:route", () => {
    refreshChrome();
    renderRoute();
  });
  const expectedView = () => (!B.enabled() ? "off" : C.isLoggedIn() ? "dash" : "auth");
  document.addEventListener("sahm:rendered", () => {
    refreshChrome();
    // لا نعيد بناء النماذج (فتضيع كتابة العميل) إلا لو تغيّرت اللغة أو نوع الصفحة المطلوبة
    if (onAccountPage() && (st.view !== expectedView() || st.lang !== lang())) renderRoute();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && onAccountPage() && C.isLoggedIn() && st.view === "dash") loadData({ silent: true });
  });

  window.SAHM_ACCOUNT = { isLoggedIn: C.isLoggedIn, profile };

  refreshChrome();
  renderRoute();
})();
