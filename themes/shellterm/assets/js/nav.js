(function () {
  var wrap = document.querySelector('[data-mobile-nav]');
  if (!wrap) return;
  var header = wrap.closest('.site-header') || document.querySelector('.site-header');
  var btn = wrap.querySelector('.mobile-nav-toggle');
  var panel = wrap.querySelector('.mobile-nav-panel');
  var main = document.getElementById('main');
  var footer = document.querySelector('.site-footer');
  var links = Array.prototype.slice.call(wrap.querySelectorAll('.mobile-nav-panel a'));
  var desktop = window.matchMedia('(min-width: 721px)');
  var open = false;

  function isOpen() { return open; }

  function setInert(on) {
    [main, footer].forEach(function (el) {
      if (!el) return;
      if (on) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
  }

  function focusables() {
    if (!header) return [];
    return Array.prototype.slice.call(
      header.querySelectorAll('a[href], button:not([disabled])')
    ).filter(function (el) {
      if (el === btn) return true;
      if (el.closest('.mobile-nav-panel')) return open;
      return el.getClientRects().length > 0;
    });
  }

  function apply() {
    wrap.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    setInert(open);
  }

  function openMenu() {
    if (open) return;
    open = true;
    apply();
  }

  function closeMenu(restoreFocus) {
    if (!open) return;
    open = false;
    apply();
    if (restoreFocus) btn.focus();
  }

  btn.addEventListener('click', function () {
    if (open) closeMenu(true);
    else openMenu();
  });

  links.forEach(function (a) {
    a.addEventListener('click', function () { closeMenu(false); });
  });

  /* Tap the empty part of the blurred sheet to dismiss it. */
  panel.addEventListener('click', function (e) {
    if (open && !e.target.closest('a')) closeMenu(true);
  });

  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
      return;
    }
    if (e.key !== 'Tab') return;
    var items = focusables();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !header.contains(active)) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last || !header.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  });

  function syncDesktop() {
    if (desktop.matches && isOpen()) closeMenu(false);
  }
  if (desktop.addEventListener) desktop.addEventListener('change', syncDesktop);
  else if (desktop.addListener) desktop.addListener(syncDesktop);

  apply();
})();
