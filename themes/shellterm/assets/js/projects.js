(function () {
  var files = document.querySelector('.pr-files');
  if (!files) return;

  /* Split / unified diff view */
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-view-btn]'));
  function setView(view, persist) {
    files.setAttribute('data-view', view);
    buttons.forEach(function (b) {
      var on = b.getAttribute('data-view-btn') === view;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (persist) { try { localStorage.setItem('projectsView', view); } catch (e) {} }
  }
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () { setView(btn.getAttribute('data-view-btn'), true); });
  });
  try {
    var saved = localStorage.getItem('projectsView');
    if ((saved === 'split' || saved === 'unified') && saved !== files.getAttribute('data-view')) setView(saved, false);
  } catch (e) {}

  /* Notes & stack stay open on desktop; on phones they collapse behind a summary row. */
  var moreEls = Array.prototype.slice.call(document.querySelectorAll('.hunk-more'));
  var mobileMq = window.matchMedia('(max-width: 720px)');
  function syncMore() {
    moreEls.forEach(function (d) { d.open = !mobileMq.matches; });
  }
  syncMore();
  if (mobileMq.addEventListener) mobileMq.addEventListener('change', syncMore);
  else if (mobileMq.addListener) mobileMq.addListener(syncMore);

  /* Highlight the current file in the rail */
  var links = {};
  var list = document.querySelectorAll('[data-rail]');
  Array.prototype.forEach.call(list, function (a) { links[a.getAttribute('data-rail')] = a; });
  var hunks = Array.prototype.slice.call(document.querySelectorAll('.pr-files .hunk[id]'));
  var nav = document.querySelector('.pr-files-nav');
  if (!hunks.length) return;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function centerPill(link) {
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) return;
    var left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    if (nav.scrollTo) nav.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  var lastSlug = null;
  function activate(slug) {
    if (slug === lastSlug) return;
    lastSlug = slug;
    Object.keys(links).forEach(function (k) {
      var on = k === slug;
      links[k].classList.toggle('is-active', on);
      if (on) {
        links[k].setAttribute('aria-current', 'location');
        centerPill(links[k]);
      } else {
        links[k].removeAttribute('aria-current');
      }
    });
    hunks.forEach(function (h) {
      h.classList.toggle('is-focus', h.id === 'file-' + slug);
    });
  }

  function spy() {
    ticking = false;
    var line = window.innerHeight * 0.38;
    var current = hunks[0];
    for (var i = 0; i < hunks.length; i++) {
      if (hunks[i].getBoundingClientRect().top <= line) current = hunks[i];
    }
    activate(current.id.replace(/^file-/, ''));
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(spy);
    }
  }, { passive: true });
  window.addEventListener('resize', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(spy);
    }
  });
  /* A click moves to the anchor before the scroll handler fires; sync right away. */
  Array.prototype.forEach.call(list, function (a) {
    a.addEventListener('click', function () {
      lastSlug = null;
      var slug = a.getAttribute('data-rail');
      activate(slug);
    });
  });
  /* Touching or keyboard-focusing a card makes it the clear, selected one. */
  hunks.forEach(function (h) {
    var slug = h.id.replace(/^file-/, '');
    function focusCard() { if (lastSlug !== slug) activate(slug); }
    h.addEventListener('pointerdown', focusCard);
    h.addEventListener('focusin', focusCard);
  });
  spy();
  files.classList.add('has-focus');
})();
