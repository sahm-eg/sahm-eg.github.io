/* SAHM — لوحة الفريق: مراجعة الطلبات، الموافقة/الرفض، الشات مع العميل، وتغيير الحالة
   (قيد الانتظار ← تمت الموافقة ← قيد التنفيذ ← تم الانتهاء والتسليم). للفريق فقط وبتسجيل دخول. */
(function () {
  const api = window.SAHM_API;
  const B = window.SAHM_BACKEND;
  if (!api || !B) return;

  const byId = (id) => document.getElementById(id);
  const host = () => byId("teamPage");

  const STATUS = {
    pending: "قيد الانتظار",
    approved: "تمت الموافقة",
    in_progress: "قيد التنفيذ",
    delivered: "تم الانتهاء والتسليم",
    rejected: "مرفوض",
    cancelled: "ملغي من العميل",
  };
  const SYS = {
    pending: "رُفع الطلب — قيد الانتظار",
    approved: "تمت الموافقة على الطلب",
    in_progress: "بدأ التنفيذ",
    delivered: "تم الانتهاء والتسليم",
    rejected: "تم رفض الطلب",
    cancelled: "ألغى العميل الطلب",
  };
  const CHAT_OPEN = new Set(["approved", "in_progress", "delivered"]);
  const CANNED = [
    "تم استلام التفاصيل، شكراً لك",
    "محتاجين منك الملفات الأصلية من فضلك",
    "ممكن توضّح هذه النقطة أكثر؟",
    "بدأنا التنفيذ وسنبلغك فور الانتهاء",
    "تم التسليم، يرجى المراجعة وإبلاغنا بأي تعديل",
  ];

  const tm = { orders: [], filter: "all", search: "", openId: null, detail: null, sig: "", msgCount: -1, listTimer: null, detailTimer: null, knownIds: null, busy: false, draft: "" };

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function linkify(s) {
    return esc(s).replace(/(https?:\/\/[^\s<]+)/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
  }
  function fmt(ts) {
    try {
      return new Date(ts).toLocaleString("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });
    } catch (_) {
      return String(ts);
    }
  }
  function ago(ts) {
    const s = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000);
    if (s < 60) return "الآن";
    if (s < 3600) return `منذ ${Math.floor(s / 60)} د`;
    if (s < 86400) return `منذ ${Math.floor(s / 3600)} س`;
    return `منذ ${Math.floor(s / 86400)} يوم`;
  }
  function contactLink(contact) {
    const c = String(contact || "").trim();
    if (c.includes("@")) return { href: `mailto:${c}`, label: "راسل بالبريد" };
    let d = c.replace(/[٠-٩]/g, (x) => String("٠١٢٣٤٥٦٧٨٩".indexOf(x))).replace(/\D/g, "");
    if (/^01\d{9}$/.test(d)) d = "20" + d.slice(1);
    return d.length >= 8 ? { href: `https://wa.me/${d}`, label: "افتح واتساب" } : null;
  }
  function errMsg(e) {
    const c = e && e.code;
    if (c === "network") return "تعذّر الاتصال. تأكد من الإنترنت.";
    if (c === "forbidden") return "صلاحيات هذا الحساب لا تسمح بهذا (عرض أو إدارة الطلبات). اطلب من المالك تعديل صلاحياتك.";
    if (c === "invalid_transition") return "لا يمكن نقل الطلب لهذه الحالة الآن. حدّث الصفحة.";
    if (c === "chat_locked") return "الشات مغلق لهذه الحالة.";
    if (/Invalid login/i.test(c || "")) return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    if (/Email not confirmed/i.test(c || "")) return "البريد غير مؤكد في Supabase. فعّل الحساب من لوحة Supabase.";
    return "حدث خطأ: " + (c || "غير معروف");
  }
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.55);
    } catch (_) {}
  }
  function toast(text) {
    let el = byId("tmToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "tmToast";
      el.className = "tm-toast";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("show"), 4500);
  }

  const onTeamPage = () => window.SAHM_ROUTER && window.SAHM_ROUTER.parseHash().page === "team";

  function stopTimers() {
    clearInterval(tm.listTimer);
    clearInterval(tm.detailTimer);
    tm.listTimer = tm.detailTimer = null;
  }

  /* ---------- تسجيل الدخول ---------- */
  function renderLogin(error) {
    stopTimers();
    tm.knownIds = null;
    tm.openId = null;
    tm.detail = null;
    const h = host();
    if (!B.enabled()) {
      h.innerHTML = `<div class="container tk-narrow" dir="rtl"><div class="tk-card tk-empty"><h3>النظام غير مفعّل بعد</h3><p>اربط الموقع بقاعدة البيانات أولاً (ملف config.js) ثم ادخل من هنا.</p></div></div>`;
      return;
    }
    h.innerHTML = `<div class="container tk-narrow" dir="rtl">
      <div class="section-head"><span class="section-eyebrow">للفريق فقط</span><h2 class="section-title">لوحة الطلبات</h2><p class="section-subtitle">سجّل دخولك لمراجعة الطلبات والموافقة عليها ومحادثة العملاء.</p></div>
      <form class="tk-card tk-lookup" id="tmLoginForm" novalidate>
        <div class="form-group"><label for="tmEmail">البريد الإلكتروني</label><input id="tmEmail" type="email" dir="ltr" autocomplete="username" /></div>
        <div class="form-group"><label for="tmPass">كلمة المرور</label><input id="tmPass" type="password" dir="ltr" autocomplete="current-password" /></div>
        <div class="form-error" id="tmLoginError" role="alert" ${error ? "" : "hidden"}>${esc(error || "")}</div>
        <button type="submit" class="btn btn-primary btn-lg btn-block btn-shine" id="tmLoginBtn">دخول</button>
      </form>
    </div>`;
  }

  /* ---------- اللوحة ---------- */
  function renderDashboard() {
    const s = B.team.session();
    host().innerHTML = `<div class="container tm-wrap" dir="rtl">
      <header class="tm-top">
        <div><h1>لوحة الطلبات</h1><p class="tm-sub">${esc(s ? s.email : "")}</p></div>
        <div class="tm-top-actions">
          ${"Notification" in window && Notification.permission === "default" ? '<button type="button" class="btn btn-ghost btn-sm" data-tm-notify>فعّل التنبيهات</button>' : ""}
          <button type="button" class="btn btn-ghost btn-sm" data-tm-refresh>تحديث</button>
          <button type="button" class="btn btn-ghost btn-sm" data-tm-logout>خروج</button>
        </div>
      </header>
      <div class="tm-stats" id="tmStats"></div>
      <div class="tm-layout">
        <aside class="tm-list-wrap">
          <div class="tm-filters" id="tmFilters"></div>
          <input type="search" id="tmSearch" class="tm-search" placeholder="ابحث بالكود أو الاسم أو الخدمة…" />
          <ul class="tm-list" id="tmList"></ul>
        </aside>
        <section class="tm-detail" id="tmDetail"><div class="tk-card tk-empty"><p>اختر طلباً من القائمة لعرضه.</p></div></section>
      </div>
    </div>`;
    renderList();
    if (tm.openId) openOrder(tm.openId, true);
  }

  function counts() {
    const c = { all: tm.orders.length, pending: 0, approved: 0, in_progress: 0, delivered: 0, rejected: 0, cancelled: 0 };
    tm.orders.forEach((o) => (c[o.status] = (c[o.status] || 0) + 1));
    return c;
  }

  function renderList() {
    const stats = byId("tmStats");
    if (!stats) return;
    const c = counts();
    stats.innerHTML = [
      ["pending", "بانتظار موافقتك"],
      ["approved", "تمت الموافقة · نناقش"],
      ["in_progress", "قيد التنفيذ"],
      ["delivered", "تم التسليم"],
    ]
      .map(([k, l]) => `<button type="button" class="tm-stat st-${k} ${tm.filter === k ? "on" : ""}" data-tm-filter="${k}"><strong>${c[k]}</strong><span>${l}</span></button>`)
      .join("");
    byId("tmFilters").innerHTML = [
      ["all", "الكل"],
      ["pending", "قيد الانتظار"],
      ["approved", "موافق عليها"],
      ["in_progress", "قيد التنفيذ"],
      ["delivered", "مُسلّمة"],
      ["rejected", "مرفوضة"],
      ["cancelled", "ملغاة"],
    ]
      .map(([k, l]) => `<button type="button" class="tm-filter ${tm.filter === k ? "on" : ""}" data-tm-filter="${k}">${l} <em>${c[k] || 0}</em></button>`)
      .join("");

    const q = tm.search.trim().toLowerCase();
    const rows = tm.orders.filter((o) => (tm.filter === "all" || o.status === tm.filter) && (!q || `${o.code} ${o.client_name} ${o.service}`.toLowerCase().includes(q)));
    byId("tmList").innerHTML = rows.length
      ? rows
          .map(
            (o) => `<li><button type="button" class="tm-item ${tm.openId === o.id ? "on" : ""}" data-tm-open="${esc(o.id)}">
              <span class="tm-item-top"><strong dir="ltr">${esc(o.code)}</strong>${o.unread ? '<i class="tm-dot" title="رسالة جديدة"></i>' : ""}<span class="tk-chip st-${o.status}">${STATUS[o.status]}</span></span>
              <span class="tm-item-name">${esc(o.client_name)} · ${esc(o.service)}</span>
              <span class="tm-item-time">${ago(o.created_at)}${o.msg_count ? ` · 💬 ${o.msg_count}` : ""}</span>
            </button></li>`
          )
          .join("")
      : '<li class="tm-none">لا توجد طلبات هنا.</li>';
    const search = byId("tmSearch");
    if (search && search.value !== tm.search) search.value = tm.search;
  }

  async function loadList(first) {
    try {
      const rows = await B.team.listOrders();
      if (!onTeamPage()) return;
      const prevIds = tm.knownIds;
      tm.orders = rows || [];
      tm.knownIds = new Set(tm.orders.map((o) => o.id));
      if (prevIds) {
        const fresh = tm.orders.filter((o) => !prevIds.has(o.id) && o.status === "pending");
        if (fresh.length) {
          beep();
          toast(`طلب جديد: ${fresh[0].client_name} — ${fresh[0].service}`);
          try {
            if ("Notification" in window && Notification.permission === "granted" && document.hidden) new Notification("SAHM", { body: `طلب جديد من ${fresh[0].client_name}` });
          } catch (_) {}
        }
      }
      renderList();
    } catch (e) {
      handleAuthError(e, first);
    }
  }

  function handleAuthError(e, first) {
    if (e && (e.code === "auth" || e.code === "forbidden")) {
      B.team.logout();
      renderLogin(e.code === "forbidden" ? errMsg(e) : "انتهت الجلسة، سجّل الدخول من جديد.");
    } else if (first) {
      host().insertAdjacentHTML("afterbegin", `<div class="container"><div class="form-error">${esc(errMsg(e))}</div></div>`);
    }
  }

  /* ---------- تفاصيل الطلب ---------- */
  async function openOrder(id, silent) {
    tm.openId = id;
    tm.sig = "";
    tm.msgCount = -1;
    clearInterval(tm.detailTimer);
    renderList();
    const d = byId("tmDetail");
    if (!silent && d) d.innerHTML = '<div class="tk-card tk-empty"><div class="tk-spinner"></div></div>';
    try {
      const data = await B.team.getOrder(id);
      if (tm.openId !== id || !onTeamPage()) return;
      tm.detail = data;
      buildDetail();
      applyDetail(true);
      tm.detailTimer = setInterval(async () => {
        if (!onTeamPage() || !tm.openId) return clearInterval(tm.detailTimer);
        if (document.hidden) return;
        try {
          const fresh = await B.team.getOrder(tm.openId);
          if (fresh && fresh.order.id === tm.openId) {
            tm.detail = fresh;
            applyDetail(false);
          }
        } catch (e) {
          handleAuthError(e, false);
        }
      }, 4000);
    } catch (e) {
      handleAuthError(e, true);
      if (d) d.innerHTML = `<div class="tk-card tk-empty"><p>${esc(errMsg(e))}</p></div>`;
    }
  }

  function buildDetail() {
    const input = byId("tmInput");
    if (input) tm.draft = input.value;
    byId("tmDetail").innerHTML = `<div class="tm-detail-inner">
      <div id="tmHead"></div>
      <div class="tm-detail-grid">
        <div class="tm-col">
          <div id="tmInfo"></div>
          <div id="tmActions"></div>
        </div>
        <section class="tk-card tk-chat tm-chat">
          <div class="tk-chat-head"><h3>شات الطلب</h3><span class="tk-live"><i></i>مباشر</span></div>
          <div class="tk-log" id="tmLog"></div>
          <div class="tk-locked" id="tmLocked">الشات يُفتح بعد الموافقة على الطلب.</div>
          <div class="tk-chips" id="tmChips">${CANNED.map((c) => `<button type="button" class="tk-chip-btn" data-tm-fill="${esc(c)}">${esc(c)}</button>`).join("")}</div>
          <form class="tk-form" id="tmForm"><textarea id="tmInput" rows="1" maxlength="2000" placeholder="اكتب ردّك للعميل…"></textarea><button type="submit" class="btn btn-primary" id="tmSend">إرسال</button></form>
          <div class="form-error" id="tmChatError" role="alert" hidden></div>
        </section>
      </div>
    </div>`;
    byId("tmInput").value = tm.draft || "";
  }

  function infoHtml(o) {
    const cl = contactLink(o.contact);
    const row = (k, v) => (v ? `<div class="tk-row"><dt>${k}</dt><dd>${v}</dd></div>` : "");
    return `<section class="tk-card tk-info"><h3>بيانات العميل والطلب</h3><dl>
      ${row("الاسم", esc(o.client_name))}
      ${row("التواصل", `<span dir="ltr">${esc(o.contact)}</span>${cl ? ` · <a href="${esc(cl.href)}" target="_blank" rel="noopener">${cl.label}</a>` : ""}`)}
      ${row("الخدمة", esc(o.service))}
      ${row("الموعد المطلوب", esc(o.timeline))}
      ${row("تاريخ الطلب", esc(fmt(o.created_at)))}
      ${row("التفاصيل", `<span class="tk-pre">${linkify(o.details)}</span>`)}
      ${row("رابط الملفات", o.links ? linkify(o.links) : "")}
      ${row("تقييم العميل", o.rating ? `<span class="tk-stars">${"★".repeat(o.rating)}${"☆".repeat(5 - o.rating)}</span>${o.review ? " — " + esc(o.review) : ""}` : "")}
    </dl></section>`;
  }

  function actionsHtml(o) {
    const field = (id, label, value, tag) =>
      tag === "textarea"
        ? `<div class="form-group"><label for="${id}">${label}</label><textarea id="${id}" rows="2">${esc(value || "")}</textarea></div>`
        : `<div class="form-group"><label for="${id}">${label}</label><input id="${id}" type="text" value="${esc(value || "")}" /></div>`;
    let inner = "";
    if (o.status === "pending") {
      inner = `<p class="tm-hint">راجع تفاصيل الطلب، ثم وافق عليه لفتح الشات مع العميل، أو ارفضه مع ذكر السبب.</p>
        ${field("tmQuote", "السعر المتفق عليه (اختياري)", o.quote)}
        ${field("tmDue", "موعد التسليم المتوقع (اختياري)", o.due)}
        ${field("tmNote", "ملاحظة تظهر للعميل", o.team_note, "textarea")}
        <div class="tm-btns"><button type="button" class="btn btn-primary" data-tm-status="approved">✓ الموافقة على الطلب</button><button type="button" class="btn btn-ghost tk-danger" data-tm-status="rejected">✗ رفض الطلب</button></div>`;
    } else if (o.status === "approved") {
      inner = `<p class="tm-hint">ناقش التفاصيل مع العميل في الشات، وحدّد السعر والموعد، ثم ابدأ التنفيذ.</p>
        ${field("tmQuote", "السعر المتفق عليه", o.quote)}
        ${field("tmDue", "موعد التسليم المتوقع", o.due)}
        ${field("tmNote", "ملاحظة تظهر للعميل", o.team_note, "textarea")}
        <div class="tm-btns"><button type="button" class="btn btn-primary" data-tm-status="in_progress">▶ بدء التنفيذ (قيد التنفيذ)</button><button type="button" class="btn btn-ghost tk-danger" data-tm-status="rejected">✗ رفض</button></div>`;
    } else if (o.status === "in_progress") {
      inner = `<p class="tm-hint">عند الانتهاء ضع رابط التسليم أو ملاحظات التسليم للعميل ثم اضغط تم الانتهاء.</p>
        ${field("tmDue", "موعد التسليم المتوقع", o.due)}
        ${field("tmDelivery", "رابط/ملاحظات التسليم (تظهر للعميل)", o.delivery_note, "textarea")}
        <div class="tm-btns"><button type="button" class="btn btn-primary" data-tm-status="delivered">✔ تم الانتهاء والتسليم</button></div>`;
    } else if (o.status === "delivered") {
      inner = `<p class="tm-hint ok">تم الانتهاء والتسليم${o.delivered_at ? " في " + esc(fmt(o.delivered_at)) : ""}.</p>${o.delivery_note ? `<div class="tk-note"><span>ما أُرسل للعميل</span><p>${linkify(o.delivery_note)}</p></div>` : ""}`;
    } else if (o.status === "rejected") {
      inner = `<p class="tm-hint">تم رفض هذا الطلب.</p>${o.team_note ? `<div class="tk-note"><span>السبب</span><p>${linkify(o.team_note)}</p></div>` : ""}<div class="tm-btns"><button type="button" class="btn btn-ghost" data-tm-status="pending">إعادة فتح الطلب (قيد الانتظار)</button></div>`;
    } else {
      inner = `<p class="tm-hint">ألغى العميل هذا الطلب.</p>`;
    }
    return `<section class="tk-card tm-actions"><h3>إجراءات الفريق</h3>${inner}<div class="form-error" id="tmActionError" role="alert" hidden></div></section>`;
  }

  function applyDetail(force) {
    const data = tm.detail;
    if (!data || !byId("tmHead")) return;
    const o = data.order;
    const sig = JSON.stringify(o);
    if (force || sig !== tm.sig) {
      byId("tmHead").innerHTML = `<header class="tk-head"><div class="tk-head-main"><span class="tk-code" dir="ltr">${esc(o.code)}</span><h1>${esc(o.service)}</h1><span class="tk-chip big st-${o.status}">${STATUS[o.status]}</span></div></header>`;
      byId("tmInfo").innerHTML = infoHtml(o);
      const active = document.activeElement;
      const editing = active && byId("tmActions") && byId("tmActions").contains(active);
      if (force || !editing) byId("tmActions").innerHTML = actionsHtml(o);
      tm.sig = sig;
    }
    const open = CHAT_OPEN.has(o.status);
    byId("tmLocked").hidden = open;
    byId("tmForm").hidden = !open;
    byId("tmChips").hidden = !open;
    if (force || data.messages.length !== tm.msgCount) {
      const log = byId("tmLog");
      const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
      log.innerHTML = data.messages
        .map((m) =>
          m.sender === "system"
            ? `<div class="tk-sys"><span>${esc(SYS[String(m.body).replace("status:", "")] || m.body)}</span><time>${esc(fmt(m.created_at))}</time></div>`
            : `<div class="tk-msg ${m.sender === "team" ? "me" : "team"}"><div class="tk-bubble">${linkify(m.body)}</div><div class="tk-meta">${m.sender === "team" ? "الفريق" : esc(o.client_name)} · ${esc(fmt(m.created_at))}</div></div>`
        )
        .join("");
      if (near || tm.msgCount === -1) log.scrollTop = log.scrollHeight;
      tm.msgCount = data.messages.length;
    }
    // انعكاس الحالة على القائمة
    const row = tm.orders.find((x) => x.id === o.id);
    if (row && (row.status !== o.status || row.unread)) {
      row.status = o.status;
      row.unread = false;
      renderList();
    }
  }

  async function changeStatus(status) {
    if (tm.busy || !tm.detail) return;
    const o = tm.detail.order;
    const errEl = byId("tmActionError");
    errEl.hidden = true;
    const val = (id) => (byId(id) ? byId(id).value.trim() : undefined);
    const extra = {};
    if (val("tmQuote") !== undefined) extra.quote = val("tmQuote");
    if (val("tmDue") !== undefined) extra.due = val("tmDue");
    if (val("tmNote") !== undefined) extra.note = val("tmNote");
    if (val("tmDelivery") !== undefined) extra.delivery = val("tmDelivery");
    if (status === "rejected") {
      if (!extra.note) {
        errEl.textContent = "اكتب سبب الرفض في خانة الملاحظة ليظهر للعميل.";
        errEl.hidden = false;
        return;
      }
      if (!confirm("رفض هذا الطلب؟ سيظهر السبب للعميل.")) return;
    }
    if (status === "delivered" && !confirm("تأكيد: تم الانتهاء وتسليم المشروع للعميل؟")) return;
    tm.busy = true;
    try {
      await B.team.setStatus(o.id, status, extra);
      const fresh = await B.team.getOrder(o.id);
      tm.detail = fresh;
      applyDetail(true);
      loadList(false);
    } catch (e) {
      errEl.textContent = errMsg(e);
      errEl.hidden = false;
    } finally {
      tm.busy = false;
    }
  }

  async function sendReply() {
    if (tm.busy || !tm.detail) return;
    const input = byId("tmInput");
    const body = input.value.trim();
    const errEl = byId("tmChatError");
    errEl.hidden = true;
    if (!body) return;
    tm.busy = true;
    byId("tmSend").disabled = true;
    try {
      await B.team.sendMessage(tm.detail.order.id, body);
      input.value = "";
      tm.draft = "";
      input.style.height = "";
      tm.detail = await B.team.getOrder(tm.detail.order.id);
      applyDetail(false);
      const log = byId("tmLog");
      if (log) log.scrollTop = log.scrollHeight;
    } catch (e) {
      errEl.textContent = errMsg(e);
      errEl.hidden = false;
    } finally {
      tm.busy = false;
      const s = byId("tmSend");
      if (s) s.disabled = false;
    }
  }

  /* ---------- أحداث ---------- */
  document.addEventListener("submit", async (e) => {
    if (e.target.id === "tmLoginForm") {
      e.preventDefault();
      const email = byId("tmEmail").value.trim();
      const pass = byId("tmPass").value;
      const errEl = byId("tmLoginError");
      errEl.hidden = true;
      if (!email || !pass) {
        errEl.textContent = "أدخل البريد وكلمة المرور.";
        errEl.hidden = false;
        return;
      }
      const btn = byId("tmLoginBtn");
      btn.disabled = true;
      btn.textContent = "جارٍ الدخول…";
      try {
        await B.team.login(email, pass);
        byId("tmPass").value = "";
        start();
      } catch (err) {
        errEl.textContent = errMsg(err);
        errEl.hidden = false;
        btn.disabled = false;
        btn.textContent = "دخول";
      }
    }
    if (e.target.id === "tmForm") {
      e.preventDefault();
      sendReply();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target && e.target.id === "tmInput" && e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      sendReply();
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "tmSearch") {
      tm.search = e.target.value;
      renderList();
    }
    if (e.target && e.target.id === "tmInput") {
      e.target.style.height = "auto";
      e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
    }
  });

  document.addEventListener("click", async (e) => {
    const f = e.target.closest("[data-tm-filter]");
    if (f) {
      tm.filter = f.getAttribute("data-tm-filter");
      renderList();
      return;
    }
    const open = e.target.closest("[data-tm-open]");
    if (open) {
      openOrder(open.getAttribute("data-tm-open"));
      if (window.innerWidth < 992) byId("tmDetail").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const st = e.target.closest("[data-tm-status]");
    if (st) return changeStatus(st.getAttribute("data-tm-status"));
    const fill = e.target.closest("[data-tm-fill]");
    if (fill) {
      const input = byId("tmInput");
      input.value = fill.getAttribute("data-tm-fill");
      input.focus();
      return;
    }
    if (e.target.closest("[data-tm-logout]")) {
      B.team.logout();
      renderLogin();
      return;
    }
    if (e.target.closest("[data-tm-refresh]")) {
      loadList(false);
      if (tm.openId) openOrder(tm.openId, true);
      return;
    }
    if (e.target.closest("[data-tm-notify]")) {
      try {
        await Notification.requestPermission();
      } catch (_) {}
      renderDashboard();
    }
  });

  /* ---------- بدء/إيقاف ---------- */
  function start() {
    renderDashboard();
    loadList(true);
    clearInterval(tm.listTimer);
    tm.listTimer = setInterval(() => {
      if (!onTeamPage()) return stopTimers();
      if (!document.hidden) loadList(false);
    }, 8000);
  }

  function renderRoute() {
    if (!onTeamPage()) {
      stopTimers();
      return;
    }
    if (!B.enabled()) return renderLogin();
    if (B.team.isLoggedIn()) start();
    else renderLogin();
  }

  document.addEventListener("sahm:route", renderRoute);
  document.addEventListener("sahm:rendered", () => {
    // تبديل لغة الموقع لا يغيّر لوحة الفريق (عربية دائماً)، فلا نعيد بناءها
    if (onTeamPage() && !byId("tmStats") && !byId("tmLoginForm")) renderRoute();
  });
  renderRoute();
})();
