(function () {
  'use strict';

  var STORAGE_KEY = 'berlinIfa2027State';
  var TRIP_START_ISO = '2027-09-03T04:56:00+02:00';

  var defaultState = {
    anreise: null,
    abreise: null,
    unterkunft: null,
    checklist: {}
  };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      var parsed = JSON.parse(raw);
      return {
        anreise: parsed.anreise || null,
        abreise: parsed.abreise || null,
        unterkunft: parsed.unterkunft || null,
        checklist: parsed.checklist && typeof parsed.checklist === 'object' ? parsed.checklist : {}
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors in private browsing modes
    }
  }

  var state = loadState();

  /* -----------------------------
     Toast Helper
  ------------------------------*/
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /* -----------------------------
     Live Countdown
  ------------------------------*/
  function initCountdown() {
    var daysEl = document.getElementById('cd-days');
    var hoursEl = document.getElementById('cd-hours');
    var minutesEl = document.getElementById('cd-minutes');
    var secondsEl = document.getElementById('cd-seconds');
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    var target = new Date(TRIP_START_ISO).getTime();

    function pad(num) {
      return num < 10 ? '0' + num : String(num);
    }

    function tick() {
      var now = Date.now();
      var diff = target - now;

      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        return;
      }

      var days = Math.floor(diff / (1000 * 60 * 60 * 24));
      var hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      var minutes = Math.floor((diff / (1000 * 60)) % 60);
      var seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = String(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* -----------------------------
     Pickable Cards (Transport & Hotels)
  ------------------------------*/
  function syncPickCards() {
    var cards = document.querySelectorAll('.pick-card[data-pick-group]');
    cards.forEach(function (card) {
      var group = card.getAttribute('data-pick-group');
      var value = card.getAttribute('data-pick-value');
      var btn = card.querySelector('[data-pick-btn]');
      var isSelected = state[group] === value;

      card.classList.toggle('is-selected', isSelected);
      if (btn) {
        btn.textContent = isSelected ? '✓ Ausgewählt' : 'Als Favorit wählen';
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      }
    });

    updateFridayDynamicItem();
    updateWishSummary();
  }

  function initPickCards() {
    var cards = document.querySelectorAll('.pick-card[data-pick-group]');
    cards.forEach(function (card) {
      var btn = card.querySelector('[data-pick-btn]');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var group = card.getAttribute('data-pick-group');
        var value = card.getAttribute('data-pick-value');
        state[group] = state[group] === value ? null : value;
        saveState(state);
        syncPickCards();
      });
    });
  }

  function updateFridayDynamicItem() {
    var timeEl = document.getElementById('friday-arrival-time');
    var titleEl = document.getElementById('friday-arrival-title');
    var descEl = document.getElementById('friday-arrival-desc');
    if (!timeEl || !titleEl || !descEl) return;

    if (state.anreise && state.anreise.indexOf('Flixbus') !== -1) {
      timeEl.textContent = '08:40';
      titleEl.textContent = 'Frühe Ankunft am Berlin ZOB (Flixbus)';
      descEl.textContent =
        'Nach der Nachtfahrt kommen wir um 08:40 Uhr direkt am ZOB neben der Messe an. Perfekt für ein gemütliches Frühstück in Charlottenburg und Gepäckabgabe vor dem IFA-Start um 12:00 Uhr!';
    } else if (state.anreise && state.anreise.indexOf('Bahn') !== -1) {
      timeEl.textContent = '12:23';
      titleEl.textContent = 'Ankunft am Berlin Hauptbahnhof (Bahn)';
      descEl.textContent =
        'Punktlandung um 12:23 Uhr am Hauptbahnhof: Gepäck kurz abstellen oder einchecken und danach direkt in den ersten IFA-Nachmittag starten.';
    } else {
      timeEl.textContent = '08:40 / 12:23';
      titleEl.textContent = 'Ankunft in Berlin';
      descEl.textContent =
        'Mit der Bahn (12:23 Uhr am Hauptbahnhof) oder bereits früh morgens mit dem Flixbus (08:40 Uhr am ZOB). Tipp: Wähle oben deine bevorzugte Anreise aus, dann passt sich dieser Programmpunkt automatisch an!';
    }
  }

  /* -----------------------------
     Wish Summary & Share Actions
  ------------------------------*/
  function buildWishText() {
    var anreise = state.anreise || 'noch offen';
    var unterkunft = state.unterkunft || 'noch offen';
    var abreise = state.abreise || 'noch offen';

    return (
      'Hey! 🎉 Hier ist mein Wunsch für unseren Berlin- & IFA-2027-Trip (03.–05.09.2027):\n' +
      '• Anreise: ' + anreise + '\n' +
      '• Unterkunft: ' + unterkunft + '\n' +
      '• Abreise: ' + abreise + '\n' +
      'Ich freue mich riesig auf Berlin!'
    );
  }

  function updateWishSummary() {
    var anreiseEl = document.getElementById('summary-anreise');
    var unterkunftEl = document.getElementById('summary-unterkunft');
    var abreiseEl = document.getElementById('summary-abreise');
    var waBtn = document.getElementById('whatsapp-wish-btn');

    if (anreiseEl) anreiseEl.textContent = state.anreise || 'Noch nicht gewählt';
    if (unterkunftEl) unterkunftEl.textContent = state.unterkunft || 'Noch nicht gewählt';
    if (abreiseEl) abreiseEl.textContent = state.abreise || 'Noch nicht gewählt';

    if (waBtn) {
      waBtn.href = 'https://wa.me/?text=' + encodeURIComponent(buildWishText());
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function initWishActions() {
    var copyBtn = document.getElementById('copy-wish-btn');
    var resetBtn = document.getElementById('reset-wish-btn');

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyText(buildWishText())
          .then(function () {
            showToast('Wunsch in die Zwischenablage kopiert!');
          })
          .catch(function () {
            showToast('Kopieren leider nicht möglich – nutze gerne den WhatsApp-Button.');
          });
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.anreise = null;
        state.abreise = null;
        state.unterkunft = null;
        saveState(state);
        syncPickCards();
        showToast('Auswahl zurückgesetzt.');
      });
    }
  }

  /* -----------------------------
     Day Tabs (Wochenend-Plan)
  ------------------------------*/
  function initDayTabs() {
    var tabs = document.querySelectorAll('[data-day-tab]');
    var panels = document.querySelectorAll('.day-panel');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var targetDay = tab.getAttribute('data-day-tab');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          panel.classList.toggle('is-active', panel.id === 'day-' + targetDay);
        });
      });
    });
  }

  /* -----------------------------
     Interactive Checklist
  ------------------------------*/
  function updateChecklistProgress() {
    var checkboxes = document.querySelectorAll('#checklist input[type="checkbox"][data-check-id]');
    var total = checkboxes.length;
    var done = 0;

    checkboxes.forEach(function (cb) {
      var label = cb.closest('.check-item');
      if (cb.checked) done++;
      if (label) label.classList.toggle('is-done', cb.checked);
    });

    var textEl = document.getElementById('checklist-progress-text');
    var fillEl = document.getElementById('checklist-progress-fill');
    if (textEl) textEl.textContent = done + ' von ' + total + ' erledigt';
    if (fillEl) fillEl.style.width = total > 0 ? Math.round((done / total) * 100) + '%' : '0%';
  }

  function initChecklist() {
    var checkboxes = document.querySelectorAll('#checklist input[type="checkbox"][data-check-id]');
    checkboxes.forEach(function (cb) {
      var id = cb.getAttribute('data-check-id');
      cb.checked = Boolean(state.checklist[id]);

      cb.addEventListener('change', function () {
        state.checklist[id] = cb.checked;
        saveState(state);
        updateChecklistProgress();
      });
    });

    updateChecklistProgress();
  }

  /* -----------------------------
     Sticky Navigation Highlight
  ------------------------------*/
  function initScrollSpy() {
    var navLinks = document.querySelectorAll('.nav-pill[href^="#"]');
    if (!('IntersectionObserver' in window) || navLinks.length === 0) return;

    var sectionMap = {};
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      sectionMap[id] = link;
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var activeLink = sectionMap[entry.target.id];
            if (!activeLink) return;
            navLinks.forEach(function (l) {
              l.classList.remove('is-active');
            });
            activeLink.classList.add('is-active');
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
    );

    Object.keys(sectionMap).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) observer.observe(sec);
    });
  }

  /* -----------------------------
     Lightweight Confetti Burst
  ------------------------------*/
  function initConfetti() {
    var btn = document.getElementById('confetti-btn');
    var canvas = document.getElementById('confetti-canvas');
    if (!btn || !canvas) return;

    var ctx = canvas.getContext('2d');
    var particles = [];
    var animId = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function launchConfetti() {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        showToast('🎉 Happy Birthday! Auf nach Berlin!');
        return;
      }

      resize();
      var colors = ['#E25643', '#1F5CEB', '#C89B3C', '#1A8754', '#131826'];
      for (var i = 0; i < 85; i++) {
        particles.push({
          x: canvas.width * (0.2 + Math.random() * 0.6),
          y: canvas.height * 0.25,
          vx: (Math.random() - 0.5) * 11,
          vy: (Math.random() - 1.15) * 12,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.25
        });
      }

      if (!animId) {
        animate();
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.99;
        p.rotation += p.spin;
        p.alpha -= 0.011;

        if (p.alpha <= 0 || p.y > canvas.height + 20) return false;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
        return true;
      });

      if (particles.length > 0) {
        animId = requestAnimationFrame(animate);
      } else {
        animId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    window.addEventListener('resize', resize);
    btn.addEventListener('click', launchConfetti);
  }

  /* -----------------------------
     Initialize Everything
  ------------------------------*/
  initCountdown();
  initPickCards();
  syncPickCards();
  initWishActions();
  initDayTabs();
  initChecklist();
  initScrollSpy();
  initConfetti();
})();
