/* ---------------------------------------------------------------
   Rifky Nurfaishal — Portfolio
   GSAP animation rules ("Kaya tapi Ringan"):
   - animate ONLY transform (x, y, xPercent, yPercent, scale, rotation) and opacity
   - never animate width/height/margin/padding/top/left/box-shadow
   - force3D: true on complex timelines
   - ScrollTrigger once:true for one-shot reveals, scrub for parallax
------------------------------------------------------------------ */

(() => {
  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Mobile menu ---------------- */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  let mobileMenuOpen = false;

  const swapIcon = (open) => {
    const icon = menuToggle.querySelector("i");
    gsap.to(icon, {
      rotate: 90,
      opacity: 0,
      duration: 0.15,
      ease: "power2.in",
      onComplete: () => {
        menuToggle.innerHTML = open ? '<i class="ph ph-x"></i>' : '<i class="ph ph-list"></i>';
        gsap.fromTo(menuToggle.querySelector("i"), { rotate: -90, opacity: 0 }, { rotate: 0, opacity: 1, duration: 0.25, ease: "back.out(2)" });
      },
    });
  };

  const openMobileMenu = () => {
    mobileMenuOpen = true;
    menuToggle.setAttribute("aria-expanded", "true");
    swapIcon(true);
    mobileMenu.classList.remove("hidden");
    gsap.fromTo(
      mobileMenu,
      { opacity: 0, y: -12 },
      { opacity: 1, y: 0, duration: 0.35, ease: "power3.out", force3D: true }
    );
    gsap.fromTo(
      mobileMenu.querySelectorAll("li"),
      { opacity: 0, y: -8 },
      { opacity: 1, y: 0, duration: 0.3, stagger: 0.05, delay: 0.05, ease: "power2.out", force3D: true }
    );
  };

  const closeMobileMenu = () => {
    mobileMenuOpen = false;
    menuToggle.setAttribute("aria-expanded", "false");
    swapIcon(false);
    gsap.to(mobileMenu, {
      opacity: 0,
      y: -12,
      duration: 0.25,
      ease: "power2.in",
      force3D: true,
      onComplete: () => mobileMenu.classList.add("hidden"),
    });
  };

  menuToggle.addEventListener("click", () => (mobileMenuOpen ? closeMobileMenu() : openMobileMenu()));

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  /* ---------------- Marquee: hover-to-pause + pagination arrows ----------------
     Each row auto-scrolls via a CSS keyframe loop. On hover, JS takes over:
     read the track's current computed translateX, freeze the CSS animation
     there (no jump), and reveal that row's arrows so the user can nudge
     through the list. On mouseleave, hand control back to the CSS animation
     via a negative animation-delay computed from the current position, so
     it resumes the loop from exactly where it was paused instead of either
     jumping back to frame 0 or staying frozen forever. */
  const readTranslateX = (el) => {
    const t = window.getComputedStyle(el).transform;
    if (!t || t === "none") return 0;
    const match = t.match(/matrix\(([^)]+)\)/);
    return match ? parseFloat(match[1].split(",")[4]) || 0 : 0;
  };

  document.querySelectorAll("[data-marquee-wrap]").forEach((wrap) => {
    const track = wrap.querySelector("[data-marquee-track]");
    const prevBtn = wrap.querySelector("[data-marquee-prev]");
    const nextBtn = wrap.querySelector("[data-marquee-next]");
    if (!track || !prevBtn || !nextBtn) return;

    const step = 320;
    const baseDuration = parseFloat(window.getComputedStyle(track).animationDuration) || 40;

    const pause = () => {
      if (track.dataset.paused === "true") return;
      const startX = readTranslateX(track);
      track.style.animation = "none";
      gsap.set(track, { x: startX });
      track.dataset.paused = "true";
      track.dataset.x = String(startX);
    };

    const resume = () => {
      if (track.dataset.paused !== "true") return;
      const half = track.scrollWidth / 2;
      const x = parseFloat(track.dataset.x || "0");
      const isReverse = track.classList.contains("marquee-track-reverse");
      // Both keyframes are linear across the same half-width distance, so
      // position maps directly to a time offset within the loop duration.
      const fraction = isReverse ? 1 - Math.abs(x) / half : Math.abs(x) / half;
      gsap.set(track, { clearProps: "transform" });
      track.style.animationDelay = `-${(fraction * baseDuration).toFixed(3)}s`;
      track.style.animation = "";
      track.dataset.paused = "false";
    };

    const nudge = (delta) => {
      pause();
      const half = track.scrollWidth / 2;
      let next = parseFloat(track.dataset.x || "0") + delta;
      if (next > 0) next -= half;
      if (next < -half) next += half;
      track.dataset.x = String(next);
      gsap.to(track, {
        x: next,
        duration: reduceMotion ? 0 : 0.6,
        ease: "power3.out",
        force3D: true,
      });
    };

    wrap.addEventListener("mouseenter", pause);
    wrap.addEventListener("mouseleave", resume);
    prevBtn.addEventListener("click", () => nudge(step));
    nextBtn.addEventListener("click", () => nudge(-step));
  });

  /* ---------------- Reduced motion: skip entrance timelines ---------------- */
  if (reduceMotion) {
    gsap.set("[data-nav], [data-hero-fade], .hero-line-inner, [data-reveal], [data-bento], [data-project]", {
      opacity: 1,
      y: 0,
      yPercent: 0,
      scale: 1,
      clearProps: "transform",
    });
    return;
  }

  /* ---------------- Hero entrance timeline ---------------- */
  gsap.set(".hero-line-inner", { yPercent: 110, force3D: true });

  const heroTl = gsap.timeline({ defaults: { ease: "power4.out", force3D: true } });

  heroTl
    .to("[data-nav]", { opacity: 1, duration: 0.6 }, 0)
    .to(".hero-line-inner", {
      yPercent: 0,
      duration: 1.1,
      stagger: 0.12,
      onComplete: () => gsap.set(".hero-line-inner", { clearProps: "willChange" }),
    }, 0.15)
    .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, "-=0.6");

  gsap.set("[data-hero-fade]", { y: 12 });

  /* ---------------- Generic scroll reveal (about intro, contact block) ---------------- */
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        force3D: true,
        scrollTrigger: { trigger: el, start: "top 82%", once: true },
      }
    );
  });

  /* ---------------- Bento grid stagger scale-up ---------------- */
  ScrollTrigger.batch("[data-bento]", {
    start: "top 85%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        scale: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        force3D: true,
        // Drop the inline transform once the reveal settles so the plain CSS
        // `:hover { transform: translateY(-4px) }` rule can take over — an
        // inline style (still present if we didn't clear it) always outranks
        // a stylesheet rule of any specificity, so the hover lift would
        // otherwise silently never apply.
        onComplete: () => gsap.set(batch, { clearProps: "transform" }),
      }),
  });
  gsap.set("[data-bento]", { scale: 0.95 });

  /* ---------------- Project cards: stagger reveal ---------------- */
  ScrollTrigger.batch("[data-project]", {
    start: "top 85%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        force3D: true,
      }),
  });
  gsap.set("[data-project]", { y: 40 });

  /* ---------------- Parallax project media ---------------- */
  gsap.utils.toArray(".project-media-inner").forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: el.closest(".project-media"),
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });

  /* ---------------- Magnetic buttons / icons ---------------- */
  const magneticStrength = 0.35;

  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });

    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      xTo(relX * magneticStrength);
      yTo(relY * magneticStrength);
    });

    el.addEventListener("mouseleave", () => {
      xTo(0);
      yTo(0);
    });
  });

  /* ---------------- Sticky nav background intensify on scroll ---------------- */
  ScrollTrigger.create({
    start: "top -80",
    end: 99999,
    toggleClass: { targets: "[data-nav]", className: "nav-scrolled" },
  });

  /* ---------------- Active nav link highlight ----------------
     Independent ScrollTrigger instances per section (the old approach) can
     mis-highlight when their start/end ranges overlap — e.g. "skills" is a
     div nested inside the "about" section, so their ranges always overlap.
     Instead, recompute on every scroll tick which section's top has most
     recently crossed a reference line, walking sections in DOM order so the
     deepest one scrolled past always wins. */
  const navSections = ["about", "skills", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll(".nav-link");

  const updateActiveNav = () => {
    const refY = window.innerHeight * 0.45;
    let current = null;
    navSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= refY) current = section;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("!text-[var(--color-text)]", !!current && link.getAttribute("href") === `#${current.id}`);
    });
  };

  ScrollTrigger.create({
    trigger: document.body,
    start: "top top",
    end: "bottom bottom",
    onUpdate: updateActiveNav,
    onRefresh: updateActiveNav,
  });

  /* ---------------- Keep ScrollTrigger positions accurate -----------------
     Web fonts and lazy images finishing after first paint reflow the page,
     which silently invalidates every previously computed trigger position
     (the classic cause of "wrong section highlighted" bugs). Refresh once
     both are settled. */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
