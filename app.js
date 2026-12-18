(function () {
  const cfg = window.SAHM_CONFIG;
  const content = window.SAHM_CONTENT;

  // التخزين المحلي قد يكون ممنوعاً في بعض المتصفحات أو الاستضافات
  function readSavedLang() {
    try {
      return localStorage.getItem("sahm_lang");
    } catch (_) {
      return null;
    }
  }

  let currentLang = readSavedLang() || cfg.defaultLang || "ar";
  if (!content[currentLang]) currentLang = "ar";

  let activeServiceTab = "all";
  let activePortfolioTab = "all";
  let selectedServiceForOrder = "";
  let revealObserver = null;
  let activeStageIndex = 0;
  let modalCloseTimer = null;
  let modalReturnFocus = null;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ICONS = {
    languages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></svg>`,
    table: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>`,
    "file-text": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>`,
    presentation: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h20v14H2zM12 17v4M8 21h8M7 10l3-3 3 3 4-4"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    smartphone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    zap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    message: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function buildWhatsAppUrl(message) {
    const cleanNum = String(cfg.whatsappNumber || "").replace(/[^\d]/g, "");
    const encoded = encodeURIComponent(message || "");
    return `https://wa.me/${cleanNum}${encoded ? `?text=${encoded}` : ""}`;
  }

  function getNested(obj, path) {
    return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  function renderStaticI18n(t) {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getNested(t, el.getAttribute("data-i18n"));
      if (val !== undefined) el.textContent = val;
    });
  }

  function animateCounters() {
    document.querySelectorAll(".stat-val[data-target]").forEach((el) => {
      const raw = el.getAttribute("data-target");
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2] || "";
      const duration = 700;
      const start = performance.now();

      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // يبدأ العدّاد عندما تظهر الأرقام على الشاشة
  function animateCountersWhenVisible() {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      animateCounters();
    });
    observer.observe(byId("heroStats"));
  }

  function getStageSceneHtml(modeId) {
    if (modeId === "ppt") {
      return `
        <div class="stage-scene scene-ppt">
          <div class="scene-ppt-lines">
            <span class="scene-bar accent"></span>
            <span class="scene-bar"></span>
            <span class="scene-bar short"></span>
            <span class="scene-bar"></span>
          </div>
          <div class="scene-ppt-chart">
            <span class="chart-col"></span>
            <span class="chart-col"></span>
            <span class="chart-col"></span>
            <span class="chart-col"></span>
          </div>
        </div>
      `;
    }
    if (modeId === "web") {
      return `
        <div class="stage-scene scene-web">
          <div class="mini-browser">
            <div class="mini-dots"><span></span><span></span><span></span></div>
            <div class="mini-hero-block"></div>
            <div class="mini-cards-row"><span></span><span></span><span></span></div>
          </div>
          <div class="mini-phone"><span></span><span></span></div>
        </div>
      `;
    }
    return `
      <div class="stage-scene scene-lang">
        <div class="lang-swap-row">
          <span class="lang-chip">العربية</span>
          <span class="lang-arrows">⇄</span>
          <span class="lang-chip">English</span>
        </div>
        <div class="data-rows">
          <span class="data-cell"></span>
          <span class="data-cell"></span>
          <span class="data-cell"></span>
          <span class="data-cell"></span>
          <span class="data-cell"></span>
          <span class="data-cell"></span>
        </div>
      </div>
    `;
  }

  function renderHeroStage(t) {
    const modes = t.hero.stageModes || [];
    if (!modes.length) return;
    if (activeStageIndex >= modes.length) activeStageIndex = 0;
    const currentMode = modes[activeStageIndex];

    byId("stageModeTabs").innerHTML = modes
      .map(
        (m, idx) => `
        <button
          type="button"
          class="stage-mode-btn ${idx === activeStageIndex ? "active" : ""}"
          data-stage-index="${idx}"
          role="tab"
          aria-selected="${idx === activeStageIndex}"
        >${m.label}</button>
      `
      )
      .join("");

    byId("stageCanvas").innerHTML = getStageSceneHtml(currentMode.id);
    byId("stageCaption").textContent = currentMode.caption;
    byId("stageTag").textContent = currentMode.tag;
  }

  // ينتقل للمشهد التالي عند امتلاء شريط التقدم (يتوقف تلقائياً مع تمرير المؤشر)
  function advanceStage() {
    const modes = content[currentLang].hero.stageModes || [];
    if (!modes.length) return;
    activeStageIndex = (activeStageIndex + 1) % modes.length;
    renderHeroStage(content[currentLang]);
  }

  function renderHero(t) {
    byId("heroEyebrow").textContent = t.hero.eyebrow;
    byId("heroTitleStart").textContent = t.hero.titleStart + " ";
    byId("heroTitleHighlight").textContent = t.hero.titleHighlight;
    byId("heroSubtitle").textContent = t.hero.subtitle;
    byId("heroPrimaryCta").textContent = t.hero.primaryCta;
    byId("heroSecondaryCta").textContent = t.hero.secondaryCta;

    if (t.hero.floatBadges) {
      byId("floatBadgeTop").textContent = t.hero.floatBadges.top;
      byId("floatBadgeBottom").textContent = t.hero.floatBadges.bottom;
    }

    byId("heroTrust").innerHTML = t.hero.trustPoints
      .map((point) => `<li>${point}</li>`)
      .join("");

    byId("showcaseTitle").textContent = t.hero.showcaseTitle;
    byId("showcaseSubtitle").textContent = t.hero.showcaseSubtitle;

    renderHeroStage(t);

    const businessItems = t.servicesSection.items.filter((s) => s.category === "business");
    const techItems = t.servicesSection.items.filter((s) => s.category === "tech");

    byId("showcaseTracks").innerHTML = `
      <div class="track-box">
        <h3>${t.servicesSection.categories.business.title}</h3>
        <div class="track-pills">
          ${businessItems
            .map(
              (i) =>
                `<button type="button" class="track-pill" data-jump-service="${i.id}" data-jump-cat="${i.category}">${i.title}</button>`
            )
            .join("")}
        </div>
      </div>
      <div class="track-box">
        <h3>${t.servicesSection.categories.tech.title}</h3>
        <div class="track-pills">
          ${techItems
            .map(
              (i) =>
                `<button type="button" class="track-pill" data-jump-service="${i.id}" data-jump-cat="${i.category}">${i.title}</button>`
            )
            .join("")}
        </div>
      </div>
    `;

    byId("heroStats").innerHTML = t.hero.stats
      .map(
        (s) => `
        <div>
          <div class="stat-val" data-target="${s.value}">${s.value}</div>
          <div class="stat-lbl">${s.label}</div>
        </div>
      `
      )
      .join("");

    const marqueeItems = t.hero.marqueeItems || [];
    const marqueeGroup = marqueeItems
      .map((txt) => `<span class="marquee-item"><span class="marquee-dot"></span>${txt}</span>`)
      .join("");
    byId("heroMarqueeTrack").innerHTML = marqueeGroup + marqueeGroup;

    animateCountersWhenVisible();
  }

  function renderServices(t, animateFilter = false) {
    byId("servicesEyebrow").textContent = t.servicesSection.eyebrow;
    byId("servicesTitle").textContent = t.servicesSection.title;
    byId("servicesSubtitle").textContent = t.servicesSection.subtitle;

    const tabKeys = ["all", "business", "tech"];
    byId("serviceTabs").innerHTML = tabKeys
      .map(
        (key) => `
        <button
          type="button"
          class="filter-btn ${activeServiceTab === key ? "active" : ""}"
          data-service-tab="${key}"
          role="tab"
          aria-selected="${activeServiceTab === key}"
        >${t.servicesSection.tabs[key]}</button>
      `
      )
      .join("");

    const filtered =
      activeServiceTab === "all"
        ? t.servicesSection.items
        : t.servicesSection.items.filter((s) => s.category === activeServiceTab);

    byId("servicesGrid").innerHTML = filtered
      .map(
        (item, idx) => `
        <article
          class="service-card interactive-card ${animateFilter ? "pop-in" : ""}"
          id="service-${item.id}"
          data-service-link="${item.id}"
          ${animateFilter ? "" : "data-reveal"}
          style="--stagger: ${idx * 70}ms; animation-delay: ${idx * 55}ms"
        >
          <div class="service-top">
            <span class="service-icon" aria-hidden="true">${ICONS[item.icon] || ""}</span>
            <span class="service-price">${item.priceHint}</span>
          </div>
          <h3>${item.title}</h3>
          <p class="service-summary">${item.summary}</p>
          <ul class="service-deliverables">
            ${item.deliverables.slice(0, 2).map((d) => `<li>${d}</li>`).join("")}
          </ul>
          <div class="service-time">${t.servicesSection.turnaroundLabel} <strong>${item.turnaround}</strong></div>
          <div class="service-footer">
            <a href="#/services/${item.id}" class="btn btn-primary btn-sm service-details-btn">${t.servicesSection.detailsBtn}<span class="cta-arrow" aria-hidden="true">${currentLang === "ar" ? "←" : "→"}</span></a>
            <button
              type="button"
              class="btn btn-outline btn-sm order-service-btn"
              data-service-title="${item.title}"
            >${t.servicesSection.orderBtn}</button>
          </div>
        </article>
      `
      )
      .join("");

    observeReveals();
  }

  function renderWhyAndProcess(t) {
    byId("whyEyebrow").textContent = t.whySection.eyebrow;
    byId("whyTitle").textContent = t.whySection.title;
    byId("whyGrid").innerHTML = t.whySection.items
      .map(
        (w, idx) => `
        <div class="why-card interactive-card" data-reveal style="--stagger: ${idx * 80}ms">
          <span class="why-icon" aria-hidden="true">${ICONS[w.icon] || ""}</span>
          <h3>${w.title}</h3>
          <p>${w.desc}</p>
        </div>
      `
      )
      .join("");

    byId("processEyebrow").textContent = t.processSection.eyebrow;
    byId("processTitle").textContent = t.processSection.title;
    byId("processGrid").innerHTML = t.processSection.steps
      .map(
        (step, idx) => `
        <div class="process-card interactive-card" data-reveal style="--stagger: ${idx * 80}ms">
          <div class="process-num">${step.num}</div>
          <h3>${step.title}</h3>
          <p>${step.desc}</p>
        </div>
      `
      )
      .join("");
  }

  function renderPortfolio(t, animateFilter = false) {
    byId("portfolioEyebrow").textContent = t.portfolioSection.eyebrow;
    byId("portfolioTitle").textContent = t.portfolioSection.title;
    byId("portfolioSubtitle").textContent = t.portfolioSection.subtitle;

    const filterKeys = ["all", "business", "tech"];
    byId("portfolioTabs").innerHTML = filterKeys
      .map(
        (key) => `
        <button
          type="button"
          class="filter-btn ${activePortfolioTab === key ? "active" : ""}"
          data-portfolio-tab="${key}"
          role="tab"
          aria-selected="${activePortfolioTab === key}"
        >${t.portfolioSection.filters[key]}</button>
      `
      )
      .join("");

    const items =
      activePortfolioTab === "all"
        ? t.portfolioSection.items
        : t.portfolioSection.items.filter((p) => p.category === activePortfolioTab);

    byId("portfolioGrid").innerHTML = items
      .map(
        (p, idx) => `
        <article
          class="portfolio-card interactive-card ${animateFilter ? "pop-in" : ""}"
          ${animateFilter ? "" : "data-reveal"}
          style="--stagger: ${idx * 70}ms; animation-delay: ${idx * 55}ms"
        >
          <div class="portfolio-thumb accent-${p.accent}">
            <span class="portfolio-tag">${p.tag}</span>
            <div class="portfolio-bars" aria-hidden="true"><span></span><span></span></div>
          </div>
          <div class="portfolio-body">
            <h3>${p.title}</h3>
            <p>${p.summary}</p>
            <div class="portfolio-meta">
              <span>${p.metrics}</span>
              <button
                type="button"
                class="btn btn-outline btn-sm portfolio-preview-btn"
                data-project-id="${p.id}"
              >${t.portfolioSection.previewBtn}</button>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    observeReveals();
  }

  function renderFaq(t) {
    byId("faqEyebrow").textContent = t.faqSection.eyebrow;
    byId("faqTitle").textContent = t.faqSection.title;

    byId("faqList").innerHTML = t.faqSection.items
      .map(
        (item, idx) => `
        <div class="faq-item" data-reveal style="--stagger: ${idx * 60}ms">
          <button
            type="button"
            class="faq-trigger"
            aria-expanded="${idx === 0 ? "true" : "false"}"
            data-faq-index="${idx}"
          >
            <span>${item.q}</span>
            <span class="faq-plus" aria-hidden="true">${idx === 0 ? "−" : "+"}</span>
          </button>
          <div class="faq-panel" ${idx === 0 ? "" : "hidden"}>${item.a}</div>
        </div>
      `
      )
      .join("");
  }

  function renderOrderAndFooter(t) {
    byId("orderEyebrow").textContent = t.orderSection.eyebrow;
    byId("orderTitle").textContent = t.orderSection.title;
    byId("orderSubtitle").textContent = t.orderSection.subtitle;
    byId("directTitle").textContent = t.orderSection.directTitle;
    byId("directDesc").textContent = t.orderSection.directDesc;
    byId("phoneLabel").textContent = t.orderSection.phoneLabel;
    byId("emailLabel").textContent = t.orderSection.emailLabel;
    byId("locationLabel").textContent = t.orderSection.locationLabel;
    byId("paymentsLabel").textContent = t.orderSection.paymentsLabel;

    const waHref = buildWhatsAppUrl(
      currentLang === "ar"
        ? "مرحباً SAHM، أرغب في الاستفسار عن خدمة."
        : "Hello SAHM, I would like to inquire about a service."
    );
    const phoneLink = byId("contactPhoneLink");
    phoneLink.textContent = cfg.displayPhone;
    phoneLink.href = waHref;

    const hasEmail = Boolean(String(cfg.email || "").trim());
    byId("contactEmailRow").hidden = !hasEmail;
    byId("footerEmailItem").hidden = !hasEmail;
    const emailLink = byId("contactEmailLink");
    emailLink.textContent = cfg.email;
    emailLink.href = `mailto:${cfg.email}`;

    const socialIcons = {
      instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`,
      facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z"/></svg>`,
    };
    const socialNames = { instagram: "Instagram", facebook: "Facebook" };
    const socialHtml = Object.keys(socialIcons)
      .filter((key) => cfg.social && cfg.social[key] && cfg.social[key] !== "#")
      .map(
        (key) =>
          `<a class="social-link" href="${cfg.social[key]}" target="_blank" rel="noopener" aria-label="${socialNames[key]}">${socialIcons[key]}<span>${socialNames[key]}</span></a>`
      )
      .join("");
    byId("socialLabel").textContent = t.orderSection.socialLabel || "";
    byId("socialLinks").innerHTML = socialHtml;
    byId("footerSocial").innerHTML = socialHtml;
    document.querySelector(".social-block").hidden = !socialHtml;

    byId("contactLocation").textContent = cfg.location[currentLang];
    byId("paymentsTags").innerHTML = t.orderSection.payments
      .map((p) => `<span class="payment-pill">${p}</span>`)
      .join("");

    const f = t.orderSection.form;
    byId("nameLabel").textContent = f.nameLabel;
    byId("clientName").placeholder = f.namePlaceholder;
    byId("contactLabel").textContent = f.contactLabel;
    byId("clientContact").placeholder = f.contactPlaceholder;
    byId("serviceLabel").textContent = f.serviceLabel;
    byId("timelineLabel").textContent = f.timelineLabel;
    byId("detailsLabel").textContent = f.detailsLabel;
    byId("projectDetails").placeholder = f.detailsPlaceholder;
    byId("linksLabel").textContent = f.linksLabel;
    byId("clientLinks").placeholder = f.linksPlaceholder;
    byId("submitBtn").textContent = f.submitBtn;
    byId("whatsappFormBtn").textContent = f.whatsappBtn;
    byId("successTitle").textContent = f.successTitle;
    byId("successMsg").textContent = f.successMsg;
    byId("successWaLink").textContent = f.whatsappBtn;
    byId("resetFormBtn").textContent = f.resetBtn;

    const serviceSelect = byId("serviceSelect");
    serviceSelect.innerHTML = f.serviceOptions
      .map((opt) => `<option value="${opt}">${opt}</option>`)
      .join("");
    if (selectedServiceForOrder && f.serviceOptions.includes(selectedServiceForOrder)) {
      serviceSelect.value = selectedServiceForOrder;
    }

    byId("timelineSelect").innerHTML = f.timelineOptions
      .map((opt) => `<option value="${opt}">${opt}</option>`)
      .join("");

    byId("footerTagline").textContent = t.footer.tagline;
    byId("footerQuickLinks").textContent = t.footer.quickLinks;
    byId("footerContactTitle").textContent = t.footer.contactTitle;
    byId("footerRights").textContent = t.footer.rights;
    byId("yearNow").textContent = String(new Date().getFullYear());

    const footerPhone = byId("footerPhone");
    footerPhone.textContent = cfg.displayPhone;
    footerPhone.href = waHref;

    const footerEmail = byId("footerEmail");
    footerEmail.textContent = cfg.email;
    footerEmail.href = `mailto:${cfg.email}`;

    byId("floatingWa").href = waHref;
  }

  function observeReveals() {
    const items = document.querySelectorAll("[data-reveal]:not(.revealed)");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("revealed"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
      );
    }

    items.forEach((el) => revealObserver.observe(el));
  }

  function renderAll() {
    const t = content[currentLang];
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
    document.title = t.meta.title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t.meta.description);

    byId("langToggleText").textContent = t.nav.langBtn;
    byId("langToggle").setAttribute("aria-label", t.nav.langAria);

    renderStaticI18n(t);
    renderHero(t);
    renderServices(t, false);
    renderWhyAndProcess(t);
    renderPortfolio(t, false);
    renderFaq(t);
    renderOrderAndFooter(t);
    observeReveals();
    document.dispatchEvent(new CustomEvent("sahm:rendered"));
  }

  function selectServiceAndScroll(serviceTitle) {
    selectedServiceForOrder = serviceTitle;
    const select = byId("serviceSelect");
    if (select) {
      const match = Array.from(select.options).find((o) => o.value === serviceTitle);
      if (match) select.value = serviceTitle;
    }
    goTo("#/contact");
  }

  // الانتقال بين الصفحات (الراوتر يستمع لتغيّر الـ hash)
  function goTo(hash) {
    if (location.hash === hash) window.dispatchEvent(new HashChangeEvent("hashchange"));
    else location.hash = hash;
  }

  function openPortfolioModal(projectId) {
    const t = content[currentLang];
    const item = t.portfolioSection.items.find((p) => p.id === projectId);
    if (!item) return;

    byId("modalTag").textContent = item.tag;
    byId("modalTitle").textContent = item.title;
    byId("modalMetrics").textContent = item.metrics;
    byId("modalDetails").textContent = item.details;
    byId("modalOrderBtn").textContent = t.portfolioSection.modalOrder;
    byId("modalCancelBtn").textContent = t.portfolioSection.modalClose;
    byId("modalOrderBtn").dataset.projectTitle = item.title;

    const modal = byId("portfolioModal");
    clearTimeout(modalCloseTimer);
    modalReturnFocus = document.activeElement;
    modal.classList.remove("closing");
    modal.hidden = false;
    document.body.classList.add("modal-open");
    byId("modalCloseBtn").focus();
  }

  function closePortfolioModal() {
    const modal = byId("portfolioModal");
    if (modal.hidden || modal.classList.contains("closing")) return;
    modal.classList.add("closing");
    document.body.classList.remove("modal-open");
    if (modalReturnFocus) modalReturnFocus.focus({ preventScroll: true });
    modalCloseTimer = setTimeout(() => {
      modal.hidden = true;
      modal.classList.remove("closing");
    }, reduceMotion ? 0 : 180);
  }

  function toggleFaqPanel(panel, open) {
    if (!panel.animate || reduceMotion) {
      panel.hidden = !open;
      return;
    }
    panel.getAnimations().forEach((animation) => animation.cancel());
    panel.hidden = false;
    panel.style.overflow = "hidden";
    const frames = [
      { height: "0px", paddingBottom: "0px", opacity: 0 },
      {
        height: `${panel.offsetHeight}px`,
        paddingBottom: getComputedStyle(panel).paddingBottom,
        opacity: 1,
      },
    ];
    if (!open) frames.reverse();
    const animation = panel.animate(frames, {
      duration: 320,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
    animation.onfinish = () => {
      panel.hidden = !open;
      panel.style.overflow = "";
    };
  }

  function composeWhatsAppBrief() {
    const name = byId("clientName").value.trim();
    const contact = byId("clientContact").value.trim();
    const service = byId("serviceSelect").value;
    const timeline = byId("timelineSelect").value;
    const details = byId("projectDetails").value.trim();

    if (currentLang === "ar") {
      return [
        "مرحباً SAHM، لدي طلب خدمة جديد:",
        `• الاسم: ${name || "-"}`,
        `• وسيلة التواصل: ${contact || "-"}`,
        `• الخدمة: ${service}`,
        `• الموعد المتوقع: ${timeline}`,
        `• التفاصيل: ${details || "-"}`,
      ].join("\n");
    }
    return [
      "Hello SAHM, I have a new service request:",
      `• Name: ${name || "-"}`,
      `• Contact: ${contact || "-"}`,
      `• Service: ${service}`,
      `• Timeline: ${timeline}`,
      `• Details: ${details || "-"}`,
    ].join("\n");
  }

  // Scroll Progress & Header Elevation
  function updateScrollEffects() {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    const bar = byId("scrollProgress");
    if (bar) bar.style.transform = `scaleX(${progress})`;

    const header = document.querySelector(".site-header");
    if (header) header.classList.toggle("scrolled", window.scrollY > 16);
  }

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Hero Interactive Pointer / Touch Spotlight
  const hero = byId("heroSection");
  if (hero) {
    const setHeroGlow = (clientX, clientY) => {
      const rect = hero.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--hx", `${x.toFixed(1)}%`);
      hero.style.setProperty("--hy", `${y.toFixed(1)}%`);
    };
    hero.addEventListener("pointermove", (e) => setHeroGlow(e.clientX, e.clientY));
    hero.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches[0]) setHeroGlow(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
  }

  byId("stageModeTabs").addEventListener("animationend", (e) => {
    if (e.animationName === "stageProgress") advanceStage();
  });

  // Interactive 3D Card Tilt & Touch Feedback (Delegated for dynamic cards)
  function updateCardTilt(card, clientX, clientY) {
    const rect = card.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    card.style.setProperty("--px", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--py", `${(y * 100).toFixed(1)}%`);
    const rotateY = (x - 0.5) * 8;
    const rotateX = (0.5 - y) * 8;
    card.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
    card.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
  }

  function resetCardTilt(card) {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    card.classList.remove("is-touched");
  }

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".interactive-card");
    if (!card || e.pointerType === "touch") return;
    updateCardTilt(card, e.clientX, e.clientY);
  });

  document.addEventListener(
    "pointerout",
    (e) => {
      const card = e.target.closest(".interactive-card");
      if (card && !card.contains(e.relatedTarget)) {
        resetCardTilt(card);
      }
    },
    true
  );

  document.addEventListener(
    "pointerdown",
    (e) => {
      const card = e.target.closest(".interactive-card");
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--px", `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty("--py", `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
        card.classList.add("is-touched");
      }

      const rippleTarget = e.target.closest(".btn, .filter-btn, .lang-toggle");
      if (rippleTarget) {
        const rect = rippleTarget.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");
        ripple.className = "ripple-circle";
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        rippleTarget.appendChild(ripple);
        setTimeout(() => ripple.remove(), 580);
      }
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerup",
    (e) => {
      const delay = e.pointerType === "touch" ? 240 : 0;
      document.querySelectorAll(".interactive-card.is-touched").forEach((card) => {
        if (delay) {
          setTimeout(() => resetCardTilt(card), delay);
        } else {
          resetCardTilt(card);
        }
      });
    },
    { passive: true }
  );

  document.addEventListener(
    "pointercancel",
    () => {
      document.querySelectorAll(".interactive-card.is-touched").forEach(resetCardTilt);
    },
    { passive: true }
  );

  // Event Listeners
  byId("langToggle").addEventListener("click", () => {
    currentLang = currentLang === "ar" ? "en" : "ar";
    try {
      localStorage.setItem("sahm_lang", currentLang);
    } catch (_) {
      // تغيير اللغة يعمل حتى بدون حفظ
    }
    renderAll();
  });

  byId("menuToggle").addEventListener("click", () => {
    const nav = byId("navLinks");
    const isOpen = nav.classList.toggle("open");
    byId("menuToggle").setAttribute("aria-expanded", String(isOpen));
  });

  byId("navLinks").addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      byId("navLinks").classList.remove("open");
      byId("menuToggle").setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("click", (e) => {
    const stageBtn = e.target.closest("[data-stage-index]");
    if (stageBtn) {
      activeStageIndex = parseInt(stageBtn.getAttribute("data-stage-index"), 10) || 0;
      renderHeroStage(content[currentLang]);
      return;
    }

    const jumpPill = e.target.closest("[data-jump-service]");
    if (jumpPill) {
      goTo(`#/services/${jumpPill.getAttribute("data-jump-service")}`);
      return;
    }

    const sTab = e.target.closest("[data-service-tab]");
    if (sTab) {
      activeServiceTab = sTab.getAttribute("data-service-tab");
      renderServices(content[currentLang], true);
      return;
    }

    const pTab = e.target.closest("[data-portfolio-tab]");
    if (pTab) {
      activePortfolioTab = pTab.getAttribute("data-portfolio-tab");
      renderPortfolio(content[currentLang], true);
      return;
    }

    const orderBtn = e.target.closest(".order-service-btn");
    if (orderBtn) {
      selectServiceAndScroll(orderBtn.getAttribute("data-service-title"));
      return;
    }

    // الضغط على أي مكان في كارت الخدمة يفتح صفحتها
    const serviceCard = e.target.closest("[data-service-link]");
    if (serviceCard && !e.target.closest("a, button")) {
      goTo(`#/services/${serviceCard.getAttribute("data-service-link")}`);
      return;
    }

    const previewBtn = e.target.closest(".portfolio-preview-btn");
    if (previewBtn) {
      openPortfolioModal(previewBtn.getAttribute("data-project-id"));
      return;
    }

    const portfolioCard = e.target.closest(".portfolio-card");
    if (portfolioCard) {
      openPortfolioModal(
        portfolioCard.querySelector(".portfolio-preview-btn").getAttribute("data-project-id")
      );
      return;
    }

    const faqBtn = e.target.closest(".faq-trigger");
    if (faqBtn) {
      const expanded = faqBtn.getAttribute("aria-expanded") === "true";
      faqBtn.setAttribute("aria-expanded", String(!expanded));
      faqBtn.querySelector(".faq-plus").textContent = expanded ? "+" : "−";
      toggleFaqPanel(faqBtn.nextElementSibling, !expanded);
    }
  });

  document.addEventListener("keydown", (e) => {
    const modal = byId("portfolioModal");
    if (modal.hidden) return;
    if (e.key === "Escape") closePortfolioModal();
    if (e.key === "Tab") {
      // إبقاء التنقل بلوحة المفاتيح داخل النافذة
      const buttons = Array.from(modal.querySelectorAll("button"));
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  byId("modalCloseBtn").addEventListener("click", closePortfolioModal);
  byId("modalCancelBtn").addEventListener("click", closePortfolioModal);
  byId("portfolioModal").addEventListener("click", (e) => {
    if (e.target === byId("portfolioModal")) closePortfolioModal();
  });

  byId("modalOrderBtn").addEventListener("click", () => {
    const projTitle = byId("modalOrderBtn").dataset.projectTitle || "";
    closePortfolioModal();
    byId("projectDetails").value =
      currentLang === "ar"
        ? `أرغب في مشروع مشابه لـ: ${projTitle}`
        : `I would like a project similar to: ${projTitle}`;
    byId("projectDetails").dispatchEvent(new Event("input", { bubbles: true }));
    goTo("#/contact");
  });

  byId("whatsappFormBtn").addEventListener("click", () => {
    window.open(buildWhatsAppUrl(composeWhatsAppBrief()), "_blank", "noopener");
  });

  byId("orderForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = byId("formError");
    errorEl.hidden = true;

    const name = byId("clientName").value.trim();
    const contact = byId("clientContact").value.trim();
    const details = byId("projectDetails").value.trim();

    if (!name || !contact || !details) {
      errorEl.textContent =
        currentLang === "ar"
          ? "يرجى إدخال الاسم ووسيلة التواصل وتفاصيل المشروع."
          : "Please enter your name, contact info, and project details.";
      errorEl.hidden = false;
      return;
    }

    // مع ربط قاعدة البيانات: يُرفع الطلب للموقع ويبقى "قيد الانتظار" لحين موافقة الفريق
    if (window.SAHM_BACKEND && window.SAHM_BACKEND.enabled() && window.SAHM_ORDERS) {
      const btn = byId("submitBtn");
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = currentLang === "ar" ? "جارٍ رفع طلبك…" : "Submitting…";
      try {
        const res = await window.SAHM_ORDERS.submit({
          name,
          contact,
          service: byId("serviceSelect").value,
          timeline: byId("timelineSelect").value,
          details,
          links: byId("clientLinks").value.trim(),
        });
        byId("orderForm").hidden = true;
        byId("formSuccess").hidden = false;
        window.SAHM_ORDERS.showSuccess(res);
        document.dispatchEvent(new CustomEvent("sahm:form-success"));
      } catch (err) {
        errorEl.textContent = window.SAHM_ORDERS.errorText(err);
        errorEl.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
      return;
    }

    if (cfg.formEndpoint) {
      try {
        await fetch(cfg.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name,
            contact,
            service: byId("serviceSelect").value,
            timeline: byId("timelineSelect").value,
            details,
          }),
        });
      } catch (_) {
        // Fallback smoothly to confirmation + WhatsApp link
      }
    }

    byId("successWaLink").href = buildWhatsAppUrl(composeWhatsAppBrief());
    byId("orderForm").hidden = true;
    byId("formSuccess").hidden = false;
    document.dispatchEvent(new CustomEvent("sahm:form-success"));
  });

  byId("resetFormBtn").addEventListener("click", () => {
    if (window.SAHM_ORDERS) window.SAHM_ORDERS.clearSuccess();
    byId("orderForm").reset();
    byId("formSuccess").hidden = true;
    byId("orderForm").hidden = false;
  });

  // واجهة صغيرة يستخدمها الراوتر والشات
  window.SAHM_API = {
    ICONS,
    getLang: () => currentLang,
    getContent: () => content[currentLang],
    buildWhatsAppUrl,
    goTo,
    selectService(title) {
      selectServiceAndScroll(title);
    },
    prefillOrder(fields) {
      if (fields.name) byId("clientName").value = fields.name;
      if (fields.contact) byId("clientContact").value = fields.contact;
      if (fields.details) byId("projectDetails").value = fields.details;
      if (fields.service) {
        const match = Array.from(byId("serviceSelect").options).find((o) => o.value === fields.service);
        if (match) byId("serviceSelect").value = fields.service;
      }
      byId("orderForm").dispatchEvent(new Event("input", { bubbles: true }));
    },
  };

  renderAll();
})();
