(function () {
  'use strict';

  var counter = document.querySelector('[data-page-views]');
  if (!counter || !/^https?:$/.test(location.protocol) || navigator.onLine === false) return;
  if (typeof fetch !== 'function' || typeof AbortController !== 'function') return;

  // Derive the page ID from the URL, so copied templates need no manual ID.
  var filename;
  try {
    filename = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  } catch (error) {
    return;
  }
  var match = /^([a-zA-Z0-9][a-zA-Z0-9_-]{0,127})\.html$/.exec(filename);
  if (!match) return;
  var page = counter.getAttribute('data-page-views') || match[1];
  var endpoint = new URL('../counter.php', document.currentScript.src);

  var controller = new AbortController();
  var timeout = setTimeout(function () { controller.abort(); }, 4000);

  fetch(endpoint, {
    method: 'POST',
    mode: 'same-origin',
    credentials: 'omit',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json'
    },
    body: 'page=' + encodeURIComponent(page),
    signal: controller.signal
  })
    .then(function (response) {
      if (!response.ok) throw new Error('Counter unavailable');
      return response.json();
    })
    .then(function (data) {
      if (data.page !== page || !Number.isSafeInteger(data.views) || data.views < 0) return;
      counter.textContent = 'Views: ' + data.views.toLocaleString('en-US');
      counter.hidden = false;
    })
    .catch(function () {
      // Offline, a static preview, or unavailable PHP must not affect the page.
    })
    .finally(function () { clearTimeout(timeout); });
}());
