/* SAHM — حركات وتفاعل إضافي (يُحمَّل بعد app.js) */
(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const byId = (id) => document.getElementById(id);
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ar");

  /* ---------- Hero title: word by word ---------- */
  function splitHeroTitle() {
    const el = byId("heroTitleStart");
    if (!el || reduceMotion) return;
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "word";
      span.style.animationDelay = `${150 + i * 110}ms`;
      span.textContent = word;
      el.append(span, " ");
    });
  }

  /* ---------- Hero typing line ---------- */
  let typingTimer = null;

  function startTyping() {
    clearTimeout(typingTimer);
    const subtitle = byId("heroSubtitle");
    if (!subtitle || reduceMotion) return;

    let line = document.querySelector(".hero-typing");
    if (!line) {
      line = document.createElement("p");
      line.className = "hero-typing hero-enter hero-enter-3";
      line.setAttribute("aria-hidden", "true");
      line.innerHTML =
        '<span class="typing-label"></span><span class="typing-word"></span><span class="typing-caret"></span>';
      subtitle.after(line);
    }
    line.querySelector(".typing-label").textContent = lang() === "ar" ? "نساعدك في:" : "We help with:";

    const words = window.SAHM_CONTENT[lang()].hero.marqueeItems || [];
    const target = line.querySelector(".typing-word");
    if (!words.length) return;

    let wordIndex = 0;
    let length = 0;
    let deleting = false;

    (function tick() {
      const word = words[wordIndex];
      length += deleting ? -1 : 1;
      target.textContent = word.slice(0, length);
      let wait = deleting ? 35 : 75;
      if (!deleting && length === word.length) {
        deleting = true;
        wait = 1500;
      } else if (deleting && length === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        wait = 280;
      }
      typingTimer = setTimeout(tick, wait);
    })();
  }

  /* ---------- Hero particle network ---------- */
  function initParticles() {
    const hero = byId("heroSection");
    if (!hero || reduceMotion) return;

    const canvas = document.createElement("canvas");
    canvas.className = "hero-particles";
    canvas.setAttribute("aria-hidden", "true");
    hero.querySelector(".hero-grid").before(canvas);
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dots = [];
    let frame = null;
    const pointer = { x: -999, y: -999 };

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(Math.round((width * height) / 16000), width < 768 ? 32 : 70);
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    }

    function line(a, b, alpha) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      dots.forEach((d, i) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > width) d.vx *= -1;
        if (d.y < 0 || d.y > height) d.vy *= -1;

        ctx.fillStyle = "rgba(147, 197, 253, 0.55)";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < dots.length; j++) {
          const dist = Math.hypot(d.x - dots[j].x, d.y - dots[j].y);
          if (dist < 110) line(d, dots[j], (1 - dist / 110) * 0.22);
        }
        const near = Math.hypot(d.x - pointer.x, d.y - pointer.y);
        if (near < 170) line(d, pointer, (1 - near / 170) * 0.55);
      });
      frame = requestAnimationFrame(draw);
    }

    new ResizeObserver(resize).observe(hero);
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    }).observe(hero);

    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    hero.addEventListener("pointerleave", () => {
      pointer.x = pointer.y = -999;
    });
  }

  /* ---------- Magnetic main buttons (mouse only) ---------- */
  function initMagnetic() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll(".hero-actions .btn, .nav-cta").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
        btn.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.translate = "";
      });
    });
  }

  /* ---------- Back to top ---------- */
  const toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "back-to-top";
  toTop.innerHTML =
    '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="ring-bg" cx="18" cy="18" r="15.915"/><circle class="ring-fill" cx="18" cy="18" r="15.915"/></svg><span aria-hidden="true">↑</span>';
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  document.body.appendChild(toTop);
  const ring = toTop.querySelector(".ring-fill");

  /* ---------- Process timeline ---------- */
  const processGrid = byId("processGrid");
  const track = document.createElement("div");
  track.className = "process-track";
  track.setAttribute("aria-hidden", "true");
  track.innerHTML = '<div class="process-track-fill"></div>';
  processGrid.before(track);

  function updateProcess() {
    const cards = Array.from(processGrid.children);
    if (!cards.length) return;
    const vh = window.innerHeight;
    const singleColumn = cards.length > 1 && cards[0].offsetTop !== cards[1].offsetTop;
    const top = processGrid.getBoundingClientRect().top;
    const progress = Math.max(0, Math.min((vh * 0.85 - top) / (vh * 0.45), 1));
    track.firstChild.style.transform = `scaleX(${progress})`;
    cards.forEach((card, i) => {
      const lit = singleColumn
        ? card.getBoundingClientRect().top < vh * 0.7
        : progress > (i + 0.2) / cards.length;
      card.classList.toggle("is-lit", lit);
    });
  }

  /* ---------- Scroll: nav highlight, back-to-top, timeline ---------- */
  const sectionIds = ["services", "why", "process", "portfolio", "faq", "order"];
  let scrollQueued = false;

  function onScroll() {
    scrollQueued = false;
    let current = "";
    sectionIds.forEach((id) => {
      if (byId(id).getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
    });
    document.querySelectorAll(".nav-links a").forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${current}`);
    });

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    ring.style.strokeDashoffset = String(100 - progress * 100);
    toTop.classList.toggle("visible", window.scrollY > 500);
    updateProcess();
  }

  function queueScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScroll);
  }
  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", queueScroll, { passive: true });

  /* ---------- Mobile menu: close on outside click / Escape ---------- */
  function closeMenu() {
    byId("navLinks").classList.remove("open");
    byId("menuToggle").setAttribute("aria-expanded", "false");
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#navLinks, #menuToggle")) closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Order form: meter + field states ---------- */
  const form = byId("orderForm");
  const required = ["clientName", "clientContact", "projectDetails"].map(byId);
  const meter = document.createElement("div");
  meter.className = "form-meter";
  meter.innerHTML =
    '<div class="form-meter-head"><span class="meter-label"></span><span class="meter-value"></span></div><div class="form-meter-bar"><div class="form-meter-fill"></div></div>';
  form.prepend(meter);

  function updateMeter() {
    let filled = 0;
    required.forEach((field) => {
      const ok = field.value.trim().length > 0;
      field.classList.toggle("is-filled", ok);
      if (ok) {
        field.classList.remove("is-invalid");
        filled++;
      }
    });
    const percent = Math.round((filled / required.length) * 100);
    const done = percent === 100;
    meter.classList.toggle("is-full", done);
    meter.querySelector(".meter-label").textContent =
      lang() === "ar"
        ? done ? "طلبك جاهز للإرسال ✓" : "اكتمال الطلب"
        : done ? "Ready to send ✓" : "Request completion";
    meter.querySelector(".meter-value").textContent = `${percent}%`;
    meter.querySelector(".form-meter-fill").style.width = `${percent}%`;
  }

  form.addEventListener("input", updateMeter);
  form.addEventListener("reset", () => setTimeout(updateMeter));
  form.addEventListener("submit", () => {
    required.forEach((field) => {
      field.classList.remove("is-invalid");
      if (!field.value.trim()) {
        void field.offsetWidth; // restart the shake
        field.classList.add("is-invalid");
      }
    });
  });

  /* ---------- Success burst ---------- */
  document.addEventListener("sahm:form-success", () => {
    const icon = document.querySelector(".success-icon");
    if (!icon || reduceMotion) return;
    icon.scrollIntoView({ block: "center" });
    const rect = icon.getBoundingClientRect();
    const colors = ["#60a5fa", "#22d3ee", "#4ade80", "#818cf8"];
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const distance = 80 + Math.random() * 70;
      const arrow = document.createElement("span");
      arrow.className = "burst-arrow";
      arrow.textContent = "➤";
      arrow.style.left = `${rect.left + rect.width / 2 - 8}px`;
      arrow.style.top = `${rect.top + rect.height / 2 - 12}px`;
      arrow.style.color = colors[i % colors.length];
      document.body.appendChild(arrow);
      arrow.animate(
        [
          { transform: `translate(0, 0) rotate(${angle}rad) scale(0.4)`, opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) rotate(${angle}rad) scale(1)`,
            opacity: 0,
          },
        ],
        { duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
      ).onfinish = () => arrow.remove();
    }
  });

  /* ---------- Init + re-run after language switch ---------- */
  function onRender() {
    splitHeroTitle();
    startTyping();
    updateMeter();
    toTop.setAttribute("aria-label", lang() === "ar" ? "العودة للأعلى" : "Back to top");
    queueScroll();
  }

  document.addEventListener("sahm:rendered", onRender);
  initParticles();
  initMagnetic();
  onRender();
})();
