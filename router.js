/* SAHM — صفحات الموقع (راوتر بسيط يعتمد على #/المسار ويعمل على أي استضافة ثابتة) */
(function () {
  const api = window.SAHM_API;
  const pages = window.SAHM_SERVICE_PAGES;
  const byId = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // أي صفحة تُظهر أي أقسام
  const PAGE_SECTIONS = {
    home: ["heroSection"],
    services: ["services"],
    service: ["servicePage"],
    process: ["why", "process"],
    portfolio: ["portfolio"],
    faq: ["faq"],
    contact: ["order"],
    track: ["trackPage"],
    account: ["accountPage"],
    team: ["teamPage"],
  };
  const ALL_SECTIONS = Array.from(new Set(Object.values(PAGE_SECTIONS).flat()));
  const NAV_FOR_PAGE = { service: "services" };

  const lang = () => api.getLang();
  const t = () => api.getContent();
  const sp = () => pages[lang()];

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "").split("?")[0];
    const parts = raw.split("/").filter(Boolean).map(decodeURIComponent);
    const first = parts[0] || "home";
    if (first === "services" && parts[1]) return { page: "service", id: parts[1] };
    if (first === "track") return { page: "track", id: parts[1] ? parts[1].toUpperCase() : "", key: parts[2] || "" };
    if (PAGE_SECTIONS[first] && first !== "service") return { page: first };
    return { page: "home" };
  }

  function findService(id) {
    return t().servicesSection.items.find((s) => s.id === id);
  }

  function pageTitle(route) {
    const nav = t().nav;
    if (route.page === "service") {
      const item = findService(route.id);
      return item ? item.title : sp().labels.notFoundTitle;
    }
    return {
      home: null,
      services: nav.services,
      process: nav.process,
      portfolio: nav.portfolio,
      faq: nav.faq,
      contact: nav.contact,
      track: nav.track,
      account: lang() === "ar" ? "حسابي" : "My account",
      team: nav.team,
    }[route.page];
  }

  /* ---------- Breadcrumbs ---------- */
  function renderCrumbs(route) {
    const bar = byId("crumbsBar");
    if (route.page === "home") {
      bar.hidden = true;
      return;
    }
    const labels = sp().labels;
    const arrow = lang() === "ar" ? "‹" : "›";
    const pieces = [`<a href="#/">${labels.home}</a>`];
    if (route.page === "service") {
      pieces.push(`<a href="#/services">${labels.services}</a>`);
      pieces.push(`<span aria-current="page">${pageTitle(route)}</span>`);
    } else {
      pieces.push(`<span aria-current="page">${pageTitle(route)}</span>`);
    }
    byId("crumbs").innerHTML = pieces.join(`<span class="crumb-sep" aria-hidden="true">${arrow}</span>`);
    bar.hidden = false;
  }

  /* ---------- Service page ---------- */
  function checkIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  }

  function renderServicePage(id) {
    const host = byId("servicePage");
    const labels = sp().labels;
    const item = findService(id);

    if (!item) {
      host.innerHTML = `
        <div class="container svc-missing">
          <h1>${labels.notFoundTitle}</h1>
          <p>${labels.notFoundText}</p>
          <a class="btn btn-primary btn-lg" href="#/services">${labels.back}</a>
        </div>`;
      return;
    }

    const extra = sp().items[id] || { overview: item.summary, idealFor: [], youProvide: [], faq: [] };
    const content = t();
    const category = content.servicesSection.categories[item.category];
    const steps = content.processSection.steps;
    const others = content.servicesSection.items.filter((s) => s.id !== id).slice(0, 3);
    const arrow = lang() === "ar" ? "←" : "→";
    const list = (arr) => arr.map((x) => `<li><span class="tick">${checkIcon()}</span><span>${x}</span></li>`).join("");

    host.innerHTML = `
      <div class="container">
        <header class="svc-hero" data-reveal>
          <span class="svc-hero-icon" aria-hidden="true">${api.ICONS[item.icon] || ""}</span>
          <div class="svc-hero-text">
            <span class="svc-category">${category.title}</span>
            <h1>${item.title}</h1>
            <p>${item.summary}</p>
          </div>
          <dl class="svc-facts">
            <div><dt>${labels.price}</dt><dd>${item.priceHint}</dd></div>
            <div><dt>${labels.time}</dt><dd>${item.turnaround}</dd></div>
          </dl>
        </header>

        <div class="svc-layout">
          <div class="svc-main">
            <section class="svc-block" data-reveal>
              <h2>${labels.overview}</h2>
              <p>${extra.overview}</p>
            </section>

            <section class="svc-block" data-reveal>
              <h2>${labels.deliverables}</h2>
              <ul class="svc-checks">${list(item.deliverables)}</ul>
            </section>

            ${
              (extra.idealFor || []).length || (extra.youProvide || []).length
                ? `<div class="svc-two" data-reveal>
              ${
                (extra.idealFor || []).length
                  ? `<section class="svc-block">
                <h2>${labels.idealFor}</h2>
                <ul class="svc-checks">${list(extra.idealFor)}</ul>
              </section>`
                  : ""
              }
              ${
                (extra.youProvide || []).length
                  ? `<section class="svc-block">
                <h2>${labels.youProvide}</h2>
                <ul class="svc-checks">${list(extra.youProvide)}</ul>
              </section>`
                  : ""
              }
            </div>`
                : ""
            }

            <section class="svc-block" data-reveal>
              <h2>${labels.steps}</h2>
              <ol class="svc-steps">
                ${steps
                  .map(
                    (s) =>
                      `<li><span class="svc-step-num">${s.num}</span><div><h3>${s.title}</h3><p>${s.desc}</p></div></li>`
                  )
                  .join("")}
              </ol>
            </section>

            ${
              extra.faq.length
                ? `<section class="svc-block" data-reveal>
              <h2>${labels.faq}</h2>
              <div class="svc-faq">
                ${extra.faq
                  .map(
                    (f, i) =>
                      `<details ${i === 0 ? "open" : ""}><summary>${f.q}</summary><p>${f.a}</p></details>`
                  )
                  .join("")}
              </div>
            </section>`
                : ""
            }
          </div>

          <aside class="svc-side" data-reveal>
            <div class="svc-side-card">
              <h3>${labels.sideTitle}</h3>
              <p>${labels.sideText}</p>
              <div class="svc-side-facts">
                <span>${labels.price}</span><strong>${item.priceHint}</strong>
                <span>${labels.time}</span><strong>${item.turnaround}</strong>
              </div>
              <button type="button" class="btn btn-primary btn-lg btn-block btn-shine" data-svc-order="${item.title}">
                ${labels.orderBtn}<span class="cta-arrow" aria-hidden="true">${arrow}</span>
              </button>
              <button type="button" class="btn btn-ghost btn-block" data-svc-chat="${item.title}">${labels.chatBtn}</button>
              <a class="btn btn-whatsapp btn-block" target="_blank" rel="noopener"
                 href="${api.buildWhatsAppUrl(lang() === "ar" ? `مرحباً SAHM، أريد الاستفسار عن خدمة: ${item.title}` : `Hello SAHM, I would like to ask about: ${item.title}`)}">WhatsApp</a>
            </div>
          </aside>
        </div>

        <section class="svc-others" data-reveal>
          <div class="svc-others-head">
            <h2>${labels.other}</h2>
            <a href="#/services">${labels.back} ${arrow}</a>
          </div>
          <div class="svc-others-grid">
            ${others
              .map(
                (o) => `
              <a class="svc-other-card interactive-card" href="#/services/${o.id}">
                <span class="service-icon" aria-hidden="true">${api.ICONS[o.icon] || ""}</span>
                <h3>${o.title}</h3>
                <p>${o.priceHint} · ${o.turnaround}</p>
              </a>`
              )
              .join("")}
          </div>
        </section>
      </div>`;

    host.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("revealed"));
  }

  /* ---------- Route handling ---------- */
  let lastKey = "";

  function applyRoute(forceRender) {
    const route = parseHash();
    const key = route.page + (route.id ? `/${route.id}` : "");
    const changed = key !== lastKey;
    lastKey = key;

    const visible = PAGE_SECTIONS[route.page];
    ALL_SECTIONS.forEach((id) => {
      const el = byId(id);
      const show = visible.includes(id);
      el.hidden = !show;
      if (show && changed && !reduceMotion) {
        el.classList.remove("page-enter");
        void el.offsetWidth;
        el.classList.add("page-enter");
      }
    });

    if (route.page === "service") renderServicePage(route.id);
    renderCrumbs(route);

    document.body.dataset.page = route.page;
    const navKey = NAV_FOR_PAGE[route.page] || route.page;
    document.querySelectorAll(".nav-links a[data-route]").forEach((a) => {
      const active = a.dataset.route === navKey;
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    const title = pageTitle(route);
    document.title = title ? `${title} | SAHM` : t().meta.title;

    if (changed && !forceRender) window.scrollTo({ top: 0, behavior: "auto" });
    if (changed) document.dispatchEvent(new CustomEvent("sahm:route", { detail: route }));
    window.dispatchEvent(new Event("scroll"));
    // لتشغيل ظهور العناصر في الصفحة الجديدة
    document.querySelectorAll("[data-reveal]:not(.revealed)").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add("revealed");
    });
  }

  window.addEventListener("hashchange", () => applyRoute(false));
  // بعد تبديل اللغة أعد بناء الصفحة الحالية بدون القفز للأعلى
  document.addEventListener("sahm:rendered", () => applyRoute(true));

  window.SAHM_ROUTER = { parseHash };

  document.addEventListener("click", (e) => {
    const orderBtn = e.target.closest("[data-svc-order]");
    if (orderBtn) {
      api.selectService(orderBtn.getAttribute("data-svc-order"));
      return;
    }
    const chatBtn = e.target.closest("[data-svc-chat]");
    if (chatBtn && window.SAHM_CHAT) {
      window.SAHM_CHAT.openAbout(chatBtn.getAttribute("data-svc-chat"));
    }
  });

  applyRoute(true);
})();
