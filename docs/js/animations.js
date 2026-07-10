/* ============================================================
   ANIMATIONS.JS — Scroll Reveals, Parallax, Counters
   IntersectionObserver-based animation engine.
   ============================================================
 * TABLE OF CONTENTS
 * ============================================================
 * initScrollReveal() ........... line 11
 * initCounters() ............... line 38
 * animateCounter(el) ........... line 56
 *   update(currentTime) ........ line 64
 * initParallax() ............... line 83
 *   updateParallax() ........... line 87
 * initHeroSlider() ............. line 107
 *   nextSlide() ................ line 113
 * initLazyLoad() ............... line 128
 * initStaggerReveal() .......... line 156
 * init() ....................... line 179
 * ============================================================ */

(function () {
  'use strict';

  /* ── Scroll Reveal ── */

  /**
   * Initialize scroll-triggered reveal animations using IntersectionObserver.
   * @description Observes all elements with reveal classes (.reveal, .reveal-left,
   *   .reveal-right, .reveal-scale, .reveal-fade, .reveal-rotate) and adds the
   *   revealed class when they enter the viewport at 15% threshold.
   * @returns {void}
   */
  function initScrollReveal() {
    /* Collect all elements with reveal classes */
    const revealElements = document.querySelectorAll(
      '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade, .reveal-rotate'
    );

    if (revealElements.length === 0) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          /* Optionally unobserve after reveal */
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ── Counter Animation ── */

  /**
   * Initialize animated number counters that trigger on scroll into view.
   * @description Observes all elements with a data-count attribute and
   *   animates them from 0 to the target value when 50% visible.
   * @returns {void}
   */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length === 0) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (counter) {
      observer.observe(counter);
    });
  }

  /**
   * Animate a single counter element from 0 to its data-count value.
   * @description Reads data-count, data-suffix, and data-prefix attributes,
   *   then animates the text content over 2 seconds with an ease-out cubic curve.
   * @param {HTMLElement} el - The counter DOM element with data-count attribute.
   * @returns {void}
   */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const duration = 2000;
    const start = 0;
    const startTime = performance.now();

    /**
     * RAF callback that updates the counter text on each frame.
     * @description Calculates eased progress and sets the element textContent
     *   with prefix and suffix. Continues until progress reaches 1.
     * @param {number} currentTime - The DOMHighResTimeStamp from requestAnimationFrame.
     * @returns {void}
     */
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      /* Ease-out cubic */
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (target - start) * eased);

      el.textContent = prefix + current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  /* ── Parallax Effect ── */

  /**
   * Initialize parallax scrolling for background elements.
   * @description Observes all .parallax-bg elements and applies a subtle
   *   vertical translate based on their position relative to the viewport center.
   * @returns {void}
   */
  function initParallax() {
    const parallaxElements = document.querySelectorAll('.parallax-bg');
    if (parallaxElements.length === 0) return;

    /**
     * Update parallax transforms for all parallax background elements.
     * @description Calculates each element's offset from viewport center
     *   and applies a proportional translateY transform at 15% factor.
     * @returns {void}
     */
    function updateParallax() {
      const scrollY = window.scrollY;

      parallaxElements.forEach(function (el) {
        const section = el.parentElement;
        const rect = section.getBoundingClientRect();
        const sectionCenter = rect.top + rect.height / 2;
        const viewportCenter = window.innerHeight / 2;
        const offset = (sectionCenter - viewportCenter) * 0.15;

        el.style.transform = 'translateY(' + offset + 'px)';
      });
    }

    window.addEventListener('scroll', function () {
      requestAnimationFrame(updateParallax);
    }, { passive: true });
  }

  /* ── Hero Image Slider ── */

  /**
   * Initialize the hero image slider with automatic 5-second intervals.
   * @description Cycles through .hero-slide elements by toggling the active
   *   class. Requires 2+ slides to activate.
   * @returns {void}
   */
  function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length <= 1) return;

    let current = 0;

    /**
     * Advance to the next hero slide in the rotation.
     * @description Removes active from the current slide, increments the index
     *   with wraparound, and adds active to the new slide.
     * @returns {void}
     */
    function nextSlide() {
      slides[current].classList.remove('active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('active');
    }

    /* Auto-advance every 5 seconds */
    setInterval(nextSlide, 5000);
  }

  /* ── Reviews Slider ── 
     Handled by reviews.js (JSON-driven, search, filter, pagination).
     ── */

  /* ── Image Lazy Load with Fade ── */

  /**
   * Initialize lazy loading for images using data-src attributes.
   * @description Observes all img[data-src] elements and swaps data-src to
   *   src when they enter the viewport (200px margin), fading them in on load.
   * @returns {void}
   */
  function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');
    if (images.length === 0) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.getAttribute('data-src');
          img.removeAttribute('data-src');
          img.addEventListener('load', function () {
            img.style.opacity = '1';
          });
          observer.unobserve(img);
        }
      });
    }, {
      rootMargin: '200px'
    });

    images.forEach(function (img) {
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';
      observer.observe(img);
    });
  }

  /* ── Stagger Children on Reveal ── */

  /**
   * Initialize staggered reveal animations for child elements.
   * @description Observes elements with data-stagger attribute and animates
   *   their children sequentially with a 100ms delay between each.
   * @returns {void}
   */
  function initStaggerReveal() {
    const staggerGroups = document.querySelectorAll('[data-stagger]');
    if (staggerGroups.length === 0) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const children = entry.target.children;
          for (let i = 0; i < children.length; i++) {
            children[i].style.transitionDelay = (i * 0.1) + 's';
            children[i].classList.add('revealed');
          }
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    staggerGroups.forEach(function (group) {
      observer.observe(group);
    });
  }

  /* ── Initialize All Animations ── */

  /**
   * Initialize all animation modules.
   * @description Calls each individual init function for scroll reveal,
   *   counters, parallax, hero slider, lazy loading, and stagger reveal.
   * @returns {void}
   */
  function init() {
    initScrollReveal();
    initCounters();
    initParallax();
    initHeroSlider();
    /* reviews.js handles its own slider init */
    initLazyLoad();
    initStaggerReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
