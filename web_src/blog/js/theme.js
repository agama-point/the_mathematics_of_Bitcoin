(function () {
  'use strict';
  var theme = 'dark';
  try { if (localStorage.getItem('agama-blog-theme') === 'light') theme = 'light'; } catch (e) {}
  document.documentElement.dataset.theme = theme;
  document.addEventListener('DOMContentLoaded', function () {
    var button = document.querySelector('.theme-toggle');
    if (!button) return;
    function update() {
      var light = document.documentElement.dataset.theme === 'light';
      button.textContent = light ? '☾ Dark' : '☀ Light';
      button.setAttribute('aria-label', 'Switch to ' + (light ? 'dark' : 'light') + ' mode');
      button.setAttribute('aria-pressed', String(light));
    }
    button.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('agama-blog-theme', next); } catch (e) {}
      update();
    });
    update();
  });
}());
