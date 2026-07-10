/* ============================================================
   RESERVE.JS — Reservation Form: Validation, Popup, Backend
   Full client-side validation, confirmation modal,
   and backend-ready submission hook for PHP/Email/DB.
   ============================================================ 
   TABLE OF CONTENTS
   ─────────────────
   init() .............................. line 60
   setMinMaxDate() ..................... line 80
   formatDateISO() .................... line 90
   parseDate() ......................... line 95
   formatDisplayDate() ................. line 100
   updateTimeSlots() ................... line 115
   updateDayInfo() ..................... line 140
   validateField() ..................... line 195
   showFieldError() .................... line 215
   clearFieldError() ................... line 230
   markFieldValid() .................... line 240
   validateAll() ....................... line 250
   showConfirmationModal() ............. line 280
   hideModal() .......................... line 310
   showSuccess() ....................... line 315
   hideSuccess() ........................ line 325
   getFormData() ....................... line 335
   resetForm() .......................... line 350
   submitReservation() ................. line 365
   bindEvents() ......................... line 440
   escapeHTML() ......................... line 515
   ============================================================ */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════
     CONFIGURATION — Edit these to match your restaurant
     ══════════════════════════════════════════════════════════ */

  var HOURS = {
    /* lunch: last seating time (kitchen closes 30min after) */
    lunch: { start: '12:00', slots: ['12:00','12:15','12:30','12:45','13:00','13:15'] },
    /* dinner: last seating time */
    dinner: { start: '19:00', slots: ['19:00','19:15','19:30','19:45','20:00'] }
  };

  /* 0=Sun, 1=Mon ... 6=Sat */
  var CLOSED_DAYS = [0]; /* Sunday */
  var DINNER_DAYS = [5, 6]; /* Friday, Saturday */
  var MAX_ADVANCE_DAYS = 90;
  var MAX_NOTES_LENGTH = 500;

  /* ══════════════════════════════════════════════════════════
     DOM REFERENCES
     ══════════════════════════════════════════════════════════ */

  var form, dateInput, timeSelect, notesInput, notesCount, submitBtn;
  var modal, modalClose, modalCancel, modalConfirm, modalDetails;
  var successOverlay, successNewBtn;
  var dayInfo, dayText;

  /* ══════════════════════════════════════════════════════════
     INITIALIZATION
     ══════════════════════════════════════════════════════════ */

  /** Initialize reservation form: set date constraints, load time slots, bind events. */
  function init() {
    form = document.getElementById('reserve-form');
    if (!form) return;

    dateInput = document.getElementById('res-date');
    timeSelect = document.getElementById('res-time');
    notesInput = document.getElementById('res-notes');
    notesCount = document.getElementById('res-notes-count');
    submitBtn = document.getElementById('res-submit');
    modal = document.getElementById('reserve-modal');
    modalClose = document.getElementById('modal-close');
    modalCancel = document.getElementById('modal-cancel');
    modalConfirm = document.getElementById('modal-confirm');
    modalDetails = document.getElementById('modal-details');
    successOverlay = document.getElementById('reserve-success');
    successNewBtn = document.getElementById('success-new');
    dayInfo = document.getElementById('reserve-day-info');
    dayText = document.getElementById('reserve-day-text');

    setMinMaxDate();
    bindEvents();
  }

  /* ══════════════════════════════════════════════════════════
     DATE CONSTRAINTS
     ══════════════════════════════════════════════════════════ */

  /** Set min/max attributes on the date input based on restaurant availability. */
  function setMinMaxDate() {
    if (!dateInput) return;
    var today = new Date();
    var max = new Date();
    max.setDate(today.getDate() + MAX_ADVANCE_DAYS);

    dateInput.min = formatDateISO(today);
    dateInput.max = formatDateISO(max);
  }

  function formatDateISO(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseDate(str) {
    var parts = str.split('-');
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  }

  function formatDisplayDate(str) {
    var d = parseDate(str);
    var days = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
    var months = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    return days[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ══════════════════════════════════════════════════════════
     TIME SLOTS
     ══════════════════════════════════════════════════════════ */

  /** Populate the time slot dropdown based on selected date's service hours. */
  function updateTimeSlots() {
    if (!timeSelect || !dateInput || !dateInput.value) return;

    var d = parseDate(dateInput.value);
    var dayOfWeek = d.getDay();
    var isClosed = CLOSED_DAYS.indexOf(dayOfWeek) !== -1;
    var hasDinner = DINNER_DAYS.indexOf(dayOfWeek) !== -1;

    /* Build slots */
    var slots = HOURS.lunch.slots.slice();
    if (hasDinner) {
      slots = slots.concat(HOURS.dinner.slots);
    }

    /* Update time select */
    timeSelect.innerHTML = '<option value="">Choisir...</option>';

    if (isClosed) {
      timeSelect.innerHTML = '<option value="">Fermé ce jour</option>';
      timeSelect.disabled = true;
    } else {
      timeSelect.disabled = false;
      slots.forEach(function (slot) {
        var opt = document.createElement('option');
        opt.value = slot;
        opt.textContent = slot;
        timeSelect.appendChild(opt);
      });
    }

    /* Update day info banner */
    updateDayInfo(dayOfWeek, isClosed, hasDinner);
  }

  /** Display closure info or available services for the selected day. @param {number} dayOfWeek - 0=Sun..6=Sat @param {boolean} isClosed - Whether the restaurant is closed @param {boolean} hasDinner - Whether dinner service is available */
  function updateDayInfo(dayOfWeek, isClosed, hasDinner) {
    if (!dayInfo || !dayText) return;

    var days = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];

    if (isClosed) {
      dayText.textContent = 'Le restaurant est fermé le ' + days[dayOfWeek] + '.';
      dayInfo.classList.add('closed');
      dayInfo.classList.add('visible');
    } else {
      var msg = 'Service du midi : ' + HOURS.lunch.start + ' – 13h30';
      if (hasDinner) {
        msg += ' · Service du soir : ' + HOURS.dinner.start + ' – 20h30';
      }
      dayText.textContent = msg;
      dayInfo.classList.remove('closed');
      dayInfo.classList.add('visible');
    }
  }

  /* ══════════════════════════════════════════════════════════
     VALIDATION
     ══════════════════════════════════════════════════════════ */

  var validators = {
    name: function (val) {
      if (!val || val.trim().length < 2) return false;
      if (/\d/.test(val)) return false;
      return true;
    },
    phone: function (val) {
      if (!val) return false;
      /* Strip all non-digit chars, check French phone */
      var digits = val.replace(/\D/g, '');
      /* French: 10 digits starting with 0, or +33 + 9 digits */
      if (/^0[1-9]\d{8}$/.test(digits)) return true;
      if (/^33[1-9]\d{8}$/.test(digits)) return true;
      return false;
    },
    email: function (val) {
      if (!val || !val.trim()) return false;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    },
    date: function (val) {
      if (!val) return false;
      var d = parseDate(val);
      var today = new Date();
      today.setHours(0,0,0,0);
      if (d < today) return false;
      if (CLOSED_DAYS.indexOf(d.getDay()) !== -1) return false;
      return true;
    },
    time: function (val) {
      return !!val;
    },
    guests: function (val) {
      return !!val && parseInt(val) >= 1 && parseInt(val) <= 8;
    }
  };

  /** Validate a single form field by name. @param {string} name - Field name @param {string} value - Field value @returns {boolean} True if valid */
  function validateField(name, value) {
    var fn = validators[name];
    return fn ? fn(value) : true;
  }

  function showFieldError(fieldName, message) {
    var group = document.querySelector('[name="' + fieldName + '"]').closest('.form-group');
    if (!group) return;
    group.classList.add('error');
    group.classList.remove('valid');
    if (message) {
      var errEl = group.querySelector('.form-error');
      if (errEl) errEl.textContent = message;
    }
    /* Shake */
    group.classList.remove('shake');
    void group.offsetWidth; /* force reflow */
    group.classList.add('shake');
  }

  function clearFieldError(fieldName) {
    var el = document.querySelector('[name="' + fieldName + '"]');
    if (!el) return;
    var group = el.closest('.form-group');
    if (!group) return;
    group.classList.remove('error');
    group.classList.remove('shake');
  }

  function markFieldValid(fieldName) {
    var el = document.querySelector('[name="' + fieldName + '"]');
    if (!el) return;
    var group = el.closest('.form-group');
    if (!group) return;
    group.classList.remove('error');
    group.classList.add('valid');
  }

  /** Validate all form fields and return overall validity. @returns {boolean} True if all fields pass */
  function validateAll() {
    var fields = ['name', 'phone', 'email', 'date', 'time', 'guests'];
    var allValid = true;
    var firstInvalid = null;

    fields.forEach(function (field) {
      var el = form.querySelector('[name="' + field + '"]');
      if (!el) return;
      var val = el.value;
      var valid = validateField(field, val);

      if (!valid) {
        showFieldError(field);
        allValid = false;
        if (!firstInvalid) firstInvalid = el;
      } else {
        markFieldValid(field);
      }
    });

    /* Scroll to first error */
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstInvalid.focus();
    }

    return allValid;
  }

  /* ══════════════════════════════════════════════════════════
     CONFIRMATION MODAL
     ══════════════════════════════════════════════════════════ */

  /** Show the confirmation modal with a summary of the reservation details. */
  function showConfirmationModal() {
    var data = getFormData();

    /* Build summary rows */
    var rows = [
      { label: 'Nom', value: data.name },
      { label: 'Téléphone', value: data.phone },
      { label: 'Email', value: data.email },
      { label: 'Date', value: formatDisplayDate(data.date) },
      { label: 'Heure', value: data.time },
      { label: 'Couverts', value: data.guests + (parseInt(data.guests) === 1 ? ' personne' : ' personnes') }
    ];

    if (data.notes) {
      rows.push({ label: 'Demandes spéciales', value: data.notes });
    }

    var html = '';
    rows.forEach(function (r) {
      html += '<div class="reserve-detail-row">' +
        '<span class="reserve-detail-label">' + r.label + '</span>' +
        '<span class="reserve-detail-value">' + escapeHTML(r.value) + '</span>' +
      '</div>';
    });

    modalDetails.innerHTML = html;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function showSuccess() {
    hideModal();
    successOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function hideSuccess() {
    successOverlay.classList.remove('active');
    document.body.style.overflow = '';
    resetForm();
  }

  /* ══════════════════════════════════════════════════════════
     FORM DATA
     ══════════════════════════════════════════════════════════ */

  function getFormData() {
    return {
      name: (form.querySelector('[name="name"]').value || '').trim(),
      phone: (form.querySelector('[name="phone"]').value || '').trim(),
      email: (form.querySelector('[name="email"]').value || '').trim(),
      date: form.querySelector('[name="date"]').value,
      time: form.querySelector('[name="time"]').value,
      guests: form.querySelector('[name="guests"]').value,
      notes: (form.querySelector('[name="notes"]').value || '').trim(),
      _submittedAt: new Date().toISOString()
    };
  }

  function resetForm() {
    form.reset();
    /* Clear all states */
    form.querySelectorAll('.form-group').forEach(function (g) {
      g.classList.remove('error', 'valid', 'shake');
    });
    if (notesCount) notesCount.textContent = '0';
    if (dayInfo) dayInfo.classList.remove('visible');
    timeSelect.innerHTML = '<option value="">Choisir...</option>';
    timeSelect.disabled = false;
  }

  /* ══════════════════════════════════════════════════════════
     SUBMISSION — Backend Ready
     ══════════════════════════════════════════════════════════ */

  /** Send the reservation to the backend endpoint (PHP/Formspree/Mailto fallback). @param {Object} data - Form data object */
  function submitReservation(data) {
    /* ──────────────────────────────────────────────────────
       BACKEND INTEGRATION POINT
       Uncomment one of the options below when deploying
       to Hostinger (PHP), EmailJS, or a custom backend.
       ────────────────────────────────────────────────────── */

    /* ── Option 1: PHP endpoint on Hostinger ── */
    /*
    fetch('/api/reserve.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(function(res) { return res.json(); })
    .then(function(result) {
      if (result.success) { showSuccess(); }
      else { alert('Erreur: ' + result.message); }
    })
    .catch(function(err) {
      console.error('Reservation error:', err);
      alert('Une erreur est survenue. Veuillez réessayer ou appeler le restaurant.');
    });
    */

    /* ── Option 2: Formspree (email) ── */
    /*
    fetch('https://formspree.io/f/YOUR_FORM_ID', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        _subject: 'Nouvelle réservation — ' + data.name,
        name: data.name,
        phone: data.phone,
        email: data.email,
        date: data.date,
        time: data.time,
        guests: data.guests,
        notes: data.notes
      })
    })
    .then(function(res) {
      if (res.ok) { showSuccess(); }
      else { alert('Erreur d\'envoi.'); }
    })
    .catch(function(err) {
      console.error(err);
      alert('Erreur réseau. Veuillez réessayer.');
    });
    */

    /* ── Option 3: Mailto fallback (opens email client) ── */
    /*
    var subject = encodeURIComponent('Réservation — ' + data.name + ' — ' + data.date + ' ' + data.time);
    var body = encodeURIComponent(
      'Nouvelle réservation :\n\n' +
      'Nom : ' + data.name + '\n' +
      'Téléphone : ' + data.phone + '\n' +
      'Email : ' + data.email + '\n' +
      'Date : ' + data.date + '\n' +
      'Heure : ' + data.time + '\n' +
      'Couverts : ' + data.guests + '\n' +
      (data.notes ? 'Demandes spéciales : ' + data.notes + '\n' : '')
    );
    window.location.href = 'mailto:contact@aumerleblanc.fr?subject=' + subject + '&body=' + body;
    showSuccess();
    */

    /* ── Default: simulate success for frontend demo ── */
    console.log('Reservation data:', data);
    showSuccess();
  }

  /* ══════════════════════════════════════════════════════════
     EVENTS
     ══════════════════════════════════════════════════════════ */

  function bindEvents() {

    /* Date change → update time slots */
    dateInput.addEventListener('change', function () {
      clearFieldError('date');
      updateTimeSlots();
      clearFieldError('time');
    });

    /* Real-time validation on blur */
    ['name', 'phone', 'email', 'date', 'time', 'guests'].forEach(function (field) {
      var el = form.querySelector('[name="' + field + '"]');
      if (!el) return;
      el.addEventListener('blur', function () {
        if (this.value && this.value.trim()) {
          if (validateField(field, this.value)) {
            markFieldValid(field);
          } else {
            showFieldError(field);
          }
        }
      });
      el.addEventListener('input', function () {
        clearFieldError(field);
      });
    });

    /* Notes character count */
    if (notesInput && notesCount) {
      notesInput.addEventListener('input', function () {
        var len = this.value.length;
        notesCount.textContent = len;
        if (len > MAX_NOTES_LENGTH) {
          this.value = this.value.substring(0, MAX_NOTES_LENGTH);
          notesCount.textContent = MAX_NOTES_LENGTH;
        }
      });
    }

    /* Form submit → validate → show modal */
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!validateAll()) return;

      /* Show confirmation modal */
      showConfirmationModal();
    });

    /* Modal: close */
    modalClose.addEventListener('click', hideModal);
    modalCancel.addEventListener('click', hideModal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) hideModal();
    });

    /* Modal: confirm → submit */
    modalConfirm.addEventListener('click', function () {
      var data = getFormData();
      submitReservation(data);
    });

    /* Success: close */
    successNewBtn.addEventListener('click', function () {
      hideSuccess();
    });

    successOverlay.addEventListener('click', function (e) {
      if (e.target === successOverlay) hideSuccess();
    });

    /* Escape key closes modals */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modal.classList.contains('active')) hideModal();
        if (successOverlay.classList.contains('active')) hideSuccess();
      }
    });
  }

  /* ══════════════════════════════════════════════════════════
     UTILITIES
     ══════════════════════════════════════════════════════════ */

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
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