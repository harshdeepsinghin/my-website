(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 9x9 pixel glyphs: crescent moon for light mode, sun for dark mode. */
  var MOON = [
    '..11111..',
    '.1111....',
    '.111.....',
    '111......',
    '111......',
    '111......',
    '.111.....',
    '.1111....',
    '..11111..'
  ];
  var SUN = [
    '....1....',
    '.1..1..1.',
    '..11111..',
    '..11111..',
    '111111111',
    '..11111..',
    '..11111..',
    '.1..1..1.',
    '....1....'
  ];

  function buildIcon() {
    if (!btn) return;
    var holder = btn.querySelector('.theme-pix');
    if (!holder) {
      holder = document.createElement('span');
      holder.className = 'theme-pix';
      holder.setAttribute('aria-hidden', 'true');
      btn.appendChild(holder);
    }
    holder.textContent = '';
    [['pix-moon', MOON], ['pix-sun', SUN]].forEach(function (entry) {
      var layer = document.createElement('span');
      layer.className = 'pix-layer ' + entry[0];
      for (var y = 0; y < 9; y++) {
        for (var x = 0; x < 9; x++) {
          var cell = document.createElement('i');
          if (entry[1][y].charAt(x) === '1') {
            cell.className = 'on';
            cell.style.setProperty('--d', ((x + y) * 9) + 'ms');
          }
          layer.appendChild(cell);
        }
      }
      holder.appendChild(layer);
    });
  }

  var iconTimer = 0;
  function pulseIcon() {
    if (!btn || (reduce && reduce.matches)) return;
    btn.classList.remove('is-pixing');
    void btn.offsetWidth;
    btn.classList.add('is-pixing');
    clearTimeout(iconTimer);
    iconTimer = setTimeout(function () { btn.classList.remove('is-pixing'); }, 700);
  }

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

    /* Let canvas-based art redraw in the new theme synchronously so View
       Transition snapshots and cloned overlays capture the new pixels. */
    try { document.dispatchEvent(new Event('hds-theme-sync')); } catch (e) {}
  }

  var maskSupport = false;
  try {
    var probe = document.createElement('div').style;
    maskSupport = ('maskImage' in probe) || ('webkitMaskImage' in probe);
    if (!maskSupport && window.CSS && CSS.supports) {
      maskSupport = !!(
        CSS.supports('mask-image', 'url("data:image/png;base64,iVBORw0KGgo=")') ||
        CSS.supports('-webkit-mask-image', 'url("data:image/png;base64,iVBORw0KGgo=")')
      );
    }
  } catch (e) {}

  function cbrt(x) {
    return Math.cbrt ? Math.cbrt(x) : Math.pow(x, 1 / 3);
  }
  /* Inverse of ease-in-out cubic: the share of flipped boxes eases in and out. */
  function easeInv(t) {
    return t < 0.5 ? cbrt(t / 4) : 1 - cbrt(2 * (1 - t)) / 2;
  }

  /* Final A20 pattern: pure random 20px tiles, each flipping its complete theme. */
  function buildPlan() {
    var w = window.innerWidth || root.clientWidth;
    var h = window.innerHeight || root.clientHeight;
    var tile = 20;
    var cols = Math.max(1, Math.ceil(w / tile));
    var rows = Math.max(1, Math.ceil(h / tile));
    var items = [];
    var i, x, y;
    for (y = 0; y < rows; y++) {
      for (x = 0; x < cols; x++) {
        items.push({ x: x, y: y, t: Math.random() });
      }
    }
    items.sort(function (a, b) { return a.t - b.t; });
    for (i = 0; i < items.length; i++) {
      items[i].t = easeInv(items.length > 1 ? i / (items.length - 1) : 1);
    }
    return { w: cols, h: rows, items: items };
  }

  var running = false;
  var DURATION = 240;
  var ua = navigator.userAgent || '';
  var chromium = /(?:Chrome|Chromium|CriOS|Edg|OPR|SamsungBrowser)\//.test(ua) && !/Firefox\//.test(ua);
  var mobileLike = !!(window.matchMedia && (
    window.matchMedia('(max-width: 980px)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  ));
  /* Keep View Transitions for desktop Chromium. Phones/tablets use the clone
     path, which keeps the real sticky header above the masked page. */
  var canVT = chromium && !mobileLike && typeof document.startViewTransition === 'function' && window.top === window.self;

  /* Update the mask only on the overlay / view-transition pseudo-element itself.
     Setting a CSS custom property on root or the clone would inherit through the
     whole page and force a full style recalc every frame. */
  function setOverlayMask(el, value) {
    el.style.setProperty('-webkit-mask-image', value);
    el.style.setProperty('mask-image', value);
  }
  /* The mask rule lives in a constructed stylesheet. A <style> element created from
     script is blocked by a strict style-src, a constructed sheet is not. */
  var vtSheet = null;
  var vtRule = null;
  function setVTMask(value) {
    if (!vtSheet) {
      try {
        vtSheet = new CSSStyleSheet();
        vtSheet.insertRule('::view-transition-new(root) { -webkit-mask-image: none; mask-image: none; }', 0);
        vtRule = vtSheet.cssRules[0];
        document.adoptedStyleSheets = document.adoptedStyleSheets.concat(vtSheet);
      } catch (e) { vtRule = null; }
    }
    if (vtRule) {
      vtRule.style.setProperty('-webkit-mask-image', value);
      vtRule.style.setProperty('mask-image', value);
    }
  }
  function clearVTMask() {
    if (vtRule) {
      vtRule.style.removeProperty('-webkit-mask-image');
      vtRule.style.removeProperty('mask-image');
    }
  }

  /* Preferred path on top-level Chromium: View Transition snapshots are static
     bitmaps, so masking the incoming snapshot is much lighter on the GPU than
     masking a full cloned DOM tree. */
  function pixelFlipVT(to) {
    if (!maskSupport || !canVT) return false;
    try {
      var plan = buildPlan();
      var mc = document.createElement('canvas');
      mc.width = plan.w;
      mc.height = plan.h;
      var mctx = mc.getContext('2d');
      mctx.fillStyle = '#fff';
      setVTMask('url("' + mc.toDataURL('image/png') + '")');
      root.style.setProperty('--px-dur', (DURATION + 20) + 'ms');

      var head = 0;
      var raf = 0;
      var done = false;
      running = true;

      function cleanup() {
        if (done) return;
        done = true;
        if (raf) cancelAnimationFrame(raf);
        clearVTMask();
        root.style.removeProperty('--px-dur');
        running = false;
      }

      var vt = document.startViewTransition(function () {
        current = to;
        apply(to);
        pulseIcon();
        try { localStorage.setItem('hds-theme', to); } catch (e) {}
      });

      vt.ready.then(function () {
        var start = (window.performance && performance.now) ? performance.now() : Date.now();
        function frame(now) {
          var p = Math.max(0, Math.min(1, (now - start) / DURATION));
          var moved = false;
          while (head < plan.items.length && plan.items[head].t <= p) {
            var it = plan.items[head];
            mctx.fillRect(it.x, it.y, 1, 1);
            head++;
            moved = true;
          }
          if (moved) setVTMask('url("' + mc.toDataURL('image/png') + '")');
          if (p < 1) raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
      }, function () { cleanup(); });

      vt.finished.then(cleanup, cleanup);
      return true;
    } catch (e) {
      try {
        clearVTMask();
        root.style.removeProperty('--px-dur');
      } catch (e2) {}
      running = false;
      return false;
    }
  }

  /* Fallback: mask a cloned page (used when View Transitions are unavailable
     or inside iframes). */
  function pixelFlip(to) {
    if (!maskSupport) return false;
    var overlay, mc, plan;
    try {
      plan = buildPlan();
      var scrollY = window.pageYOffset || root.scrollTop || 0;

      overlay = document.createElement('div');
      overlay.className = 'px-overlay';
      overlay.setAttribute('data-theme', 'dark');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.setAttribute('inert', '');

      var page = document.createElement('div');
      page.className = 'px-page';
      page.style.top = (-scrollY) + 'px';
      var children = document.body.children;
      for (var i = 0; i < children.length; i++) {
        var child = children[i];
        if (child.tagName === 'SCRIPT' || child.classList.contains('px-overlay')) continue;
        page.appendChild(child.cloneNode(true));
      }

      /* Keep a hidden header placeholder in flow, and show a separate cloned
         header pinned to the transition viewport so it pixelates correctly
         even when the page is scrolled or the browser mishandles sticky clones. */
      var overlayHeader = null;
      var pageHeader = page.querySelector('.site-header');
      if (pageHeader) {
        overlayHeader = pageHeader.cloneNode(true);
        pageHeader.style.visibility = 'hidden';
      }

      /* Keep painted canvases (the portrait) intact inside the clone. */
      try {
        var srcCanvases = document.body.querySelectorAll('canvas');
        var dstCanvases = page.querySelectorAll('canvas');
        for (var c = 0; c < srcCanvases.length && c < dstCanvases.length; c++) {
          /* The overlay always renders the dark theme, so redraw the canvas
             in dark rather than freezing the previous theme's bitmap. */
          if (window.__hdsPaintPortrait && window.__hdsPaintPortrait(dstCanvases[c], true)) continue;
          if (srcCanvases[c].width && dstCanvases[c].width) {
            dstCanvases[c].getContext('2d').drawImage(srcCanvases[c], 0, 0);
          }
        }
      } catch (e) {}

      /* A cloned iframe starts loading again (30 YouTube players on one post). The embed
         wrappers keep their size, so dropping the iframes does not move anything. */
      var frames = page.querySelectorAll('iframe');
      for (var fr = 0; fr < frames.length; fr++) frames[fr].remove();

      var focusables = page.querySelectorAll('a, button, input, select, textarea, [tabindex]');
      for (var f = 0; f < focusables.length; f++) focusables[f].setAttribute('tabindex', '-1');

      overlay.appendChild(page);
      if (overlayHeader) overlay.appendChild(overlayHeader);

      var overlayDark = to === 'dark';
      mc = document.createElement('canvas');
      mc.width = plan.w;
      mc.height = plan.h;
      var mctx = mc.getContext('2d');
      mctx.fillStyle = '#fff';
      if (!overlayDark) mctx.fillRect(0, 0, mc.width, mc.height);
      setOverlayMask(overlay, 'url("' + mc.toDataURL('image/png') + '")');
      document.body.appendChild(overlay);

      if (!overlayDark) {
        current = 'light';
        apply('light');
        pulseIcon();
      }

      var dur = DURATION;
      var start = (window.performance && performance.now) ? performance.now() : Date.now();
      var head = 0;
      var raf = 0;
      var done = false;
      running = true;

      function cleanup() {
        if (done) return;
        done = true;
        if (raf) cancelAnimationFrame(raf);
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        running = false;
      }
      function finish() {
        if (done) return;
        if (overlayDark) {
          current = 'dark';
          apply('dark');
          pulseIcon();
        }
        try { localStorage.setItem('hds-theme', to); } catch (e) {}
        cleanup();
      }
      function frame(now) {
        var p = Math.max(0, Math.min(1, (now - start) / dur));
        var moved = false;
        while (head < plan.items.length && plan.items[head].t <= p) {
          var it = plan.items[head];
          if (overlayDark) mctx.fillRect(it.x, it.y, 1, 1);
          else mctx.clearRect(it.x, it.y, 1, 1);
          head++;
          moved = true;
        }
        if (moved) setOverlayMask(overlay, 'url("' + mc.toDataURL('image/png') + '")');
        if (p < 1) {
          raf = requestAnimationFrame(frame);
        } else {
          finish();
        }
      }
      raf = requestAnimationFrame(frame);
      return true;
    } catch (e) {
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      running = false;
      return false;
    }
  }

  var current = root.dataset.theme === 'dark' ? 'dark' : 'light';
  buildIcon();
  apply(current);

  if (btn) {
    btn.addEventListener('click', function () {
      if (running) return;
      var to = current === 'dark' ? 'light' : 'dark';
      if (!pixelFlipVT(to) && !pixelFlip(to)) {
        current = to;
        apply(current);
        pulseIcon();
        try { localStorage.setItem('hds-theme', current); } catch (e) {}
      }
    });
  }
})();
