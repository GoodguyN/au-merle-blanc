/* ============================================================
   MENU.JS — JSON-Driven Menu with Search & Category Filtering
   Loads menu data from data/menu.json, renders cards,
   handles filtering by category and live search.
   ============================================================
 * TABLE OF CONTENTS
 * ============================================================
 * init() ....................... line 20
 * loadMenu() ................... line 34
 * getBasePath() ................ line 58
 * renderFilters() .............. line 65
 * renderGrid() ................. line 100
 * getFilteredItems() ........... line 158
 * updateResultsInfo(count) ..... line 180
 * getCategoryById(id) .......... line 205
 * escapeHTML(str) .............. line 213
 * bindEvents() ................. line 220
 * ============================================================ */

(function () {
  'use strict';

  /* ── State ── */
  var menuData = null;
  var activeCategory = 'all';
  var searchQuery = '';

  /* ── DOM References ── */
  var grid, filtersEl, searchInput, clearBtn, resultsInfo;

  /* ── Initialize ── */

  /**
   * Initialize the menu module by caching DOM references and starting data load.
   * @description Grabs references to the grid, filters, search input, clear button,
   *   and results info elements, then calls loadMenu and bindEvents.
   * @returns {void}
   */
  function init() {
    grid = document.getElementById('menu-grid');
    filtersEl = document.getElementById('menu-filters');
    searchInput = document.getElementById('menu-search-input');
    clearBtn = document.getElementById('menu-search-clear');
    resultsInfo = document.getElementById('menu-results-info');

    if (!grid || !filtersEl) return;

    loadMenu();
    bindEvents();
  }

  /* ── Load Menu Data ── */

  /**
   * Load menu data from window.MENU_DATA (inline) or fetch from JSON file.
   * @description Uses inline data when available (works on file:// protocol),
   *   falls back to fetch for server deployments.
   * @returns {void}
   */
  function loadMenu() {
    /* Use inline data if available (file:// compatible) */
    if (window.MENU_DATA) {
      menuData = window.MENU_DATA;
      renderFilters();
      renderGrid();
      return;
    }

    /* Fallback: fetch from JSON file (works on servers) */
    var basePath = getBasePath();
    fetch(basePath + 'data/menu.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        menuData = data;
        renderFilters();
        renderGrid();
      })
      .catch(function (err) {
        console.error('Failed to load menu:', err);
        grid.innerHTML =
          '<div class="menu-empty">' +
            '<div class="menu-empty-icon">🍽</div>' +
            '<h3>Carte indisponible</h3>' +
            '<p>La carte est en cours de mise à jour. Revenez bientôt.</p>' +
          '</div>';
      });
  }

  /* ── Base path detection ── */

  /**
   * Detect the base path prefix based on the current URL depth.
   * @description Returns '../' if the current page is inside /pages/,
   *   otherwise returns an empty string for root-level pages.
   * @returns {string} The relative base path prefix.
   */
  function getBasePath() {
    var path = window.location.pathname;
    if (path.indexOf('/pages/') !== -1) return '../';
    return '';
  }

  /* ── Render Filter Pills ── */

  /**
   * Render the category filter pill buttons from menu data.
   * @description Counts items per category, builds an "All" pill plus one pill
   *   per category with icon and count badge, and injects into the filters container.
   * @returns {void}
   */
  function renderFilters() {
    if (!menuData || !filtersEl) return;

    /* Count items per category */
    var counts = { all: menuData.items.length };
    menuData.categories.forEach(function (cat) {
      counts[cat.id] = 0;
    });
    menuData.items.forEach(function (item) {
      if (counts[item.category] !== undefined) {
        counts[item.category]++;
      }
    });

    var html = '';

    /* "All" pill */
    html += '<button class="menu-filter-pill active" data-category="all">' +
      'Tous' +
      '<span class="pill-count">' + counts.all + '</span>' +
      '</button>';

    /* Category pills */
    menuData.categories.forEach(function (cat) {
      html += '<button class="menu-filter-pill" data-category="' + cat.id + '">' +
        '<span class="pill-icon">' + cat.icon + '</span>' +
        cat.name +
        '<span class="pill-count">' + (counts[cat.id] || 0) + '</span>' +
        '</button>';
    });

    filtersEl.innerHTML = html;
  }

  /* ── Render Grid ── */

  /**
   * Render the menu item cards grid based on current filter and search state.
   * @description Builds article cards for each filtered item with image, badge,
   *   title, description, and price. Shows an empty state if no results.
   *   Animates cards in with staggered timing.
   * @returns {void}
   */
  function renderGrid() {
    if (!menuData || !grid) return;

    var filtered = getFilteredItems();

    /* Build cards */
    var html = '';

    if (filtered.length === 0) {
      html = '<div class="menu-empty">' +
        '<div class="menu-empty-icon">🔍</div>' +
        '<h3>Aucun résultat</h3>' +
        '<p>Essayez un autre terme ou une autre catégorie.</p>' +
      '</div>';
    } else {
      filtered.forEach(function (item, i) {
        var cat = getCategoryById(item.category);
        var catLabel = cat ? cat.name : item.category;
        var priceHTML = item.price
          ? '<span class="menu-card-price">' + item.price + '</span>'
          : '<span class="menu-card-price null-price">Sur demande</span>';

        var stagger = 'stagger-' + ((i % 6) + 1);

        html += '<article class="menu-card entering ' + stagger + '" data-category="' + item.category + '">' +
          '<div class="menu-card-image">' +
            '<img src="' + item.image + '" alt="' + escapeHTML(item.title) + '" loading="lazy">' +
            '<span class="menu-card-badge">' + escapeHTML(catLabel) + '</span>' +
          '</div>' +
          '<div class="menu-card-body">' +
            '<h3 class="menu-card-title">' + escapeHTML(item.title) + '</h3>' +
            '<p class="menu-card-desc">' + escapeHTML(item.description) + '</p>' +
            '<div class="menu-card-footer">' +
              priceHTML +
              '<span class="menu-card-cta">En savoir plus →</span>' +
            '</div>' +
          '</div>' +
        '</article>';
      });
    }

    grid.innerHTML = html;

    /* Animate cards in */
    requestAnimationFrame(function () {
      var cards = grid.querySelectorAll('.menu-card.entering');
      cards.forEach(function (card, i) {
        setTimeout(function () {
          card.classList.remove('entering');
        }, i * 60);
      });
    });

    /* Update results info */
    updateResultsInfo(filtered.length);
  }

  /* ── Get Filtered Items ── */

  /**
   * Filter menu items by the active category and search query.
   * @description Checks each item against the active category (or all) and
   *   searches title, description, and category name for the query string.
   * @returns {Array<Object>} The filtered array of menu item objects.
   */
  function getFilteredItems() {
    if (!menuData) return [];

    return menuData.items.filter(function (item) {
      /* Category filter */
      var catMatch = (activeCategory === 'all') || (item.category === activeCategory);
      if (!catMatch) return false;

      /* Search filter */
      if (!searchQuery) return true;

      var q = searchQuery.toLowerCase();
      var titleMatch = item.title.toLowerCase().indexOf(q) !== -1;
      var descMatch = item.description.toLowerCase().indexOf(q) !== -1;
      var catObj = getCategoryById(item.category);
      var catNameMatch = catObj && catObj.name.toLowerCase().indexOf(q) !== -1;

      return titleMatch || descMatch || catNameMatch;
    });
  }

  /* ── Update Results Info ── */

  /**
   * Update the results count display below the search bar.
   * @description Shows the number of matching dishes along with active category
   *   and search term. Hides the info when no filters are active.
   * @param {number} count - The number of filtered menu items.
   * @returns {void}
   */
  function updateResultsInfo(count) {
    if (!resultsInfo) return;

    if (activeCategory === 'all' && !searchQuery) {
      resultsInfo.classList.remove('visible');
      return;
    }

    var label = count === 1 ? 'plat trouvé' : 'plats trouvés';
    var parts = [];

    if (activeCategory !== 'all') {
      var cat = getCategoryById(activeCategory);
      if (cat) parts.push(cat.name);
    }

    if (searchQuery) {
      parts.push('« ' + searchQuery + ' »');
    }

    resultsInfo.textContent = count + ' ' + label + (parts.length ? ' — ' + parts.join(', ') : '');
    resultsInfo.classList.add('visible');
  }

  /* ── Helpers ── */

  /**
   * Find a category object by its ID from the menu data.
   * @description Iterates menuData.categories to find a matching id.
   * @param {string} id - The category identifier to search for.
   * @returns {Object|null} The category object or null if not found.
   */
  function getCategoryById(id) {
    if (!menuData) return null;
    for (var i = 0; i < menuData.categories.length; i++) {
      if (menuData.categories[i].id === id) return menuData.categories[i];
    }
    return null;
  }

  /**
   * Escape HTML special characters in a string to prevent XSS.
   * @description Creates a temporary div, appends a text node, and reads back
   *   the escaped innerHTML.
   * @param {string} str - The raw string to escape.
   * @returns {string} The HTML-escaped string.
   */
  function escapeHTML(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /* ── Events ── */

  /**
   * Bind all interactive events for filters, search input, and clear button.
   * @description Sets up filter pill click delegation, debounced search input
   *   (200ms), and clear button to reset the search and refocus the input.
   * @returns {void}
   */
  function bindEvents() {
    /* Filter pill clicks */
    if (filtersEl) {
      filtersEl.addEventListener('click', function (e) {
        var pill = e.target.closest('.menu-filter-pill');
        if (!pill) return;

        var cat = pill.getAttribute('data-category');
        if (cat === activeCategory) return;

        activeCategory = cat;

        /* Update active pill */
        filtersEl.querySelectorAll('.menu-filter-pill').forEach(function (p) {
          p.classList.remove('active');
        });
        pill.classList.add('active');

        renderGrid();
      });
    }

    /* Search input */
    var debounceTimer;
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var val = this.value.trim();
        clearBtn.classList.toggle('visible', val.length > 0);

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          searchQuery = val;
          renderGrid();
        }, 200);
      });
    }

    /* Clear search */
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        searchQuery = '';
        clearBtn.classList.remove('visible');
        renderGrid();
        searchInput.focus();
      });
    }
  }

  /* ── Start ── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
