/* ============================================================
   REVIEWS.JS — JSON-Driven Reviews + User Submission
   Renders a scrollable grid of compact review cards.
   Clicking a card opens a modal with the full review text.
   ============================================================ */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════
     STATE
     ══════════════════════════════════════════════════════════ */

  var data = null;
  var allReviews = [];
  var filtered = [];
  var activeFilter = 'all';
  var searchQuery = '';
  var STORAGE_KEY = 'aumerleblanc_user_reviews';

  /* ══════════════════════════════════════════════════════════
     DOM
     ══════════════════════════════════════════════════════════ */

  var section, track;
  var avgEl, countEl, searchInput, filterEl, resultsEl;

  /* Modal DOM */
  var modal, modalOverlay, modalClose;
  var modalHeader, modalStars, modalText, modalMeta;

  /* Form DOM */
  var form, formWrap, successEl;
  var nameInput, ratingInput, textInput, submitBtn;
  var nameError, ratingError, textError, textCount;
  var starsContainer, starButtons;

  /* ══════════════════════════════════════════════════════════
     INIT
     ══════════════════════════════════════════════════════════ */

  function init() {
    section = document.getElementById('reviews-section');
    if (!section) return;

    track = document.getElementById('reviews-track');
    avgEl = document.getElementById('reviews-avg');
    countEl = document.getElementById('reviews-count');
    searchInput = document.getElementById('reviews-search');
    filterEl = document.getElementById('reviews-filter');
    resultsEl = document.getElementById('reviews-results');

    /* Modal elements */
    modal = document.getElementById('reviews-modal');
    modalOverlay = document.getElementById('reviews-modal-overlay');
    modalClose = document.getElementById('reviews-modal-close');
    modalHeader = document.getElementById('reviews-modal-header');
    modalStars = document.getElementById('reviews-modal-stars');
    modalText = document.getElementById('reviews-modal-text');
    modalMeta = document.getElementById('reviews-modal-meta');

    /* Form elements */
    form = document.getElementById('reviews-form');
    formWrap = document.getElementById('reviews-form-wrap');
    successEl = document.getElementById('reviews-form-success');
    nameInput = document.getElementById('review-name');
    ratingInput = document.getElementById('review-rating');
    textInput = document.getElementById('review-text');
    submitBtn = document.getElementById('reviews-form-submit');
    nameError = document.getElementById('review-name-error');
    ratingError = document.getElementById('review-rating-error');
    textError = document.getElementById('review-text-error');
    textCount = document.getElementById('review-text-count');
    starsContainer = document.getElementById('review-stars');
    starButtons = starsContainer ? starsContainer.querySelectorAll('.reviews-form-star') : [];

    load();
    bindEvents();
    bindFormEvents();
  }

  /* ══════════════════════════════════════════════════════════
     LOAD (JSON + localStorage user reviews)
     ══════════════════════════════════════════════════════════ */

  function load() {
    if (window.REVIEWS_DATA) {
      data = window.REVIEWS_DATA;
      mergeUserReviews();
      renderSummary();
      renderFilter();
      applyFilters();
      return;
    }

    var base = window.location.pathname.indexOf('/pages/') !== -1 ? '../' : '';
    fetch(base + 'data/reviews.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        data = json;
        mergeUserReviews();
        renderSummary();
        renderFilter();
        applyFilters();
      })
      .catch(function (err) {
        console.error('Failed to load reviews:', err);
        data = { summary: null, filterOptions: [{ value: 'all', label: 'Tous les avis' }], reviews: [] };
        mergeUserReviews();
        renderSummary();
        renderFilter();
        applyFilters();
      });
  }

  function mergeUserReviews() {
    var userReviews = getUserReviews();
    allReviews = userReviews.concat(data.reviews || []);
  }

  /* ══════════════════════════════════════════════════════════
     LOCALSTORAGE
     ══════════════════════════════════════════════════════════ */

  function getUserReviews() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveUserReview(review) {
    var reviews = getUserReviews();
    reviews.unshift(review);
    if (reviews.length > 50) reviews = reviews.slice(0, 50);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch (e) {
      console.warn('Could not save review to localStorage:', e);
    }
  }

  /* ══════════════════════════════════════════════════════════
     SUMMARY
     ══════════════════════════════════════════════════════════ */

  function renderSummary() {
    if (!data) return;

    var total = 0;
    allReviews.forEach(function (r) { total += r.rating; });
    var avg = allReviews.length > 0 ? (total / allReviews.length).toFixed(1) : '0.0';

    if (data.summary) {
      avg = data.summary.ratingValue;
    }

    if (avgEl) avgEl.textContent = avg;
    if (countEl) {
      var serverCount = data.summary ? data.summary.reviewCount : 0;
      var userCount = getUserReviews().length;
      var displayCount = serverCount + userCount;
      countEl.textContent = displayCount || allReviews.length;
    }
  }

  /* ══════════════════════════════════════════════════════════
     FILTER
     ══════════════════════════════════════════════════════════ */

  function renderFilter() {
    if (!filterEl || !data) return;

    var html = '';
    data.filterOptions.forEach(function (opt) {
      html += '<button class="reviews-filter-pill' + (opt.value === activeFilter ? ' active' : '') + '" data-filter="' + opt.value + '">' +
        opt.label +
      '</button>';
    });
    filterEl.innerHTML = html;
  }

  /* ══════════════════════════════════════════════════════════
     FILTER + SEARCH
     ══════════════════════════════════════════════════════════ */

  function applyFilters() {
    if (!data) return;

    filtered = allReviews.filter(function (r) {
      if (activeFilter !== 'all' && r.rating !== parseInt(activeFilter)) return false;
      if (searchQuery) {
        var q = searchQuery.toLowerCase();
        return r.name.toLowerCase().indexOf(q) !== -1 ||
               r.text.toLowerCase().indexOf(q) !== -1;
      }
      return true;
    });

    filtered.sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    renderGrid();
    updateResultsInfo();
  }

  function updateResultsInfo() {
    if (!resultsEl) return;
    if (activeFilter === 'all' && !searchQuery) {
      resultsEl.textContent = '';
      return;
    }
    var count = filtered.length;
    var label = count === 1 ? 'avis trouvé' : 'avis trouvés';
    resultsEl.textContent = count + ' ' + label;
  }

  /* ══════════════════════════════════════════════════════════
     GRID (Scrollable compact cards)
     ══════════════════════════════════════════════════════════ */

  function renderGrid() {
    if (!track) return;

    if (filtered.length === 0) {
      track.innerHTML = '<div class="reviews-empty">Aucun avis ne correspond à votre recherche.</div>';
      return;
    }

    var html = '';
    filtered.forEach(function (review, idx) {
      var starsHTML = '';
      for (var i = 1; i <= 5; i++) {
        starsHTML += i <= review.rating
          ? '<span class="reviews-star filled">★</span>'
          : '<span class="reviews-star">★</span>';
      }

      var dateStr = formatDate(review.date);
      var isUser = review.source === 'Site';
      var badgeHTML = isUser ? '<span class="reviews-card-badge">Avis du site</span>' : '';
      var photoHTML = review.photo
        ? '<div class="reviews-card-photo"><img src="' + review.photo + '" alt="' + escapeHTML(review.name) + '" loading="lazy"></div>'
        : '<div class="reviews-card-avatar">' + review.name.charAt(0).toUpperCase() + '</div>';

      html += '<div class="reviews-card' + (isUser ? ' reviews-card--user' : '') + '" data-review-idx="' + idx + '" role="button" tabindex="0">' +
        '<div class="reviews-card-header">' +
          photoHTML +
          '<div class="reviews-card-author">' +
            '<span class="reviews-card-name">' + escapeHTML(review.name) + '</span>' +
            '<span class="reviews-card-meta">' + dateStr + ' · ' + escapeHTML(review.source) + badgeHTML + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="reviews-card-stars">' + starsHTML + '</div>' +
        '<p class="reviews-card-text">« ' + escapeHTML(review.text) + ' »</p>' +
        '<span class="reviews-card-expand">Lire l\'avis →</span>' +
      '</div>';
    });

    track.innerHTML = html;
  }

  /* ══════════════════════════════════════════════════════════
     MODAL
     ══════════════════════════════════════════════════════════ */

  function openModal(idx) {
    if (!modal || idx < 0 || idx >= filtered.length) return;
    var review = filtered[idx];

    /* Build header */
    var photoHTML = review.photo
      ? '<div class="reviews-card-photo"><img src="' + review.photo + '" alt="' + escapeHTML(review.name) + '"></div>'
      : '<div class="reviews-card-avatar">' + review.name.charAt(0).toUpperCase() + '</div>';
    var isUser = review.source === 'Site';
    var badgeHTML = isUser ? '<span class="reviews-card-badge">Avis du site</span>' : '';

    modalHeader.innerHTML = photoHTML +
      '<div class="reviews-card-author">' +
        '<span class="reviews-card-name">' + escapeHTML(review.name) + '</span>' +
        '<span class="reviews-card-meta">' + formatDate(review.date) + ' · ' + escapeHTML(review.source) + badgeHTML + '</span>' +
      '</div>';

    /* Stars */
    var starsHTML = '';
    for (var i = 1; i <= 5; i++) {
      starsHTML += i <= review.rating
        ? '<span class="reviews-star filled">★</span>'
        : '<span class="reviews-star">★</span>';
    }
    modalStars.innerHTML = starsHTML;

    /* Full text */
    modalText.textContent = '« ' + review.text + ' »';

    /* Meta */
    modalMeta.textContent = review.source + ' · ' + formatDate(review.date);

    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* ══════════════════════════════════════════════════════════
     REVIEW FORM
     ══════════════════════════════════════════════════════════ */

  function bindFormEvents() {
    if (!form) return;

    starButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = parseInt(this.getAttribute('data-value'));
        setRating(val);
        clearError(ratingError);
        starsContainer.classList.remove('error');
      });

      btn.addEventListener('mouseenter', function () {
        var val = parseInt(this.getAttribute('data-value'));
        highlightStars(val);
      });

      btn.addEventListener('mouseleave', function () {
        var val = parseInt(ratingInput.value);
        highlightStars(val);
      });
    });

    if (textInput && textCount) {
      textInput.addEventListener('input', function () {
        textCount.textContent = this.value.length;
      });
    }

    if (nameInput) {
      nameInput.addEventListener('blur', function () {
        var val = this.value.trim();
        if (val.length > 0 && val.length < 2) {
          showError(nameError, nameInput, 'Le nom doit contenir au moins 2 caractères.');
        } else {
          clearError(nameError);
          this.classList.remove('error');
        }
      });
    }

    if (textInput) {
      textInput.addEventListener('blur', function () {
        var val = this.value.trim();
        if (val.length > 0 && val.length < 10) {
          showError(textError, textInput, 'L\'avis doit contenir au moins 10 caractères.');
        } else {
          clearError(textError);
          this.classList.remove('error');
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (validateForm()) {
        submitReview();
      }
    });

    var closeBtn = document.getElementById('reviews-form-success-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        resetForm();
      });
    }
  }

  function setRating(val) {
    ratingInput.value = val;
    highlightStars(val);
  }

  function highlightStars(val) {
    starButtons.forEach(function (btn) {
      var v = parseInt(btn.getAttribute('data-value'));
      btn.classList.toggle('active', v <= val);
    });
  }

  function validateForm() {
    var valid = true;

    /* Name */
    var name = nameInput.value.trim();
    if (name.length < 2) {
      showError(nameError, nameInput, 'Le nom doit contenir au moins 2 caractères.');
      valid = false;
    } else {
      clearError(nameError);
      nameInput.classList.remove('error');
    }

    /* Rating */
    if (parseInt(ratingInput.value) === 0) {
      showError(ratingError, starsContainer, 'Veuillez sélectionner une note.');
      valid = false;
    } else {
      clearError(ratingError);
      starsContainer.classList.remove('error');
    }

    /* Text */
    var text = textInput.value.trim();
    if (text.length < 10) {
      showError(textError, textInput, 'L\'avis doit contenir au moins 10 caractères.');
      valid = false;
    } else if (text.length > 500) {
      showError(textError, textInput, 'L\'avis ne doit pas dépasser 500 caractères.');
      valid = false;
    } else {
      clearError(textError);
      textInput.classList.remove('error');
    }

    return valid;
  }

  function showError(errorEl, inputEl, msg) {
    if (errorEl) errorEl.textContent = msg;
    if (inputEl) inputEl.classList.add('error');
  }

  function clearError(errorEl) {
    if (errorEl) errorEl.textContent = '';
  }

  function submitReview() {
    submitBtn.disabled = true;
    var textSpan = submitBtn.querySelector('.reviews-form-submit-text');
    var loadSpan = submitBtn.querySelector('.reviews-form-submit-loading');
    if (textSpan) textSpan.style.display = 'none';
    if (loadSpan) loadSpan.style.display = '';

    var review = {
      id: Date.now(),
      name: nameInput.value.trim(),
      date: new Date().toISOString().split('T')[0],
      rating: parseInt(ratingInput.value),
      text: textInput.value.trim(),
      photo: null,
      source: 'Site'
    };

    /* Backend hooks (uncomment one when deploying) */
    /*
    var formData = new FormData();
    formData.append('name', review.name);
    formData.append('rating', review.rating);
    formData.append('text', review.text);
    formData.append('date', review.date);
    fetch('api/submit-review.php', { method: 'POST', body: formData })
      .then(function(res) { return res.json(); })
      .then(function() { onComplete(review); })
      .catch(function() { onComplete(review); });
    return;
    */

    setTimeout(function () {
      onComplete(review);
    }, 800);
  }

  function onComplete(review) {
    saveUserReview(review);
    allReviews.unshift(review);
    renderSummary();
    applyFilters();
    showSuccess();
  }

  function showSuccess() {
    if (form) form.style.display = 'none';
    if (successEl) successEl.style.display = 'block';
  }

  function resetForm() {
    if (form) {
      form.reset();
      form.style.display = 'flex';
    }
    if (successEl) successEl.style.display = 'none';

    ratingInput.value = '0';
    highlightStars(0);
    starsContainer.classList.remove('error');
    textCount.textContent = '0';

    clearError(nameError);
    clearError(ratingError);
    clearError(textError);
    nameInput.classList.remove('error');
    textInput.classList.remove('error');

    var textSpan = submitBtn.querySelector('.reviews-form-submit-text');
    var loadSpan = submitBtn.querySelector('.reviews-form-submit-loading');
    if (textSpan) textSpan.style.display = '';
    if (loadSpan) loadSpan.style.display = 'none';
    submitBtn.disabled = false;
  }

  /* ══════════════════════════════════════════════════════════
     HELPERS
     ══════════════════════════════════════════════════════════ */

  function formatDate(str) {
    var d = new Date(str);
    var months = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /* ══════════════════════════════════════════════════════════
     EVENTS
     ══════════════════════════════════════════════════════════ */

  function bindEvents() {
    if (track) {
      /* ── Drag-to-scroll (mouse + touch) ── */
      var dragging = false;
      var dragStartX = 0;
      var dragStartScroll = 0;
      var dragDistance = 0;
      var prevX = 0;
      var velocity = 0;
      var momentumId = null;

      function dragStart(x) {
        dragging = true;
        dragStartX = x;
        dragStartScroll = track.scrollLeft;
        dragDistance = 0;
        prevX = x;
        velocity = 0;
        if (momentumId) { cancelAnimationFrame(momentumId); momentumId = null; }
        track.classList.add('is-dragging');
      }

      function dragMove(x) {
        if (!dragging) return;
        var dx = x - dragStartX;
        dragDistance = Math.abs(dx);
        velocity = x - prevX;
        prevX = x;
        track.scrollLeft = dragStartScroll - dx;
      }

      function dragEnd() {
        if (!dragging) return;
        dragging = false;
        track.classList.remove('is-dragging');

        /* Inertia: apply momentum decay */
        var v = velocity * 10;
        function step() {
          v *= 0.93;
          if (Math.abs(v) < 0.3) return;
          track.scrollLeft -= v;
          momentumId = requestAnimationFrame(step);
        }
        if (Math.abs(v) > 1) step();
      }

      /* Mouse */
      track.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        dragStart(e.clientX);

        function onMove(ev) { dragMove(ev.clientX); }
        function onUp() {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          dragEnd();
        }
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });

      /* Touch */
      track.addEventListener('touchstart', function (e) {
        dragStart(e.touches[0].clientX);
      }, { passive: true });
      track.addEventListener('touchmove', function (e) {
        dragMove(e.touches[0].clientX);
      }, { passive: true });
      track.addEventListener('touchend', function () {
        dragEnd();
      });

      /* Card click — only fires if user didn't drag */
      track.addEventListener('click', function (e) {
        if (dragDistance > 8) return;
        var card = e.target.closest('.reviews-card');
        if (!card) return;
        var idx = parseInt(card.getAttribute('data-review-idx'), 10);
        openModal(idx);
      });

      track.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          var card = e.target.closest('.reviews-card');
          if (!card) return;
          e.preventDefault();
          var idx = parseInt(card.getAttribute('data-review-idx'), 10);
          openModal(idx);
        }
      });
    }

    /* Modal close */
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }
    if (modalOverlay) {
      modalOverlay.addEventListener('click', closeModal);
    }

    /* Escape key closes modal */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && modal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
    });

    /* Filter pills */
    if (filterEl) {
      filterEl.addEventListener('click', function (e) {
        var pill = e.target.closest('.reviews-filter-pill');
        if (!pill) return;
        activeFilter = pill.getAttribute('data-filter');
        filterEl.querySelectorAll('.reviews-filter-pill').forEach(function (p) { p.classList.remove('active'); });
        pill.classList.add('active');
        applyFilters();
      });
    }

    /* Search */
    var debounceTimer;
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var val = this.value.trim();
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          searchQuery = val;
          applyFilters();
        }, 250);
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     START
     ══════════════════════════════════════════════════════════ */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
