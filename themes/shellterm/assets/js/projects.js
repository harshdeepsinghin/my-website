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

  /* Guided scroll + rail focus */
  var links = {};
  var list = Array.prototype.slice.call(document.querySelectorAll('[data-rail]'));
  list.forEach(function (a) { links[a.getAttribute('data-rail')] = a; });
  var hunks = Array.prototype.slice.call(document.querySelectorAll('.pr-files .hunk[id]'));
  var nav = document.querySelector('.pr-files-nav');
  if (!hunks.length) return;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrowMq = window.matchMedia('(max-width: 980px)');
  var currentEls = Array.prototype.slice.call(document.querySelectorAll('[data-pr-current]'));
  var lastSlug = null;
  var ticking = false;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function slugOf(h) { return h.id.replace(/^file-/, ''); }
  function focusOffset() {
    var n = parseFloat(window.getComputedStyle(hunks[0]).scrollMarginTop);
    return (!isNaN(n) && n > 0) ? n : (narrowMq.matches ? 118 : 88);
  }
  function yNow() {
    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }

  function syncRailFade() {
    if (!nav) return;
    var max = nav.scrollWidth - nav.clientWidth;
    var overflowing = max > 2;
    nav.classList.toggle('can-left', overflowing && nav.scrollLeft > 2);
    nav.classList.toggle('can-right', overflowing && nav.scrollLeft < max - 2);
  }

  function centerPill(link) {
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) return;
    var left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    if (nav.scrollTo) nav.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function activate(slug) {
    if (slug === lastSlug) return;
    var idx = -1;
    hunks.forEach(function (h, i) { if (slugOf(h) === slug) idx = i; });
    if (idx < 0) return;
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
    hunks.forEach(function (h, i) {
      h.classList.toggle('is-focus', i === idx);
    });
    currentEls.forEach(function (el) { el.textContent = pad2(idx + 1); });
    syncRailFade();
  }

  /* Which card owns the fixed focus line under the header / rail? */
  function spy() {
    ticking = false;
    var off = focusOffset();
    var line = off + Math.min(140, (window.innerHeight || 0) * 0.16);
    var current = hunks[0];
    for (var i = 0; i < hunks.length; i++) {
      if (hunks[i].getBoundingClientRect().top <= line) current = hunks[i];
    }
    activate(slugOf(current));
  }

  /* Scroll settling: after the user stops, glide the nearest card to the focus line. */
  var guideTimer = 0;
  var frame = 0;
  var guiding = false;
  var suppressUntil = 0;
  var readyAt = Date.now() + 700;

  function cancelAnim() {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    guiding = false;
  }
  function jumpTo(y) {
    try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, y); }
  }
  function animateTo(y, duration) {
    cancelAnim();
    var startY = yNow();
    var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    y = Math.max(0, Math.min(maxY, y));
    var delta = y - startY;
    if (Math.abs(delta) < 2) return;
    if (reduceMotion) { jumpTo(y); return; }
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    guiding = true;
    function step(now) {
      var p = Math.min(1, (now - start) / duration);
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      jumpTo(startY + delta * e);
      if (p < 1) {
        frame = requestAnimationFrame(step);
      } else {
        frame = 0;
        guiding = false;
        suppressUntil = Date.now() + 100;
      }
    }
    frame = requestAnimationFrame(step);
  }

  function settlePoint() {
    var off = focusOffset();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var y = yNow();
    var maxY = document.documentElement.scrollHeight - vh;
    if (y < 6 || y >= maxY - 4) return null;
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < hunks.length; i++) {
      var h = hunks[i];
      /* Tall cards (e.g. opened details) keep normal free scrolling. */
      if (h.offsetHeight > vh - off - 10) continue;
      var rect = h.getBoundingClientRect();
      var target = Math.max(0, Math.min(maxY, y + rect.top - off));
      var dist = Math.abs(rect.top - off);
      if (dist < bestDist) { bestDist = dist; best = { h: h, y: target }; }
    }
    if (!best) return null;
    return { slug: slugOf(best.h), y: best.y, dist: bestDist, vh: vh };
  }

  function settle() {
    if (guiding || reduceMotion) return;
    if (Date.now() < suppressUntil || Date.now() < readyAt) return;
    var ae = document.activeElement;
    if (ae && ae !== document.body && ae.closest && ae.closest('.hunk a, .hunk summary, .hunk button, .hunk details')) return;
    var p = settlePoint();
    if (!p) return;
    if (p.dist > Math.max(120, p.vh * 0.25)) return;
    activate(p.slug);
    if (p.dist > 4) animateTo(p.y, 380);
  }

  function schedule() {
    if (guiding) return;
    clearTimeout(guideTimer);
    guideTimer = setTimeout(settle, 140);
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(spy);
    }
    schedule();
  }, { passive: true });

  /* Any fresh user input takes control back immediately. */
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (name) {
    window.addEventListener(name, function () {
      if (guiding) cancelAnim();
      clearTimeout(guideTimer);
      suppressUntil = 0;
    }, { passive: true });
  });

  /* Rail clicks use the same guided glide and keep the hash in sync. */
  list.forEach(function (a) {
    a.addEventListener('click', function (ev) {
      if (ev.defaultPrevented || ev.button > 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var slug = a.getAttribute('data-rail');
      var h = null;
      hunks.forEach(function (x) { if (slugOf(x) === slug) h = x; });
      if (!h) return;
      ev.preventDefault();
      cancelAnim();
      clearTimeout(guideTimer);
      activate(slug);
      var y = h.getBoundingClientRect().top + yNow() - focusOffset();
      if (history.pushState) history.pushState(null, '', '#file-' + slug);
      animateTo(y, 430);
      suppressUntil = Date.now() + 650;
    });
  });

  /* Touching or keyboard-focusing a card makes it the clear, selected one. */
  hunks.forEach(function (h) {
    var slug = slugOf(h);
    h.addEventListener('pointerdown', function () { if (lastSlug !== slug) activate(slug); });
    h.addEventListener('focusin', function () {
      if (lastSlug !== slug) activate(slug);
      clearTimeout(guideTimer);
      suppressUntil = Date.now() + 500;
    });
  });

  if (nav) {
    var railRaf = 0;
    nav.addEventListener('scroll', function () {
      if (railRaf) return;
      railRaf = requestAnimationFrame(function () { railRaf = 0; syncRailFade(); });
    }, { passive: true });
  }
  window.addEventListener('resize', function () {
    syncRailFade();
    spy();
  });

  spy();
  syncRailFade();
  files.classList.add('has-focus');
})();
