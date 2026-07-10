/**
 * calendar-widget.js
 * Self-contained calendar widget for Au Merle Blanc
 * Loads data from calendar.json, renders monthly grid with color-coded events
 */
(function () {
  'use strict';

  /* ── French locale ──────────────────────────────── */
  const MONTHS_FR = [
    'Janvier','Février','Mars','Avril','Mai','Juin',
    'Juillet','Août','Septembre','Octobre','Novembre','Décembre'
  ];
  const WEEKDAYS_FR = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];

  const TYPE_LABELS = {
    open: 'Ouvert',
    closed: 'Fermé',
    event: 'Événement',
    holiday: 'Jour férié',
    private: 'Événement privé',
    special: 'Horaires spéciaux'
  };

  const DAY_MAP = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];

  /* ── State ──────────────────────────────────────── */
  let calData = null;
  let currentYear, currentMonth; // 0-indexed month

  /* ── DOM refs ───────────────────────────────────── */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const elTitle   = () => $('#cal-month-title');
  const elWeekdays = () => $('#cal-weekdays');
  const elGrid    = () => $('#cal-grid');
  const elLegend  = () => $('#cal-legend');
  const elUpcomingList = () => $('#cal-upcoming-list');
  const elUpcoming    = () => $('#cal-upcoming');

  /* ── Data loading ───────────────────────────────── */
  function getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/pages/')) return '../data/calendar.json';
    return 'data/calendar.json';
  }

  async function loadData() {
    try {
      const resp = await fetch(getBasePath());
      if (!resp.ok) throw new Error('Failed to load calendar data');
      calData = await resp.json();
    } catch (err) {
      console.error('Calendar widget:', err);
      calData = { legend: [], recurring: {}, events: [] };
    }
  }

  /* ── Helpers ────────────────────────────────────── */
  function dateKey(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function parseDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function today() {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }

  function isDateInRange(dateStr, startStr, endStr) {
    const d = parseDate(dateStr).getTime();
    const s = parseDate(startStr).getTime();
    const e = parseDate(endStr).getTime();
    return d >= s && d <= e;
  }

  function getEventsForDate(dateStr) {
    if (!calData || !calData.events) return [];
    return calData.events.filter((ev) => isDateInRange(dateStr, ev.startDate, ev.endDate));
  }

  function getRecurringForDay(dayOfWeek) {
    if (!calData || !calData.recurring) return null;
    return calData.recurring[DAY_MAP[dayOfWeek]] || null;
  }

  function isPastDate(dateStr) {
    const t = today();
    const todayStr = dateKey(t.year, t.month, t.day);
    return dateStr < todayStr;
  }

  function isToday(dateStr) {
    const t = today();
    return dateStr === dateKey(t.year, t.month, t.day);
  }

  /* ── Determine day status ──────────────────────── */
  function getDayStatus(dateStr, dayOfWeek) {
    const events = getEventsForDate(dateStr);

    // Priority: holiday > closed > private > event > special > open/closed from recurring
    if (events.length > 0) {
      // Pick highest priority type
      const priority = ['holiday', 'closed', 'private', 'event', 'special'];
      for (const type of priority) {
        const match = events.find((e) => e.type === type);
        if (match) return { type: match.type, events };
      }
      return { type: events[0].type, events };
    }

    // Fallback to recurring schedule
    const rec = getRecurringForDay(dayOfWeek);
    if (rec && !rec.open) return { type: 'closed', events: [] };
    return { type: 'open', events: [] };
  }

  /* ── Render weekday headers ─────────────────────── */
  function renderWeekdays() {
    const container = elWeekdays();
    if (!container) return;
    container.innerHTML = WEEKDAYS_FR
      .map((d) => `<div class="cal-weekday">${d}</div>`)
      .join('');
  }

  /* ── Render calendar grid ───────────────────────── */
  function renderGrid() {
    const container = elGrid();
    if (!container) return;
    container.innerHTML = '';

    const firstDay = new Date(currentYear, currentMonth, 1);
    let startDay = firstDay.getDay(); // 0=Sun
    // Shift so Monday = 0
    startDay = startDay === 0 ? 6 : startDay - 1;

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const t = today();

    // Empty cells before month starts
    for (let i = 0; i < startDay; i++) {
      const empty = document.createElement('div');
      empty.className = 'cal-day empty';
      container.appendChild(empty);
    }

    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const key = dateKey(currentYear, currentMonth, d);
      const dayOfWeek = new Date(currentYear, currentMonth, d).getDay();
      const status = getDayStatus(key, dayOfWeek);

      const cell = document.createElement('div');
      cell.className = `cal-day ${status.type}`;
      cell.setAttribute('role', 'button');
      cell.setAttribute('tabindex', '0');
      cell.setAttribute('aria-label', `${d} ${MONTHS_FR[currentMonth]} — ${TYPE_LABELS[status.type] || status.type}`);
      cell.dataset.date = key;

      if (isToday(key)) cell.classList.add('today');
      if (isPastDate(key)) cell.classList.add('past');

      const num = document.createElement('span');
      num.textContent = d;
      cell.appendChild(num);

      if (status.type !== 'open') {
        const dot = document.createElement('span');
        dot.className = 'cal-day-dot';
        cell.appendChild(dot);
      }

      // Click handler — show event details
      if (status.events.length > 0) {
        cell.addEventListener('click', () => showDayDetail(key, status.events));
        cell.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            showDayDetail(key, status.events);
          }
        });
      }

      container.appendChild(cell);
    }

    // Update title
    const title = elTitle();
    if (title) title.textContent = `${MONTHS_FR[currentMonth]} ${currentYear}`;
  }

  /* ── Day detail (simple alert-style tooltip) ───── */
  function showDayDetail(dateStr, events) {
    if (!events || events.length === 0) return;

    const [y, m, d] = dateStr.split('-').map(Number);
    const dateLabel = `${d} ${MONTHS_FR[m - 1]} ${y}`;
    const lines = events.map((ev) => {
      const time = ev.time ? ` à ${ev.time}` : '';
      return `• ${ev.title}${time}\n  ${ev.description}`;
    });

    // Create a temporary overlay for details
    let overlay = document.getElementById('cal-day-detail');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'cal-day-detail';
      overlay.style.cssText = `
        position:fixed;inset:0;background:rgba(10,10,10,0.6);backdrop-filter:blur(6px);
        z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;
        opacity:0;transition:opacity .3s ease;cursor:pointer;
      `;
      document.body.appendChild(overlay);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeDayDetail();
      });
    }

    overlay.innerHTML = `
      <div style="background:var(--color-white);border-radius:16px;max-width:480px;width:100%;
        padding:32px;position:relative;box-shadow:0 24px 80px rgba(0,0,0,0.3);
        max-height:80vh;overflow-y:auto;cursor:default;">
        <button id="cal-detail-close" style="position:absolute;top:12px;right:12px;width:36px;height:36px;
          border:none;background:rgba(0,0,0,0.05);border-radius:50%;cursor:pointer;font-size:18px;
          display:flex;align-items:center;justify-content:center;transition:background .2s;">✕</button>
        <p style="font-family:var(--font-body);font-size:var(--text-xs);color:var(--color-text-light);
          text-transform:uppercase;letter-spacing:.1em;margin-bottom:8px;">${dateLabel}</p>
        <div style="display:flex;flex-direction:column;gap:16px;">
          ${events.map((ev) => {
            const typeClass = ev.type;
            const timeStr = ev.time ? ` — ${ev.time}` : '';
            return `
              <div style="padding:16px;border:1px solid var(--color-border-light);border-radius:12px;">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                  <span class="cal-upcoming-type ${typeClass}" style="font-size:0.6rem;">${TYPE_LABELS[ev.type] || ev.type}</span>
                  ${ev.time ? `<span style="font-size:var(--text-xs);color:var(--color-text-light);">${ev.time}</span>` : ''}
                </div>
                <h4 style="font-family:var(--font-heading);font-size:var(--text-base);color:var(--color-text-dark);margin:0 0 4px;">${ev.title}</h4>
                <p style="font-size:var(--text-sm);color:var(--color-text);margin:0;line-height:1.6;">${ev.description}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    requestAnimationFrame(() => { overlay.style.opacity = '1'; });

    const closeBtn = document.getElementById('cal-detail-close');
    if (closeBtn) closeBtn.addEventListener('click', closeDayDetail);

    document.addEventListener('keydown', escHandler);
  }

  function closeDayDetail() {
    const overlay = document.getElementById('cal-day-detail');
    if (overlay) {
      overlay.style.opacity = '0';
      setTimeout(() => overlay.remove(), 300);
    }
    document.removeEventListener('keydown', escHandler);
  }

  function escHandler(e) {
    if (e.key === 'Escape') closeDayDetail();
  }

  /* ── Render legend ──────────────────────────────── */
  function renderLegend() {
    const container = elLegend();
    if (!container || !calData) return;

    container.innerHTML = calData.legend
      .filter((item) => item.id !== 'open')
      .map((item) => `
        <div class="cal-legend-item">
          <span class="cal-legend-dot" style="background:${item.color};"></span>
          <span>${item.label}</span>
        </div>
      `)
      .join('');
  }

  /* ── Render upcoming events ─────────────────────── */
  function renderUpcoming() {
    const container = elUpcomingList();
    const section = elUpcoming();
    if (!container || !calData) return;

    const t = today();
    const todayStr = dateKey(t.year, t.month, t.day);

    // Get future events (including today)
    const upcoming = calData.events
      .filter((ev) => ev.endDate >= todayStr)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 5);

    if (upcoming.length === 0) {
      section.style.display = 'none';
      return;
    }

    section.style.display = '';
    container.innerHTML = upcoming.map((ev) => {
      const start = parseDate(ev.startDate);
      const day = start.getDate();
      const monthShort = MONTHS_FR[start.getMonth()].substring(0, 3);
      const timeStr = ev.time ? ` — ${ev.time}` : '';

      return `
        <div class="cal-upcoming-item">
          <div class="cal-upcoming-date">
            <span class="cal-upcoming-date-day">${day}</span>
            <span class="cal-upcoming-date-month">${monthShort}</span>
          </div>
          <div class="cal-upcoming-info">
            <h4>${ev.title}</h4>
            <p>${ev.description}${timeStr}</p>
          </div>
          <span class="cal-upcoming-type ${ev.type}">${TYPE_LABELS[ev.type] || ev.type}</span>
        </div>
      `;
    }).join('');
  }

  /* ── Navigation ─────────────────────────────────── */
  function goToMonth(year, month) {
    currentYear = year;
    currentMonth = month;
    renderGrid();
  }

  function prevMonth() {
    let m = currentMonth - 1;
    let y = currentYear;
    if (m < 0) { m = 11; y--; }
    goToMonth(y, m);
  }

  function nextMonth() {
    let m = currentMonth + 1;
    let y = currentYear;
    if (m > 11) { m = 0; y++; }
    goToMonth(y, m);
  }

  function goToday() {
    const t = today();
    goToMonth(t.year, t.month);
  }

  /* ── Init ───────────────────────────────────────── */
  async function init() {
    // Wait for DOM elements
    if (!$('#cal-grid')) return;

    await loadData();

    const t = today();
    currentYear = t.year;
    currentMonth = t.month;

    renderWeekdays();
    renderGrid();
    renderLegend();
    renderUpcoming();

    // Button listeners
    const prev = $('#cal-prev');
    const next = $('#cal-next');
    const todayBtn = $('#cal-today');

    if (prev) prev.addEventListener('click', prevMonth);
    if (next) next.addEventListener('click', nextMonth);
    if (todayBtn) todayBtn.addEventListener('click', goToday);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      // Don't interfere if user is in an input/textarea or modal
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (document.getElementById('cal-day-detail')) return;
      if (e.key === 'ArrowLeft') prevMonth();
      if (e.key === 'ArrowRight') nextMonth();
    });
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
