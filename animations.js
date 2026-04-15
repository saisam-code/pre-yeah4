// ── Pre-Yeah Scroll Animations ───────────────────────────────
// Unified animation system for all pages.
//
// .anim-fade-up  → fades up (hero text, section headers, paragraphs)
// .anim-pop      → scales + fades in (stat cards)
// .anim-reveal   → section container slides up when scrolled into view
// .anim-card     → card slides up with stagger (role/branch/beyond cards)
// .anim-child    → child item inside a section, staggered per group

(function () {

  // ── Hero-level observer (elements NOT inside .anim-reveal) ──
  // Fires as soon as element enters viewport — used for hero text, page titles
  const _heroObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        _heroObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.05 });

  // ── Section reveal observer ─────────────────────────────────
  // When a section enters view: reveal it, then cascade its children
  const _revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const section = e.target;
        section.classList.add("visible");

        // 1. Fade-up elements inside this section (headers, paragraphs)
        section.querySelectorAll(".anim-fade-up").forEach((el, i) => {
          setTimeout(() => el.classList.add("visible"), 80 + i * 90);
        });

        // 2. Child items (cards, list items) — stagger per group
        const childGroups = [
          { sel: ".apg-item",               base: 120 },
          { sel: ".about-user-card",        base: 120 },
          { sel: ".about-feature-card",     base: 100 },
          { sel: ".ari-item",               base: 80  },
          { sel: ".step-item",              base: 80  },
          { sel: ".aat-row:not(.aat-head)", base: 100 },
          { sel: ".about-built-tags span",  base: 60  },
        ];
        childGroups.forEach(({ sel, base }) => {
          section.querySelectorAll(sel).forEach((el, i) => {
            el.classList.add("anim-child");
            setTimeout(() => el.classList.add("visible"), base + i * 80);
          });
        });

        _revealObs.unobserve(section);
      }
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -20px 0px" });

  // ── Card stagger observer ───────────────────────────────────
  const _cardObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const i = parseInt(e.target.dataset.animIdx || 0);
        setTimeout(() => e.target.classList.add("card-visible"), i * 75);
        _cardObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.04, rootMargin: "0px 0px -10px 0px" });

  // ── Public: observe rendered cards ─────────────────────────
  window.observeCards = function (selector) {
    const cards = document.querySelectorAll(selector || ".anim-card");
    cards.forEach((el, i) => {
      if (!el.classList.contains("card-visible")) {
        el.dataset.animIdx = i % 8;
        _cardObs.observe(el);
      }
    });
  };

  // ── Public: init all page animations ───────────────────────
  window.initAnimations = function () {
    // Double rAF: ensures browser paints opacity:0 before we start observing
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {

        // Hero-level fade-ups (page titles, hero text — NOT inside .anim-reveal)
        document.querySelectorAll(".anim-fade-up, .anim-pop").forEach(el => {
          if (!el.closest(".anim-reveal")) {
            _heroObs.observe(el);
          }
        });

        // Section reveals (about page sections, etc.)
        document.querySelectorAll(".anim-reveal").forEach((el, i) => {
          // Slight sequential delay between sections so they don't all pop at once
          el.style.transitionDelay = (i * 0.04) + "s";
          _revealObs.observe(el);
        });

      });
    });
  };

  // Auto-init on DOMContentLoaded
  document.addEventListener("DOMContentLoaded", () => {
    initAnimations();
  });

})();
