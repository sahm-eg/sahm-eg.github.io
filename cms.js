/* SAHM — طبقة المحتوى القابل للتعديل من لوحة الأدمن
   - يحفظ نسخة "الأصل" من data.js و service-pages.js
   - يطبّق فوقها المحتوى المنشور من قاعدة البيانات (get_site_content)
   - يستخدم نسخة مخزّنة محلياً لعرض فوري، ثم يتحقق من النسخة الأحدث في الخلفية
   لو تعذّر الاتصال أو لم يُنشر شيء، يبقى الموقع بمحتوى data.js كما هو. */
(function () {
  const CACHE_KEY = "sahm_cms_v1";
  const LANGS = ["ar", "en"];
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // نسخة الأصل قبل أي تعديل
  const pristine = {
    config: clone(window.SAHM_CONFIG || {}),
    content: clone(window.SAHM_CONTENT || {}),
    pages: clone(window.SAHM_SERVICE_PAGES || {}),
  };

  // كائنات تُستبدل كاملة (لا تُدمج) حتى يختفي ما حذفه الأدمن
  const REPLACE_PATHS = new Set([
    "servicesSection.categories",
    "servicesSection.tabs",
    "portfolioSection.filters",
  ]);

  function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  function merge(base, over, path) {
    if (over === undefined) return base;
    if (!isPlainObject(over)) return clone(over);
    if (REPLACE_PATHS.has(path)) return clone(over);
    const out = isPlainObject(base) ? base : {};
    Object.keys(over).forEach((k) => {
      out[k] = merge(out[k], over[k], path ? path + "." + k : k);
    });
    return out;
  }

  function build(over, opts) {
    const keepHidden = Boolean(opts && opts.keepHidden);
    const b = clone(pristine);
    if (isPlainObject(over)) {
      if (isPlainObject(over.config)) b.config = merge(b.config, over.config, "cfg");
      LANGS.forEach((lang) => {
        if (over.content && isPlainObject(over.content[lang])) {
          b.content[lang] = merge(b.content[lang], over.content[lang], "");
        }
        if (over.pages && over.pages[lang] && isPlainObject(over.pages[lang].items)) {
          b.pages[lang].items = clone(over.pages[lang].items);
        }
      });
    }
    if (!keepHidden) {
      LANGS.forEach((lang) => {
        const c = b.content[lang];
        if (!c) return;
        ["servicesSection", "portfolioSection"].forEach((sec) => {
          if (c[sec] && Array.isArray(c[sec].items)) c[sec].items = c[sec].items.filter((x) => !x.hidden);
        });
      });
    }
    return b;
  }

  function replaceInPlace(target, source) {
    Object.keys(target).forEach((k) => delete target[k]);
    Object.assign(target, source);
  }

  function apply(over, opts) {
    const b = build(over, opts);
    replaceInPlace(window.SAHM_CONFIG, b.config);
    replaceInPlace(window.SAHM_CONTENT, b.content);
    replaceInPlace(window.SAHM_SERVICE_PAGES, b.pages);
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      const c = raw ? JSON.parse(raw) : null;
      return c && c.value ? c : null;
    } catch (_) {
      return null;
    }
  }
  function writeCache(entry) {
    try {
      if (entry) localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
      else localStorage.removeItem(CACHE_KEY);
    } catch (_) {}
  }

  window.SAHM_CMS = {
    apply,
    build,
    pristine: () => clone(pristine),
    clearCache: () => writeCache(null),
  };

  // لوحة الأدمن تدير التحميل بنفسها
  if (window.SAHM_CMS_MANUAL) return;

  // وضع المعاينة: لوحة الأدمن تفتح الموقع بالمسودة (index.html?preview=1) قبل نشرها
  if (/[?&]preview=1/.test(location.search)) {
    try {
      const draft = JSON.parse(localStorage.getItem("sahm_cms_preview_v1") || "null");
      if (draft) {
        apply(draft);
        const bar = document.createElement("div");
        bar.setAttribute("dir", "rtl");
        bar.style.cssText =
          "position:fixed;inset-inline:0;bottom:0;z-index:99999;background:#f59e0b;color:#1c1917;font:700 14px Cairo,system-ui,sans-serif;padding:8px 14px;text-align:center";
        bar.textContent = "معاينة قبل النشر — هذه التعديلات لم تُنشر بعد ولا يراها الزوار.";
        document.body.appendChild(bar);
      }
    } catch (_) {}
    return;
  }

  // 1) تطبيق النسخة المخزّنة فوراً (قبل أن يرسم app.js الصفحة)
  const cached = readCache();
  if (cached) apply(cached.value);

  // 2) التحقق من وجود نسخة أحدث في الخلفية
  const B = window.SAHM_BACKEND;
  if (!B || !B.enabled() || !B.getSiteContent) return;

  B.getSiteContent(cached ? cached.version : null)
    .then((res) => {
      if (!res) {
        // لا يوجد محتوى منشور (تم الرجوع للأصل)
        if (cached) {
          writeCache(null);
          apply(null);
          rerender();
        }
        return;
      }
      if (res.unchanged) return;
      writeCache({ version: res.version, value: res.value });
      apply(res.value);
      rerender();
    })
    .catch(() => {
      /* بدون اتصال: يكمل الموقع بما لديه */
    });

  function rerender() {
    if (window.SAHM_API && typeof window.SAHM_API.rerender === "function") window.SAHM_API.rerender();
  }
})();
