/* ============================================================
   COMPONENTS.JS — Header, Footer, Shared Component Injection
   Dynamically builds and injects shared page elements.
   ============================================================ */

(function () {
  'use strict';

  /* ── Determine relative path prefix based on current page ── */
  function getPrefix() {
    const path = window.location.pathname;
    return path.includes('/pages/') ? '../' : '';
  }

  /* ── Get current page identifier for active nav ── */
  function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('carte')) return 'carte';
    if (path.includes('actualites')) return 'actualites';
    if (path.includes('histoire')) return 'histoire';
    if (path.includes('galerie')) return 'galerie';
    if (path.includes('contact')) return 'contact';
    if (path.includes('reserve')) return 'reserve';
    return 'home';
  }

  /* ── Build Announcement Bar HTML ── */
  function buildAnnouncement() {
    if (!RESTAURANT.announcement.active) return '';
    const link = RESTAURANT.announcement.link
      ? `<a href="${RESTAURANT.announcement.link}">${RESTAURANT.announcement.text}</a>`
      : RESTAURANT.announcement.text;
    return `<div class="announcement-bar" role="banner">${link}</div>`;
  }

  /* ── Build Header HTML ── */
  function buildHeader() {
    const prefix = getPrefix();
    const current = getCurrentPage();
    const logoPath = prefix + 'assets/images/logo/merle-blanc-logo.svg';

    /* Build navigation items */
    const navHTML = NAV_ITEMS.map(item => {
      const isActive = item.page === current ? ' active' : '';
      const href = prefix + item.href;
      const classes = item.accent ? 'nav-link nav-link-accent' : 'nav-link';
      return `<a href="${href}" class="${classes}${isActive}">${item.label}</a>`;
    }).join('');

    return `
      <header class="site-header" id="site-header">
        <div class="header-inner container flex-between">
          <!-- Logo -->
          <a href="${prefix}index.html" class="header-logo" aria-label="${RESTAURANT.name} — Accueil">
            <span class="header-logo-text">
              <span class="header-logo-name">AU MERLE BLANC</span>
              <span class="header-logo-sub">RESTAURANT</span>
            </span>
          </a>

          <!-- Desktop Navigation -->
          <nav class="header-nav" aria-label="Navigation principale">
            ${navHTML}
          </nav>

          <!-- Mobile Hamburger -->
          <button class="header-hamburger" id="hamburger-btn" aria-label="Menu" aria-expanded="false">
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
          </button>
        </div>

        <!-- Scroll Progress Bar -->
        <div class="scroll-progress" id="scroll-progress"></div>
      </header>`;
  }

  /* ── Build Mobile Overlay Menu ── */
  function buildMobileMenu() {
    const prefix = getPrefix();
    const current = getCurrentPage();

    const itemsHTML = NAV_ITEMS.map(item => {
      const isActive = item.page === current ? ' active' : '';
      const href = prefix + item.href;
      return `<a href="${href}" class="mobile-nav-link${isActive}">${item.label}</a>`;
    }).join('');

    return `
      <div class="mobile-menu" id="mobile-menu" aria-hidden="true">
        <nav class="mobile-menu-nav" aria-label="Navigation mobile">
          ${itemsHTML}
        </nav>
        <div class="mobile-menu-footer">
          <a href="${RESTAURANT.phoneLink}" class="btn btn-gold btn-lg">${RESTAURANT.phoneDisplay}</a>
        </div>
      </div>`;
  }

  /* ── Build Footer HTML ── */
  function buildFooter() {
    const prefix = getPrefix();

    /* Footer nav links */
    const footerLinksHTML = NAV_ITEMS.map(item => {
      const href = prefix + item.href;
      return `<li><a href="${href}">${item.label}</a></li>`;
    }).join('');

    return `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">

            <!-- Brand Column -->
            <div class="footer-brand">
              <div class="footer-logo">
                <span class="header-logo-text">
                  <span class="header-logo-name" style="color:var(--color-white)">AU MERLE BLANC</span>
                  <span class="header-logo-sub">RESTAURANT</span>
                </span>
              </div>
              <p>Un lieu calme et chaleureux qui propose une cuisine de qualité au cœur de Nancy. Depuis 1995.</p>
              <div class="social-links mt-lg">
                ${RESTAURANT.social.facebook ? `<a href="${RESTAURANT.social.facebook}" class="social-link" target="_blank" rel="noopener" aria-label="Facebook">f</a>` : ''}
                ${RESTAURANT.social.instagram ? `<a href="${RESTAURANT.social.instagram}" class="social-link" target="_blank" rel="noopener" aria-label="Instagram">ig</a>` : ''}
              </div>
            </div>

            <!-- Navigation Column -->
            <div>
              <h3 class="footer-heading">Navigation</h3>
              <ul class="footer-links">
                ${footerLinksHTML}
              </ul>
            </div>

            <!-- Hours Column -->
            <div>
              <h3 class="footer-heading">Horaires</h3>
              <div class="footer-contact-item">
                <span class="footer-contact-icon">🕐</span>
                <div>
                  <strong>Midi</strong><br>
                  ${RESTAURANT.hoursSummary.lunch}
                </div>
              </div>
              <div class="footer-contact-item">
                <span class="footer-contact-icon">🌙</span>
                <div>
                  <strong>Soir</strong><br>
                  ${RESTAURANT.hoursSummary.dinner}
                </div>
              </div>
              <div class="footer-contact-item">
                <span class="footer-contact-icon">🚫</span>
                <div>${RESTAURANT.hoursSummary.closed}</div>
              </div>
            </div>

            <!-- Contact Column -->
            <div>
              <h3 class="footer-heading">Contact</h3>
              <div class="footer-contact-item">
                <span class="footer-contact-icon">📍</span>
                <div>${RESTAURANT.address.street}<br>${RESTAURANT.address.zip} ${RESTAURANT.address.city}</div>
              </div>
              <div class="footer-contact-item">
                <span class="footer-contact-icon">📞</span>
                <a href="${RESTAURANT.phoneLink}" style="color:var(--color-text-on-dark-muted)">${RESTAURANT.phoneDisplay}</a>
              </div>
            </div>

          </div>

          <!-- Footer Bottom -->
          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} ${RESTAURANT.name}. Tous droits réservés.</span>
            <div class="footer-bottom-links">
              <a href="${prefix}pages/contact.html">Contact</a>
              <a href="${prefix}pages/reserve.html">Réservation</a>
            </div>
          </div>
        </div>
      </footer>`;
  }

  /* ── Build Back-to-Top Button ── */
  function buildBackToTop() {
    return `<button class="back-to-top" id="back-to-top" aria-label="Retour en haut">↑</button>`;
  }

  /* ── Inject Everything into DOM ── */
  function init() {
    /* Skip-to-content link (accessibility) */
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Aller au contenu principal';
    document.body.insertBefore(skipLink, document.body.firstChild);

    /* Add id="main-content" to <main> if missing */
    const mainEl = document.querySelector('main');
    if (mainEl && !mainEl.id) mainEl.id = 'main-content';

    /* Announcement */
    const announceEl = document.getElementById('announcement-mount');
    if (announceEl) announceEl.innerHTML = buildAnnouncement();

    /* Header */
    const headerEl = document.getElementById('header-mount');
    if (headerEl) headerEl.innerHTML = buildHeader();

    /* Mobile Menu */
    const mobileEl = document.getElementById('mobile-menu-mount');
    if (mobileEl) mobileEl.innerHTML = buildMobileMenu();

    /* Footer */
    const footerEl = document.getElementById('footer-mount');
    if (footerEl) footerEl.innerHTML = buildFooter();

    /* Back to Top */
    const bttEl = document.getElementById('back-to-top-mount');
    if (bttEl) bttEl.innerHTML = buildBackToTop();
  }

  /* Run on DOM ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* Expose for other modules */
  window.AML = window.AML || {};
  window.AML.getPrefix = getPrefix;
  window.AML.getCurrentPage = getCurrentPage;

})();
