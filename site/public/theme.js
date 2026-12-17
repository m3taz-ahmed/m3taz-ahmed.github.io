(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var stored = null;
  try {
    stored = localStorage.getItem('theme');
  } catch (e) {
    stored = null;
  }
  document.documentElement.setAttribute('data-theme', stored || 'dark');
})();
