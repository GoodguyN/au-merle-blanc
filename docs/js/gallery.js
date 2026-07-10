/* ============================================================
   GALLERY.JS — Premium Restaurant Gallery Engine
   Features: Masonry layout, lazy loading, image preload,
   lightbox with zoom/swipe/captions, parallax scroll,
   hover Ken Burns, category filtering, responsive.
   ============================================================
 * TABLE OF CONTENTS
 * ============================================================
 * pfx() ....................... line 26
 * renderGallery() ............. line 33
 * getCategoryLabel(cat) ........ line 83
 * initLazyLoading() ........... line 100
 * loadImage(img) .............. line 122
 * initFilters() ............... line 146
 * updateFilterCounts(btns) .... line 163
 * applyFilter() ............... line 177
 * updateVisibleImages() ....... line 210
 * openLightbox(index) ......... line 222
 * closeLightbox() ............. line 241
 * navigateLightbox(dir) ....... line 259
 * updateLightboxContent() ..... line 289
 * preloadNeighbors() .......... line 319
 * toggleZoom(e) ............... line 338
 * initTouchSwipe() ............ line 358
 * initParallaxScroll() ........ line 394
 *   onScroll() ................ line 400
 * initLightbox() .............. line 431
 * init() ....................... line 479
 * ============================================================ */

