(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');

  function apply(theme) {
    var dark = theme === 'dark';
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;

    if (btn) {
      var label = dark ? 'Switch to light theme' : 'Switch to dark theme';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', String(dark));
    }

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0b120e' : '#f2f5f1');
  }

  var current = root.dataset.theme === 'dark' ? 'dark' : 'light';
  apply(current);

  if (btn) {
    btn.addEventListener('click', function () {
      current = current === 'dark' ? 'light' : 'dark';
      apply(current);
      try { localStorage.setItem('hds-theme', current); } catch (e) {}
    });
  }
})();
