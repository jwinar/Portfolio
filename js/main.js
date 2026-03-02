(() => {
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector("[data-nav-toggle]");

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  const setMenuOpen = (open) => {
    if (!header || !toggle) return;
    header.dataset.menuOpen = open ? "true" : "false";
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  setMenuOpen(false);

  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const isOpen = header.dataset.menuOpen === "true";
      setMenuOpen(!isOpen);
    });
  }

  const scrollToHash = (hash) => {
    if (!hash || hash === "#") return;
    const id = hash.startsWith("#") ? hash.slice(1) : hash;
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;

    const headerH = header ? header.getBoundingClientRect().height : 0;
    const top = window.scrollY + el.getBoundingClientRect().top - headerH - 20;

    if (prefersReducedMotion) {
      window.scrollTo(0, Math.max(0, top));
      return;
    }

    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };

  const onAnchorClick = (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const a = t.closest?.('a[href^="#"]');
    if (!(a instanceof HTMLAnchorElement)) return;
    const href = a.getAttribute("href");
    if (!href || href === "#") return;

    e.preventDefault();
    setMenuOpen(false);
    scrollToHash(href);

    history.pushState(null, "", href);
  };

  document.addEventListener("click", onAnchorClick);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!header) return;
    if (header.dataset.menuOpen !== "true") return;
    setMenuOpen(false);
    toggle?.focus();
  });

  document.addEventListener("click", (e) => {
    if (!header) return;
    if (header.dataset.menuOpen !== "true") return;
    const target = e.target;
    if (!(target instanceof Node)) return;
    if (header.contains(target)) return;
    setMenuOpen(false);
  });

  // Smooth scroll when arriving with a hash
  if (location.hash) {
    setTimeout(() => scrollToHash(location.hash), 0);
  }

  // Scroll reveal - enhanced
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (revealEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      for (const el of revealEls) el.classList.add("is-visible");
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            requestAnimationFrame(() => {
              entry.target.classList.add("is-visible");
            });
            io.unobserve(entry.target);
          }
        },
        { threshold: 0.15, rootMargin: "0px 0px -15% 0px" }
      );

      for (const el of revealEls) io.observe(el);
    }
  }

  // 3D tilt
  const tiltEls = Array.from(document.querySelectorAll("[data-tilt]"));
  if (!prefersReducedMotion && tiltEls.length) {
    for (const el of tiltEls) {
      const max = Number(el.getAttribute("data-tilt-max") ?? "8") || 8;
      const glare = Math.min(0.35, Math.max(0, Number(el.getAttribute("data-tilt-glare") ?? "0.12") || 0.12));
      const depth = Number(el.getAttribute("data-tilt-depth") ?? "22") || 22;

      let raf = 0;
      let lastX = 0;
      let lastY = 0;

      const update = () => {
        raf = 0;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;

        const px = (lastX - r.left) / r.width;
        const py = (lastY - r.top) / r.height;
        const dx = px - 0.5;
        const dy = py - 0.5;

        const ry = dx * max * 2;
        const rx = -dy * max * 2;

        el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        el.style.setProperty("--tz", `${depth}px`);
        el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        el.style.setProperty("--glare", String(glare));
      };

      const onMove = (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (raf) return;
        raf = window.requestAnimationFrame(update);
      };

      const reset = () => {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
        el.classList.remove("is-tilting");
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--tz", "0px");
        el.style.setProperty("--glare", "0");
      };

      el.addEventListener("pointerenter", () => {
        el.classList.add("is-tilting");
      });
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", reset);
      el.addEventListener("blur", reset, true);
    }
  }

  // Scroll storytelling for skills section - enhanced
  const stories = Array.from(document.querySelectorAll("[data-scroll-story]"));
  if (stories.length) {
    for (const story of stories) {
      const steps = Array.from(story.querySelectorAll("[data-scroll-step]"));
      if (!steps.length) continue;

      if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        steps[0].classList.add("is-active");
        continue;
      }

      const io = new IntersectionObserver(
        (entries) => {
          let best = null;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            if (!best || entry.intersectionRatio > best.intersectionRatio) {
              best = entry;
            }
          }
          if (!best) return;
          for (const step of steps) {
            step.classList.toggle("is-active", step === best.target);
          }
        },
        {
          threshold: [0.2, 0.5, 0.8],
          rootMargin: "-5% 0px -35% 0px",
        }
      );

      for (const step of steps) io.observe(step);
    }
  }

  // Parallax scroll effect on hero
  if (!prefersReducedMotion) {
    const heroSection = document.querySelector(".hero");
    if (heroSection) {
      window.addEventListener("scroll", () => {
        const scrolled = window.pageYOffset;
        const rect = heroSection.getBoundingClientRect();
        if (rect.bottom > 0) {
          heroSection.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
      }, { passive: true });
    }
  }
})();
