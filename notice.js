/* SAHM — إعلان أعلى الموقع + حالة التوفر (يتحكم فيهما صاحب الموقع من لوحة الأدمن → أدوات الموقع)
   - config.announcement: { enabled, style: info|promo|warn, ar, en, linkUrl, linkAr, linkEn }
   - config.availability: open | busy | closed  (+ availabilityText لكل حالة)
   كل النصوص تُكتب بـ textContent، والروابط تُقبل فقط بصيغ آمنة. */
(function () {
  "use strict";
  const KEY = "sahm_notice_closed_v1";
  const DEF = {
    busy: { ar: "ضغط عمل حالياً — الرد قد يتأخر قليلاً", en: "High workload — replies may take a little longer" },
    closed: { ar: "استلام المشاريع متوقف مؤقتاً — نعود قريباً", en: "Not taking new projects right now — back soon" },
  };
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ar");
  const safeUrl = (u) => (/^(#\/|https?:\/\/|tel:|mailto:)/i.test(String(u || "").trim()) ? String(u).trim() : "");

  function closedKey(a) {
    return [a.ar, a.en, a.linkUrl].join("|");
  }
  function wasClosed(a) {
    try {
      return sessionStorage.getItem(KEY) === closedKey(a);
    } catch (_) {
      return false;
    }
  }

  function apply() {
    const cfg = window.SAHM_CONFIG || {};
    const L = lang();
    const other = L === "ar" ? "en" : "ar";

    // 1) حالة التوفر (الشارة الصغيرة في الصفحة الرئيسية)
    const st = cfg.availability === "busy" || cfg.availability === "closed" ? cfg.availability : "open";
    document.documentElement.setAttribute("data-avail", st);
    const eb = document.getElementById("heroEyebrow");
    if (eb && st !== "open") {
      const t = (cfg.availabilityText && cfg.availabilityText[st]) || {};
      eb.textContent = t[L] || t[other] || DEF[st][L];
    }

    // 2) شريط الإعلان
    const a = cfg.announcement || {};
    const text = a.enabled ? String(a[L] || a[other] || "").trim() : "";
    let bar = document.getElementById("sahmNotice");
    if (!text || wasClosed(a)) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "sahmNotice";
      bar.setAttribute("role", "status");
      document.body.insertBefore(bar, document.body.firstChild);
    }
    const style = ["info", "promo", "warn"].includes(a.style) ? a.style : "info";
    bar.className = "sahm-notice sahm-notice--" + style;
    bar.textContent = "";
    const span = document.createElement("span");
    span.textContent = text;
    bar.appendChild(span);
    const url = safeUrl(a.linkUrl);
    const label = String(a["link" + (L === "ar" ? "Ar" : "En")] || a["link" + (L === "ar" ? "En" : "Ar")] || "").trim();
    if (url && label) {
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      if (/^https?:/i.test(url)) {
        link.target = "_blank";
        link.rel = "noopener";
      }
      bar.appendChild(link);
    }
    const x = document.createElement("button");
    x.type = "button";
    x.setAttribute("aria-label", L === "ar" ? "إغلاق الإعلان" : "Close announcement");
    x.textContent = "×";
    x.addEventListener("click", () => {
      try {
        sessionStorage.setItem(KEY, closedKey(a));
      } catch (_) {}
      bar.remove();
    });
    bar.appendChild(x);
  }

  document.addEventListener("sahm:rendered", apply);
  apply();
})();
