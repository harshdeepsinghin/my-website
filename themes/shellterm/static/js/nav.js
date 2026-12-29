(function () {
  var details = document.getElementById('mobile-nav');
  if (!details) return;

  /* Close the sheet when tapping outside or pressing Escape. Native <details> handles the toggle. */
  document.addEventListener('click', function (e) {
    if (details.open && !details.contains(e.target)) details.open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && details.open) {
      details.open = false;
      var summary = details.querySelector('summary');
      if (summary) summary.focus();
    }
  });

  /* The sheet only exists on small screens; close it when returning to the desktop nav. */
  var desktop = window.matchMedia('(min-width: 721px)');
  function sync() { if (desktop.matches) details.open = false; }
  if (desktop.addEventListener) desktop.addEventListener('change', sync);
  else if (desktop.addListener) desktop.addListener(sync);
})();