(function () {
  'use strict';

  /* ── State ── */
  var currentFilter   = 'all';
  var lightboxIndex   = -1;
  var visibleImages   = [];
  var preloadQueue    = [];
  var isLightboxOpen  = false;
  var isZoomed        = false;

  /* Touch tracking for swipe */
  var touchStartX = 0;
  var touchStartY = 0;
  var touchDeltaX = 0;

  /* ── Path prefix ── */

  /**
   * Get the base path prefix for asset URLs.
   * @description Returns the prefix from window.AML.getPrefix() or empty string
   *   for correct path resolution whether on root or in /pages/ subdirectory.
   * @returns {string} The path prefix string (e.g. '../' or '').
   */
  function pfx() {
    return (window.AML && window.AML.getPrefix) ? window.AML.getPrefix() : '';
  }

  /* ═══════════════════════════════════════════════
     MASONRY RENDER — Builds the grid with aspect-ratio
     ═══════════════════════════════════════════════ */

  /**
   * Render the masonry gallery grid from GALLERY_IMAGES data.
   * @description Builds gallery-item elements with real aspect ratios,
   *   lazy-load attributes, overlay captions, and click handlers for
   *   lightbox. Then initializes lazy loading and updates visible set.
   * @returns {void}
   */
  function renderGallery() {
    var grid = document.getElementById('gallery-grid');
    if (!grid || typeof GALLERY_IMAGES === 'undefined') return;

    grid.innerHTML = '';
    var prefix = pfx();

    GALLERY_IMAGES.forEach(function (img, index) {
      var item = document.createElement('div');
      item.className = 'gallery-item';
      item.setAttribute('data-category', img.category);
      item.setAttribute('data-index', index);

      /* Use real aspect ratio from w/h for perfect masonry */
      var ratio = img.h / img.w;
      item.style.aspectRatio = img.w + ' / ' + img.h;

      /* Staggered reveal */
      item.style.transitionDelay = (index % 8) * 0.06 + 's';

      /* Build inner HTML — lazy src, placeholder, overlay with caption */
      item.innerHTML =
        '<div class="gallery-item-img">' +
          '<img data-src="' + prefix + img.src + '" ' +
               'alt="' + img.alt + '" ' +
               'class="gallery-lazy" ' +
               'width="' + img.w + '" height="' + img.h + '">' +
          '<div class="gallery-item-placeholder"></div>' +
        '</div>' +
        '<div class="gallery-item-overlay">' +
          '<div class="gallery-item-overlay-content">' +
            '<span class="gallery-item-category">' + getCategoryLabel(img.category) + '</span>' +
            '<span class="gallery-item-caption">' + img.caption + '</span>' +
            '<span class="gallery-item-zoom-icon">⊕</span>' +
          '</div>' +
        '</div>';

      /* Click handler — open lightbox */
      item.addEventListener('click', function () {
        openLightbox(index);
      });

      grid.appendChild(item);
    });

    updateVisibleImages();
    initLazyLoading();
  }

  /* ── Category labels (French) ── */

  /**
   * Get the French display label for a gallery category ID.
   * @description Maps English category keys (starters, mains, desserts, etc.)
   *   to their French equivalents. Returns the raw ID if no mapping found.
   * @param {string} cat - The category identifier (e.g. 'starters', 'mains').
   * @returns {string} The French label (e.g. 'Entrées', 'Plats').
   */
  function getCategoryLabel(cat) {
    var labels = {
      starters:  'Entrées',
      mains:     'Plats',
      desserts:  'Desserts',
      drinks:    'Boissons',
      restaurant:'Restaurant',
      terrace:   'Terrasse',
      events:    'Événements'
    };
    return labels[cat] || cat;
  }


  /* ═══════════════════════════════════════════════
     LAZY LOADING — IntersectionObserver with blur-up
     ═══════════════════════════════════════════════ */

  /**
   * Initialize lazy loading for gallery images using IntersectionObserver.
   * @description Observes all .gallery-lazy[data-src] images and loads them
   *   when within 300px of the viewport using the loadImage helper.
   * @returns {void}
   */
  function initLazyLoading() {
    var lazyImages = document.querySelectorAll('.gallery-lazy[data-src]');
    if (lazyImages.length === 0) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          loadImage(img);
          observer.unobserve(img);
        }
      });
    }, {
      rootMargin: '300px 0px',  /* Start loading 300px before visible */
      threshold: 0.01
    });

    lazyImages.forEach(function (img) {
      observer.observe(img);
    });
  }

  /**
   * Load a single gallery image from its data-src into src with fade-in.
   * @description Uses a temporary Image object to preload, then swaps the src,
   *   adds the loaded class, and fades out the placeholder shimmer.
   * @param {HTMLImageElement} img - The image element with a data-src attribute.
   * @returns {void}
   */
  function loadImage(img) {
    var src = img.getAttribute('data-src');
    if (!src) return;

    var tempImg = new Image();
    tempImg.onload = function () {
      img.src = src;
      img.removeAttribute('data-src');
      img.classList.add('loaded');

      /* Remove placeholder shimmer */
      var placeholder = img.parentElement.querySelector('.gallery-item-placeholder');
      if (placeholder) {
        placeholder.style.opacity = '0';
        setTimeout(function () { placeholder.remove(); }, 400);
      }
    };
    tempImg.src = src;
  }


  /* ═══════════════════════════════════════════════
     CATEGORY FILTER — Smooth animated transitions
     ═══════════════════════════════════════════════ */

  /**
   * Initialize category filter buttons with click handlers.
   * @description Attaches click listeners to .filter-btn elements that update
   *   the active filter and re-render the grid. Also updates filter count badges.
   * @returns {void}
   */
  function initFilters() {
    var filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns.length === 0) return;

    /* Update filter count badges */
    updateFilterCounts(filterBtns);

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        this.classList.add('active');
        currentFilter = this.getAttribute('data-filter');
        applyFilter();
      });
    });
  }

  /**
   * Update the count badges on each filter button.
   * @description Counts gallery items per category and sets the text of
   *   each .filter-count badge element. The "all" filter shows total count.
   * @param {NodeList} btns - The collection of filter button elements.
   * @returns {void}
   */
  function updateFilterCounts(btns) {
    btns.forEach(function (btn) {
      var filter = btn.getAttribute('data-filter');
      var count;
      if (filter === 'all') {
        count = GALLERY_IMAGES.length;
      } else {
        count = GALLERY_IMAGES.filter(function (img) { return img.category === filter; }).length;
      }
      var badge = btn.querySelector('.filter-count');
      if (badge) badge.textContent = count;
    });
  }

  /**
   * Apply the current category filter to gallery items with staggered animation.
   * @description Shows matching items with a cascading scale-in animation and
   *   hides non-matching items with a fade-out. Updates the visible image list.
   * @returns {void}
   */
  function applyFilter() {
    var items = document.querySelectorAll('.gallery-item');
    var delay = 0;

    items.forEach(function (item) {
      var category = item.getAttribute('data-category');
      var match = currentFilter === 'all' || category === currentFilter;

      if (match) {
        item.classList.remove('hidden');
        item.style.opacity = '0';
        item.style.transform = 'scale(0.92)';
        delay++;
        (function (el, d) {
          setTimeout(function () {
            el.style.transition = 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.16,1,0.3,1)';
            el.style.opacity = '1';
            el.style.transform = 'scale(1)';
          }, d * 40);
        })(item, delay);
      } else {
        item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        item.style.opacity = '0';
        item.style.transform = 'scale(0.92)';
        (function (el) {
          setTimeout(function () { el.classList.add('hidden'); }, 300);
        })(item);
      }
    });

    updateVisibleImages();
  }

  /**
   * Rebuild the visibleImages array from currently visible gallery items.
   * @description Queries all .gallery-item elements that are not hidden and
   *   populates visibleImages with their data-index values for lightbox navigation.
   * @returns {void}
   */
  function updateVisibleImages() {
    visibleImages = [];
    var items = document.querySelectorAll('.gallery-item:not(.hidden)');
    items.forEach(function (item) {
      visibleImages.push(parseInt(item.getAttribute('data-index'), 10));
    });
  }


  /* ═══════════════════════════════════════════════
     LIGHTBOX — Fullscreen viewer with zoom, swipe, captions
     ═══════════════════════════════════════════════ */

  /**
   * Open the lightbox at the specified gallery image index.
   * @description Activates the lightbox overlay, sets the image content,
   *   preloads neighboring images, locks body scroll, and animates in.
   * @param {number} index - The index into GALLERY_IMAGES to display.
   * @returns {void}
   */
  function openLightbox(index) {
    var lb = document.getElementById('lightbox');
    if (!lb) return;

    lightboxIndex = index;
    isLightboxOpen = true;
    updateLightboxContent();
    preloadNeighbors();

    lb.classList.add('active');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    /* Animate in */
    requestAnimationFrame(function () {
      lb.classList.add('visible');
    });
  }

  /**
   * Close the lightbox with a fade-out animation.
   * @description Removes visibility classes, restores body scroll, resets zoom
   *   state, and removes the active class after the transition completes.
   * @returns {void}
   */
  function closeLightbox() {
    var lb = document.getElementById('lightbox');
    if (!lb) return;

    isLightboxOpen = false;
    isZoomed = false;
    lb.classList.remove('visible');

    setTimeout(function () {
      lb.classList.remove('active');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      /* Reset zoom */
      var img = document.getElementById('lightbox-img');
      if (img) img.classList.remove('zoomed');
    }, 400);
  }

  /**
   * Navigate to the next or previous image in the lightbox.
   * @description Wraps around the visibleImages array, triggers a slide
   *   animation, and updates the displayed content after a brief delay.
   * @param {string} dir - Direction to navigate: 'next' or 'prev'.
   * @returns {void}
   */
  function navigateLightbox(dir) {
    if (visibleImages.length === 0) return;

    var pos = visibleImages.indexOf(lightboxIndex);
    var newPos;

    if (dir === 'next') {
      newPos = (pos + 1) % visibleImages.length;
    } else {
      newPos = (pos - 1 + visibleImages.length) % visibleImages.length;
    }

    /* Slide animation */
    var imgWrap = document.querySelector('.lightbox-image-wrap');
    if (imgWrap) {
      imgWrap.classList.add('slide-' + dir);
      setTimeout(function () {
        imgWrap.classList.remove('slide-' + dir);
      }, 350);
    }

    lightboxIndex = visibleImages[newPos];
    isZoomed = false;

    setTimeout(function () {
      updateLightboxContent();
      preloadNeighbors();
    }, 150);
  }

  /**
   * Update the lightbox image, caption, category, and counter display.
   * @description Reads the current lightboxIndex from GALLERY_IMAGES and
   *   swaps the image src with a fade transition, updates text elements.
   * @returns {void}
   */
  function updateLightboxContent() {
    var img = document.getElementById('lightbox-img');
    var caption = document.getElementById('lightbox-caption');
    var counter = document.getElementById('lightbox-counter');
    var category = document.getElementById('lightbox-category');
    if (!img) return;

    var prefix = pfx();
    var data = GALLERY_IMAGES[lightboxIndex];

    /* Fade out, swap, fade in */
    img.style.opacity = '0';
    setTimeout(function () {
      img.src = prefix + data.src;
      img.alt = data.alt;
      img.style.opacity = '1';
    }, 100);

    if (caption) caption.textContent = data.caption || data.alt;
    if (category) category.textContent = getCategoryLabel(data.category);
    if (counter) {
      var pos = visibleImages.indexOf(lightboxIndex) + 1;
      counter.textContent = pos + ' / ' + visibleImages.length;
    }
  }


  /* ═══════════════════════════════════════════════
     IMAGE PRELOAD — Preloads adjacent images in lightbox
     ═══════════════════════════════════════════════ */

  /**
   * Preload images adjacent to the current lightbox image for faster navigation.
   * @description Creates Image objects for up to 2 images before and after
   *   the current position in the visibleImages array.
   * @returns {void}
   */
  function preloadNeighbors() {
    var prefix = pfx();
    var pos = visibleImages.indexOf(lightboxIndex);

    /* Preload prev and next */
    [-1, 1, -2, 2].forEach(function (offset) {
      var idx = pos + offset;
      if (idx >= 0 && idx < visibleImages.length) {
        var data = GALLERY_IMAGES[visibleImages[idx]];
        var preloader = new Image();
        preloader.src = prefix + data.src;
      }
    });
  }


  /* ═══════════════════════════════════════════════
     IMAGE ZOOM — Click to toggle zoom in lightbox
     ═══════════════════════════════════════════════ */

  /**
   * Toggle zoom on the lightbox image, centered on the click position.
   * @description Toggles the zoomed class and sets the transform-origin to
   *   the click coordinates so the zoom focuses where the user clicked.
   * @param {MouseEvent} e - The click event containing clientX/clientY coordinates.
   * @returns {void}
   */
  function toggleZoom(e) {
    var img = document.getElementById('lightbox-img');
    if (!img) return;

    isZoomed = !isZoomed;
    img.classList.toggle('zoomed', isZoomed);

    if (isZoomed) {
      /* Zoom toward click position */
      var rect = img.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      img.style.transformOrigin = x + '% ' + y + '%';
    }
  }


  /* ═══════════════════════════════════════════════
     TOUCH SWIPE — Mobile swipe support in lightbox
     ═══════════════════════════════════════════════ */

  /**
   * Initialize touch swipe gestures for the lightbox on mobile devices.
   * @description Tracks touchstart/touchmove/touchend on the lightbox element
   *   and navigates prev/next when horizontal swipe exceeds 60px threshold.
   * @returns {void}
   */
  function initTouchSwipe() {
    var lb = document.getElementById('lightbox');
    if (!lb) return;

    lb.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
      touchDeltaX = 0;
    }, { passive: true });

    lb.addEventListener('touchmove', function (e) {
      touchDeltaX = e.changedTouches[0].clientX - touchStartX;
      var deltaY = Math.abs(e.changedTouches[0].clientY - touchStartY);

      /* Prevent vertical scroll while swiping horizontally */
      if (Math.abs(touchDeltaX) > deltaY && Math.abs(touchDeltaX) > 10) {
        e.preventDefault();
      }
    }, { passive: false });

    lb.addEventListener('touchend', function () {
      if (Math.abs(touchDeltaX) > 60) {
        if (touchDeltaX > 0) {
          navigateLightbox('prev');
        } else {
          navigateLightbox('next');
        }
      }
      touchDeltaX = 0;
    }, { passive: true });
  }


  /* ═══════════════════════════════════════════════
     PARALLAX SCROLL — Subtle movement on gallery items
     ═══════════════════════════════════════════════ */

  /**
   * Initialize subtle parallax scroll effect on gallery item images.
   * @description On scroll, calculates each visible item's position relative
   *   to the viewport center and applies a slight translateY to the inner img.
   * @returns {void}
   */
  function initParallaxScroll() {
    var items = document.querySelectorAll('.gallery-item');
    if (items.length === 0) return;

    var ticking = false;

    /**
     * Scroll handler that applies parallax transforms to visible gallery images.
     * @description Uses requestAnimationFrame for performance, skips hidden items
     *   and items outside viewport, applies a translateY of up to 18px.
     * @returns {void}
     */
    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(function () {
          var viewH = window.innerHeight;
          items.forEach(function (item) {
            if (item.classList.contains('hidden')) return;
            var rect = item.getBoundingClientRect();
            if (rect.bottom < -100 || rect.top > viewH + 100) return;

            var center = rect.top + rect.height / 2;
            var offset = (center - viewH / 2) / viewH;

            /* Subtle translate Y on the inner image */
            var img = item.querySelector('img');
            if (img) {
              img.style.transform = 'translateY(' + (offset * 18) + 'px) scale(1.04)';
            }
          });
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
  }


  /* ═══════════════════════════════════════════════
     LIGHTBOX EVENT BINDING
     ═══════════════════════════════════════════════ */

  /**
   * Initialize all lightbox event bindings (buttons, keyboard, backdrop, zoom, touch).
   * @description Attaches click handlers to close/nav buttons, keyboard listeners
     for Escape/ArrowLeft/ArrowRight, backdrop click to close, image click to zoom,
     and initializes touch swipe support.
   * @returns {void}
   */
  function initLightbox() {
    var lb = document.getElementById('lightbox');
    if (!lb) return;

    /* Close button */
    var closeBtn = lb.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    /* Navigation */
    var prevBtn = lb.querySelector('.lightbox-prev');
    var nextBtn = lb.querySelector('.lightbox-next');
    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.stopPropagation(); navigateLightbox('prev'); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.stopPropagation(); navigateLightbox('next'); });

    /* Click on backdrop to close */
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lightbox-image-wrap')) {
        closeLightbox();
      }
    });

    /* Click on image to zoom */
    var lbImg = document.getElementById('lightbox-img');
    if (lbImg) {
      lbImg.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleZoom(e);
      });
    }

    /* Keyboard */
    document.addEventListener('keydown', function (e) {
      if (!isLightboxOpen) return;
      switch (e.key) {
        case 'Escape':     closeLightbox(); break;
        case 'ArrowLeft':  navigateLightbox('prev'); break;
        case 'ArrowRight': navigateLightbox('next'); break;
      }
    });

    /* Touch swipe */
    initTouchSwipe();
  }


  /* ═══════════════════════════════════════════════
     INIT
     ═══════════════════════════════════════════════ */

  /**
   * Initialize the complete gallery engine.
   * @description Calls renderGallery, initFilters, initLightbox, and
   *   initParallaxScroll, then triggers initial reveal for visible items.
   * @returns {void}
   */
  function init() {
    renderGallery();
    initFilters();
    initLightbox();
    initParallaxScroll();

    /* Trigger initial scroll-based reveal for visible items */
    setTimeout(function () {
      document.querySelectorAll('.gallery-item').forEach(function (item) {
        item.classList.add('reveal-ready');
      });
    }, 100);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
