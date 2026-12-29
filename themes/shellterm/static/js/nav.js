(function () {
  var details = document.getElementById('mobile-nav');
  if (!details) return;

  function syncLock() {
    document.documentElement.classList.toggle('nav-open', details.open);
  }
  function close(focusToggle) {
    if (!details.open) return;
    details.open = false;
    syncLock();
    if (focusToggle) {
      var summary = details.querySelector('summary');
      if (summary) summary.focus();
    }
  }

  details.addEventListener('toggle', syncLock);

  /* Close the sheet when tapping outside, pressing Escape, or following a link. */
  document.addEventListener('click', function (e) {
    if (details.open && !details.contains(e.target)) close(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && details.open) close(true);
  });
  details.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { close(false); });
  });

  /* The sheet only exists on small screens; close it when returning to the desktop nav. */
  var desktop = window.matchMedia('(min-width: 721px)');
  function sync() { if (desktop.matches) close(false); }
  if (desktop.addEventListener) desktop.addEventListener('change', sync);
  else if (desktop.addListener) desktop.addListener(sync);
  syncLock();
})();
