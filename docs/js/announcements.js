/* ============================================================
   ANNOUNCEMENTS.JS — JSON-Driven Announcements
   Loads from data/announcements.json, filters expired,
   pins featured items, sorts newest first, handles category
   filtering and detail modal.
   ============================================================ 
   TABLE OF CONTENTS
   ─────────────────
   init() .............................. line 30
   load() .............................. line 52
   getBasePath() ....................... line 75
   getVisibleItems() ................... line 80
   sortItems() ......................... line 90
   getFilteredItems() ................. line 100
   renderFilters() .................... line 110
   renderGrid() ....................... line 135
   updateResultsInfo() ................. line 215
   openModal() ........................ line 230
   closeModal() ....................... line 260
   getCategoryById() .................. line 270
   parseDate() ......................... line 280
   formatDateDisplay() ................. line 290
   escapeHTML() ......................... line 295
   bindEvents() ......................... line 300
   ============================================================ */

(function () {
  'use strict';

  /* ── State ── */
  var data = null;
  var activeCategory = 'tous';
  var today;

  /* ── DOM ── */
  var grid, filtersEl, resultsInfo, emptyState;
  var modal, modalClose, modalImage, modalMeta, modalTitle, modalDesc;

  /* ── Init ── */
  /** Initialize DOM references, load data, render filters and grid. */
  function init() {
    today = new Date();
    today.setHours(0, 0, 0, 0);

    grid = document.getElementById('actu-grid');
    filtersEl = document.getElementById('actu-filters');
    resultsInfo = document.getElementById('actu-results-info');
    emptyState = document.getElementById('actu-empty');
    modal = document.getElementById('actu-modal');
    modalClose = document.getElementById('actu-modal-close');
    modalImage = document.getElementById('actu-modal-image');
    modalMeta = document.getElementById('actu-modal-meta');
    modalTitle = document.getElementById('actu-modal-title');
    modalDesc = document.getElementById('actu-modal-desc');

    if (!grid) return;

    load();
    bindEvents();
  }

  /* ── Load JSON ── */
  /** Fetch announcements from data/announcements.json. */
  function load() {
    var basePath = getBasePath();
    fetch(basePath + 'data/announcements.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        data = json;
        renderFilters();
        renderGrid();
      })
      .catch(function (err) {
        console.error('Failed to load announcements:', err);
        grid.innerHTML = '';
        emptyState.style.display = '';
      });
  }

  function getBasePath() {
    return window.location.pathname.indexOf('/pages/') !== -1 ? '../' : '';
  }

  /* ── Filter Expired ── */
  /** Filter out expired announcements based on current date. @returns {Array} Non-expired items */
  function getVisibleItems() {
    if (!data) return [];
    return data.announcements.filter(function (item) {
      if (!item.expiry) return true;
      var exp = parseDate(item.expiry);
      return exp >= today;
    });
  }

  /* ── Sort: Pinned first, then newest ── */
  /** Sort items: pinned first, then newest date first. @param {Array} items - Items to sort @returns {Array} Sorted copy */
  function sortItems(items) {
    return items.slice().sort(function (a, b) {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return parseDate(b.date) - parseDate(a.date);
    });
  }

  /* ── Category Filter ── */
  /** Apply active category filter to visible items. @returns {Array} Filtered and sorted items */
  function getFilteredItems() {
    var visible = getVisibleItems();
    if (activeCategory === 'tous') return sortItems(visible);
    return sortItems(visible.filter(function (item) {
      return item.category === activeCategory;
    }));
  }

  /* ── Render Filters ── */
  /** Build category filter pill buttons with item counts. */
  function renderFilters() {
    if (!data || !filtersEl) return;

    var visible = getVisibleItems();
    var counts = { tous: visible.length };
    data.categories.forEach(function (cat) {
      if (cat.id === 'tous') return;
      counts[cat.id] = 0;
    });
    visible.forEach(function (item) {
      if (counts[item.category] !== undefined) {
        counts[item.category]++;
      }
    });

    var html = '';
    data.categories.forEach(function (cat) {
      var count = counts[cat.id] || 0;
      if (cat.id !== 'tous' && count === 0) return;
      html += '<button class="actu-filter-pill' + (cat.id === activeCategory ? ' active' : '') + '" data-category="' + cat.id + '">' +
        '<span class="pill-icon">' + cat.icon + '</span>' +
        cat.label +
        '<span class="pill-count">' + count + '</span>' +
        '</button>';
    });

    filtersEl.innerHTML = html;
  }

  /* ── Render Grid ── */
  /** Render the announcement card grid with staggered entrance animations. */
  function renderGrid() {
    if (!grid) return;

    var items = getFilteredItems();

    if (items.length === 0) {
      grid.innerHTML = '';
      grid.style.display = 'none';
      emptyState.style.display = '';
      updateResultsInfo(0);
      return;
    }

    grid.style.display = '';
    emptyState.style.display = 'none';

    var html = '';
    items.forEach(function (item, i) {
      var catObj = getCategoryById(item.category);
      var catLabel = catObj ? catObj.label : item.category;
      var stagger = 'stagger-' + ((i % 6) + 1);
      var pinnedClass = item.pinned ? ' pinned' : '';

      var pinBadge = item.pinned
        ? '<span class="actu-pin-badge">' +
            '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>' +
            'À la une' +
          '</span>'
        : '';

      var expiryText = '';
      if (item.expiry) {
        var exp = parseDate(item.expiry);
        var diff = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
        if (diff <= 7 && diff > 0) {
          expiryText = '<span class="actu-card-expiry">Expire dans ' + diff + ' jour' + (diff > 1 ? 's' : '') + '</span>';
        } else if (diff <= 0) {
          expiryText = '';
        }
      }

      html += '<article class="actu-card entering ' + stagger + pinnedClass + '" data-id="' + item.id + '">' +
        '<div class="actu-card-image">' +
          '<img src="' + item.image + '" alt="' + escapeHTML(item.title) + '" loading="lazy">' +
          pinBadge +
          '<span class="actu-cat-badge">' + escapeHTML(catLabel) + '</span>' +
        '</div>' +
        '<div class="actu-card-body">' +
          '<div class="actu-card-date">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>' +
            formatDateDisplay(item.date) +
          '</div>' +
          '<h3 class="actu-card-title">' + escapeHTML(item.title) + '</h3>' +
          '<p class="actu-card-desc">' + escapeHTML(item.description) + '</p>' +
        '</div>' +
        '<div class="actu-card-footer">' +
          '<span class="actu-card-readmore">' +
            'Lire la suite' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>' +
          '</span>' +
          expiryText +
        '</div>' +
      '</article>';
    });

    grid.innerHTML = html;

    /* Stagger animation */
    requestAnimationFrame(function () {
      var cards = grid.querySelectorAll('.actu-card.entering');
      cards.forEach(function (card, i) {
        setTimeout(function () {
          card.classList.remove('entering');
        }, i * 70);
      });
    });

    updateResultsInfo(items.length);
  }

  /* ── Update Results Info ── */
  function updateResultsInfo(count) {
    if (!resultsInfo) return;
    if (activeCategory === 'tous') {
      resultsInfo.classList.remove('visible');
      return;
    }
    var cat = getCategoryById(activeCategory);
    var label = count === 1 ? 'actualité' : 'actualités';
    resultsInfo.textContent = count + ' ' + label + (cat ? ' — ' + cat.label : '');
    resultsInfo.classList.add('visible');
  }

  /* ── Detail Modal ── */
  /** Open the announcement detail modal and populate with item data. @param {string} id - Announcement ID */
  function openModal(id) {
    if (!data) return;
    var item = null;
    for (var i = 0; i < data.announcements.length; i++) {
      if (data.announcements[i].id === id) {
        item = data.announcements[i];
        break;
      }
    }
    if (!item) return;

    var catObj = getCategoryById(item.category);
    var catLabel = catObj ? catObj.label : item.category;

    modalImage.innerHTML = '<img src="' + item.image + '" alt="' + escapeHTML(item.title) + '">';
    modalMeta.innerHTML =
      '<span class="actu-cat-badge">' + escapeHTML(catLabel) + '</span>' +
      '<span class="actu-card-date">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>' +
        formatDateDisplay(item.date) +
      '</span>';
    modalTitle.textContent = item.title;
    modalDesc.textContent = item.description;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  /* ── Helpers ── */
  function getCategoryById(id) {
    if (!data) return null;
    for (var i = 0; i < data.categories.length; i++) {
      if (data.categories[i].id === id) return data.categories[i];
    }
    return null;
  }

  function parseDate(str) {
    var parts = str.split('-');
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  }

  function formatDateDisplay(str) {
    var d = parseDate(str);
    var months = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /* ── Events ── */
  function bindEvents() {
    /* Filter clicks */
    if (filtersEl) {
      filtersEl.addEventListener('click', function (e) {
        var pill = e.target.closest('.actu-filter-pill');
        if (!pill) return;
        var cat = pill.getAttribute('data-category');
        if (cat === activeCategory) return;

        activeCategory = cat;
        filtersEl.querySelectorAll('.actu-filter-pill').forEach(function (p) {
          p.classList.remove('active');
        });
        pill.classList.add('active');
        renderGrid();
      });
    }

    /* Card clicks → open modal */
    if (grid) {
      grid.addEventListener('click', function (e) {
        var card = e.target.closest('.actu-card');
        if (!card) return;
        var id = parseInt(card.getAttribute('data-id'));
        if (id) openModal(id);
      });
    }

    /* Modal close */
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal();
      });
    }

    /* Escape key */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  /* ── Start ── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();