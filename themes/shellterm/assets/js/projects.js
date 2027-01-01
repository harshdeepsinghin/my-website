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
  var railTouching = false;
  var railUserActive = false;
  var railSettleTimer = 0;
  var railProgrammatic = false;
  var navProgrammaticTimer = 0;
  var railAnchors = null;
  var railCell = 138;
  var railIndex = null;
  var railGestureStartX = null;
  var railGestureStartY = null;
  var railIgnoreScroll = false;
  var railIgnoreTimer = 0;
  var pageRailActive = false;
  var pageRailTimer = 0;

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

  function railCenterX(link) {
    var nr = nav.getBoundingClientRect();
    var lr = link.getBoundingClientRect();
    return (lr.left - nr.left) + nav.scrollLeft + link.offsetWidth / 2;
  }

  function centerPill(link) {
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) return;
    if (railTouching || railUserActive) return;
    var left = railCenterX(link) - nav.clientWidth / 2;
    left = Math.max(0, Math.min(nav.scrollWidth - nav.clientWidth, left));
    if (Math.abs(left - nav.scrollLeft) < 1) return;
    railProgrammatic = true;
    clearTimeout(navProgrammaticTimer);
    navProgrammaticTimer = setTimeout(function () { railProgrammatic = false; }, reduceMotion ? 160 : 850);
    if (nav.scrollTo) nav.scrollTo({ left: left, behavior: reduceMotion ? 'auto' : 'smooth' });
    else nav.scrollLeft = left;
  }

  function activate(slug, opts) {
    if (slug === lastSlug) return;
    var idx = -1;
    hunks.forEach(function (h, i) { if (slugOf(h) === slug) idx = i; });
    if (idx < 0) return;
    lastSlug = slug;
    var fromRail = !!(opts && opts.fromRail);
    Object.keys(links).forEach(function (k) {
      var on = k === slug;
      links[k].classList.toggle('is-active', on);
      if (on) {
        links[k].setAttribute('aria-current', 'location');
        if (!fromRail && !narrowMq.matches) centerPill(links[k]);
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
    if (guiding || railUserActive) return;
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
  var pageTouchActive = false;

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
    var jump = mode === 'jump';
    var dur = duration || (jump
      ? Math.max(280, Math.min(420, 230 + Math.abs(delta) * 0.12))
      : Math.max(260, Math.min(440, 230 + Math.sqrt(Math.abs(delta)) * 12)));
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    guiding = true;
    function step(now) {
      var p = Math.min(1, (now - start) / dur);
      /* Ease in and out for settling so snapping starts from rest and lands
         softly instead of lurching off on the first frame. */
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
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
    if (guiding || railUserActive || railTouching || pageTouchActive) return;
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
    if (guiding || railUserActive || pageTouchActive) return;
    clearTimeout(guideTimer);
    guideTimer = setTimeout(settle, 70);
  }

  /* Never snap while a finger is still resting on the page; wait until release. */
  window.addEventListener('touchstart', function () {
    pageTouchActive = true;
    clearTimeout(guideTimer);
  }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (name) {
    window.addEventListener(name, function () {
      pageTouchActive = false;
      clearTimeout(guideTimer);
      guideTimer = setTimeout(settle, 70);
    }, { passive: true });
  });

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        spy();
        if (narrowMq.matches) pageDriveRail();
      });
    }
    schedule();
  }, { passive: true });

  if ('onscrollend' in window) {
    window.addEventListener('scrollend', function () {
      if (guiding) return;
      clearTimeout(guideTimer);
      settle();
    }, { passive: true });
  }

  function stepCard(dir) {
    if (!hunks.length) return false;
    var idx = -1;
    for (var i = 0; i < hunks.length; i++) {
      if (slugOf(hunks[i]) === lastSlug) { idx = i; break; }
    }
    if (idx < 0) idx = 0;
    var next = idx + dir;
    if (next < 0 || next >= hunks.length) return false;
    var h = hunks[next];
    var slug = slugOf(h);
    abortRailFollow();
    clearTimeout(guideTimer);
    clearTimeout(railSettleTimer);
    railSettleTimer = 0;
    cancelAnim();
    activate(slug, narrowMq.matches ? { fromRail: true } : undefined);
    if (history.replaceState) history.replaceState(null, '', '#file-' + slug);
    animateTo(targetFor(h), 0, 'jump');
    if (narrowMq.matches) pageDriveRail();
    suppressUntil = Date.now() + 520;
    return true;
  }

  /* Up/down keys walk through project cards on the projects page. */
  window.addEventListener('keydown', function (ev) {
    if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    var t = ev.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    ev.preventDefault();
    stepCard(ev.key === 'ArrowDown' ? 1 : -1);
  });

  function abortRailFollow() {
    clearTimeout(railSettleTimer);
    railSettleTimer = 0;
    if (railUserActive) {
      /* A fresh vertical gesture won over the rail: let any leftover rail
         momentum finish without pulling the page along with it. */
      railIgnoreScroll = true;
      clearTimeout(railIgnoreTimer);
      railIgnoreTimer = setTimeout(function () { railIgnoreScroll = false; }, 260);
    }
    railUserActive = false;
    railTouching = false;
    railIndex = null;
    railGestureStartX = null;
    railGestureStartY = null;
    if (barEl) barEl.style.removeProperty('transition');
  }

  /* Any fresh user input outside the rail takes control back immediately. */
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (name) {
    window.addEventListener(name, function (ev) {
      /* Arrow keys are owned by the card stepper, which begins its own glide. */
      if (name === 'keydown' && ev && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) return;
      var inRail = nav && ev && ev.target && nav.contains && nav.contains(ev.target);
      if (name === 'wheel' && inRail && ev && Math.abs(ev.deltaX) <= Math.abs(ev.deltaY) && !ev.shiftKey) {
        inRail = false;
      }
      if (!inRail) abortRailFollow();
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
      railTouching = false;
      railUserActive = false;
      railProgrammatic = false;
      clearTimeout(navProgrammaticTimer);
      railIndex = null;
      railGestureStartX = null;
      railGestureStartY = null;
      clearTimeout(railSettleTimer);
      railSettleTimer = 0;
      if (barEl) barEl.style.removeProperty('transition');
      cancelAnim();
      clearTimeout(guideTimer);
      activate(slug, narrowMq.matches ? { fromRail: true } : undefined);
      var y = targetFor(h);
      if (history.pushState) history.pushState(null, '', '#file-' + slug);
      animateTo(y, 0, 'jump');
      if (narrowMq.matches) pageDriveRail();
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

  function centeredRailSlug() {
    if (!nav) return null;
    var nr = nav.getBoundingClientRect();
    var center = nav.scrollLeft + nav.clientWidth / 2;
    var best = null;
    var bestDist = Infinity;
    list.forEach(function (a) {
      var ar = a.getBoundingClientRect();
      var c = (ar.left - nr.left) + nav.scrollLeft + a.offsetWidth / 2;
      var d = Math.abs(c - center);
      if (d < bestDist) { bestDist = d; best = a; }
    });
    return best ? best.getAttribute('data-rail') : null;
  }

  function hunkForSlug(slug) {
    for (var i = 0; i < hunks.length; i++) {
      if (slugOf(hunks[i]) === slug) return hunks[i];
    }
    return null;
  }

  function buildRailAnchors() {
    if (!narrowMq.matches || !nav || !list.length) return null;
    var nr = nav.getBoundingClientRect();
    var maxX = Math.max(0, nav.scrollWidth - nav.clientWidth);
    var anchors = [];
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      var h = hunkForSlug(a.getAttribute('data-rail'));
      if (!h) return null;
      var ar = a.getBoundingClientRect();
      var center = (ar.left - nr.left) + nav.scrollLeft + a.offsetWidth / 2;
      var x = Math.max(0, Math.min(maxX, center - nav.clientWidth / 2));
      anchors.push({ x: x, y: targetFor(h), slug: a.getAttribute('data-rail') });
    }
    railAnchors = anchors;
    if (anchors.length > 1) railCell = Math.abs(anchors[1].x - anchors[0].x) || 138;
    return anchors;
  }

  function invalidateRailAnchors() { railAnchors = null; }

  function mapRailX(anchors, x) {
    var n = anchors.length;
    if (x <= anchors[0].x) return { pos: 0, y: anchors[0].y };
    if (x >= anchors[n - 1].x) return { pos: n - 1, y: anchors[n - 1].y };
    for (var i = 0; i < n - 1; i++) {
      if (x >= anchors[i].x && x <= anchors[i + 1].x) {
        var span = anchors[i + 1].x - anchors[i].x;
        var frac = span > 0 ? (x - anchors[i].x) / span : 0;
        return { pos: i + frac, y: anchors[i].y + (anchors[i + 1].y - anchors[i].y) * frac };
      }
    }
    return { pos: n - 1, y: anchors[n - 1].y };
  }

  function mapRailY(anchors, y) {
    var n = anchors.length;
    if (y <= anchors[0].y) return { pos: 0, x: anchors[0].x };
    if (y >= anchors[n - 1].y) return { pos: n - 1, x: anchors[n - 1].x };
    for (var i = 0; i < n - 1; i++) {
      var y0 = anchors[i].y, y1 = anchors[i + 1].y;
      if (y >= y0 && y <= y1) {
        var span = y1 - y0;
        var frac = span > 0 ? (y - y0) / span : 0;
        return {
          pos: i + frac,
          x: anchors[i].x + (anchors[i + 1].x - anchors[i].x) * frac
        };
      }
    }
    return { pos: n - 1, x: anchors[n - 1].x };
  }

  /* While the page scrolls vertically, the rail follows the same progress curve
     so both axes stay locked together in either direction. */
  function pageDriveRail() {
    if (!narrowMq.matches || !nav || !list.length || !hunks.length) return;
    if (railUserActive) return;
    var anchors = railAnchors || buildRailAnchors();
    if (!anchors || anchors.length < 2) return;
    if (!pageRailActive) {
      pageRailActive = true;
      nav.classList.add('rail-page-sync');
    }
    clearTimeout(pageRailTimer);
    pageRailTimer = setTimeout(releasePageRail, 240);
    railProgrammatic = false;
    clearTimeout(navProgrammaticTimer);
    var mapped = mapRailY(anchors, yNow());
    if (Math.abs(nav.scrollLeft - mapped.x) >= 0.5) {
      try { nav.scrollLeft = mapped.x; } catch (e) {}
    }
    if (barEl) {
      barEl.style.transition = 'none';
      barEl.style.width = (((mapped.pos + 1) / total) * 100).toFixed(2) + '%';
    }
    syncRailFade();
  }

  function releasePageRail() {
    pageRailTimer = 0;
    pageRailActive = false;
    if (barEl) barEl.style.removeProperty('transition');
  }

  function stopPageRail() {
    clearTimeout(pageRailTimer);
    pageRailTimer = 0;
    pageRailActive = false;
    if (nav) nav.classList.remove('rail-page-sync');
    if (barEl) barEl.style.removeProperty('transition');
  }

  /* While the user scrolls the rail horizontally, map rail progress continuously
     onto vertical scroll position instead of animating item-by-item jumps. */
  function railFollow() {
    if (!narrowMq.matches || !nav || !list.length || !hunks.length) return;
    var anchors = railAnchors || buildRailAnchors();
    if (!anchors || anchors.length < 2) return;

    var x = nav.scrollLeft;
    var mapped = mapRailX(anchors, x);
    var pos = mapped.pos;
    var y = mapped.y;

    /* Blend away any offset if a gesture starts while the page is resting mid-card. */
    if (railGestureStartX !== null && railCell > 0) {
      var startMapped = mapRailX(anchors, railGestureStartX).y;
      var offset = railGestureStartY - startMapped;
      if (offset) {
        var decay = Math.max(0, 1 - Math.abs(x - railGestureStartX) / railCell);
        if (decay > 0) y += offset * decay;
      }
    }

    var nearest = Math.round(pos);
    if (railIndex !== null && nearest !== railIndex && Math.abs(pos - railIndex) < 0.55) nearest = railIndex;
    railIndex = nearest;
    var slug = anchors[nearest].slug;
    if (slug && slug !== lastSlug) activate(slug, { fromRail: true });
    if (barEl) {
      barEl.style.transition = 'none';
      barEl.style.width = (((pos + 1) / total) * 100).toFixed(2) + '%';
    }
    cancelAnim();
    clearTimeout(guideTimer);
    if (Math.abs(y - yNow()) >= 0.5) jumpTo(y);
    suppressUntil = Date.now() + 430;
  }

  function railSettle() {
    railSettleTimer = 0;
    if (!narrowMq.matches || !railUserActive) return;
    var slug = centeredRailSlug();
    railUserActive = false;
    railTouching = false;
    railIndex = null;
    railGestureStartX = null;
    railGestureStartY = null;
    if (barEl) barEl.style.removeProperty('transition');
    if (!slug) return;
    var h = hunkForSlug(slug);
    if (!h) return;
    if (lastSlug !== slug) activate(slug, { fromRail: true });
    cancelAnim();
    clearTimeout(guideTimer);
    if (history.replaceState) history.replaceState(null, '', '#file-' + slug);
    var targetY = targetFor(h);
    if (Math.abs(targetY - yNow()) > 1) animateTo(targetY);
    suppressUntil = Date.now() + 430;
  }

  if (nav) {
    var railRaf = 0;
    function prepareRailStart() {
      stopPageRail();
      railProgrammatic = false;
      railIgnoreScroll = false;
      clearTimeout(navProgrammaticTimer);
      clearTimeout(railIgnoreTimer);
      railGestureStartX = nav.scrollLeft;
      railGestureStartY = yNow();
    }

    nav.addEventListener('scroll', function () {
      if (railRaf) return;
      railRaf = requestAnimationFrame(function () {
        railRaf = 0;
        syncRailFade();
        if (!narrowMq.matches) return;
        if (pageRailActive || (nav && nav.classList.contains('rail-page-sync'))) return;
        if (railProgrammatic || railIgnoreScroll) return;
        if (!railUserActive) {
          railUserActive = true;
          if (railGestureStartX === null) {
            railGestureStartX = nav.scrollLeft;
            railGestureStartY = yNow();
          }
          if (railIndex === null && lastSlug) {
            var anchors = railAnchors || buildRailAnchors();
            if (anchors) {
              for (var ai = 0; ai < anchors.length; ai++) {
                if (anchors[ai].slug === lastSlug) { railIndex = ai; break; }
              }
            }
          }
        }
        railFollow();
        clearTimeout(railSettleTimer);
        railSettleTimer = setTimeout(railSettle, 180);
      });
    }, { passive: true });

    ['pointerdown', 'touchstart'].forEach(function (name) {
      nav.addEventListener(name, function () {
        railTouching = true;
        prepareRailStart();
      }, { passive: true });
    });

    nav.addEventListener('wheel', function (ev) {
      if (!narrowMq.matches) return;
      if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) || ev.shiftKey) {
        prepareRailStart();
      }
    }, { passive: true });

    /* pointercancel fires when a touch turns into a native scroll; keep
       railTouching through the gesture and clear it on release anywhere. */
    function endRailTouch(ev) {
      if (ev && ev.type === 'pointercancel' && ev.pointerType === 'touch') return;
      railTouching = false;
    }
    ['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach(function (name) {
      window.addEventListener(name, endRailTouch, { passive: true });
    });

    if ('onscrollend' in window) {
      nav.addEventListener('scrollend', function () {
        syncRailFade();
        railIgnoreScroll = false;
        clearTimeout(railIgnoreTimer);
        if (railProgrammatic) {
          railProgrammatic = false;
          clearTimeout(navProgrammaticTimer);
          return;
        }
        if (!narrowMq.matches || !railUserActive) return;
        clearTimeout(railSettleTimer);
        railSettleTimer = setTimeout(railSettle, 20);
      }, { passive: true });
    }
  }
  window.addEventListener('resize', function () {
    invalidateRailAnchors();
    layoutRail();
    syncRailFade();
    spy();
    if (narrowMq.matches) pageDriveRail();
  });
  if (window.ResizeObserver && files) {
    new ResizeObserver(function () { invalidateRailAnchors(); }).observe(files);
  }
  document.addEventListener('toggle', function () { invalidateRailAnchors(); }, true);

  layoutRail();
  spy();
  if (narrowMq.matches) pageDriveRail();
  syncRailFade();
  files.classList.add('has-focus');
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      invalidateRailAnchors(); layoutRail(); spy();
      if (narrowMq.matches) pageDriveRail();
    });
  }
})();
