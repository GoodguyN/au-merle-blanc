/* ============================================================
   NAV.JS — Sticky Header, Mobile Menu, Scroll Progress
   Handles navigation interactions and scroll behaviors.
   ============================================================
 * TABLE OF CONTENTS
 * ============================================================
 * initStickyHeader() ............ line 15
 *   updateHeader() .............. line 19
 * initScrollProgress() .......... line 43
 *   updateProgress() ............ line 47
 * initMobileMenu() .............. line 60
 *   toggleMenu() ................ line 65
 *   openMenu() .................. line 75
 *   closeMenu() ................. line 83
 * initBackToTop() ............... line 107
 *   toggleVisibility() .......... line 111
 * initSmoothScroll() ............ line 129
 * initLoadingScreen() ........... line 142
 * init() ....................... line 158
 * ============================================================ */

(function () {
  'use strict';

  /* ── State ── */
  let lastScrollY = 0;
  let ticking = false;

  /* ── Sticky Header ── */

  /**
   * Initialize the sticky header that adds a solid background on scroll.
   * @description Attaches a scroll listener that toggles the header-scrolled
   *   class when the user scrolls past 80px. Uses requestAnimationFrame
   *   for performant scroll handling.
   * @returns {void}
   */
  function initStickyHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    /**
     * Update header appearance based on current scroll position.
     * @description Toggles the header-scrolled class and tracks scroll direction.
     * @returns {void}
     */
    function updateHeader() {
      const scrollY = window.scrollY;

      /* Add/remove solid background class */
      if (scrollY > 80) {
        header.classList.add('header-scrolled');
      } else {
        header.classList.remove('header-scrolled');
      }

      /* Hide/show on scroll direction (optional — disabled for UX) */
      lastScrollY = scrollY;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ── Scroll Progress Bar ── */

  /**
   * Initialize the scroll progress bar that shows reading position.
   * @description Attaches a scroll listener that updates the width of the
   *   #scroll-progress element as a percentage of total page height.
   * @returns {void}
   */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    /**
     * Calculate and apply the current scroll progress percentage.
     * @description Computes the ratio of scrollTop to total document height
     *   and sets the bar width accordingly.
     * @returns {void}
     */
    function updateProgress() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = progress + '%';
    }

    window.addEventListener('scroll', function () {
      requestAnimationFrame(updateProgress);
    }, { passive: true });
  }

  /* ── Mobile Menu Toggle ── */

  /**
   * Initialize the mobile hamburger menu with open/close, link close, and Escape key support.
   * @description Sets up the hamburger toggle, closes menu on link click,
   *   and closes on Escape key. Manages aria attributes and body overflow.
   * @returns {void}
   */
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!hamburger || !mobileMenu) return;

    /**
     * Toggle the mobile menu open or closed.
     * @description Delegates to openMenu or closeMenu based on current state.
     * @returns {void}
     */
    function toggleMenu() {
      const isOpen = mobileMenu.classList.contains('open');

      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    /**
     * Open the mobile menu and lock body scroll.
     * @description Adds the open class, updates aria attributes,
     *   and prevents background scrolling.
     * @returns {void}
     */
    function openMenu() {
      mobileMenu.classList.add('open');
      mobileMenu.setAttribute('aria-hidden', 'false');
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    /**
     * Close the mobile menu and restore body scroll.
     * @description Removes the open class, updates aria attributes,
     *   and re-enables background scrolling.
     * @returns {void}
     */
    function closeMenu() {
      mobileMenu.classList.remove('open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', toggleMenu);

    /* Close on link click */
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    /* Close on Escape */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  /* ── Back to Top Button ── */

  /**
   * Initialize the back-to-top button with scroll visibility and smooth scroll.
   * @description Shows the button after 400px of scroll and smoothly scrolls
   *   to the top on click.
   * @returns {void}
   */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    /**
     * Toggle back-to-top button visibility based on scroll position.
     * @description Adds the visible class when scrollY exceeds 400px.
     * @returns {void}
     */
    function toggleVisibility() {
      if (window.scrollY > 400) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }

    window.addEventListener('scroll', function () {
      requestAnimationFrame(toggleVisibility);
    }, { passive: true });

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Smooth Scroll for Anchor Links ── */

  /**
   * Enable smooth scrolling for all anchor links starting with #.
   * @description Intercepts click on hash links and uses scrollIntoView
   *   with smooth behavior instead of the default jump.
   * @returns {void}
   */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ── Loading Screen ── */

  /**
   * Initialize the loading screen overlay that fades out after page load.
   * @description Waits for the window load event, then hides the loader
   *   with a fade animation and removes it from the DOM after 600ms.
   * @returns {void}
   */
  function initLoadingScreen() {
    const loader = document.getElementById('loading-screen');
    if (!loader) return;

    window.addEventListener('load', function () {
      setTimeout(function () {
        loader.classList.add('hidden');
        /* Remove from DOM after animation */
        setTimeout(function () {
          loader.remove();
        }, 600);
      }, 500);
    });
  }

  /* ── Initialize All Nav Features ── */

  /**
   * Initialize all navigation-related features.
   * @description Calls each individual init function for sticky header,
   *   scroll progress, mobile menu, back-to-top, smooth scroll, and loading screen.
   * @returns {void}
   */
  function init() {
    initStickyHeader();
    initScrollProgress();
    initMobileMenu();
    initBackToTop();
    initSmoothScroll();
    initLoadingScreen();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
