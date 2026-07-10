/* ============================================================
   CALENDAR.JS — JSON-Driven Monthly Calendar
   Loads from data/calendar.json, renders a luxury monthly
   grid with color-coded events, holidays, closures.
   ============================================================ 
   TABLE OF CONTENTS
   ─────────────────
   init() .............................. line 52
   load() .............................. line 72
   renderTitle() ....................... line 87
   renderWeekdays() .................... line 91
   renderGrid() ....................... line 96
   renderLegend() ..................... line 148
   renderUpcoming() ................... line 159
   showDetail() ....................... line 183
   hideDetail() ....................... line 200
   goToMonth() ....................... line 205
   goToToday() ....................... line 212
   getScheduleForDate() ............... line 217
   getEventsForDate() ................. line 235
   formatDateFR() .................... line 249
   escapeHTML() ....................... line 255
   bindEvents() ....................... line 260
   ============================================================ */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════
     STATE
     ══════════════════════════════════════════════════════════ */

  var data = null;
  var viewYear, viewMonth;
  var selectedDate = null;

  var MONTHS_FR = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  var WEEKDAYS_FR = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  var MONTHS_SHORT = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Août','Sep','Oct','Nov','Déc'];

  /* ══════════════════════════════════════════════════════════
     DOM
     ══════════════════════════════════════════════════════════ */

  var titleEl, gridEl, weekdaysEl, legendEl, upcomingEl;
  var detailPanel, detailTitle, detailBody;
  var prevBtn, nextBtn, todayBtn, detailClose;

  /* ══════════════════════════════════════════════════════════
     INIT
     ══════════════════════════════════════════════════════════ */

  /** Initialize DOM references, set current month, load data, and render. */
  function init() {
    var now = new Date();
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();

    titleEl = document.getElementById('cal-month-title');
    gridEl = document.getElementById('cal-grid');
    weekdaysEl = document.getElementById('cal-weekdays');
    legendEl = document.getElementById('cal-legend');
    upcomingEl = document.getElementById('cal-upcoming');
    detailPanel = document.getElementById('cal-detail');
    detailTitle = document.getElementById('cal-detail-title');
    detailBody = document.getElementById('cal-detail-body');
    prevBtn = document.getElementById('cal-prev');
    nextBtn = document.getElementById('cal-next');
    todayBtn = document.getElementById('cal-today');
    detailClose = document.getElementById('cal-detail-close');

    if (!gridEl) return;

    renderWeekdays();
    load();
    bindEvents();
  }

  /* ══════════════════════════════════════════════════════════
     LOAD JSON
     ══════════════════════════════════════════════════════════ */

  /** Fetch calendar events from data/calendar.json. */
  function load() {
    var base = window.location.pathname.indexOf('/pages/') !== -1 ? '../' : '';
    fetch(base + 'data/calendar.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        data = json;
        renderLegend();
        renderGrid();
        renderUpcoming();
      })
      .catch(function (err) {
        console.error('Failed to load calendar:', err);
        gridEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--color-text-light);">Calendrier indisponible.</div>';
      });
  }

  /* ══════════════════════════════════════════════════════════
     WEEKDAY HEADERS
     ══════════════════════════════════════════════════════════ */

  function renderWeekdays() {
    if (!weekdaysEl) return;
    var html = '';
    WEEKDAYS_FR.forEach(function (d) {
      html += '<div class="cal-weekday">' + d + '</div>';
    });
    weekdaysEl.innerHTML = html;
  }

  /* ══════════════════════════════════════════════════════════
     GRID RENDERING
     ══════════════════════════════════════════════════════════ */

  /** Build the monthly grid with all days, events, and schedule indicators. */
  function renderGrid() {
    if (!gridEl || !titleEl) return;

    titleEl.textContent = MONTHS_FR[viewMonth] + ' ' + viewYear;

    var firstDay = new Date(viewYear, viewMonth, 1);
    var lastDay = new Date(viewYear, viewMonth + 1, 0);
    var daysInMonth = lastDay.getDate();

    /* Monday=0 based: convert JS Sunday=0 to Monday=0 */
    var startDow = (firstDay.getDay() + 6) % 7;

    var today = new Date();
    var todayStr = dateKey(today);

    var html = '';

    /* Empty cells before first day */
    for (var e = 0; e < startDow; e++) {
      html += '<div class="cal-day empty"></div>';
    }

    /* Day cells */
    for (var d = 1; d <= daysInMonth; d++) {
      var dt = new Date(viewYear, viewMonth, d);
      var key = dateKey(dt);
      var dayEvents = getEventsForDate(dt);
      var dayType = getDayType(dt, dayEvents);
      var isToday = key === todayStr;
      var isSelected = key === selectedDate;

      var classes = ['cal-day'];
      if (isToday) classes.push('today');
      if (isSelected) classes.push('selected');
      if (dayType) classes.push(dayType);

      /* Dots */
      var dotsHTML = '';
      if (dayEvents.length > 0) {
        dotsHTML = '<div class="cal-day-dots">';
        /* Show max 3 dots, use first event type color */
        var shown = Math.min(dayEvents.length, 3);
        for (var di = 0; di < shown; di++) {
          var color = getEventColor(dayEvents[di].type);
          dotsHTML += '<span class="cal-dot" style="background:' + color + ';"></span>';
        }
        dotsHTML += '</div>';
      } else if (dayType === 'closed') {
        dotsHTML = '<div class="cal-day-dots"><span class="cal-dot" style="background:#c45454;"></span></div>';
      } else if (dayType === 'open') {
        dotsHTML = '<div class="cal-day-dots"><span class="cal-dot" style="background:#4a7c59;"></span></div>';
      }

      html += '<div class="' + classes.join(' ') + '" data-date="' + key + '">' +
        '<span class="cal-day-num">' + d + '</span>' +
        dotsHTML +
      '</div>';
    }

    gridEl.innerHTML = html;

    /* Stagger animation */
    requestAnimationFrame(function () {
      var cells = gridEl.querySelectorAll('.cal-day:not(.empty)');
      cells.forEach(function (cell, i) {
        cell.style.opacity = '0';
        cell.style.transform = 'scale(0.85)';
        setTimeout(function () {
          cell.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          cell.style.opacity = '1';
          cell.style.transform = 'scale(1)';
        }, i * 15);
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     EVENT LOOKUP
     ══════════════════════════════════════════════════════════ */

  function getEventsForDate(dt) {
    if (!data) return [];
    var key = dateKey(dt);
    return data.events.filter(function (ev) {
      return key >= ev.startDate && key <= ev.endDate;
    });
  }

  function getDayType(dt, events) {
    /* Check for explicit events first */
    if (events.length > 0) {
      /* If multiple, pick highest priority */
      var priority = ['closed', 'holiday', 'private', 'event', 'special'];
      for (var p = 0; p < priority.length; p++) {
        for (var e = 0; e < events.length; e++) {
          if (events[e].type === priority[p]) return priority[p];
        }
      }
      return events[0].type;
    }

    /* Default: check recurring schedule */
    var dow = (dt.getDay() + 6) % 7;
    var dayNames = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
    var schedule = data.recurring[dayNames[dow]];
    if (schedule && schedule.open) return 'open';
    return 'closed';
  }

  function getEventColor(type) {
    if (!data) return '#999';
    for (var i = 0; i < data.legend.length; i++) {
      if (data.legend[i].id === type) return data.legend[i].color;
    }
    return '#999';
  }

  function getEventLabel(type) {
    if (!data) return type;
    for (var i = 0; i < data.legend.length; i++) {
      if (data.legend[i].id === type) return data.legend[i].label;
    }
    return type;
  }

  /* ══════════════════════════════════════════════════════════
     LEGEND
     ══════════════════════════════════════════════════════════ */

  /** Render the color-coded event type legend below the calendar. */
  function renderLegend() {
    if (!legendEl || !data) return;

    var html = '<h3 class="cal-legend-title">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>' +
      'Légende</h3>';

    html += '<div class="cal-legend-list">';
    data.legend.forEach(function (item) {
      html += '<div class="cal-legend-item">' +
        '<span class="cal-legend-color" style="background:' + item.color + ';"></span>' +
        '<span>' + item.label + '</span>' +
      '</div>';
    });
    html += '</div>';

    legendEl.innerHTML = html;
  }

  /* ══════════════════════════════════════════════════════════
     DAY DETAIL PANEL
     ══════════════════════════════════════════════════════════ */

  /** Render the event detail panel when a calendar day is clicked. @param {string} dateStr - ISO date string */
  function showDayDetail(dateStr) {
    if (!detailPanel || !data) return;

    var dt = parseDateKey(dateStr);
    var dayEvents = getEventsForDate(dt);
    var dayType = getDayType(dt, dayEvents);
    var dow = (dt.getDay() + 6) % 7;
    var dayNames = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
    var schedule = data.recurring[dayNames[dow]];

    detailTitle.textContent = dt.getDate() + ' ' + MONTHS_FR[dt.getMonth()] + ' ' + dt.getFullYear();

    var html = '';

    /* Schedule info */
    if (dayType === 'closed' && dayEvents.length === 0) {
      html += '<div class="cal-detail-schedule">' +
        '<div class="cal-detail-schedule-icon closed">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>' +
        '</div>' +
        '<span class="cal-detail-schedule-text">Fermé</span>' +
      '</div>';
    } else if (schedule && schedule.open) {
      var hours = [];
      if (schedule.lunch) hours.push('Midi : ' + schedule.lunch);
      if (schedule.dinner) hours.push('Soir : ' + schedule.dinner);
      html += '<div class="cal-detail-schedule">' +
        '<div class="cal-detail-schedule-icon open">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' +
        '</div>' +
        '<span class="cal-detail-schedule-text">' + hours.join(' · ') + '</span>' +
      '</div>';
    }

    /* Events */
    if (dayEvents.length > 0) {
      dayEvents.forEach(function (ev) {
        var color = getEventColor(ev.type);
        var label = getEventLabel(ev.type);
        html += '<div class="cal-detail-event" style="border-left-color:' + color + ';">' +
          '<span class="cal-detail-event-type" style="background:' + color + '20;color:' + color + ';">' + label + '</span>' +
          '<div class="cal-detail-event-title">' + escapeHTML(ev.title) + '</div>' +
          '<p class="cal-detail-event-desc">' + escapeHTML(ev.description) + '</p>' +
          (ev.time ? '<div class="cal-detail-event-time">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' +
            ev.time +
          '</div>' : '') +
        '</div>';
      });
    }

    detailBody.innerHTML = html;
    detailPanel.style.display = '';

    /* Re-trigger animation */
    detailPanel.style.animation = 'none';
    void detailPanel.offsetWidth;
    detailPanel.style.animation = '';
  }

  /** Hide the event detail panel and clear day selection. */
  function hideDayDetail() {
    if (detailPanel) detailPanel.style.display = 'none';
    selectedDate = null;
    /* Clear selected state */
    if (gridEl) {
      gridEl.querySelectorAll('.cal-day.selected').forEach(function (el) {
        el.classList.remove('selected');
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     UPCOMING EVENTS
     ══════════════════════════════════════════════════════════ */

  /** Render the list of upcoming events in the sidebar. */
  function renderUpcoming() {
    if (!upcomingEl || !data) return;

    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var todayKey = dateKey(today);

    /* Get events from today onwards, sorted by startDate */
    var upcoming = data.events.filter(function (ev) {
      return ev.endDate >= todayKey;
    }).sort(function (a, b) {
      return a.startDate < b.startDate ? -1 : a.startDate > b.startDate ? 1 : 0;
    }).slice(0, 6);

    if (upcoming.length === 0) {
      upcomingEl.innerHTML = '<div class="cal-upcoming-empty">Aucun événement à venir.</div>';
      return;
    }

    var html = '';
    upcoming.forEach(function (ev) {
      var dt = parseDateKey(ev.startDate);
      var color = getEventColor(ev.type);
      var label = getEventLabel(ev.type);
      var isToday = dateKey(dt) === todayKey;

      html += '<div class="cal-upcoming-item" data-date="' + ev.startDate + '">' +
        '<div class="cal-upcoming-date-box' + (isToday ? ' today-box' : '') + '">' +
          '<span class="cal-upcoming-date-day">' + dt.getDate() + '</span>' +
          '<span class="cal-upcoming-date-month">' + MONTHS_SHORT[dt.getMonth()] + '</span>' +
        '</div>' +
        '<div class="cal-upcoming-info">' +
          '<div class="cal-upcoming-info-title">' + escapeHTML(ev.title) + '</div>' +
          '<div class="cal-upcoming-info-type" style="color:' + color + ';">' + label + '</div>' +
        '</div>' +
      '</div>';
    });

    upcomingEl.innerHTML = html;
  }

  /* ══════════════════════════════════════════════════════════
     NAVIGATION
   ══════════════════════════════════════════════════════════ */

  /** Navigate to a specific year/month and re-render the grid. @param {number} year - Target year @param {number} month - Target month (0-indexed) */
  function goToMonth(year, month) {
    viewYear = year;
    viewMonth = month;
    hideDayDetail();
    renderGrid();
  }

  /** Navigate back to today's month and highlight today. */
  function goToday() {
    var now = new Date();
    goToMonth(now.getFullYear(), now.getMonth());
  }

  /* ══════════════════════════════════════════════════════════
     HELPERS
     ══════════════════════════════════════════════════════════ */

  function dateKey(dt) {
    var y = dt.getFullYear();
    var m = String(dt.getMonth() + 1).padStart(2, '0');
    var d = String(dt.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function parseDateKey(str) {
    var p = str.split('-');
    return new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2]));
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
    /* Prev/Next month */
    prevBtn.addEventListener('click', function () {
      var m = viewMonth - 1;
      var y = viewYear;
      if (m < 0) { m = 11; y--; }
      goToMonth(y, m);
    });

    nextBtn.addEventListener('click', function () {
      var m = viewMonth + 1;
      var y = viewYear;
      if (m > 11) { m = 0; y++; }
      goToMonth(y, m);
    });

    /* Today */
    todayBtn.addEventListener('click', goToday);

    /* Day click */
    gridEl.addEventListener('click', function (e) {
      var cell = e.target.closest('.cal-day');
      if (!cell || cell.classList.contains('empty')) return;

      var dateStr = cell.getAttribute('data-date');
      if (!dateStr) return;

      /* Toggle selection */
      if (selectedDate === dateStr) {
        hideDayDetail();
        return;
      }

      selectedDate = dateStr;

      /* Update selected state */
      gridEl.querySelectorAll('.cal-day.selected').forEach(function (el) {
        el.classList.remove('selected');
      });
      cell.classList.add('selected');

      showDayDetail(dateStr);
    });

    /* Detail close */
    detailClose.addEventListener('click', hideDayDetail);

    /* Upcoming item click → navigate to that month and show detail */
    upcomingEl.addEventListener('click', function (e) {
      var item = e.target.closest('.cal-upcoming-item');
      if (!item) return;
      var dateStr = item.getAttribute('data-date');
      if (!dateStr) return;

      var dt = parseDateKey(dateStr);
      goToMonth(dt.getFullYear(), dt.getMonth());

      /* Wait for grid render, then select */
      setTimeout(function () {
        selectedDate = dateStr;
        var cell = gridEl.querySelector('[data-date="' + dateStr + '"]');
        if (cell) {
          cell.classList.add('selected');
          showDayDetail(dateStr);
          cell.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    });

    /* Keyboard nav */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') prevBtn.click();
      if (e.key === 'ArrowRight') nextBtn.click();
    });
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