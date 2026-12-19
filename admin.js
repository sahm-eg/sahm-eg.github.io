/* SAHM — لوحة التحكم (الأدمن)
   تعديل كل محتوى الموقع: الخدمات والأسعار، الأقسام، الأعمال، الأسئلة، النصوص، بيانات التواصل.
   - الدخول بحساب الفريق نفسه (Supabase Auth) ويُسمح فقط للبريد الموجود في team_emails.
   - التعديلات تُحفظ مسودة على جهازك تلقائياً، ولا تظهر للزوار إلا عند الضغط على "نشر".
   - النشر يمر عبر دالة admin_save_site_content المحمية في قاعدة البيانات. */
(function () {
  const B = window.SAHM_BACKEND;
  const CMS = window.SAHM_CMS;
  const ICONS = window.SAHM_ICONS || {};
  const LANGS = ["ar", "en"];
  const DRAFT_KEY = "sahm_admin_draft_v1";
  const PREVIEW_KEY = "sahm_cms_preview_v1";
  const ACCENTS = [
    ["blue", "أزرق"],
    ["emerald", "أخضر"],
    ["amber", "برتقالي"],
    ["violet", "بنفسجي"],
    ["cyan", "سماوي"],
    ["rose", "وردي"],
  ];

  const $app = document.getElementById("app");
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const S = {
    tab: "dash",
    D: null,
    baseVersion: null,
    dirty: false,
    sel: { services: null, portfolio: null },
    history: null,
    orders: null,
    loadError: "",
    busy: false,
    restored: false,
    bad: new Set(),
  };

  /* =====================================================================
     أدوات عامة
     ===================================================================== */
  function getP(obj, path) {
    return path.split(".").reduce((a, k) => (a == null ? undefined : a[k]), obj);
  }
  function setP(obj, path, val) {
    const keys = path.split(".");
    const last = keys.pop();
    const host = keys.reduce((a, k) => a[k], obj);
    host[last] = val;
  }
  const uid = (p) => p + "-" + Math.random().toString(36).slice(2, 7);
  const slug = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const clean = (arr) => (arr || []).map((x) => String(x == null ? "" : x).trim()).filter(Boolean);
  const textOr = (a, b) => String(a == null ? "" : a).trim() || String(b == null ? "" : b).trim();
  const listOr = (a, b) => {
    const x = clean(a);
    return x.length ? x : clean(b);
  };
  const digits = (s) => String(s || "").replace(/[^\d]/g, "");

  function toast(msg, kind) {
    const el = document.createElement("div");
    el.className = "toast " + (kind || "");
    el.textContent = msg;
    document.getElementById("toasts").appendChild(el);
    setTimeout(() => el.remove(), kind === "err" ? 7000 : 3600);
  }

  function errText(e) {
    const c = String((e && (e.code || e.message)) || "");
    if (c === "network") return "تعذّر الاتصال بالإنترنت. جرّب مرة أخرى.";
    if (c === "forbidden") return "هذا الحساب غير مسموح له بدخول لوحة التحكم أو تم إيقافه. تواصل مع المالك.";
    if (c === "auth") return "انتهت الجلسة، سجّل الدخول من جديد.";
    if (c === "version_conflict")
      return "تم النشر من جهاز آخر بعد أن فتحت اللوحة.";
    if (c === "too_large") return "حجم المحتوى كبير جداً. قلّل النصوص الطويلة.";
    if (c === "invalid_value") return "المحتوى غير صالح للنشر.";
    if (/Invalid login/i.test(c)) return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    if (/Could not find the function|PGRST202|not find/i.test(c) || (e && e.status === 404))
      return "ملف الأدمن لم يُفعَّل في قاعدة البيانات بعد. شغّل ملف backend/supabase-admin.sql في Supabase.";
    return "حدث خطأ غير متوقع: " + c.slice(0, 120);
  }

  /* =====================================================================
     بناء المسودة من المحتوى الحالي (الأصل + المنشور)
     ===================================================================== */
  function buildDraft() {
    const E = window.SAHM_CONTENT;
    const P = window.SAHM_SERVICE_PAGES;
    const C = window.SAHM_CONFIG;
    const A = E.ar;
    const N = E.en;
    const D = {};

    D.config = {
      whatsappNumber: C.whatsappNumber || "",
      displayPhone: C.displayPhone || "",
      email: C.email || "",
      instagram: (C.social && C.social.instagram) || "",
      facebook: (C.social && C.social.facebook) || "",
      location: { ar: (C.location && C.location.ar) || "", en: (C.location && C.location.en) || "" },
    };

    const an = C.announcement || {};
    D.announce = {
      enabled: Boolean(an.enabled),
      style: ["info", "promo", "warn"].includes(an.style) ? an.style : "info",
      ar: an.ar || "",
      en: an.en || "",
      linkUrl: an.linkUrl || "",
      linkAr: an.linkAr || "",
      linkEn: an.linkEn || "",
    };
    const avDef = window.SAHM_ADMIN_PLUS.AVAIL_DEFAULTS;
    const avTxt = C.availabilityText || {};
    const avT = (k, L) => (avTxt[k] && avTxt[k][L]) || avDef[k][L];
    D.avail = {
      state: ["busy", "closed"].includes(C.availability) ? C.availability : "open",
      busy: { ar: avT("busy", "ar"), en: avT("busy", "en") },
      closed: { ar: avT("closed", "ar"), en: avT("closed", "en") },
    };

    D.meta = {};
    D.hero = {};
    D.sections = { services: {}, why: {}, process: {}, portfolio: {}, faq: {}, order: {}, footer: {} };
    LANGS.forEach((L) => {
      const e = E[L];
      D.meta[L] = { title: e.meta.title, description: e.meta.description };
      const h = e.hero;
      D.hero[L] = {
        eyebrow: h.eyebrow,
        titleStart: h.titleStart,
        titleHighlight: h.titleHighlight,
        subtitle: h.subtitle,
        primaryCta: h.primaryCta,
        secondaryCta: h.secondaryCta,
        showcaseTitle: h.showcaseTitle,
        showcaseSubtitle: h.showcaseSubtitle,
        floatTop: (h.floatBadges && h.floatBadges.top) || "",
        floatBottom: (h.floatBadges && h.floatBadges.bottom) || "",
        trust: (h.trustPoints || []).slice(),
        marquee: (h.marqueeItems || []).slice(),
      };
      const sv = e.servicesSection;
      D.sections.services[L] = { eyebrow: sv.eyebrow, title: sv.title, subtitle: sv.subtitle };
      D.sections.why[L] = { eyebrow: e.whySection.eyebrow, title: e.whySection.title };
      D.sections.process[L] = { eyebrow: e.processSection.eyebrow, title: e.processSection.title };
      D.sections.portfolio[L] = {
        eyebrow: e.portfolioSection.eyebrow,
        title: e.portfolioSection.title,
        subtitle: e.portfolioSection.subtitle,
      };
      D.sections.faq[L] = { eyebrow: e.faqSection.eyebrow, title: e.faqSection.title };
      const titles = sv.items.map((i) => i.title);
      const o = e.orderSection;
      D.sections.order[L] = {
        eyebrow: o.eyebrow,
        title: o.title,
        subtitle: o.subtitle,
        directTitle: o.directTitle,
        directDesc: o.directDesc,
        multi: (o.form.serviceOptions || []).filter((x) => !titles.includes(x)).pop() || "",
        timeline: (o.form.timelineOptions || []).slice(),
      };
      D.sections.footer[L] = { tagline: e.footer.tagline };
    });

    D.stats = A.hero.stats.map((s, i) => ({
      value: s.value,
      ar: s.label,
      en: (N.hero.stats[i] && N.hero.stats[i].label) || s.label,
    }));
    const visCount = A.servicesSection.items.filter((s) => !s.hidden).length;
    D.autoCount = String(A.hero.stats[0] && A.hero.stats[0].value) === String(visCount);
    const visTitles = (L) => E[L].servicesSection.items.filter((s) => !s.hidden).map((s) => s.title);
    D.autoMarquee = JSON.stringify(E.ar.hero.marqueeItems || []) === JSON.stringify(visTitles("ar"));

    const catIdsOrdered = (() => {
      const cats = A.servicesSection.categories;
      const order = (A.servicesSection.categoryOrder || []).filter((k) => cats[k]);
      Object.keys(cats).forEach((k) => {
        if (!order.includes(k)) order.push(k);
      });
      return order;
    })();
    D.categories = catIdsOrdered.map((id) => {
      const mk = (L) => {
        const sv = E[L].servicesSection;
        const c = sv.categories[id] || A.servicesSection.categories[id];
        return { tab: (sv.tabs && sv.tabs[id]) || c.title, title: c.title, description: c.description || "" };
      };
      return { id, ar: mk("ar"), en: mk("en") };
    });

    D.services = A.servicesSection.items.map((it) => {
      const en = N.servicesSection.items.find((x) => x.id === it.id) || it;
      const mk = (L, src) => {
        const pg = (P[L] && P[L].items && P[L].items[it.id]) || {};
        return {
          title: src.title,
          priceHint: src.priceHint,
          summary: src.summary,
          deliverables: (src.deliverables || []).slice(),
          turnaround: src.turnaround,
          overview: pg.overview || src.summary || "",
          idealFor: (pg.idealFor || []).slice(),
          youProvide: (pg.youProvide || []).slice(),
          faq: clone(pg.faq || []),
        };
      };
      const s = { id: it.id, hidden: Boolean(it.hidden), category: it.category, icon: it.icon, ar: mk("ar", it), en: mk("en", en) };
      const n = Math.max(s.ar.faq.length, s.en.faq.length);
      LANGS.forEach((L) => {
        while (s[L].faq.length < n) s[L].faq.push({ q: "", a: "" });
      });
      return s;
    });

    D.why = {
      items: A.whySection.items.map((w, i) => ({
        icon: w.icon,
        ar: { title: w.title, desc: w.desc },
        en: {
          title: (N.whySection.items[i] || w).title,
          desc: (N.whySection.items[i] || w).desc,
        },
      })),
    };
    D.process = {
      steps: A.processSection.steps.map((s, i) => ({
        ar: { title: s.title, desc: s.desc },
        en: { title: (N.processSection.steps[i] || s).title, desc: (N.processSection.steps[i] || s).desc },
      })),
    };
    D.portfolio = {
      items: A.portfolioSection.items.map((p) => {
        const en = N.portfolioSection.items.find((x) => x.id === p.id) || p;
        const mk = (src) => ({ tag: src.tag, title: src.title, summary: src.summary, details: src.details, metrics: src.metrics });
        return { id: p.id, hidden: Boolean(p.hidden), category: p.category, accent: p.accent, ar: mk(p), en: mk(en) };
      }),
    };
    D.faq = {
      items: A.faqSection.items.map((f, i) => ({
        ar: { q: f.q, a: f.a },
        en: { q: (N.faqSection.items[i] || f).q, a: (N.faqSection.items[i] || f).a },
      })),
    };
    return D;
  }

  /* =====================================================================
     تحويل المسودة إلى المحتوى المنشور
     ===================================================================== */
  function compose() {
    const D = S.D;
    const E = window.SAHM_CONTENT;
    const vis = D.services.filter((s) => !s.hidden);
    const out = {
      config: {
        whatsappNumber: digits(D.config.whatsappNumber),
        displayPhone: D.config.displayPhone.trim(),
        email: D.config.email.trim(),
        location: { ar: D.config.location.ar.trim(), en: D.config.location.en.trim() },
        social: { instagram: D.config.instagram.trim(), facebook: D.config.facebook.trim() },
        announcement: {
          enabled: Boolean(D.announce.enabled),
          style: D.announce.style,
          ar: D.announce.ar.trim(),
          en: D.announce.en.trim(),
          linkUrl: D.announce.linkUrl.trim(),
          linkAr: D.announce.linkAr.trim(),
          linkEn: D.announce.linkEn.trim(),
        },
        availability: D.avail.state,
        availabilityText: {
          busy: { ar: D.avail.busy.ar.trim(), en: D.avail.busy.en.trim() },
          closed: { ar: D.avail.closed.ar.trim(), en: D.avail.closed.en.trim() },
        },
      },
      content: { ar: {}, en: {} },
      pages: { ar: { items: {} }, en: { items: {} } },
    };

    LANGS.forEach((L) => {
      const O = L === "ar" ? "en" : "ar";
      const e = E[L];
      const fb = (obj, key) => textOr(obj[L][key], obj[O][key]);
      const c = out.content[L];

      c.meta = { title: fb(D.meta, "title"), description: fb(D.meta, "description") };

      const h = D.hero;
      c.hero = {
        eyebrow: fb(h, "eyebrow"),
        titleStart: fb(h, "titleStart"),
        titleHighlight: fb(h, "titleHighlight"),
        subtitle: fb(h, "subtitle"),
        primaryCta: fb(h, "primaryCta"),
        secondaryCta: fb(h, "secondaryCta"),
        showcaseTitle: fb(h, "showcaseTitle"),
        showcaseSubtitle: fb(h, "showcaseSubtitle"),
        floatBadges: { top: fb(h, "floatTop"), bottom: fb(h, "floatBottom") },
        trustPoints: listOr(h[L].trust, h[O].trust),
        marqueeItems: D.autoMarquee
          ? vis.map((s) => textOr(s[L].title, s[O].title))
          : listOr(h[L].marquee, h[O].marquee),
        stats: D.stats.map((s, i) => ({
          value: i === 0 && D.autoCount ? String(vis.length) : String(s.value).trim(),
          label: textOr(s[L], s[O]),
        })),
      };

      const cats = {};
      const tabs = { all: (L === "ar" ? "كل الخدمات" : "All Services") + ` (${vis.length})` };
      D.categories.forEach((ct) => {
        cats[ct.id] = { title: textOr(ct[L].title, ct[O].title), description: textOr(ct[L].description, ct[O].description) };
        tabs[ct.id] = textOr(ct[L].tab, ct[O].tab) || cats[ct.id].title;
      });
      const sv = D.sections.services;
      c.servicesSection = {
        eyebrow: textOr(sv[L].eyebrow, sv[O].eyebrow),
        title: textOr(sv[L].title, sv[O].title),
        subtitle: textOr(sv[L].subtitle, sv[O].subtitle),
        tabs,
        categories: cats,
        categoryOrder: D.categories.map((ct) => ct.id),
        items: D.services.map((s) => ({
          id: s.id,
          category: s.category,
          icon: s.icon,
          hidden: s.hidden || undefined,
          title: textOr(s[L].title, s[O].title),
          priceHint: textOr(s[L].priceHint, s[O].priceHint),
          summary: textOr(s[L].summary, s[O].summary),
          deliverables: listOr(s[L].deliverables, s[O].deliverables),
          turnaround: textOr(s[L].turnaround, s[O].turnaround),
        })),
      };

      D.services.forEach((s) => {
        const faqs = s[L].faq
          .map((f, j) => ({ q: textOr(f.q, s[O].faq[j] && s[O].faq[j].q), a: textOr(f.a, s[O].faq[j] && s[O].faq[j].a) }))
          .filter((f) => f.q && f.a);
        out.pages[L].items[s.id] = {
          overview: textOr(s[L].overview, s[O].overview) || textOr(s[L].summary, s[O].summary),
          idealFor: listOr(s[L].idealFor, s[O].idealFor),
          youProvide: listOr(s[L].youProvide, s[O].youProvide),
          faq: faqs,
        };
      });

      const wy = D.sections.why;
      c.whySection = {
        eyebrow: textOr(wy[L].eyebrow, wy[O].eyebrow),
        title: textOr(wy[L].title, wy[O].title),
        items: D.why.items.map((w) => ({
          icon: w.icon,
          title: textOr(w[L].title, w[O].title),
          desc: textOr(w[L].desc, w[O].desc),
        })),
      };
      const pr = D.sections.process;
      c.processSection = {
        eyebrow: textOr(pr[L].eyebrow, pr[O].eyebrow),
        title: textOr(pr[L].title, pr[O].title),
        steps: D.process.steps.map((s, i) => ({
          num: String(i + 1).padStart(2, "0"),
          title: textOr(s[L].title, s[O].title),
          desc: textOr(s[L].desc, s[O].desc),
        })),
      };

      const po = D.sections.portfolio;
      const filters = { all: (e.portfolioSection.filters && e.portfolioSection.filters.all) || (L === "ar" ? "الكل" : "All") };
      D.categories.forEach((ct) => {
        filters[ct.id] = tabs[ct.id];
      });
      c.portfolioSection = {
        eyebrow: textOr(po[L].eyebrow, po[O].eyebrow),
        title: textOr(po[L].title, po[O].title),
        subtitle: textOr(po[L].subtitle, po[O].subtitle),
        filters,
        items: D.portfolio.items.map((p) => ({
          id: p.id,
          category: p.category,
          accent: p.accent,
          hidden: p.hidden || undefined,
          tag: textOr(p[L].tag, p[O].tag),
          title: textOr(p[L].title, p[O].title),
          summary: textOr(p[L].summary, p[O].summary),
          details: textOr(p[L].details, p[O].details),
          metrics: textOr(p[L].metrics, p[O].metrics),
        })),
      };

      const fq = D.sections.faq;
      c.faqSection = {
        eyebrow: textOr(fq[L].eyebrow, fq[O].eyebrow),
        title: textOr(fq[L].title, fq[O].title),
        items: D.faq.items
          .map((f) => ({ q: textOr(f[L].q, f[O].q), a: textOr(f[L].a, f[O].a) }))
          .filter((f) => f.q && f.a),
      };

      const od = D.sections.order;
      const multi = textOr(od[L].multi, "");
      c.orderSection = {
        eyebrow: textOr(od[L].eyebrow, od[O].eyebrow),
        title: textOr(od[L].title, od[O].title),
        subtitle: textOr(od[L].subtitle, od[O].subtitle),
        directTitle: textOr(od[L].directTitle, od[O].directTitle),
        directDesc: textOr(od[L].directDesc, od[O].directDesc),
        form: {
          serviceOptions: vis.map((s) => textOr(s[L].title, s[O].title)).concat(multi ? [multi] : []),
          timelineOptions: listOr(od[L].timeline, od[O].timeline),
        },
      };
      c.footer = { tagline: textOr(D.sections.footer[L].tagline, D.sections.footer[O].tagline) };
    });
    return out;
  }

  /* =====================================================================
     التحقق قبل النشر
     ===================================================================== */
  function validate() {
    const D = S.D;
    const errs = [];
    S.bad = new Set();
    const bad = (path, msg, tab) => {
      S.bad.add(path);
      errs.push({ msg, tab });
    };
    const wa = digits(D.config.whatsappNumber);
    if (wa.length < 8 || wa.length > 15) bad("config.whatsappNumber", "رقم الواتساب لازم يكون بكود الدولة (من 8 إلى 15 رقم).", "contact");
    if (D.config.email.trim() && !/^\S+@\S+\.\S+$/.test(D.config.email.trim())) bad("config.email", "صيغة البريد الإلكتروني غير صحيحة.", "contact");

    const an = D.announce;
    if (an.enabled && !(an.ar.trim() || an.en.trim())) bad("announce.ar", "فعّلت الإعلان لكن نصه فاضي. اكتب النص أو أوقف الإعلان.", "tools");
    if (an.linkUrl.trim() && !/^(#\/|https?:\/\/|tel:|mailto:)/i.test(an.linkUrl.trim())) bad("announce.linkUrl", "رابط زر الإعلان لازم يبدأ بـ #/ أو https:// أو tel: أو mailto:", "tools");

    const catIds = new Set();
    D.categories.forEach((c, i) => {
      if (!/^[a-z0-9-]+$/.test(c.id) || catIds.has(c.id)) bad(`categories.${i}.id`, `معرّف القسم "${c.id}" غير صالح أو مكرر.`, "categories");
      catIds.add(c.id);
      if (!textOr(c.ar.title, c.en.title)) bad(`categories.${i}.ar.title`, "كل قسم لازم له اسم.", "categories");
    });
    if (!D.categories.length) errs.push({ msg: "لازم يكون عندك قسم واحد على الأقل للخدمات.", tab: "categories" });

    const ids = new Set();
    D.services.forEach((s, i) => {
      if (!/^[a-z0-9-]+$/.test(s.id) || ids.has(s.id)) bad(`services.${i}.id`, `رابط الخدمة "${s.id}" لازم يكون حروف إنجليزية صغيرة وأرقام وشرطة، وغير مكرر.`, "services");
      ids.add(s.id);
      if (!textOr(s.ar.title, s.en.title)) bad(`services.${i}.ar.title`, "كل خدمة لازم لها اسم.", "services");
      if (!catIds.has(s.category)) bad(`services.${i}.category`, `الخدمة "${s.ar.title}" مرتبطة بقسم غير موجود.`, "services");
    });
    D.portfolio.items.forEach((p, i) => {
      if (!textOr(p.ar.title, p.en.title)) bad(`portfolio.items.${i}.ar.title`, "كل عمل لازم له عنوان.", "portfolio");
      if (!catIds.has(p.category)) bad(`portfolio.items.${i}.category`, `العمل "${p.ar.title}" مرتبط بقسم غير موجود.`, "portfolio");
    });
    return errs;
  }

  /* =====================================================================
     حفظ المسودة محلياً
     ===================================================================== */
  let saveTimer = null;
  function markDirty() {
    if (!S.dirty) {
      S.dirty = true;
      updatePill();
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveLocal, 500);
  }
  function saveLocal() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ base: S.baseVersion, D: S.D, at: Date.now() }));
    } catch (_) {}
  }
  function clearLocal() {
    clearTimeout(saveTimer); // لا نسمح لحفظ مؤجَّل أن يعيد كتابة المسودة بعد النشر
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (_) {}
  }
  function readLocal() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }
  function updatePill() {
    const p = document.getElementById("pill");
    if (!p) return;
    p.className = "status-pill" + (S.dirty ? " dirty" : "");
    p.textContent = S.dirty ? "تعديلات غير منشورة" : "كل شيء منشور";
    const pub = document.getElementById("publishBtn");
    if (pub) pub.disabled = S.busy || !S.dirty;
  }
  window.addEventListener("beforeunload", (e) => {
    if (S.dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  /* =====================================================================
     عناصر واجهة صغيرة
     ===================================================================== */
  const icon = (name) => ICONS[name] || "";

  function fld(label, path, o) {
    o = o || {};
    const v = getP(S.D, path);
    const val = o.lines ? (v || []).join("\n") : v == null ? "" : v;
    const ltr = o.ltr || o.L === "en";
    const common = `data-b="${path}" data-k="${o.lines ? "lines" : "text"}" ${ltr ? 'dir="ltr"' : ""} ${o.ph ? `placeholder="${esc(o.ph)}"` : ""}`;
    const control =
      o.area || o.lines
        ? `<textarea rows="${o.rows || (o.lines ? 4 : 3)}" ${common}>${esc(val)}</textarea>`
        : `<input type="${o.type || "text"}" value="${esc(val)}" ${common} />`;
    return `<label class="field ${S.bad.has(path) ? "bad" : ""}"><span>${label}</span>${control}${o.hint ? `<small>${o.hint}</small>` : ""}</label>`;
  }

  function sel(label, path, options, o) {
    const v = getP(S.D, path);
    const opts = options
      .map(([val, text]) => `<option value="${esc(val)}" ${val === v ? "selected" : ""}>${esc(text)}</option>`)
      .join("");
    return `<label class="field ${S.bad.has(path) ? "bad" : ""}"><span>${label}</span><select data-b="${path}" data-k="text" ${o && o.refresh ? 'data-refresh="1"' : ""}>${opts}</select></label>`;
  }

  function chk(label, path) {
    return `<label class="check"><input type="checkbox" data-b="${path}" data-k="bool" ${getP(S.D, path) ? "checked" : ""} /><span>${label}</span></label>`;
  }

  const cols = (fn) =>
    `<div class="grid2"><div><div class="col-head">العربية</div>${fn("ar")}</div><div><div class="col-head">English</div>${fn("en")}</div></div>`;

  function iconPicker(path) {
    const cur = getP(S.D, path);
    return `<div class="field"><span>الأيقونة</span><div class="icon-grid" data-icons="${path}">${Object.keys(ICONS)
      .map((k) => `<button type="button" title="${k}" data-act="icon" data-path="${path}" data-v="${k}" class="${k === cur ? "on" : ""}">${icon(k)}</button>`)
      .join("")}</div></div>`;
  }

  const catOptions = () => S.D.categories.map((c) => [c.id, textOr(c.ar.title, c.en.title) || c.id]);

  function mvButtons(list, i, len) {
    return `<span class="mv"><button type="button" data-act="mv" data-list="${list}" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} title="أعلى">▲</button><button type="button" data-act="mv" data-list="${list}" data-i="${i}" data-d="1" ${i === len - 1 ? "disabled" : ""} title="أسفل">▼</button></span>`;
  }

  /* =====================================================================
     التبويبات
     ===================================================================== */
  /* ----- قائمة + محرر (الخدمات / الأعمال) ----- */
  function listCol(kind) {
    const isSvc = kind === "services";
    const arr = isSvc ? S.D.services : S.D.portfolio.items;
    const listName = isSvc ? "services" : "portfolio.items";
    const cur = S.sel[kind];
    const items = arr
      .map((it, i) => {
        const ico = isSvc ? icon(it.icon) : icon("image");
        const sub = isSvc ? esc(textOr(it.ar.priceHint, it.en.priceHint)) : esc(textOr(it.ar.tag, it.en.tag));
        return `<div class="list-item ${it === cur ? "active" : ""}" data-act="sel" data-kind="${kind}" data-i="${i}">
          <span class="ico">${ico}</span>
          <span class="txt"><b>${esc(textOr(it.ar.title, it.en.title) || "(بدون اسم)")}${it.hidden ? '<span class="badge">مخفية</span>' : ""}</b><small>${sub}</small></span>
          ${mvButtons(listName, i, arr.length)}
        </div>`;
      })
      .join("");
    return `<div class="list" id="listCol"><button class="btn btn-primary" style="width:100%;justify-content:center;margin-bottom:10px" data-act="add" data-list="${listName}">＋ ${isSvc ? "إضافة خدمة جديدة" : "إضافة عمل جديد"}</button>${items || '<p class="hint">لا يوجد شيء بعد.</p>'}</div>`;
  }
  function refreshList(kind) {
    const el = document.getElementById("listCol");
    if (el) el.outerHTML = listCol(kind);
  }

  function viewServices() {
    const D = S.D;
    if (!S.sel.services || !D.services.includes(S.sel.services)) S.sel.services = D.services[0] || null;
    const s = S.sel.services;
    const i = D.services.indexOf(s);
    let editor = '<div class="card"><p class="hint">اختر خدمة من القائمة أو أضف خدمة جديدة.</p></div>';
    if (s) {
      const p = `services.${i}`;
      editor = `
      <div class="card">
        <h3>${esc(textOr(s.ar.title, s.en.title) || "خدمة جديدة")}</h3>
        <div class="grid3">
          ${sel("القسم", `${p}.category`, catOptions())}
          ${fld("رابط الصفحة (إنجليزي)", `${p}.id`, { ltr: true, hint: "يظهر في العنوان: ‎#/services/...", ph: "my-service" })}
          <div class="field"><span>الظهور</span>${chk("إخفاء الخدمة مؤقتاً عن الزوار", `${p}.hidden`)}</div>
        </div>
        ${iconPicker(`${p}.icon`)}
      </div>
      <div class="card">
        <h3>الاسم والسعر والمدة</h3>
        ${cols((L) =>
          fld("اسم الخدمة", `${p}.${L}.title`, { L }) +
          fld("السعر", `${p}.${L}.priceHint`, { L, hint: L === "ar" ? "مثال: تبدأ من $10 — أو: حسب المتطلبات" : "e.g. From $10 — or: Custom quote" }) +
          fld("مدة التنفيذ", `${p}.${L}.turnaround`, { L, hint: L === "ar" ? "مثال: 2 – 4 أيام" : "e.g. 2 – 4 days" }) +
          fld("وصف مختصر (يظهر في الكارت)", `${p}.${L}.summary`, { L, area: true })
        )}
      </div>
      <div class="card">
        <h3>صفحة الخدمة</h3>
        ${cols((L) =>
          fld("ما الذي يستلمه العميل (سطر لكل بند)", `${p}.${L}.deliverables`, { L, lines: true, rows: 4 }) +
          fld("نبذة عن الخدمة", `${p}.${L}.overview`, { L, area: true, rows: 4 }) +
          fld("مناسبة لمن؟ (سطر لكل بند)", `${p}.${L}.idealFor`, { L, lines: true }) +
          fld("ما نحتاجه من العميل (سطر لكل بند)", `${p}.${L}.youProvide`, { L, lines: true })
        )}
      </div>
      <div class="card">
        <h3>أسئلة عن هذه الخدمة</h3>
        ${s.ar.faq
          .map(
            (_, j) => `<div class="sub-item"><div class="sub-head"><span class="grow">سؤال ${j + 1}</span><button class="btn btn-sm btn-danger" data-act="svc-faq-del" data-i="${i}" data-j="${j}">حذف</button></div>
          ${cols((L) => fld("السؤال", `${p}.${L}.faq.${j}.q`, { L }) + fld("الإجابة", `${p}.${L}.faq.${j}.a`, { L, area: true }))}</div>`
          )
          .join("")}
        <button class="btn btn-sm" data-act="svc-faq-add" data-i="${i}">＋ إضافة سؤال</button>
      </div>
      <div class="row-actions"><button class="btn" data-act="dup" data-i="${i}">نسخ هذه الخدمة</button><button class="btn btn-danger" data-act="del" data-list="services" data-i="${i}">حذف هذه الخدمة نهائياً</button></div>`;
    }
    return `
      <h2>الخدمات والأسعار</h2>
      <p class="lead">أضف خدمات جديدة أو عدّل الأسعار والمدد والمميزات. التغيير يظهر في الكروت وصفحة الخدمة ونموذج الطلب والشات تلقائياً.</p>
      <div class="split">${listCol("services")}<div>${editor}</div></div>`;
  }

  function viewCategories() {
    const D = S.D;
    return `
      <h2>أقسام الخدمات</h2>
      <p class="lead">الأقسام هي أزرار التصفية في صفحة الخدمات والأعمال (مثل: خدمات الأعمال، المواقع والتطبيقات). يمكنك إضافة قسم جديد.</p>
      ${D.categories
        .map(
          (c, i) => `<div class="card"><div class="sub-head" style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
            ${mvButtons("categories", i, D.categories.length)}
            <b class="grow" style="flex:1">${esc(textOr(c.ar.title, c.en.title) || "قسم جديد")}</b>
            <button class="btn btn-sm btn-danger" data-act="del" data-list="categories" data-i="${i}">حذف</button></div>
          <div class="grid3">${fld("معرّف القسم (إنجليزي)", `categories.${i}.id`, { ltr: true, hint: "لا تغيّره بعد ربط الخدمات به" })}</div>
          ${cols((L) =>
            fld("اسم الزر القصير", `categories.${i}.${L}.tab`, { L }) +
            fld("عنوان القسم", `categories.${i}.${L}.title`, { L }) +
            fld("وصف القسم", `categories.${i}.${L}.description`, { L, area: true, rows: 2 })
          )}</div>`
        )
        .join("")}
      <button class="btn btn-primary" data-act="add" data-list="categories">＋ إضافة قسم جديد</button>`;
  }

  function viewPortfolio() {
    const D = S.D;
    if (!S.sel.portfolio || !D.portfolio.items.includes(S.sel.portfolio)) S.sel.portfolio = D.portfolio.items[0] || null;
    const it = S.sel.portfolio;
    const i = D.portfolio.items.indexOf(it);
    let editor = '<div class="card"><p class="hint">اختر عملاً من القائمة أو أضف عملاً جديداً.</p></div>';
    if (it) {
      const p = `portfolio.items.${i}`;
      editor = `<div class="card"><h3>${esc(textOr(it.ar.title, it.en.title) || "عمل جديد")}</h3>
        <div class="grid3">
          ${sel("القسم", `${p}.category`, catOptions())}
          ${sel("لون الكارت", `${p}.accent`, ACCENTS)}
          <div class="field"><span>الظهور</span>${chk("إخفاء العمل مؤقتاً", `${p}.hidden`)}</div>
        </div></div>
        <div class="card">${cols((L) =>
          fld("التصنيف الصغير (مثل: تصميم موقع)", `${p}.${L}.tag`, { L }) +
          fld("عنوان العمل", `${p}.${L}.title`, { L }) +
          fld("وصف مختصر", `${p}.${L}.summary`, { L, area: true, rows: 2 }) +
          fld("تفاصيل العمل (تظهر عند الضغط)", `${p}.${L}.details`, { L, area: true, rows: 4 }) +
          fld("أرقام ونتائج", `${p}.${L}.metrics`, { L, hint: L === "ar" ? "مثال: 18 شريحة • تسليم خلال 72 ساعة" : "e.g. 18 slides • 72h delivery" })
        )}</div>
        <div class="row-actions"><button class="btn btn-danger" data-act="del" data-list="portfolio.items" data-i="${i}">حذف هذا العمل</button></div>`;
    }
    return `
      <h2>معرض الأعمال</h2>
      <p class="lead">أضف نماذج أعمالك لتعرضها للعملاء. يمكنك إخفاء أي عمل مؤقتاً دون حذفه.</p>
      ${cols((L) => fld("عنوان القسم", `sections.portfolio.${L}.title`, { L }) + fld("وصف القسم", `sections.portfolio.${L}.subtitle`, { L, area: true, rows: 2 }))}
      <div class="split">${listCol("portfolio")}<div>${editor}</div></div>`;
  }

  function viewFaq() {
    const D = S.D;
    return `
      <h2>الأسئلة الشائعة</h2>
      <p class="lead">الإجابات التي تظهر في صفحة الأسئلة الشائعة.</p>
      ${D.faq.items
        .map(
          (f, i) => `<div class="card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">${mvButtons("faq.items", i, D.faq.items.length)}<b style="flex:1">سؤال ${i + 1}</b><button class="btn btn-sm btn-danger" data-act="del" data-list="faq.items" data-i="${i}">حذف</button></div>
          ${cols((L) => fld("السؤال", `faq.items.${i}.${L}.q`, { L }) + fld("الإجابة", `faq.items.${i}.${L}.a`, { L, area: true }))}</div>`
        )
        .join("")}
      <button class="btn btn-primary" data-act="add" data-list="faq.items">＋ إضافة سؤال</button>`;
  }

  function viewHome() {
    const D = S.D;
    return `
      <h2>الصفحة الرئيسية والنصوص</h2>
      <p class="lead">النص الرئيسي والأزرار والأرقام التي تظهر في أول الموقع.</p>
      <div class="card"><h3>العنوان الرئيسي</h3>${cols((L) =>
        fld("الشارة الصغيرة أعلى العنوان", `hero.${L}.eyebrow`, { L }) +
        fld("بداية العنوان", `hero.${L}.titleStart`, { L }) +
        fld("الكلمة المميزة بلون مختلف", `hero.${L}.titleHighlight`, { L }) +
        fld("النص التوضيحي", `hero.${L}.subtitle`, { L, area: true }) +
        fld("زر الطلب", `hero.${L}.primaryCta`, { L }) +
        fld("زر استعراض الخدمات", `hero.${L}.secondaryCta`, { L })
      )}</div>
      <div class="card"><h3>نقاط الثقة والشارات</h3>${cols((L) =>
        fld("نقاط الثقة (سطر لكل نقطة)", `hero.${L}.trust`, { L, lines: true, rows: 3 }) +
        fld("الشارة العلوية العائمة", `hero.${L}.floatTop`, { L }) +
        fld("الشارة السفلية العائمة", `hero.${L}.floatBottom`, { L }) +
        fld("عنوان صندوق الخدمات", `hero.${L}.showcaseTitle`, { L }) +
        fld("وصف صندوق الخدمات", `hero.${L}.showcaseSubtitle`, { L })
      )}</div>
      <div class="card"><h3>الأرقام</h3>
        ${chk("الرقم الأول = عدد الخدمات الظاهرة تلقائياً", "autoCount")}
        ${D.stats
          .map(
            (s, i) => `<div class="sub-item"><div class="sub-head"><span class="grow">رقم ${i + 1}</span><button class="btn btn-sm btn-danger" data-act="del" data-list="stats" data-i="${i}">حذف</button></div>
          <div class="grid3">${fld("القيمة", `stats.${i}.value`, { ltr: true, ph: "24h" })}${fld("الوصف (عربي)", `stats.${i}.ar`)}${fld("الوصف (English)", `stats.${i}.en`, { L: "en" })}</div></div>`
          )
          .join("")}
        <button class="btn btn-sm" data-act="add" data-list="stats">＋ إضافة رقم</button>
      </div>
      <div class="card"><h3>الشريط المتحرك</h3>
        ${chk("يُبنى تلقائياً من أسماء الخدمات الظاهرة", "autoMarquee")}
        ${D.autoMarquee ? '<p class="hint">يتحدّث الشريط عند إضافة خدمة أو تغيير اسمها.</p>' : cols((L) => fld("كلمات الشريط (سطر لكل كلمة)", `hero.${L}.marquee`, { L, lines: true, rows: 5 }))}
      </div>
      <div class="card"><h3>عناوين صفحة الخدمات</h3>${cols((L) =>
        fld("الشارة الصغيرة", `sections.services.${L}.eyebrow`, { L }) +
        fld("العنوان", `sections.services.${L}.title`, { L }) +
        fld("الوصف", `sections.services.${L}.subtitle`, { L, area: true, rows: 2 })
      )}</div>
      <div class="card"><h3>عنوان الموقع في المتصفح ومحركات البحث</h3>${cols((L) =>
        fld("عنوان الصفحة", `meta.${L}.title`, { L }) + fld("الوصف", `meta.${L}.description`, { L, area: true, rows: 2 })
      )}</div>`;
  }

  function viewWhy() {
    const D = S.D;
    return `
      <h2>المميزات وخطوات العمل</h2>
      <p class="lead">قسم "لماذا نحن" وخطوات العمل من الطلب حتى التسليم.</p>
      <div class="card"><h3>عناوين "لماذا نحن"</h3>${cols((L) => fld("الشارة", `sections.why.${L}.eyebrow`, { L }) + fld("العنوان", `sections.why.${L}.title`, { L }))}</div>
      ${D.why.items
        .map(
          (w, i) => `<div class="card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">${mvButtons("why.items", i, D.why.items.length)}<b style="flex:1">ميزة ${i + 1}</b><button class="btn btn-sm btn-danger" data-act="del" data-list="why.items" data-i="${i}">حذف</button></div>
          ${iconPicker(`why.items.${i}.icon`)}
          ${cols((L) => fld("العنوان", `why.items.${i}.${L}.title`, { L }) + fld("الوصف", `why.items.${i}.${L}.desc`, { L, area: true, rows: 2 }))}</div>`
        )
        .join("")}
      <p><button class="btn btn-primary" data-act="add" data-list="why.items">＋ إضافة ميزة</button></p>
      <div class="card"><h3>عناوين "كيف نعمل"</h3>${cols((L) => fld("الشارة", `sections.process.${L}.eyebrow`, { L }) + fld("العنوان", `sections.process.${L}.title`, { L }))}</div>
      ${D.process.steps
        .map(
          (s, i) => `<div class="card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">${mvButtons("process.steps", i, D.process.steps.length)}<b style="flex:1">خطوة ${String(i + 1).padStart(2, "0")}</b><button class="btn btn-sm btn-danger" data-act="del" data-list="process.steps" data-i="${i}">حذف</button></div>
          ${cols((L) => fld("العنوان", `process.steps.${i}.${L}.title`, { L }) + fld("الوصف", `process.steps.${i}.${L}.desc`, { L, area: true, rows: 2 }))}</div>`
        )
        .join("")}
      <button class="btn btn-primary" data-act="add" data-list="process.steps">＋ إضافة خطوة</button>`;
  }

  function viewContact() {
    return `
      <h2>التواصل ونموذج الطلب</h2>
      <p class="lead">أرقامك وحساباتك التي تظهر في صفحة التواصل وأسفل الموقع وزر الواتساب.</p>
      <div class="card"><h3>بيانات التواصل</h3>
        <div class="grid2">
          ${fld("رقم الواتساب (بكود الدولة وبدون +)", "config.whatsappNumber", { ltr: true, type: "tel", ph: "201131679057" })}
          ${fld("الرقم الظاهر للزوار", "config.displayPhone", { ltr: true, ph: "+20 113 167 9057" })}
          ${fld("البريد الإلكتروني", "config.email", { ltr: true, hint: "اتركه فارغاً لإخفائه من الموقع" })}
          <div></div>
          ${fld("رابط إنستجرام", "config.instagram", { ltr: true, hint: "اتركه فارغاً لإخفائه" })}
          ${fld("رابط فيسبوك", "config.facebook", { ltr: true, hint: "اتركه فارغاً لإخفائه" })}
        </div>
        ${cols((L) => fld("نطاق العمل", `config.location.${L}`, { L }))}
      </div>
      <div class="card"><h3>نصوص صفحة الطلب</h3>${cols((L) =>
        fld("الشارة", `sections.order.${L}.eyebrow`, { L }) +
        fld("العنوان", `sections.order.${L}.title`, { L }) +
        fld("الوصف", `sections.order.${L}.subtitle`, { L, area: true, rows: 2 }) +
        fld("عنوان التواصل المباشر", `sections.order.${L}.directTitle`, { L }) +
        fld("وصف التواصل المباشر", `sections.order.${L}.directDesc`, { L, area: true, rows: 2 })
      )}</div>
      <div class="card"><h3>قائمة اختيار الخدمة وموعد التسليم</h3>
        <p class="hint">قائمة الخدمات في النموذج تُبنى تلقائياً من خدماتك الظاهرة.</p>
        ${cols((L) =>
          fld("خيار إضافي في آخر القائمة", `sections.order.${L}.multi`, { L, hint: L === "ar" ? "مثال: أكثر من خدمة / مشروع متكامل — اتركه فارغاً لحذفه" : "" }) +
          fld("خيارات موعد التسليم (سطر لكل خيار)", `sections.order.${L}.timeline`, { L, lines: true })
        )}
      </div>
      <div class="card"><h3>أسفل الموقع</h3>${cols((L) => fld("الجملة التعريفية", `sections.footer.${L}.tagline`, { L, area: true, rows: 2 }))}</div>`;
  }

  function viewHistory() {
    const h = S.history;
    return `
      <h2>النسخ والاستعادة</h2>
      <p class="lead">كل مرة تنشر فيها، النسخة السابقة تُحفظ هنا (آخر 30 نسخة).</p>
      <div class="card"><h3>النسخ السابقة</h3>
        ${
          h == null
            ? '<p class="hint">جارٍ التحميل…</p>'
            : h.length
            ? h
                .map(
                  (x) => `<div class="hist-row"><span class="grow">${new Date(x.saved_at).toLocaleString("ar-EG")}<br /><small class="hint">${esc(x.saved_by || "")}</small></span><button class="btn btn-sm" data-act="restore" data-id="${x.id}">استعادة هذه النسخة</button></div>`
                )
                .join("")
            : '<p class="hint">لا توجد نسخ سابقة بعد — ستظهر هنا بعد أول نشر.</p>'
        }
      </div>
      <div class="card"><h3>نسخة احتياطية</h3>
        <p class="hint">حمّل ملفاً بكل محتوى الموقع الحالي في اللوحة، أو ارفع ملفاً سبق تحميله.</p>
        <div class="row-actions">
          <button class="btn" data-act="export">تحميل نسخة (JSON)</button>
          <label class="btn" style="cursor:pointer">رفع نسخة<input type="file" accept="application/json,.json" id="importFile" hidden /></label>
        </div>
      </div>
      <div class="card"><h3>الرجوع للمحتوى الأصلي</h3>
        <p class="hint">يلغي كل ما نُشر من اللوحة ويعيد الموقع لمحتوى الملفات الأصلي. النسخة الحالية تُحفظ في السجل أعلاه.</p>
        <button class="btn btn-danger" data-act="reset">الرجوع للأصل ونشره</button>
      </div>`;
  }

  const TABS = [
    ["dash", "نظرة عامة", "chart"],
    ["orders", "الطلبات", "inbox"],
    ["customers", "العملاء", "users"],
    ["services", "الخدمات والأسعار", "briefcase"],
    ["prices", "الأسعار (تعديل سريع)", "tag"],
    ["categories", "أقسام الخدمات", "layers"],
    ["portfolio", "معرض الأعمال", "image"],
    ["faq", "الأسئلة الشائعة", "message"],
    ["home", "الصفحة الرئيسية", "star"],
    ["why", "المميزات وخطوات العمل", "shield"],
    ["contact", "التواصل والطلب", "headset"],
    ["tools", "أدوات الموقع", "settings"],
    ["team", "الفريق والصلاحيات", "users"],
    ["history", "النسخ والاستعادة", "clock"],
  ];

  /* الصلاحيات: المالك له كل شيء. orders_manage تتضمن orders_view. (الفرض الحقيقي في قاعدة البيانات؛ هنا إخفاء للواجهة فقط) */
  const TAB_PERM = {
    orders: "orders_view",
    customers: "orders_view",
    services: "content",
    prices: "content",
    categories: "content",
    portfolio: "content",
    faq: "content",
    home: "content",
    why: "content",
    contact: "content",
    history: "content",
    team: "team",
  };
  function can(p) {
    const m = S.me;
    if (!m || m.is_owner) return true;
    const ps = m.perms || [];
    return ps.includes(p) || (p === "orders_view" && ps.includes("orders_manage"));
  }
  const canTab = (id) => !TAB_PERM[id] || can(TAB_PERM[id]);

  function viewFor(tab) {
    const X = plus().views;
    return { dash: X.dash, orders: X.orders, customers: X.customers, services: viewServices, prices: X.prices, categories: viewCategories, portfolio: viewPortfolio, faq: viewFaq, home: viewHome, why: viewWhy, contact: viewContact, tools: X.tools, team: X.team, history: viewHistory }[tab]();
  }

  // إضافات اللوحة (admin-plus.js): نظرة عامة، الطلبات، العملاء، الأسعار السريعة، الأدوات
  let _plus = null;
  function plus() {
    if (!_plus) {
      _plus = window.SAHM_ADMIN_PLUS.create({
        S, B, esc, icon, toast, render, textOr, errText, fld, sel, chk, cols, can, canTab,
        onAuthLost(e) {
          B.team.logout();
          S.D = null;
          S.loginMsg = errText(e);
          _plus && _plus.stop();
          render();
        },
      });
    }
    return _plus;
  }

  /* =====================================================================
     الرسم الرئيسي
     ===================================================================== */
  function viewLogin(msg) {
    return `<div class="login-wrap"><form class="login-card" id="loginForm" autocomplete="on">
      <div class="brand"><img src="assets/sahm-logo.png" alt="SAHM" /><h1>لوحة تحكم SAHM</h1></div>
      <p>سجّل الدخول بحساب الفريق للتحكم في محتوى الموقع.</p>
      <label class="field"><span>البريد الإلكتروني</span><input type="email" name="email" dir="ltr" required autocomplete="username" /></label>
      <label class="field"><span>كلمة المرور</span><input type="password" name="password" dir="ltr" required autocomplete="current-password" /></label>
      <div class="err-text" id="loginErr">${esc(msg || "")}</div>
      <button class="btn btn-primary" type="submit">دخول</button>
      <p style="margin:14px 0 0;font-size:13px"><a href="index.html">← العودة للموقع</a></p>
    </form></div>`;
  }

  function render() {
    const y = window.scrollY;
    if (!B || !B.enabled()) {
      $app.innerHTML = `<div class="login-wrap"><div class="login-card"><h1>لوحة التحكم غير مفعّلة</h1><p>الربط بقاعدة البيانات غير مضبوط في config.js.</p></div></div>`;
      return;
    }
    if (!B.team.isLoggedIn() || !S.D) {
      $app.innerHTML = viewLogin(S.loginMsg);
      return;
    }
    const sess = B.team.session() || {};
    if (!canTab(S.tab)) S.tab = "dash";
    const pend = can("orders_view") ? plus().pendingCount() : 0;
    const counts = { services: S.D.services.length, portfolio: S.D.portfolio.items.length, faq: S.D.faq.items.length, orders: pend || null };
    const canPublish = can("content");
    const who = S.me && S.me.name && !S.me.is_owner ? `${S.me.name} — ${sess.email || ""}` : sess.email || "";
    $app.innerHTML = `
      <header class="topbar">
        <span class="brand"><img src="assets/sahm-logo.png" alt="" />لوحة التحكم</span>
        ${canPublish ? `<span class="status-pill ${S.dirty ? "dirty" : ""}" id="pill">${S.dirty ? "تعديلات غير منشورة" : "كل شيء منشور"}</span>` : ""}
        <span class="grow" style="flex:1"></span>
        <span class="hint hide-sm">${esc(who)}${S.me && S.me.is_owner && !S.me.legacy ? " · المالك" : ""}</span>
        ${canPublish ? `<button class="btn btn-sm" data-act="preview">معاينة</button>
        <button class="btn btn-primary" id="publishBtn" data-act="publish" ${S.dirty && !S.busy ? "" : "disabled"}>نشر التغييرات</button>` : ""}
        <button class="btn btn-sm btn-ghost" data-act="logout">خروج</button>
      </header>
      <div class="layout">
        <nav class="side" aria-label="الأقسام">
          ${TABS.filter(([id]) => canTab(id)).map(
            ([id, label, ic]) =>
              `<button type="button" data-tab="${id}" class="${S.tab === id ? "active" : ""}">${icon(ic)}<span>${label}</span>${counts[id] != null ? `<span class="count ${id === "orders" ? "hot" : ""}">${counts[id]}</span>` : ""}</button>`
          ).join("")}
        </nav>
        <main class="main" id="main">${viewFor(S.tab)}</main>
      </div>`;
    window.scrollTo(0, y);
  }

  /* =====================================================================
     التحميل والنشر
     ===================================================================== */
  async function load() {
    S.loadError = "";
    S.restored = false;
    let res = null;
    try {
      S.me = await B.team.me();
    } catch (e) {
      S.me = null;
      S.loadError = errText(e);
    }
    try {
      res = await B.getSiteContent(null);
    } catch (e) {
      S.loadError = S.loadError || errText(e);
    }
    S.baseVersion = res ? res.version : null;
    CMS.apply(res ? res.value : null, { keepHidden: true });
    S.D = buildDraft();
    const local = readLocal();
    // نسترجع المسودة المحلية فقط إن كانت مختلفة فعلاً عن المنشور
    if (local && local.D && local.base === S.baseVersion && JSON.stringify(local.D) !== JSON.stringify(S.D)) {
      S.D = local.D;
      S.dirty = true;
      S.restored = true;
    } else {
      S.dirty = false;
      if (local) clearLocal();
    }
    S.sel = { services: null, portfolio: null };
    render();
    plus().start();
  }

  async function boot() {
    if (B && B.enabled() && B.team.isLoggedIn()) {
      S.loginMsg = "";
      await load();
      if (S.loadError && /انتهت الجلسة|غير مسموح/.test(S.loadError)) {
        plus().stop();
        B.team.logout();
        S.D = null;
        S.loginMsg = S.loadError;
        render();
      }
    } else {
      render();
    }
  }

  async function publish() {
    if (S.busy) return;
    const errs = validate();
    if (errs.length) {
      toast(errs[0].msg + (errs.length > 1 ? ` (و${errs.length - 1} ملاحظات أخرى)` : ""), "err");
      S.tab = errs[0].tab;
      render();
      return;
    }
    S.busy = true;
    updatePill();
    let retry = false;
    try {
      const value = compose();
      const res = await B.team.saveSite(value, S.baseVersion);
      S.baseVersion = res.version;
      CMS.apply(value, { keepHidden: true });
      S.dirty = false;
      S.restored = false;
      clearLocal();
      S.history = null;
      toast("تم النشر ✓ التعديلات ظاهرة الآن لكل زوار الموقع.", "ok");
    } catch (e) {
      if (e && e.code === "version_conflict") {
        // شخص/جهاز آخر نشر بعد فتح اللوحة: نسأل قبل استبدال نسخته
        if (
          confirm(
            "تم نشر تعديلات من جهاز آخر بعد أن فتحت اللوحة.\nهل تريد نشر تعديلاتك أنت فوقها؟ (ستُستبدل تعديلاته، ويمكنك الرجوع لها من \"النسخ والاستعادة\")"
          )
        ) {
          try {
            const cur = await B.getSiteContent(null);
            S.baseVersion = cur ? cur.version : null;
            retry = true;
          } catch (e2) {
            toast(errText(e2), "err");
          }
        }
      } else {
        toast(errText(e), "err");
      }
      if (e && (e.code === "auth" || e.code === "forbidden")) {
        plus().stop();
        B.team.logout();
        S.D = null;
        S.loginMsg = errText(e);
      }
    } finally {
      S.busy = false;
      render();
    }
    if (retry) return publish();
  }

  /* =====================================================================
     الأحداث
     ===================================================================== */
  const LISTS = {
    services: () => S.D.services,
    categories: () => S.D.categories,
    "portfolio.items": () => S.D.portfolio.items,
    "faq.items": () => S.D.faq.items,
    "why.items": () => S.D.why.items,
    "process.steps": () => S.D.process.steps,
    stats: () => S.D.stats,
  };

  function newItem(list) {
    const cat = (S.D.categories[0] && S.D.categories[0].id) || "";
    if (list === "services")
      return {
        id: uid("service"),
        hidden: false,
        category: cat,
        icon: "star",
        ar: { title: "خدمة جديدة", priceHint: "حسب المتطلبات", summary: "", deliverables: [], turnaround: "", overview: "", idealFor: [], youProvide: [], faq: [] },
        en: { title: "New service", priceHint: "Custom quote", summary: "", deliverables: [], turnaround: "", overview: "", idealFor: [], youProvide: [], faq: [] },
      };
    if (list === "categories")
      return { id: uid("cat"), ar: { tab: "قسم جديد", title: "قسم جديد", description: "" }, en: { tab: "New section", title: "New section", description: "" } };
    if (list === "portfolio.items")
      return {
        id: uid("work"),
        hidden: false,
        category: cat,
        accent: "blue",
        ar: { tag: "تصنيف", title: "عمل جديد", summary: "", details: "", metrics: "" },
        en: { tag: "Category", title: "New work", summary: "", details: "", metrics: "" },
      };
    if (list === "faq.items") return { ar: { q: "", a: "" }, en: { q: "", a: "" } };
    if (list === "why.items") return { icon: "star", ar: { title: "ميزة جديدة", desc: "" }, en: { title: "New feature", desc: "" } };
    if (list === "process.steps") return { ar: { title: "خطوة جديدة", desc: "" }, en: { title: "New step", desc: "" } };
    if (list === "stats") return { value: "0", ar: "", en: "" };
    return null;
  }

  function onAction(btn, ev) {
    const act = btn.dataset.act;
    const list = btn.dataset.list;
    const i = Number(btn.dataset.i);

    if (act === "sel") {
      const kind = btn.dataset.kind;
      const arr = kind === "services" ? S.D.services : S.D.portfolio.items;
      S.sel[kind] = arr[i];
      render();
      return;
    }
    if (act === "icon") {
      setP(S.D, btn.dataset.path, btn.dataset.v);
      btn.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === btn));
      markDirty();
      if (S.tab === "services") refreshList("services");
      return;
    }
    if (act === "add") {
      const item = newItem(list);
      LISTS[list]().push(item);
      if (list === "services") S.sel.services = item;
      if (list === "portfolio.items") S.sel.portfolio = item;
      markDirty();
      render();
      return;
    }
    if (act === "del") {
      const arr = LISTS[list]();
      const item = arr[i];
      if (list === "categories") {
        const used = S.D.services.some((s) => s.category === item.id) || S.D.portfolio.items.some((p) => p.category === item.id);
        if (used) return toast("لا يمكن حذف قسم مرتبط بخدمات أو أعمال. انقلها لقسم آخر أولاً.", "err");
      }
      if (!confirm("متأكد من الحذف؟ لن يظهر هذا العنصر في الموقع بعد النشر.")) return;
      arr.splice(i, 1);
      markDirty();
      render();
      return;
    }
    if (act === "mv") {
      const arr = LISTS[list]();
      const j = i + Number(btn.dataset.d);
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      markDirty();
      render();
      ev.stopPropagation();
      return;
    }
    if (act === "svc-faq-add") {
      LANGS.forEach((L) => S.D.services[i][L].faq.push({ q: "", a: "" }));
      markDirty();
      render();
      return;
    }
    if (act === "svc-faq-del") {
      const j = Number(btn.dataset.j);
      LANGS.forEach((L) => S.D.services[i][L].faq.splice(j, 1));
      markDirty();
      render();
      return;
    }
    if (act === "preview") {
      const errs = validate();
      if (errs.length) {
        toast(errs[0].msg, "err");
        return;
      }
      try {
        localStorage.setItem(PREVIEW_KEY, JSON.stringify(compose()));
      } catch (_) {}
      window.open("index.html?preview=1#/services", "_blank");
      return;
    }
    if (act === "publish") return publish();
    if (act === "dup") {
      const src = S.D.services[i];
      const copy = clone(src);
      copy.id = slug(src.id) + "-" + Math.random().toString(36).slice(2, 5);
      copy.ar.title = (src.ar.title || "") + " (نسخة)";
      copy.en.title = (src.en.title || "") + " (copy)";
      S.D.services.splice(i + 1, 0, copy);
      S.sel.services = copy;
      markDirty();
      render();
      toast("تم نسخ الخدمة. عدّل اسمها ورابطها ثم انشر.", "ok");
      return;
    }
    if (act === "logout") {
      if (S.dirty && !confirm("عندك تعديلات غير منشورة (محفوظة كمسودة على هذا الجهاز). تسجيل الخروج؟")) return;
      plus().stop();
      B.team.logout();
      S.D = null;
      S.loginMsg = "";
      render();
      return;
    }
    if (act === "discard-draft") {
      if (!confirm("تجاهل تعديلاتك غير المنشورة؟")) return;
      clearLocal();
      S.dirty = false;
      S.restored = false;
      load();
      return;
    }
    if (act === "export") {
      const blob = new Blob([JSON.stringify(compose(), null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "sahm-site-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      return;
    }
    if (act === "restore") {
      if (!confirm("استعادة هذه النسخة ونشرها الآن؟ النسخة الحالية ستُحفظ في السجل.")) return;
      B.team
        .restoreSite(Number(btn.dataset.id))
        .then(() => {
          toast("تمت الاستعادة ونشر النسخة ✓", "ok");
          clearLocal();
          S.history = null;
          return load();
        })
        .catch((e) => toast(errText(e), "err"));
      return;
    }
    if (act === "reset") {
      if (!confirm("الرجوع لمحتوى الموقع الأصلي ونشره؟ (يمكنك استعادة النسخة الحالية من السجل)")) return;
      B.team
        .resetSite()
        .then(() => {
          toast("رجع الموقع للمحتوى الأصلي ✓", "ok");
          clearLocal();
          S.history = null;
          S.tab = "dash";
          return load();
        })
        .catch((e) => toast(errText(e), "err"));
    }
  }

  document.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]");
    if (tab) {
      S.tab = tab.dataset.tab;
      if (S.tab === "history" && S.history == null) {
        B.team
          .siteHistory()
          .then((h) => {
            S.history = h || [];
            if (S.tab === "history") render();
          })
          .catch((err) => toast(errText(err), "err"));
      }
      render();
      window.scrollTo(0, 0);
      return;
    }
    const btn = e.target.closest("[data-act]");
    if (btn && !btn.disabled) onAction(btn, e);
  });

  function onInput(e) {
    const el = e.target.closest("[data-b]");
    if (!el) return;
    const kind = el.dataset.k;
    let v;
    if (kind === "bool") v = el.dataset.inv ? !el.checked : el.checked;
    else if (kind === "lines") v = el.value.split("\n");
    else v = el.value;
    setP(S.D, el.dataset.b, v);
    S.bad.delete(el.dataset.b);
    markDirty();
    const path = el.dataset.b;
    if (/^services\./.test(path)) refreshList("services");
    else if (/^portfolio\.items\./.test(path)) refreshList("portfolio");
    if (kind === "bool" || el.dataset.refresh) {
      // مفاتيح تغيّر شكل الصفحة (مثل الشريط المتحرك التلقائي)
      if (path === "autoMarquee" || path === "autoCount") render();
    }
  }
  document.addEventListener("input", onInput);
  document.addEventListener("change", (e) => {
    if (e.target.id === "importFile") {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const json = JSON.parse(String(rd.result));
          if (!json || typeof json !== "object" || !json.content) throw new Error("bad");
          CMS.apply(json, { keepHidden: true });
          S.D = buildDraft();
          S.sel = { services: null, portfolio: null };
          markDirty();
          render();
          toast("تم تحميل النسخة في اللوحة. اضغط نشر التغييرات لتطبيقها.", "ok");
        } catch (_) {
          toast("الملف غير صالح.", "err");
        }
      };
      rd.readAsText(f);
      return;
    }
    if (e.target.matches("select[data-b], input[type=checkbox][data-b]")) onInput(e);
  });

  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "loginForm") return;
    e.preventDefault();
    const f = e.target;
    const err = document.getElementById("loginErr");
    const btn = f.querySelector("button[type=submit]");
    err.textContent = "";
    btn.disabled = true;
    try {
      await B.team.login(f.email.value.trim(), f.password.value);
      S.loginMsg = "";
      await load();
    } catch (ex) {
      err.textContent = errText(ex);
      btn.disabled = false;
    }
  });

  // اختصار Ctrl+S / ⌘S = نشر التغييرات
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
      e.preventDefault();
      if (S.D && S.dirty && !S.busy && can("content")) publish();
    }
  });

  window.SAHM_ADMIN = { boot, state: S, compose, buildDraft };
  boot();
})();
