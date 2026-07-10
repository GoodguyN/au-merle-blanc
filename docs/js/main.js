/* ============================================================
   MAIN.JS — Master Initializer & Utility Functions
   Orchestrates all JS modules and provides shared utilities.
   ============================================================
 * TABLE OF CONTENTS
 * ============================================================
 * highlightTodayHours() ........ line 11
 * renderHoursTable() ........... line 42
 * initContactForm() ............ line 80
 * setActiveNav() ............... line 128
 * init() ....................... line 149
 * ============================================================ */

(function () {
  'use strict';

  /* ── Highlight Today's Hours ── */

  /**
   * Highlight today's row in the hours table and update the hero subtitle.
   * @description Reads the current day of the week, adds the today class
   *   to matching .hours-row elements, and updates #today-special with
   *   today's lunch hours or a closed message.
   * @returns {void}
   */
  function highlightTodayHours() {
    const todayRows = document.querySelectorAll('.hours-row');
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const todayIndex = new Date().getDay();
    const today = days[todayIndex];

    todayRows.forEach(function (row) {
      const dayAttr = row.getAttribute('data-day');
      if (dayAttr === today) {
        row.classList.add('today');
      }
    });

    /* Update hero subtitle if exists */
    const todayEl = document.getElementById('today-special');
    if (todayEl) {
      const hours = RESTAURANT.hours[today];
      if (hours.lunch) {
        todayEl.textContent = 'Aujourd\'hui : ' + hours.lunch;
      } else {
        todayEl.textContent = 'Nous sommes fermés aujourd\'hui';
      }
    }
  }

  /* ── Render Reviews ── 
     Handled by reviews.js (JSON-driven, slider, search, filter).
     ── */

  /* ── Render Hours Table ── */

  /**
   * Render the restaurant opening hours table from the RESTAURANT config.
   * @description Builds hours-row elements for each day of the week starting
   *   from Monday, displaying lunch and dinner times or a "Fermé" closed label.
   * @returns {void}
   */
  function renderHoursTable() {
    const container = document.getElementById('hours-table');
    if (!container) return;

    const dayLabels = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    container.innerHTML = '';

    /* Start from Monday */
    const order = [1, 2, 3, 4, 5, 6, 0];

    order.forEach(function (i) {
      const key = dayKeys[i];
      const hours = RESTAURANT.hours[key];
      const row = document.createElement('div');
      row.className = 'hours-row';
      row.setAttribute('data-day', key);

      let timeText;
      if (!hours.lunch && !hours.dinner) {
        timeText = '<span class="closed" style="color:var(--color-error)">Fermé</span>';
      } else {
        const parts = [];
        if (hours.lunch) parts.push(hours.lunch);
        if (hours.dinner) parts.push('<span class="dinner">' + hours.dinner + '</span>');
        timeText = parts.join(' &middot; ');
      }

      row.innerHTML = `
        <span class="hours-day">${dayLabels[i]}</span>
        <span class="hours-time">${timeText}</span>`;

      container.appendChild(row);
    });
  }

  /* ── Contact Form Handling ── */

  /**
   * Initialize the contact form with client-side validation.
   * @description Attaches a submit handler that validates required fields
   *   (name, email, message), checks email format with regex, and shows
   *   a success message on valid submission. In production, submits to Formspree.
   * @returns {void}
   */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      /* Basic validation */
      const name = form.querySelector('[name="name"]');
      const email = form.querySelector('[name="email"]');
      const message = form.querySelector('[name="message"]');
      let valid = true;

      [name, email, message].forEach(function (field) {
        const group = field.closest('.form-group');
        if (!field.value.trim()) {
          group.classList.add('error');
          valid = false;
        } else {
          group.classList.remove('error');
        }
      });

      /* Email validation */
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.closest('.form-group').classList.add('error');
        valid = false;
      }

      if (valid) {
        /* Show success message */
        const successEl = document.getElementById('form-success');
        if (successEl) {
          form.style.display = 'none';
          successEl.style.display = 'block';
        }

        /* In production, submit to Formspree */
        /* form.submit(); */
      }
    });
  }

  /* ── Reservation Form ── 
     Handled by reserve.js (full validation, modal, backend hooks).
     ── */

  /* ── Active Nav Highlight ── */

  /**
   * Highlight the active navigation link based on the current page.
   * @description Reads the current page from window.AML.getCurrentPage(),
   *   then adds the active class to matching .nav-link and .mobile-nav-link
   *   elements by comparing their href attributes.
   * @returns {void}
   */
  function setActiveNav() {
    const current = window.AML ? window.AML.getCurrentPage() : 'home';
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(function (link) {
      link.classList.remove('active');
      const href = link.getAttribute('href') || '';
      if (
        (current === 'home' && href.includes('index.html')) ||
        (current === 'carte' && href.includes('carte')) ||
        (current === 'actualites' && href.includes('actualites')) ||
        (current === 'histoire' && href.includes('histoire')) ||
        (current === 'galerie' && href.includes('galerie')) ||
        (current === 'contact' && href.includes('contact')) ||
        (current === 'reserve' && href.includes('reserve'))
      ) {
        link.classList.add('active');
      }
    });
  }

  /* ── Initialize Everything ── */

  /**
   * Initialize all main.js features.
   * @description Calls highlightTodayHours, renderHoursTable, initContactForm,
   *   and setActiveNav in sequence.
   * @returns {void}
   */
  function init() {
    highlightTodayHours();
    renderHoursTable();
    initContactForm();
    setActiveNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
