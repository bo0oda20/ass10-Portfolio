/* =====================================================
   Personal Portfolio – Vanilla JS (no Bootstrap)
   ===================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  /* ---------- 1) Scrollspy + mobile menu ---------- */
  const navLinks = $$(".nav-links a");
  const navList = $("#nav-links");
  const menuBtn = $("#mobile-menu-btn");
  const sections = navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  function setActiveLink() {
    const y = window.scrollY + 140;
    let current = sections[0];
    sections.forEach((s) => { if (s.offsetTop <= y) current = s; });
    // bottom of page -> last section
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      current = sections[sections.length - 1];
    }
    navLinks.forEach((a) => {
      const on = current && a.getAttribute("href") === "#" + current.id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function closeMenu() {
    navList?.classList.remove("active");
    menuBtn?.setAttribute("aria-expanded", "false");
  }
  menuBtn?.addEventListener("click", () => {
    const open = navList.classList.toggle("active");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  navLinks.forEach((a) => a.addEventListener("click", closeMenu));

  /* ---------- 2) Scroll to top ---------- */
  const toTop = $("#scroll-to-top");
  function toggleToTop() {
    const show = window.scrollY > 300;
    toTop?.classList.toggle("opacity-0", !show);
    toTop?.classList.toggle("invisible", !show);
    toTop?.classList.toggle("opacity-100", show);
    toTop?.classList.toggle("visible", show);
  }
  toTop?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      setActiveLink();
      toggleToTop();
      ticking = false;
    });
  }, { passive: true });
  setActiveLink();
  toggleToTop();

  /* ---------- 3) Dark / Light theme ---------- */
  const themeBtn = $("#theme-toggle-button");
  function setTheme(isDark) {
    root.classList.toggle("dark", isDark);
    themeBtn?.setAttribute("aria-pressed", String(isDark));
  }
  setTheme(store.get("theme") !== "light");
  themeBtn?.addEventListener("click", () => {
    const next = !root.classList.contains("dark");
    setTheme(next);
    store.set("theme", next ? "dark" : "light");
  });

  /* ---------- 4) Portfolio filter (tabs) ---------- */
  const filters = $$(".portfolio-filter");
  const items = $$(".portfolio-item");
  const ACTIVE = ["bg-linear-to-r", "from-primary", "to-secondary", "text-white"];
  const INACTIVE = [
    "bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300",
    "border", "border-slate-300", "dark:border-slate-700",
  ];

  function applyFilter(btn) {
    const f = btn.dataset.filter;
    filters.forEach((b) => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
      ACTIVE.forEach((c) => b.classList.toggle(c, on));
      INACTIVE.forEach((c) => b.classList.toggle(c, !on));
    });
    items.forEach((it) => {
      const show = f === "all" || it.dataset.category === f;
      it.style.display = show ? "" : "none";
    });
  }
  filters.forEach((b) => b.addEventListener("click", () => applyFilter(b)));

  /* ---------- 5) Testimonials carousel ---------- */
  const track = $("#testimonials-carousel");
  const cards = $$(".testimonial-card");
  const prevBtn = $("#prev-testimonial");
  const nextBtn = $("#next-testimonial");
  const dotsWrap = $(".carousel-indicator")?.parentElement;
  let index = 0, perView = 1, auto = null;

  const getPerView = () =>
    window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;
  const maxIndex = () => Math.max(0, cards.length - perView);

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    for (let i = 0; i <= maxIndex(); i++) {
      const d = document.createElement("button");
      d.type = "button";
      d.className =
        "carousel-indicator w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-600 transition-all duration-300 hover:scale-125 cursor-pointer";
      d.dataset.index = i;
      d.setAttribute("role", "tab");
      d.setAttribute("aria-label", "التوصية " + (i + 1));
      d.addEventListener("click", () => { goTo(i); restartAuto(); });
      dotsWrap.appendChild(d);
    }
  }

  function goTo(i) {
    const max = maxIndex();
    index = i > max ? 0 : i < 0 ? max : i; // loop around
    // RTL: positive translate moves the track toward the next card
    track.style.transform = `translateX(${index * (100 / perView)}%)`;
    $$(".carousel-indicator").forEach((d, n) => {
      const on = n === index;
      d.classList.toggle("bg-accent", on);
      d.classList.toggle("bg-slate-400", !on);
      d.classList.toggle("dark:bg-slate-600", !on);
      d.setAttribute("aria-selected", String(on));
    });
  }

  function restartAuto() {
    clearInterval(auto);
    auto = setInterval(() => goTo(index + 1), 5000);
  }

  if (track && cards.length) {
    perView = getPerView();
    buildDots();
    goTo(0);
    nextBtn?.addEventListener("click", () => { goTo(index + 1); restartAuto(); });
    prevBtn?.addEventListener("click", () => { goTo(index - 1); restartAuto(); });
    window.addEventListener("resize", () => {
      const pv = getPerView();
      if (pv !== perView) { perView = pv; buildDots(); }
      goTo(Math.min(index, maxIndex()));
    });
    // swipe on touch screens (RTL: swipe right = next)
    let sx = null;
    track.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) { goTo(dx > 0 ? index + 1 : index - 1); restartAuto(); }
      sx = null;
    });
    const wrap = track.closest(".relative");
    wrap?.addEventListener("mouseenter", () => clearInterval(auto));
    wrap?.addEventListener("mouseleave", restartAuto);
    restartAuto();
  }

  /* ---------- 6) Settings sidebar (fonts + colors) ---------- */
  const gear = $("#settings-toggle");
  const sidebar = $("#settings-sidebar");
  const closeBtn = $("#close-settings");
  const fontBtns = $$(".font-option");
  const grid = $("#theme-colors-grid");
  const resetBtn = $("#reset-settings");

  function openSidebar() {
    sidebar.classList.remove("translate-x-full");
    sidebar.setAttribute("aria-hidden", "false");
    gear.setAttribute("aria-expanded", "true");
    gear.style.opacity = "0";
    gear.style.pointerEvents = "none";
  }
  function closeSidebar() {
    sidebar.classList.add("translate-x-full");
    sidebar.setAttribute("aria-hidden", "true");
    gear.setAttribute("aria-expanded", "false");
    gear.style.opacity = "";
    gear.style.pointerEvents = "";
  }
  gear?.addEventListener("click", openSidebar);
  closeBtn?.addEventListener("click", closeSidebar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSidebar(); });
  document.addEventListener("click", (e) => {
    if (!sidebar || sidebar.classList.contains("translate-x-full")) return;
    if (!sidebar.contains(e.target) && !gear.contains(e.target)) closeSidebar();
  });

  // Fonts
  const FONTS = ["tajawal", "cairo", "alexandria"];
  function setFont(name) {
    if (!FONTS.includes(name)) name = "tajawal";
    FONTS.forEach((f) => document.body.classList.remove("font-" + f));
    document.body.classList.add("font-" + name);
    fontBtns.forEach((b) => {
      const on = b.dataset.font === name;
      b.classList.toggle("active", on);
      b.classList.toggle("border-primary", on);
      b.setAttribute("aria-checked", String(on));
    });
    store.set("font", name);
  }
  fontBtns.forEach((b) => b.addEventListener("click", () => setFont(b.dataset.font)));

  // Colors
  const COLORS = [
    { name: "أزرق", p: "#3b82f6", s: "#06b6d4", a: "#0ea5e9" },
    { name: "أخضر", p: "#10b981", s: "#14b8a6", a: "#22c55e" },
    { name: "وردي", p: "#ec4899", s: "#f97316", a: "#f43f5e" },
    { name: "بنفسجي", p: "#6366f1", s: "#8b5cf6", a: "#a855f7" },
    { name: "برتقالي", p: "#f59e0b", s: "#f97316", a: "#eab308" },
    { name: "أحمر", p: "#ef4444", s: "#f43f5e", a: "#dc2626" },
  ];
  const DEFAULT_COLOR = 3;
  function setColor(i) {
    const c = COLORS[i] || COLORS[DEFAULT_COLOR];
    root.style.setProperty("--color-primary", c.p);
    root.style.setProperty("--color-secondary", c.s);
    root.style.setProperty("--color-accent", c.a);
    $$("button", grid).forEach((b, n) => {
      const on = n === i;
      b.setAttribute("aria-pressed", String(on));
      b.style.boxShadow = on ? `0 0 0 2px var(--sw-gap, #fff), 0 0 0 4px ${c.p}` : "none";
      b.style.transform = on ? "scale(1.08)" : "";
      const chk = b.firstElementChild;
      if (chk) chk.style.opacity = on ? "1" : "0";
    });
    store.set("color", String(i));
  }
  if (grid) {
    grid.innerHTML = "";
    COLORS.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.title = c.name;
      b.setAttribute("aria-label", "لون " + c.name);
      b.className = "relative h-12 rounded-xl transition-all duration-300 hover:scale-110 cursor-pointer flex items-center justify-center";
      b.style.background = `linear-gradient(135deg, ${c.p}, ${c.s})`;
      b.innerHTML = '<i class="fa-solid fa-check text-white" style="opacity:0;transition:opacity .2s" aria-hidden="true"></i>';
      b.addEventListener("click", () => setColor(i));
      grid.appendChild(b);
    });
  }

  resetBtn?.addEventListener("click", () => {
    setFont("tajawal");
    setColor(DEFAULT_COLOR);
    store.del("font");
    store.del("color");
    root.style.removeProperty("--color-primary");
    root.style.removeProperty("--color-secondary");
    root.style.removeProperty("--color-accent");
  });

  // restore saved settings
  setFont(store.get("font") || "tajawal");
  const savedColor = store.get("color");
  if (savedColor !== null) setColor(parseInt(savedColor, 10));
  else setColor(DEFAULT_COLOR), root.style.removeProperty("--color-primary"),
    root.style.removeProperty("--color-secondary"), root.style.removeProperty("--color-accent"),
    store.del("color");

  /* ---------- 7) Custom selects + form ---------- */
  const selects = $$(".custom-select");
  function closeSelects(except) {
    selects.forEach((s) => {
      if (s === except) return;
      s.parentElement.querySelector(".custom-options")?.classList.add("hidden");
      s.setAttribute("aria-expanded", "false");
      s.querySelector("i")?.classList.remove("rotate-180");
    });
  }
  selects.forEach((s) => {
    const opts = s.parentElement.querySelector(".custom-options");
    const label = s.querySelector(".selected-text");
    const toggle = () => {
      const open = opts.classList.contains("hidden");
      closeSelects(s);
      opts.classList.toggle("hidden", !open);
      s.setAttribute("aria-expanded", String(open));
      s.querySelector("i")?.classList.toggle("rotate-180", open);
    };
    s.addEventListener("click", toggle);
    s.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
    $$(".custom-option", opts).forEach((o) => {
      o.addEventListener("click", () => {
        label.textContent = o.dataset.value;
        label.classList.remove("text-slate-500", "dark:text-slate-400");
        s.dataset.value = o.dataset.value;
        closeSelects();
      });
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".custom-select-wrapper")) closeSelects();
  });

  const form = $("form[aria-label='نموذج التواصل']");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#email")?.value.trim() || "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("#email")?.focus();
      alert("من فضلك اكتب بريد إلكتروني صحيح");
      return;
    }
    alert("تم إرسال رسالتك بنجاح!");
    form.reset();
    selects.forEach((s) => {
      const l = s.querySelector(".selected-text");
      l.textContent = l.dataset.placeholder || l.textContent;
    });
  });
  selects.forEach((s) => {
    const l = s.querySelector(".selected-text");
    l.dataset.placeholder = l.textContent;
  });
});
