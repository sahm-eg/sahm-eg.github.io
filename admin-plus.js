/* SAHM — إضافات لوحة الأدمن (نظرة عامة ذكية، الطلبات، العملاء، الأسعار السريعة، الأدوات)
   كل البيانات مأخوذة من دوال الطلبات الموجودة أصلاً (team_list_orders) — لا حاجة لتعديل قاعدة البيانات.
   يُحمَّل قبل admin.js ويستدعيه admin.js بـ SAHM_ADMIN_PLUS.create(ctx). */
(function () {
  const DAY = 86400000;
  const STATUS = {
    pending: "قيد الانتظار",
    approved: "تمت الموافقة",
    in_progress: "قيد التنفيذ",
    delivered: "تم التسليم",
    rejected: "مرفوض",
    cancelled: "ملغي من العميل",
  };
  const ST_COLOR = {
    pending: "#f59e0b",
    approved: "#38bdf8",
    in_progress: "#818cf8",
    delivered: "#22c55e",
    rejected: "#ef4444",
    cancelled: "#64748b",
  };
  const AVAIL_DEFAULTS = {
    busy: { ar: "ضغط عمل حالياً — الرد قد يتأخر قليلاً", en: "High workload — replies may take a little longer" },
    closed: { ar: "استلام المشاريع متوقف مؤقتاً — نعود قريباً", en: "Not taking new projects right now — back soon" },
  };
  const SITE_URL = "https://sahm-eg.github.io/";
  const PROJECT_REF = "dsdufadutqetibvodrts";

  function create(ctx) {
    const { S, esc, icon, toast, render, textOr, B, can, canTab } = ctx;
    const P = { flt: "all", q: "", svc: "", cq: "", poll: null, known: null, notified: false, members: null, tmEdit: null, tmErr: "", tmLoading: false };

    /* ---------------- أدوات ---------------- */
    const num = (n) => Number(n || 0).toLocaleString("en-US");
    const ts = (x) => (x ? new Date(x).getTime() : 0);
    function ago(x) {
      const m = Math.max(0, Math.round((Date.now() - ts(x)) / 60000));
      if (m < 1) return "الآن";
      if (m < 60) return `منذ ${m} دقيقة`;
      const h = Math.round(m / 60);
      if (h < 48) return `منذ ${h} ساعة`;
      return `منذ ${Math.round(h / 24)} يوم`;
    }
    const dshort = (x) => (x ? new Date(x).toLocaleDateString("ar-EG", { day: "numeric", month: "short" }) : "—");
    const avg = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
    const hoursTxt = (h) => (h == null ? "—" : h < 1 ? `${Math.round(h * 60)} دقيقة` : h < 48 ? `${h.toFixed(1)} ساعة` : `${(h / 24).toFixed(1)} يوم`);
    const stars = (r) => (r ? "★".repeat(r) + "☆".repeat(5 - r) : "");
    const digitsOnly = (s) => String(s || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d]/g, "");
    function waLink(contact) {
      if (!contact || String(contact).includes("@")) return "";
      let d = digitsOnly(contact);
      if (d.startsWith("00")) d = d.slice(2);
      else if (d.startsWith("0") && d.length === 11) d = "20" + d.slice(1);
      return d.length >= 8 ? `https://wa.me/${d}` : "";
    }
    const contactKey = (c) => (String(c || "").includes("@") ? String(c).trim().toLowerCase() : digitsOnly(c));
    const contactLink = (c) => {
      const w = waLink(c);
      if (w) return { href: w, label: "واتساب" };
      if (String(c || "").includes("@")) return { href: "mailto:" + String(c).trim(), label: "إيميل" };
      return null;
    };

    function csvDownload(name, rows) {
      const cell = (v) => {
        let s = v == null ? "" : String(v);
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // حماية من حقن الصيغ في Excel
        return '"' + s.replace(/"/g, '""') + '"';
      };
      const text = "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
      a.download = name + "-" + new Date().toISOString().slice(0, 10) + ".csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }

    /* ---------------- حسابات الطلبات ---------------- */
    function metrics(list) {
      const o = list || [];
      const by = {};
      Object.keys(STATUS).forEach((k) => (by[k] = 0));
      o.forEach((x) => (by[x.status] = (by[x.status] || 0) + 1));
      const now = Date.now();
      const last30 = o.filter((x) => now - ts(x.created_at) < 30 * DAY).length;
      const prev30 = o.filter((x) => now - ts(x.created_at) >= 30 * DAY && now - ts(x.created_at) < 60 * DAY).length;
      const resp = o.filter((x) => x.approved_at).map((x) => (ts(x.approved_at) - ts(x.created_at)) / 3600000).filter((h) => h >= 0);
      const deliv = o
        .filter((x) => x.delivered_at && (x.started_at || x.approved_at))
        .map((x) => (ts(x.delivered_at) - ts(x.started_at || x.approved_at)) / 3600000)
        .filter((h) => h >= 0);
      const rated = o.filter((x) => x.rating);
      const overdue = o.filter((x) => x.status === "pending" && now - ts(x.created_at) > DAY);
      const unread = o.filter((x) => x.unread);
      // آخر 14 يوماً
      const days = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(now - i * DAY);
        d.setHours(0, 0, 0, 0);
        days.push({ t: d.getTime(), n: 0, label: d.getDate() });
      }
      o.forEach((x) => {
        const d = new Date(x.created_at);
        d.setHours(0, 0, 0, 0);
        const slot = days.find((s) => s.t === d.getTime());
        if (slot) slot.n++;
      });
      const svc = {};
      o.forEach((x) => (svc[x.service] = (svc[x.service] || 0) + 1));
      const topSvc = Object.entries(svc).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const cust = {};
      o.forEach((x) => {
        const k = contactKey(x.contact) || x.id;
        (cust[k] = cust[k] || []).push(x);
      });
      const repeat = Object.values(cust).filter((g) => g.length > 1).length;
      return {
        total: o.length,
        by,
        last30,
        prev30,
        resp: avg(resp),
        deliv: avg(deliv),
        rating: avg(rated.map((x) => x.rating)),
        ratedN: rated.length,
        overdue,
        unread,
        days,
        topSvc,
        customers: Object.keys(cust).length,
        repeat,
      };
    }

    /* ---------------- مكوّنات ---------------- */
    const chip = (st) => `<span class="px-chip" style="--c:${ST_COLOR[st] || "#64748b"}">${esc(STATUS[st] || st)}</span>`;

    function orderCard(o) {
      const cl = contactLink(o.contact);
      const late = o.status === "pending" && Date.now() - ts(o.created_at) > DAY;
      const bits = [
        ago(o.created_at),
        esc(o.contact || ""),
        o.quote ? "عرض السعر: " + esc(o.quote) : "",
        o.due ? "التسليم: " + esc(o.due) : "",
        o.rating ? `<span class="px-stars">${stars(o.rating)}</span>` : "",
      ].filter(Boolean);
      return `<div class="px-ord ${o.unread ? "has-unread" : ""}">
        <div class="px-ord-main">
          <div class="px-ord-top"><b dir="ltr" class="px-code">${esc(o.code)}</b>${chip(o.status)}
            ${o.unread ? '<span class="px-flag new">رسالة جديدة</span>' : ""}${late ? '<span class="px-flag late">تأخر أكثر من 24 ساعة</span>' : ""}</div>
          <div class="px-ord-svc"><b>${esc(o.service)}</b> — ${esc(o.client_name)}</div>
          <div class="px-meta">${bits.join(" · ")}</div>
          ${o.details ? `<div class="px-snip">${esc(String(o.details).slice(0, 140))}${String(o.details).length > 140 ? "…" : ""}</div>` : ""}
          ${o.review ? `<div class="px-snip review">“${esc(String(o.review).slice(0, 160))}”</div>` : ""}
        </div>
        <div class="px-ord-act">
          <a class="btn btn-sm btn-primary" href="index.html#/team" target="_blank" rel="noopener">فتح وإدارة</a>
          ${cl ? `<a class="btn btn-sm" href="${esc(cl.href)}" target="_blank" rel="noopener">${cl.label}</a>` : ""}
          <button class="btn btn-sm btn-ghost" data-px="copy" data-v="${esc(o.code)}">نسخ الكود</button>
        </div></div>`;
    }

    const kpi = (v, label, sub, tone) =>
      `<div class="px-kpi ${tone || ""}"><b>${v}</b><span>${label}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;

    function barsHtml(m) {
      const max = Math.max(1, ...m.days.map((d) => d.n));
      return `<div class="px-bars" dir="ltr">${m.days
        .map((d) => `<div class="px-bar" title="${d.n} طلب"><i style="height:${Math.round((d.n / max) * 100)}%"></i><em>${d.n || ""}</em><span>${d.label}</span></div>`)
        .join("")}</div>`;
    }
    function svcBars(m) {
      if (!m.topSvc.length) return '<p class="hint">لا توجد طلبات بعد.</p>';
      const max = m.topSvc[0][1];
      return m.topSvc
        .map(([n, c]) => `<div class="px-hbar"><span class="t">${esc(n)}</span><span class="b"><i style="width:${Math.round((c / max) * 100)}%"></i></span><b>${c}</b></div>`)
        .join("");
    }
    function statusStack(m) {
      if (!m.total) return "";
      const seg = Object.keys(STATUS)
        .filter((k) => m.by[k])
        .map((k) => `<i style="flex:${m.by[k]};background:${ST_COLOR[k]}" title="${STATUS[k]}: ${m.by[k]}"></i>`)
        .join("");
      const leg = Object.keys(STATUS)
        .filter((k) => m.by[k])
        .map((k) => `<span><u style="background:${ST_COLOR[k]}"></u>${STATUS[k]} <b>${m.by[k]}</b></span>`)
        .join("");
      return `<div class="px-stack">${seg}</div><div class="px-legend">${leg}</div>`;
    }

    /* ---------------- قائمة الجاهزية ---------------- */
    function checklist() {
      const D = S.D;
      const items = [];
      const add = (ok, text, tab, tip) => items.push({ ok, text, tab, tip });
      const wa = digitsOnly(D.config.whatsappNumber);
      add(wa.length >= 8, "رقم الواتساب مضبوط", "contact", "زر الواتساب والتواصل المباشر يعتمدان عليه.");
      add(Boolean(D.config.email.trim()), "البريد الإلكتروني ظاهر للعملاء", "contact", "ضع بريدك ليتواصل معك من يفضّل الإيميل.");
      add(Boolean(D.config.instagram.trim() && D.config.facebook.trim()), "روابط إنستجرام وفيسبوك مضبوطة", "contact", "الحسابات الاجتماعية تزيد ثقة العميل الجديد.");
      const vis = D.services.filter((s) => !s.hidden);
      const noEn = vis.filter((s) => !String(s.en.title || "").trim() || !String(s.en.summary || "").trim());
      add(!noEn.length, noEn.length ? `${noEn.length} خدمة بدون ترجمة إنجليزية كاملة` : "كل الخدمات مترجمة للإنجليزية", "services", noEn.length ? "العميل الأجنبي سيرى النص العربي مكانها." : "");
      const vague = vis.filter((s) => {
        const p = textOr(s.ar.priceHint, s.en.priceHint);
        return !p || /حسب|custom/i.test(p);
      });
      add(!vague.length, vague.length ? `${vague.length} خدمة سعرها "حسب المتطلبات"` : "كل الخدمات لها سعر مبدئي", "prices", vague.length ? "السعر المبدئي يرفع نسبة الطلبات. عدّلها بسرعة من تبويب الأسعار." : "");
      const wk = D.portfolio.items.filter((p) => !p.hidden).length;
      add(wk >= 3, `معرض الأعمال: ${wk} عمل ظاهر`, "portfolio", wk >= 3 ? "" : "الأعمال السابقة أقوى دليل للعميل. أضف 3 على الأقل.");
      add(D.faq.items.length >= 5, `الأسئلة الشائعة: ${D.faq.items.length} سؤال`, "faq", D.faq.items.length >= 5 ? "" : "كل سؤال تجيب عنه يوفر عليك رسالة.");
      const md = (D.meta.ar.description || "").length;
      add(md >= 50 && md <= 170, "وصف الموقع لمحركات البحث مناسب الطول", "home", md ? "الأفضل بين 50 و160 حرفاً." : "اكتب وصفاً يظهر في نتائج جوجل.");
      return items;
    }

    /* ---------------- نظرة عامة ---------------- */
    function viewDash() {
      const D = S.D;
      const seeOrders = can("orders_view");
      const seeContent = can("content");
      const o = seeOrders ? S.orders : null;
      const m = o ? metrics(o) : null;
      const hour = new Date().getHours();
      const greet = hour < 12 ? "صباح الخير" : hour < 18 ? "مساء الخير" : "مساء النور";
      const vis = D.services.filter((s) => !s.hidden).length;
      const alerts = [];
      if (m) {
        if (m.overdue.length) alerts.push(["late", `${m.overdue.length} طلب ينتظر ردك من أكثر من 24 ساعة`, "orders", "pending", "الموقع يعد العميل بالرد خلال 24 ساعة."]);
        if (m.by.pending && !m.overdue.length) alerts.push(["warn", `${m.by.pending} طلب جديد ينتظر موافقتك`, "orders", "pending"]);
        if (m.unread.length) alerts.push(["warn", `${m.unread.length} طلب فيه رسالة جديدة من العميل`, "orders", "all"]);
      }
      if (S.dirty) alerts.push(["info", "عندك تعديلات لم تُنشر بعد — اضغط «نشر التغييرات» لتظهر للزوار.", null]);
      const alertHtml = alerts.length
        ? alerts
            .map(
              (a) => `<div class="px-alert ${a[0]}"><span>${esc(a[1])}${a[4] ? `<small>${esc(a[4])}</small>` : ""}</span>${a[2] ? `<button class="btn btn-sm" data-px="go" data-tab="${a[2]}" data-flt="${a[3] || "all"}">عرض</button>` : ""}</div>`
            )
            .join("")
        : seeOrders
        ? `<div class="px-alert ok"><span>كل شيء تمام ✓ لا توجد طلبات معلّقة ولا رسائل جديدة.</span></div>`
        : "";

      const kp = !seeOrders
        ? ""
        : m
        ? [
            kpi(m.by.pending, "قيد الانتظار", m.overdue.length ? `${m.overdue.length} متأخر` : "", m.by.pending ? "warn" : ""),
            kpi(m.by.approved + m.by.in_progress, "قيد التنفيذ", `${m.by.approved} موافق عليها`),
            kpi(m.by.delivered, "تم تسليمها", m.total ? `${Math.round((m.by.delivered / m.total) * 100)}٪ من كل الطلبات` : ""),
            kpi(m.last30, "طلبات آخر 30 يوماً", m.prev30 ? (m.last30 >= m.prev30 ? "▲ " : "▼ ") + `مقابل ${m.prev30} قبلها` : ""),
            kpi(hoursTxt(m.resp), "متوسط وقت الموافقة", m.resp == null ? "" : m.resp <= 24 ? "ضمن وعد الـ24 ساعة" : "أكبر من وعد الـ24 ساعة", m.resp != null && m.resp > 24 ? "warn" : ""),
            kpi(m.rating == null ? "—" : m.rating.toFixed(1) + " ★", "تقييم العملاء", m.ratedN ? `من ${m.ratedN} تقييم` : "لا تقييمات بعد"),
          ].join("")
        : '<div class="hint">جارٍ تحميل أرقام الطلبات…</div>';

      const chk = checklist();
      const okN = chk.filter((c) => c.ok).length;
      const recent = o ? o.slice(0, 5) : [];
      const reviews = o ? o.filter((x) => x.rating).slice(0, 4) : [];

      return `
      <h2>${greet} 👋</h2>
      <p class="lead">ملخص سريع لموقعك${seeOrders ? " وطلباتك" : ""}. ${vis} خدمة ظاهرة للزوار${m ? `، و${m.total} طلب حتى الآن` : ""}.</p>
      ${S.loadError ? `<div class="note err">${esc(S.loadError)}</div>` : ""}
      ${S.restored ? `<div class="note warn">تم استرجاع تعديلات كنت كتبتها ولم تُنشر بعد. <button class="btn btn-sm btn-danger" data-act="discard-draft">تجاهلها وابدأ من المنشور</button></div>` : ""}
      <div class="px-alerts">${alertHtml}</div>
      ${seeOrders ? `<div class="px-kpis">${kp}</div>
      <div class="px-grid">
        <div class="card"><h3>الطلبات في آخر 14 يوماً</h3>${m ? barsHtml(m) : ""}</div>
        <div class="card"><h3>أكثر الخدمات طلباً</h3>${m ? svcBars(m) : ""}${m ? statusStack(m) : ""}</div>
      </div>` : ""}
      <div class="px-grid">
        ${seeOrders ? `<div class="card"><div class="px-card-head"><h3>آخر الطلبات</h3><button class="btn btn-sm" data-px="go" data-tab="orders" data-flt="all">كل الطلبات</button></div>
          ${recent.length ? recent.map(orderCard).join("") : '<p class="hint">لا توجد طلبات بعد. أول طلب سيظهر هنا فور وصوله.</p>'}</div>` : ""}
        <div>
          ${seeContent ? `<div class="card"><div class="px-card-head"><h3>جاهزية الموقع</h3><span class="px-score">${okN}/${chk.length}</span></div>
            ${chk
              .map(
                (c) => `<div class="px-check ${c.ok ? "ok" : "no"}"><i>${c.ok ? "✓" : "!"}</i><span>${esc(c.text)}${c.tip ? `<small>${esc(c.tip)}</small>` : ""}</span>${c.ok ? "" : `<button class="btn btn-sm btn-ghost" data-px="go" data-tab="${c.tab}">اذهب</button>`}</div>`
              )
              .join("")}</div>` : ""}
          ${seeOrders ? `<div class="card"><h3>آراء العملاء</h3>
            ${
              reviews.length
                ? reviews
                    .map((r) => `<div class="px-review"><span class="px-stars">${stars(r.rating)}</span> <b>${esc(r.client_name)}</b><small> — ${esc(r.service)}</small>${r.review ? `<p>“${esc(r.review)}”</p>` : ""}</div>`)
                    .join("")
                : '<p class="hint">ستظهر هنا تقييمات العملاء بعد تسليم أول طلب.</p>'
            }</div>` : ""}
        </div>
      </div>
      <div class="card"><h3>روابط سريعة</h3>
        <div class="row-actions">
          <a class="btn" href="index.html" target="_blank" rel="noopener">فتح الموقع</a>
          <button class="btn" data-px="copy" data-v="${SITE_URL}" data-msg="تم نسخ رابط الموقع">نسخ رابط الموقع</button>
          ${seeOrders ? '<a class="btn" href="index.html#/team" target="_blank" rel="noopener">صفحة الطلبات والشات</a>' : ""}
          ${S.me && S.me.is_owner ? `<a class="btn" href="https://supabase.com/dashboard/project/${PROJECT_REF}" target="_blank" rel="noopener">قاعدة البيانات (Supabase)</a>` : ""}
        </div></div>`;
    }

    /* ---------------- الطلبات ---------------- */
    function filtered() {
      const q = P.q.trim().toLowerCase();
      return (S.orders || []).filter(
        (o) =>
          (P.flt === "all" || (P.flt === "unread" ? o.unread : o.status === P.flt)) &&
          (!P.svc || o.service === P.svc) &&
          (!q || `${o.code} ${o.client_name} ${o.contact} ${o.service} ${o.details || ""}`.toLowerCase().includes(q))
      );
    }
    function ordListHtml() {
      if (!S.orders) return '<p class="hint">جارٍ التحميل…</p>';
      const rows = filtered();
      if (!rows.length) return `<div class="card"><p class="hint">${S.orders.length ? "لا توجد طلبات بهذه الفلاتر." : "لا توجد طلبات بعد."}</p></div>`;
      return rows.map(orderCard).join("");
    }
    function viewOrders() {
      const o = S.orders || [];
      const m = metrics(o);
      const chips = [["all", "الكل", o.length], ["pending", "قيد الانتظار"], ["approved", "موافق عليها"], ["in_progress", "قيد التنفيذ"], ["delivered", "تم التسليم"], ["rejected", "مرفوضة"], ["cancelled", "ملغية"], ["unread", "رسائل جديدة", m.unread.length]];
      const services = Array.from(new Set(o.map((x) => x.service)));
      return `
      <h2>الطلبات</h2>
      <p class="lead">كل الطلبات في مكان واحد مع بحث وفلاتر وتصدير. الموافقة والرد على العميل من «فتح وإدارة».</p>
      <div class="px-toolbar">
        <input type="search" id="pxQ" data-px-in="q" placeholder="ابحث بالكود أو الاسم أو الخدمة أو رقم التواصل…" value="${esc(P.q)}" />
        <select data-px-in="svc"><option value="">كل الخدمات</option>${services.map((s) => `<option value="${esc(s)}" ${s === P.svc ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
        <button class="btn" data-px="refresh">تحديث</button>
        <button class="btn" data-px="csv-orders">تصدير Excel</button>
      </div>
      <div class="px-chips">${chips
        .map(([k, l, n]) => `<button type="button" class="px-fchip ${P.flt === k ? "on" : ""}" data-px="flt" data-v="${k}">${l} <em>${n != null ? n : m.by[k] || 0}</em></button>`)
        .join("")}</div>
      <div id="pxOrdList">${ordListHtml()}</div>`;
    }

    /* ---------------- العملاء ---------------- */
    function customers() {
      const g = {};
      (S.orders || []).forEach((x) => {
        const k = contactKey(x.contact) || x.id;
        (g[k] = g[k] || []).push(x);
      });
      return Object.values(g)
        .map((list) => {
          list.sort((a, b) => ts(b.created_at) - ts(a.created_at));
          const rated = list.filter((x) => x.rating);
          return {
            name: list[0].client_name,
            contact: list[0].contact,
            n: list.length,
            delivered: list.filter((x) => x.status === "delivered").length,
            last: list[0].created_at,
            first: list[list.length - 1].created_at,
            rating: avg(rated.map((x) => x.rating)),
            services: Array.from(new Set(list.map((x) => x.service))),
          };
        })
        .sort((a, b) => ts(b.last) - ts(a.last));
    }
    function custListHtml() {
      if (!S.orders) return '<p class="hint">جارٍ التحميل…</p>';
      const q = P.cq.trim().toLowerCase();
      const rows = customers().filter((c) => !q || `${c.name} ${c.contact} ${c.services.join(" ")}`.toLowerCase().includes(q));
      if (!rows.length) return `<div class="card"><p class="hint">${S.orders.length ? "لا يوجد عميل بهذا البحث." : "سيظهر عملاؤك هنا بعد أول طلب."}</p></div>`;
      return rows
        .map((c) => {
          const cl = contactLink(c.contact);
          return `<div class="px-ord"><div class="px-ord-main">
            <div class="px-ord-top"><b>${esc(c.name)}</b>${c.n > 1 ? `<span class="px-flag new">عميل متكرر · ${c.n} طلبات</span>` : ""}</div>
            <div class="px-ord-svc" dir="auto">${esc(c.contact)}</div>
            <div class="px-meta">${c.n} طلب (${c.delivered} مسلَّم) · آخر طلب ${ago(c.last)} · ${esc(c.services.join("، "))}${c.rating ? ` · <span class="px-stars">${stars(Math.round(c.rating))}</span>` : ""}</div>
          </div><div class="px-ord-act">${cl ? `<a class="btn btn-sm btn-primary" href="${esc(cl.href)}" target="_blank" rel="noopener">${cl.label}</a>` : ""}<button class="btn btn-sm btn-ghost" data-px="copy" data-v="${esc(c.contact)}" data-msg="تم نسخ وسيلة التواصل">نسخ التواصل</button></div></div>`;
        })
        .join("");
    }
    function viewCustomers() {
      const m = metrics(S.orders || []);
      return `
      <h2>العملاء</h2>
      <p class="lead">قائمة عملائك مجمّعة حسب وسيلة التواصل. العميل المتكرر هو أغلى عميل — تواصل معه بعد كل تسليم.</p>
      <div class="px-kpis">${kpi(m.customers, "عميل")}${kpi(m.repeat, "عميل متكرر", m.customers ? Math.round((m.repeat / m.customers) * 100) + "٪ من العملاء" : "")}${kpi(m.total, "إجمالي الطلبات")}</div>
      <div class="px-toolbar">
        <input type="search" id="pxCq" data-px-in="cq" placeholder="ابحث بالاسم أو رقم التواصل…" value="${esc(P.cq)}" />
        <button class="btn" data-px="refresh">تحديث</button>
        <button class="btn" data-px="csv-customers">تصدير Excel</button>
      </div>
      <div id="pxCustList">${custListHtml()}</div>`;
    }

    /* ---------------- الأسعار السريعة ---------------- */
    function viewPrices() {
      const D = S.D;
      const cell = (path, v, ltr) => `<input type="text" data-b="${path}" data-k="text" value="${esc(v)}" ${ltr ? 'dir="ltr"' : ""} />`;
      return `
      <h2>الأسعار والمدد (تعديل سريع)</h2>
      <p class="lead">عدّل سعر ومدة كل الخدمات من مكان واحد. التغيير يحتاج «نشر التغييرات» ليظهر للزوار.</p>
      <div class="card px-table-wrap"><table class="px-table">
        <thead><tr><th>الخدمة</th><th>السعر (عربي)</th><th>السعر (English)</th><th>المدة (عربي)</th><th>المدة (English)</th><th>ظاهرة</th></tr></thead>
        <tbody>${D.services
          .map(
            (s, i) => `<tr class="${s.hidden ? "off" : ""}">
          <td><b>${esc(textOr(s.ar.title, s.en.title) || "(بدون اسم)")}</b></td>
          <td>${cell(`services.${i}.ar.priceHint`, s.ar.priceHint)}</td>
          <td>${cell(`services.${i}.en.priceHint`, s.en.priceHint, true)}</td>
          <td>${cell(`services.${i}.ar.turnaround`, s.ar.turnaround)}</td>
          <td>${cell(`services.${i}.en.turnaround`, s.en.turnaround, true)}</td>
          <td><label class="check" style="margin:0"><input type="checkbox" data-b="services.${i}.hidden" data-k="bool" data-inv="1" ${s.hidden ? "" : "checked"} /></label></td></tr>`
          )
          .join("")}</tbody></table></div>
      <p class="hint">لتعديل الوصف والمميزات والأسئلة افتح الخدمة من تبويب «الخدمات والأسعار».</p>`;
    }

    /* ---------------- الأدوات ---------------- */
    function viewTools() {
      const sess = (B.team.session && B.team.session()) || {};
      const perm = typeof Notification === "undefined" ? "unsupported" : Notification.permission;
      const cols = ctx.cols;
      const fld = ctx.fld;
      return `
      <h2>أدوات الموقع</h2>
      <p class="lead">إعلان أعلى الموقع، حالة التوفر، إشعارات الطلبات، وحسابك.</p>
      ${can("content") ? `<div class="card"><h3>إعلان أعلى الموقع</h3>
        <p class="hint">شريط ملوّن يظهر لكل الزوار أعلى الصفحة (عرض خاص، إجازة، موعد إغلاق…). يستطيع الزائر إغلاقه.</p>
        ${ctx.chk("إظهار الإعلان", "announce.enabled")}
        <div class="grid3">
          ${ctx.sel("اللون", "announce.style", [["info", "أزرق (معلومة)"], ["promo", "أخضر (عرض)"], ["warn", "برتقالي (تنبيه)"]])}
          ${fld("رابط الزر (اختياري)", "announce.linkUrl", { ltr: true, ph: "#/contact", hint: "مثال: ‎#/contact أو https://…" })}
          <div></div>
        </div>
        ${cols((L) => fld("نص الإعلان", `announce.${L}`, { L, area: true, rows: 2 }) + fld("كلمة الزر", `announce.link${L === "ar" ? "Ar" : "En"}`, { L, hint: L === "ar" ? "مثال: اطلب الآن" : "e.g. Order now" }))}
      </div>
      <div class="card"><h3>حالة التوفر</h3>
        <p class="hint">تغيّر الشارة الصغيرة أعلى الصفحة الرئيسية (النقطة الخضراء). مفيدة وقت الضغط أو الإجازات حتى لا يتوقع العميل ردّاً فورياً.</p>
        ${ctx.sel("الحالة الآن", "avail.state", [["open", "متاحون الآن (النص من تبويب الصفحة الرئيسية)"], ["busy", "ضغط عمل — الرد قد يتأخر"], ["closed", "الاستلام متوقف مؤقتاً"]])}
        ${cols((L) => fld("نص حالة «ضغط عمل»", `avail.busy.${L}`, { L }) + fld("نص حالة «متوقف»", `avail.closed.${L}`, { L }))}
      </div>` : ""}
      ${can("orders_view") ? `<div class="card"><h3>إشعارات الطلبات الجديدة</h3>
        <p class="hint">طالما اللوحة مفتوحة (حتى في تبويب آخر) تتحقق كل دقيقة، وتنبّهك بطلب جديد وبرقم على عنوان التبويب.</p>
        <div class="row-actions">
          ${perm === "granted" ? '<span class="badge new">إشعارات المتصفح مفعّلة</span>' : perm === "denied" ? '<span class="badge">محظورة من إعدادات المتصفح</span>' : perm === "unsupported" ? '<span class="badge">غير مدعومة في هذا المتصفح</span>' : '<button class="btn btn-primary" data-px="notify">تفعيل إشعارات المتصفح</button>'}
        </div></div>` : ""}
      <div class="card"><h3>حسابك</h3>
        <p class="hint">مسجّل دخولك بـ <b dir="ltr">${esc(sess.email || "")}</b></p>
        <form id="pwForm" class="px-pw" autocomplete="off">
          <label class="field"><span>كلمة السر الجديدة</span><input type="password" name="p1" dir="ltr" minlength="8" autocomplete="new-password" required /></label>
          <label class="field"><span>أعد كتابتها</span><input type="password" name="p2" dir="ltr" minlength="8" autocomplete="new-password" required /></label>
          <div class="err-text" id="pwErr"></div>
          <button class="btn btn-primary" type="submit">تغيير كلمة السر</button>
        </form>
        <p class="hint" style="margin-top:10px">8 أحرف على الأقل. لا تستخدم كلمة سر استخدمتها في مكان آخر.</p>
      </div>`;
    }

    /* ---------------- الفريق والصلاحيات ---------------- */
    const PERMS = [
      ["orders_view", "عرض الطلبات والعملاء", "يشوف الطلبات وبيانات العملاء والشات، من غير ما يغيّر حاجة."],
      ["orders_manage", "إدارة الطلبات", "الموافقة والرفض وتغيير الحالة (تنفيذ/تسليم) والرد على العميل في الشات."],
      ["content", "تعديل ونشر محتوى الموقع", "الخدمات والأسعار والنصوص والمعرض والإعلان، والنشر والاستعادة."],
      ["team", "إدارة الفريق", "إضافة وإزالة الأعضاء وتعديل صلاحياتهم. للمالك فقط."],
    ];
    const PRESETS = [
      ["مشاهد طلبات", ["orders_view"]],
      ["مشرف طلبات", ["orders_view", "orders_manage"]],
      ["محرر محتوى", ["content"]],
      ["مدير (كل شيء ما عدا الفريق)", ["orders_view", "orders_manage", "content"]],
    ];
    const permLabel = (k) => (PERMS.find((p) => p[0] === k) || [k, k])[1];
    function tmError(e) {
      const c = String((e && (e.code || e.message)) || "");
      const map = {
        no_account: "هذا البريد ليس له حساب بعد. اطلب منه يسجّل حساباً بنفس البريد من صفحة «حسابي» في الموقع، وبعدها أضفه هنا.",
        owner_only: "هذا الإجراء للمالك فقط (منح أو تعديل صلاحية إدارة الفريق).",
        owner_protected: "لا يمكن تعديل المالك أو حذفه من هنا.",
        self_protected: "لا يمكنك تعديل صلاحياتك أو حذف نفسك. اطلب ذلك من المالك.",
        invalid_email: "البريد الإلكتروني غير صحيح.",
        invalid_perms: "صلاحية غير معروفة.",
        not_found: "العضو غير موجود. حدّث الصفحة.",
        forbidden: "ليس لديك صلاحية إدارة الفريق.",
      };
      if (map[c]) return map[c];
      if (/Could not find the function|PGRST202/i.test(c) || (e && e.status === 404))
        return "ملف الفريق لم يُشغَّل بعد. شغّل backend/supabase-team.sql في Supabase (راجع دليل-الربط).";
      return ctx.errText(e);
    }
    function loadMembers() {
      if (P.tmLoading) return;
      P.tmLoading = true;
      P.tmErr = "";
      B.team
        .members()
        .then((l) => {
          P.members = l || [];
        })
        .catch((e) => {
          P.members = [];
          P.tmErr = tmError(e);
          if (e && e.code === "auth") ctx.onAuthLost(e);
        })
        .finally(() => {
          P.tmLoading = false;
          if (S.tab === "team") render();
        });
    }
    function memberCard(m) {
      const mine = S.me && S.me.email && String(S.me.email).toLowerCase() === String(m.email).toLowerCase();
      const ps = m.is_owner ? PERMS.map((p) => p[0]) : m.perms || [];
      const locked = m.is_owner || mine || (!S.me.is_owner && ps.includes("team"));
      return `<div class="px-mem ${m.active ? "" : "off"}"><div class="px-mem-main"><div class="px-ord-top">
        <b>${esc(m.name || m.email)}</b>
        ${m.is_owner ? '<span class="badge new">المالك</span>' : ""}${mine && !m.is_owner ? '<span class="badge">أنت</span>' : ""}${m.active ? "" : '<span class="badge">موقوف</span>'}
        </div>
        <div class="px-meta" dir="ltr" style="text-align:right">${esc(m.email)}</div>
        <div class="px-pchips">${ps.length ? ps.map((p) => `<span class="px-pchip">${esc(permLabel(p))}</span>`).join("") : '<span class="hint">بدون صلاحيات (يدخل فقط ويشوف النظرة العامة)</span>'}</div></div>
        ${locked ? "" : `<div class="px-ord-act"><button class="btn btn-sm" data-px="tm-edit" data-email="${esc(m.email)}">تعديل الصلاحيات</button>
          <button class="btn btn-sm btn-ghost" data-px="tm-toggle" data-email="${esc(m.email)}">${m.active ? "إيقاف مؤقت" : "إعادة تفعيل"}</button>
          <button class="btn btn-sm btn-danger" data-px="tm-del" data-email="${esc(m.email)}">إزالة</button></div>`}
      </div>`;
    }
    function memberForm() {
      const ed = P.tmEdit;
      if (ed === null) return "";
      const cur = ed === "" ? { email: "", name: "", perms: ["orders_view"], active: true } : (P.members || []).find((m) => m.email === ed) || { email: ed, name: "", perms: [], active: true };
      const isOwner = S.me && S.me.is_owner;
      const perms = PERMS.filter((p) => p[0] !== "team" || isOwner);
      return `<div class="card" id="tmCard"><h3>${ed === "" ? "إضافة عضو جديد" : "تعديل عضو"}</h3>
        <form id="teamForm" autocomplete="off">
          <div class="grid2">
            <label class="field"><span>البريد الإلكتروني للعضو</span><input type="email" name="email" dir="ltr" required value="${esc(cur.email)}" ${ed === "" ? "" : "readonly"} /></label>
            <label class="field"><span>الاسم (اختياري)</span><input type="text" name="name" maxlength="80" value="${esc(cur.name || "")}" placeholder="مثال: أحمد — الدعم" /></label>
          </div>
          <div class="px-presets"><small class="hint">اختيار سريع:</small> ${PRESETS.map((p, i) => `<button type="button" class="btn btn-sm btn-ghost" data-px="tm-preset" data-i="${i}">${p[0]}</button>`).join("")}</div>
          <div class="px-perms">${perms
            .map(
              (p) => `<label class="check px-perm"><input type="checkbox" name="perm" value="${p[0]}" ${(cur.perms || []).includes(p[0]) ? "checked" : ""} /><span><b>${p[1]}</b><small>${p[2]}</small></span></label>`
            )
            .join("")}</div>
          <label class="check"><input type="checkbox" name="active" ${cur.active ? "checked" : ""} /><span>الحساب نشط (إلغاء التحديد يوقف دخوله دون حذفه)</span></label>
          <div class="err-text" id="tmErrBox"></div>
          <div class="row-actions"><button class="btn btn-primary" type="submit">${ed === "" ? "إضافة العضو" : "حفظ التعديلات"}</button><button class="btn" type="button" data-px="tm-cancel">إلغاء</button></div>
        </form></div>`;
    }
    function viewTeam() {
      if (P.members === null && !P.tmLoading) loadMembers();
      const list = P.members;
      return `
      <h2>الفريق والصلاحيات</h2>
      <p class="lead">ضيف اللي هيشتغلوا معاك، وحدّد لكل واحد بالظبط يقدر يعمل إيه. التعديل هنا يسري فوراً بدون «نشر».</p>
      <div class="card"><h3>إزاي تضيف عضو؟</h3>
        <ol class="px-steps">
          <li>العضو يفتح الموقع ويسجّل حساباً من صفحة «حسابي» بنفس إيميله (هو اللي يكتب كلمة سره، ومحدش غيره يعرفها).</li>
          <li>تضغط هنا «إضافة عضو» وتكتب نفس الإيميل وتختار صلاحياته.</li>
          <li>يدخل العضو من صفحة لوحة التحكم بإيميله وكلمة سره، ويشوف بس الأقسام المسموحة له.</li>
        </ol>
        <p class="hint">مهم: ما تضيفش إيميل إلا بعد ما صاحبه يؤكد إنه سجّل بنفسه، لأن أي حد يقدر يسجّل بأي إيميل.</p>
      </div>
      ${P.tmErr ? `<div class="note err">${esc(P.tmErr)}</div>` : ""}
      ${memberForm()}
      <div class="card"><div class="px-card-head"><h3>أعضاء الفريق ${list ? `(${list.length})` : ""}</h3>
        <span><button class="btn btn-sm" data-px="tm-reload">تحديث</button> <button class="btn btn-sm btn-primary" data-px="tm-new">＋ إضافة عضو</button></span></div>
        ${list === null || P.tmLoading ? '<p class="hint">جارٍ التحميل…</p>' : list.length ? list.map(memberCard).join("") : '<p class="hint">لا يوجد أعضاء.</p>'}
      </div>`;
    }

    /* ---------------- تحديث الطلبات والإشعارات ---------------- */
    function pendingCount() {
      return (S.orders || []).filter((o) => o.status === "pending").length;
    }
    function setTitle() {
      const n = pendingCount();
      document.title = (n ? `(${n}) ` : "") + "لوحة التحكم | SAHM";
    }
    function notifyNew(list) {
      const fresh = list.filter((o) => o.status === "pending" && !P.known.has(o.id));
      if (!fresh.length) return;
      const o = fresh[0];
      const msg = fresh.length > 1 ? `وصلك ${fresh.length} طلبات جديدة` : `طلب جديد: ${o.service} من ${o.client_name}`;
      toast(msg, "ok");
      try {
        if (typeof Notification !== "undefined" && Notification.permission === "granted") new Notification("SAHM — " + msg);
      } catch (_) {}
    }
    function refreshRegion() {
      const main = document.getElementById("main");
      if (!main) return;
      if (S.tab === "dash") return render();
      const nav = document.querySelector('.side button[data-tab="orders"]');
      if (S.tab === "orders") {
        const l = document.getElementById("pxOrdList");
        if (l) l.innerHTML = ordListHtml();
      } else if (S.tab === "customers") {
        const l = document.getElementById("pxCustList");
        if (l) l.innerHTML = custListHtml();
      }
      if (nav) {
        const n = pendingCount();
        let c = nav.querySelector(".count");
        if (n && !c) nav.insertAdjacentHTML("beforeend", `<span class="count hot">${n}</span>`);
        else if (c) n ? (c.textContent = n) : c.remove();
      }
    }
    async function poll(silent) {
      try {
        const list = (await B.team.listOrders()) || [];
        if (P.known) notifyNew(list);
        P.known = new Set(list.map((o) => o.id));
        S.orders = list;
        setTitle();
        refreshRegion();
        if (!silent && S.tab !== "dash") toast("تم تحديث الطلبات", "ok");
      } catch (e) {
        if (!silent) toast(ctx.errText(e), "err");
        if (e && (e.code === "auth" || e.code === "forbidden")) ctx.onAuthLost(e);
      }
    }
    function start() {
      stop();
      P.known = null;
      P.members = null;
      P.tmEdit = null;
      if (!can("orders_view")) return;
      poll(true);
      P.poll = setInterval(() => {
        if (!document.hidden || P.known) poll(true);
      }, 60000);
    }
    function stop() {
      clearInterval(P.poll);
      P.poll = null;
      document.title = "لوحة التحكم | SAHM";
    }

    /* ---------------- الأحداث ---------------- */
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-px]");
      if (!b || b.disabled) return;
      const a = b.dataset.px;
      if (a === "go") {
        if (!canTab(b.dataset.tab)) return toast("هذا القسم خارج صلاحياتك.", "err");
        S.tab = b.dataset.tab;
        if (b.dataset.flt) P.flt = b.dataset.flt;
        render();
        window.scrollTo(0, 0);
      } else if (a === "flt") {
        P.flt = b.dataset.v;
        document.querySelectorAll(".px-fchip").forEach((x) => x.classList.toggle("on", x === b));
        const l = document.getElementById("pxOrdList");
        if (l) l.innerHTML = ordListHtml();
      } else if (a === "refresh") {
        poll(false);
      } else if (a === "copy") {
        const v = b.dataset.v || "";
        const done = () => toast(b.dataset.msg || "تم النسخ ✓", "ok");
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, () => toast("تعذّر النسخ", "err"));
        else toast("تعذّر النسخ", "err");
      } else if (a === "csv-orders") {
        const rows = filtered();
        if (!rows.length) return toast("لا توجد طلبات لتصديرها.", "err");
        csvDownload("sahm-orders", [
          ["الكود", "العميل", "التواصل", "الخدمة", "الحالة", "تاريخ الطلب", "تاريخ الموافقة", "تاريخ التسليم", "عرض السعر", "موعد التسليم", "التقييم", "رأي العميل", "التفاصيل"],
          ...rows.map((o) => [o.code, o.client_name, o.contact, o.service, STATUS[o.status] || o.status, o.created_at, o.approved_at || "", o.delivered_at || "", o.quote || "", o.due || "", o.rating || "", o.review || "", o.details || ""]),
        ]);
      } else if (a === "csv-customers") {
        const rows = customers();
        if (!rows.length) return toast("لا يوجد عملاء لتصديرهم.", "err");
        csvDownload("sahm-customers", [
          ["الاسم", "التواصل", "عدد الطلبات", "المسلَّمة", "أول طلب", "آخر طلب", "متوسط التقييم", "الخدمات"],
          ...rows.map((c) => [c.name, c.contact, c.n, c.delivered, c.first, c.last, c.rating ? c.rating.toFixed(1) : "", c.services.join(" | ")]),
        ]);
      } else if (a === "notify") {
        Notification.requestPermission().then(() => render());
      } else if (a === "tm-new") {
        P.tmEdit = "";
        P.tmErr = "";
        render();
        const c = document.getElementById("tmCard");
        if (c) c.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (a === "tm-edit") {
        P.tmEdit = b.dataset.email;
        P.tmErr = "";
        render();
        const c = document.getElementById("tmCard");
        if (c) c.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (a === "tm-cancel") {
        P.tmEdit = null;
        render();
      } else if (a === "tm-reload") {
        P.members = null;
        render();
      } else if (a === "tm-preset") {
        const set = PRESETS[Number(b.dataset.i)][1];
        document.querySelectorAll('#teamForm input[name="perm"]').forEach((x) => (x.checked = set.includes(x.value)));
      } else if (a === "tm-toggle") {
        const m = (P.members || []).find((x) => x.email === b.dataset.email);
        if (!m) return;
        b.disabled = true;
        B.team
          .saveMember(m.email, m.name, m.perms || [], !m.active)
          .then(() => {
            toast(m.active ? "تم إيقاف العضو. لن يستطيع الدخول." : "تمت إعادة تفعيل العضو.", "ok");
            P.members = null;
            render();
          })
          .catch((ex) => {
            b.disabled = false;
            toast(tmError(ex), "err");
          });
      } else if (a === "tm-del") {
        const m = (P.members || []).find((x) => x.email === b.dataset.email);
        if (!m || !confirm(`إزالة ${m.name || m.email} من الفريق؟ لن يستطيع دخول اللوحة بعد الآن (حسابه كعميل يبقى كما هو).`)) return;
        b.disabled = true;
        B.team
          .removeMember(m.email)
          .then(() => {
            toast("تمت إزالة العضو.", "ok");
            P.members = null;
            P.tmEdit = null;
            render();
          })
          .catch((ex) => {
            b.disabled = false;
            toast(tmError(ex), "err");
          });
      }
    });
    document.addEventListener("change", (e) => {
      const el = e.target;
      if (!el || el.name !== "perm" || !el.form || el.form.id !== "teamForm") return;
      const v = el.form.querySelector('input[name="perm"][value="orders_view"]');
      const mg = el.form.querySelector('input[name="perm"][value="orders_manage"]');
      if (el.value === "orders_manage" && el.checked && v) v.checked = true;
      if (el.value === "orders_view" && !el.checked && mg) mg.checked = false;
    });
    document.addEventListener("submit", async (e) => {
      if (e.target.id !== "teamForm") return;
      e.preventDefault();
      const f = e.target;
      const box = document.getElementById("tmErrBox");
      box.textContent = "";
      const perms = Array.from(f.querySelectorAll('input[name="perm"]:checked')).map((x) => x.value);
      const btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      try {
        await B.team.saveMember(f.email.value.trim(), f.name.value.trim(), perms, f.active.checked);
        toast(P.tmEdit === "" ? "تمت إضافة العضو ✓" : "تم حفظ الصلاحيات ✓", "ok");
        P.tmEdit = null;
        P.members = null;
        render();
      } catch (ex) {
        box.textContent = tmError(ex);
        btn.disabled = false;
      }
    });
    document.addEventListener("input", (e) => {
      const el = e.target.closest("[data-px-in]");
      if (!el) return;
      const k = el.dataset.pxIn;
      P[k] = el.value;
      const l = document.getElementById(k === "cq" ? "pxCustList" : "pxOrdList");
      if (l) l.innerHTML = k === "cq" ? custListHtml() : ordListHtml();
    });
    document.addEventListener("change", (e) => {
      const el = e.target.closest("select[data-px-in]");
      if (!el) return;
      P[el.dataset.pxIn] = el.value;
      const l = document.getElementById("pxOrdList");
      if (l) l.innerHTML = ordListHtml();
    });
    document.addEventListener("submit", async (e) => {
      if (e.target.id !== "pwForm") return;
      e.preventDefault();
      const f = e.target;
      const err = document.getElementById("pwErr");
      err.textContent = "";
      if (f.p1.value !== f.p2.value) return (err.textContent = "كلمتا السر غير متطابقتين.");
      if (f.p1.value.length < 8) return (err.textContent = "كلمة السر لازم تكون 8 أحرف على الأقل.");
      const btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      try {
        await B.team.changePassword(f.p1.value);
        f.reset();
        toast("تم تغيير كلمة السر ✓ استخدمها في الدخول القادم.", "ok");
      } catch (ex) {
        const m = String((ex && (ex.message || ex.code)) || "");
        err.textContent = /different from the old/i.test(m)
          ? "كلمة السر الجديدة لازم تختلف عن القديمة."
          : /at least|weak|short/i.test(m)
          ? "كلمة السر ضعيفة أو قصيرة. استخدم 8 أحرف على الأقل."
          : ex && ex.code === "auth"
          ? "انتهت الجلسة، سجّل الدخول من جديد."
          : "تعذّر تغيير كلمة السر. جرّب مرة أخرى.";
      } finally {
        btn.disabled = false;
      }
    });

    return {
      views: { dash: viewDash, orders: viewOrders, customers: viewCustomers, prices: viewPrices, tools: viewTools, team: viewTeam },
      start,
      stop,
      pendingCount,
      defaults: AVAIL_DEFAULTS,
    };
  }

  window.SAHM_ADMIN_PLUS = { create, AVAIL_DEFAULTS };
})();
