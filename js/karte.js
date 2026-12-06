(function () {
  'use strict';

  var STORAGE_KEY = 'berlinIfa2027CardConfig';

  var inputUrl = document.getElementById('input-url');
  var inputRecipient = document.getElementById('input-recipient');
  var inputMessage = document.getElementById('input-message');
  var inputSender = document.getElementById('input-sender');
  var inputFormat = document.getElementById('input-format');

  var previewRecipient = document.getElementById('preview-recipient');
  var previewMessage = document.getElementById('preview-message');
  var previewSender = document.getElementById('preview-sender');
  var previewUrl = document.getElementById('preview-url');
  var cardSheet = document.getElementById('gift-card-sheet');
  var qrBox = document.getElementById('qr-code-box');
  var banner = document.getElementById('hosting-status-banner');
  var engineStatus = document.getElementById('qr-engine-status');

  var printBtn = document.getElementById('print-card-btn');
  var downloadBtn = document.getElementById('download-qr-btn');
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

  function detectDefaultUrl() {
    var protocol = window.location.protocol;
    if (protocol === 'http:' || protocol === 'https:') {
      var href = window.location.href.split('?')[0].split('#')[0];
      if (href.endsWith('/karte.html')) {
        return href.slice(0, -'karte.html'.length) + 'index.html';
      }
      return href.replace(/[^/]*$/, 'index.html');
    }
    return 'https://dein-berlin-trip.netlify.app/';
  }

  function updateHostingBanner(currentUrl) {
    if (!banner) return;
    var isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    var urlLooksPlaceholder = !currentUrl || currentUrl.indexOf('dein-berlin-trip.netlify.app') !== -1;

    if (isHttp && !urlLooksPlaceholder) {
      banner.className = 'alert-banner alert-success';
      banner.innerHTML =
        '<strong>Online-Modus erkannt:</strong> Die URL deiner Website wurde automatisch übernommen. Du kannst die Karte jetzt direkt testen, drucken oder den QR-Code herunterladen.';
    } else {
      banner.className = 'alert-banner alert-warning';
      banner.innerHTML =
        '<strong>Lokale Datei geöffnet:</strong> Damit der QR-Code auf jedem Smartphone funktioniert, lade diesen Projektordner zuerst kostenlos online hoch (z.&nbsp;B. per Drag &amp; Drop auf <strong>app.netlify.com/drop</strong> oder über GitHub Pages) und trage dann hier deine echte <code>https://</code>-Adresse ein.';
    }
  }

  function loadSavedConfig() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function saveConfig() {
    try {
      var data = {
        url: inputUrl.value,
        recipient: inputRecipient.value,
        message: inputMessage.value,
        sender: inputSender.value,
        format: inputFormat.value
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function buildQrInstance(text) {
    if (typeof window.qrcode !== 'function') return null;
    if (window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs['UTF-8']) {
      window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
    }
    var qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr;
  }

  function renderQrCode(targetUrl) {
    var safeUrl = (targetUrl || '').trim() || 'https://dein-berlin-trip.netlify.app/';
    previewUrl.textContent = safeUrl;
    qrBox.innerHTML = '';

    var qr = buildQrInstance(safeUrl);
    if (qr) {
      var svgMarkup = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
      qrBox.innerHTML = svgMarkup;
      var svgEl = qrBox.querySelector('svg');
      if (svgEl) {
        svgEl.setAttribute('aria-label', 'QR-Code für ' + safeUrl);
      }
      if (engineStatus) {
        engineStatus.textContent = 'QR-Code lokal im Browser erzeugt (Fehlerkorrektur M, gestochen scharf als Vektor).';
      }
      return;
    }

    // Fallback if both CDN scripts are offline/blocked
    var img = document.createElement('img');
    img.alt = 'QR-Code für ' + safeUrl;
    img.src =
      'https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=12&data=' +
      encodeURIComponent(safeUrl);
    img.onerror = function () {
      qrBox.innerHTML =
        '<div style="font-size:0.75rem;color:#525B6E;padding:8px;">QR-Code benötigt eine aktive Internetverbindung zum Laden der QR-Bibliothek.</div>';
    };
    qrBox.appendChild(img);
    if (engineStatus) {
      engineStatus.textContent = 'Fallback aktiv: QR-Code wird über api.qrserver.com geladen (da CDN-Skript nicht verfügbar war).';
    }
  }

  function updateCardPreview() {
    previewRecipient.textContent = inputRecipient.value.trim() || 'Alles Gute zum Geburtstag!';
    previewMessage.textContent = inputMessage.value;
    previewSender.textContent = inputSender.value.trim() || '';

    var isFoldable = inputFormat.value === 'foldable';
    cardSheet.classList.toggle('format-foldable', isFoldable);

    updateHostingBanner(inputUrl.value.trim());
    renderQrCode(inputUrl.value);
    saveConfig();
  }

  function downloadQrPng() {
    var safeUrl = (inputUrl.value || '').trim() || 'https://dein-berlin-trip.netlify.app/';
    var qr = buildQrInstance(safeUrl);

    if (!qr) {
      // Fallback: open external PNG URL if local library unavailable
      var fallbackUrl =
        'https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&margin=24&format=png&data=' +
        encodeURIComponent(safeUrl);
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
      showToast('QR-Code-PNG im neuen Tab geöffnet.');
      return;
    }

    var count = qr.getModuleCount();
    var size = 1000;
    var quietModules = 4;
    var totalModules = count + quietModules * 2;
    var cellSize = Math.floor(size / totalModules);
    var actualDrawSize = cellSize * totalModules;
    var offset = Math.floor((size - actualDrawSize) / 2);

    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#131826';
    for (var row = 0; row < count; row++) {
      for (var col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect(
            offset + (col + quietModules) * cellSize,
            offset + (row + quietModules) * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }

    var link = document.createElement('a');
    link.download = 'berlin-ifa-2027-qr-code.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('QR-Code als PNG (1000×1000 px) heruntergeladen!');
  }

  function init() {
    var saved = loadSavedConfig();
    var defaultUrl = detectDefaultUrl();

    if (saved) {
      inputUrl.value = saved.url || defaultUrl;
      if (typeof saved.recipient === 'string') inputRecipient.value = saved.recipient;
      if (typeof saved.message === 'string') inputMessage.value = saved.message;
      if (typeof saved.sender === 'string') inputSender.value = saved.sender;
      if (saved.format === 'postcard' || saved.format === 'foldable') {
        inputFormat.value = saved.format;
      }
    } else {
      inputUrl.value = defaultUrl;
    }

    // If page is now hosted over http(s) and saved URL was still placeholder, upgrade it
    if (
      (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
      inputUrl.value.indexOf('dein-berlin-trip.netlify.app') !== -1
    ) {
      inputUrl.value = defaultUrl;
    }

    [inputUrl, inputRecipient, inputMessage, inputSender].forEach(function (el) {
      el.addEventListener('input', updateCardPreview);
    });
    inputFormat.addEventListener('change', updateCardPreview);

    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', downloadQrPng);
    }

    updateCardPreview();
  }

  init();
})();
