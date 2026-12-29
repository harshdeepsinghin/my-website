(function () {
  var files = document.querySelector('.pr-files');
  if (!files) return;
  document.documentElement.classList.add('pr-guided');

  /* Split diff is the only view. */
  files.setAttribute('data-view', 'split');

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
  var rail = document.querySelector('.pr-rail');
  var layout = document.querySelector('.pr-layout');
  if (!hunks.length) return;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrowMq = window.matchMedia('(max-width: 980px)');
  var currentEls = Array.prototype.slice.call(document.querySelectorAll('[data-pr-current]'));
  var barEl = document.querySelector('[data-pr-bar]');
  var total = hunks.length;
  var lastSlug = null;
  var ticking = false;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function slugOf(h) { return h.id.replace(/^file-/, ''); }
  function vhNow() { return window.innerHeight || document.documentElement.clientHeight; }
  function yNow() {
    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }
  /* Layout top, ignoring the reveal translateY so snaps land on the real card edge. */
  function layoutTop(h) {
    var top = h.getBoundingClientRect().top;
    var t = window.getComputedStyle(h).transform;
    if (t && t !== 'none') {
      var m = t.match(/^matrix\(([^)]+)\)$/);
      if (m) {
        var ty = parseFloat(m[1].split(',')[5]);
        if (!isNaN(ty)) top -= ty;
      }
    }
    return top;
  }

  /* On narrow screens the sticky rail sits under the header; on desktop it floats at the side. */
  function visibleTop() {
    if (!narrowMq.matches || !rail) return 0;
    var t = parseFloat(window.getComputedStyle(rail).top);
    return (isNaN(t) ? 57 : t) + rail.offsetHeight;
  }
  function centerLine() {
    return (visibleTop() + vhNow()) / 2;
  }
  function targetFor(h) {
    var vh = vhNow();
    var maxY = Math.max(0, document.documentElement.scrollHeight - vh);
    var want = yNow() + layoutTop(h) + h.offsetHeight / 2 - centerLine();
    return Math.max(0, Math.min(maxY, want));
  }
  /* Keep the desktop TOC centred in the viewport, level with the focused card. */
  function layoutRail() {
    if (!rail || !layout) return;
    if (narrowMq.matches) {
      layout.style.removeProperty('--pr-rail-top');
      return;
    }
    var top = Math.max(88, (vhNow() - rail.offsetHeight) / 2);
    layout.style.setProperty('--pr-rail-top', top.toFixed(1) + 'px');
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
    if (barEl) barEl.style.width = (((idx + 1) / total) * 100).toFixed(2) + '%';
    syncRailFade();
  }

  /* Which card owns the vertical centre of the usable viewport? */
  function spy() {
    ticking = false;
    var line = centerLine();
    var current = null;
    var bestDist = Infinity;
    for (var i = 0; i < hunks.length; i++) {
      var h = hunks[i];
      var top = layoutTop(h);
      var bottom = top + h.offsetHeight;
      if (top <= line && bottom >= line) { current = h; break; }
      var d = Math.abs((top + bottom) / 2 - line);
      if (d < bestDist) { bestDist = d; current = h; }
    }
    activate(slugOf(current || hunks[0]));
  }

  /* Scroll settling: after the user stops, glide the nearest card to the vertical centre. */
  var guideTimer = 0;
  var frame = 0;
  var guiding = false;
  var suppressUntil = 0;
  var readyAt = Date.now() + 420;

  function cancelAnim() {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    guiding = false;
  }
  function jumpTo(y) {
    try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, y); }
  }
  function animateTo(y, duration, mode) {
    cancelAnim();
    var startY = yNow();
    var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    y = Math.max(0, Math.min(maxY, y));
    var delta = y - startY;
    if (Math.abs(delta) < 1) return;
    if (reduceMotion) { jumpTo(y); suppressUntil = Date.now() + 140; return; }
    var jump = mode === 'jump';
    var dur = duration || (jump
      ? Math.max(240, Math.min(340, 190 + Math.abs(delta) * 0.09))
      : Math.max(170, Math.min(280, 150 + Math.sqrt(Math.abs(delta)) * 6.5)));
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    guiding = true;
    function step(now) {
      var p = Math.min(1, (now - start) / dur);
      var e = jump
        ? (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
        : 1 - Math.pow(1 - p, 3);
      jumpTo(startY + delta * e);
      if (p < 1) {
        frame = requestAnimationFrame(step);
      } else {
        frame = 0;
        guiding = false;
        suppressUntil = Date.now() + 160;
      }
    }
    frame = requestAnimationFrame(step);
  }

  function settlePoint() {
    var vh = vhNow();
    var y = yNow();
    var maxY = Math.max(0, document.documentElement.scrollHeight - vh);
    var room = vh - visibleTop();
    if (y < 6 || y >= maxY - 4) return null;
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < hunks.length; i++) {
      var h = hunks[i];
      /* Tall cards (e.g. opened details) keep normal free scrolling. */
      if (h.offsetHeight > room - 16) continue;
      var target = targetFor(h);
      var dist = Math.abs(target - y);
      if (dist < bestDist) { bestDist = dist; best = { h: h, y: target }; }
    }
    if (!best) return null;
    return { slug: slugOf(best.h), y: best.y, dist: bestDist, vh: vh };
  }

  function settle() {
    if (guiding || reduceMotion) return;
    if (Date.now() < suppressUntil || Date.now() < readyAt) return;
    var ae = document.activeElement;
    if (ae && ae !== document.body && ae.closest &&
        ae.closest('.hunk a, .hunk summary, .hunk button, .hunk details') &&
        ae.matches && ae.matches(':focus-visible')) return;
    var p = settlePoint();
    if (!p) return;
    /* Between two cards the nearest one is always inside this band; at the hero or end it is not. */
    if (p.dist > Math.max(260, p.vh * 0.42)) return;
    /* Leave the hero alone until the first card is almost in the focus zone. */
    if (p.slug === slugOf(hunks[0]) && yNow() < p.y - 90) return;
    activate(p.slug);
    if (p.dist > 1.5) animateTo(p.y);
  }

  function schedule() {
    if (guiding) return;
    clearTimeout(guideTimer);
    guideTimer = setTimeout(settle, 90);
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(spy);
    }
    schedule();
  }, { passive: true });

  if ('onscrollend' in window) {
    window.addEventListener('scrollend', function () {
      if (guiding || reduceMotion) return;
      clearTimeout(guideTimer);
      settle();
    }, { passive: true });
  }

  /* Any fresh user input takes control back immediately. */
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (name) {
    window.addEventListener(name, function () {
      if (guiding) cancelAnim();
      clearTimeout(guideTimer);
      suppressUntil = 0;
    }, { passive: true });
  });

  /* Rail clicks use a controlled glide and keep the hash in sync. */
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
      var y = targetFor(h);
      if (history.pushState) history.pushState(null, '', '#file-' + slug);
      animateTo(y, 0, 'jump');
      suppressUntil = Date.now() + 430;
    });
  });

  /* Touching or keyboard-focusing a card makes it the clear, selected one. */
  hunks.forEach(function (h) {
    var slug = slugOf(h);
    h.addEventListener('pointerdown', function () { if (lastSlug !== slug) activate(slug); });
    h.addEventListener('focusin', function () {
      if (lastSlug !== slug) activate(slug);
      clearTimeout(guideTimer);
      suppressUntil = Date.now() + 420;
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
    layoutRail();
    syncRailFade();
    spy();
  });

  layoutRail();
  spy();
  syncRailFade();
  files.classList.add('has-focus');
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { layoutRail(); spy(); });
  }
})();
