(function () {
  /* ---------- rotating headline (B) ---------- */
  var track = document.getElementById('rotTrack');
  if (track) {
    var words = Array.prototype.slice.call(track.querySelectorAll('.rot-word'));
    var count = words.length;
    if (count) {
      var LINE = 1.32;
      /* Top-to-bottom order reversed after the first word so every step moves
         the track downward while cycling 1 -> 2 -> 3 -> 1. Two copies keep the
         reset visually seamless. */
      var order = [0];
      for (var oi = count - 1; oi >= 1; oi--) order.push(oi);
      var frag = document.createDocumentFragment();
      for (var rep = 0; rep < 2; rep++) {
        for (var j = 0; j < order.length; j++) {
          frag.appendChild(words[order[j]].cloneNode(true));
        }
      }
      track.innerHTML = '';
      track.appendChild(frag);

      var pos = 0;
      function place(reset) {
        if (reset) track.style.transition = 'none';
        track.style.transform = 'translateY(' + (-(count - pos) * LINE) + 'em)';
        if (reset) {
          void track.offsetWidth;
          track.style.transition = '';
        }
      }
      function moveDown() {
        if (pos === count) {
          pos = 0;
          place(true);
        }
        pos += 1;
        track.style.transform = 'translateY(' + (-(count - pos) * LINE) + 'em)';
      }
      /* Changes every 1.5 seconds on every device, always downward. */
      place(true);
      setInterval(moveDown, 1500);
    }
  }

  /* ---------- dot-matrix portrait (C) ---------- */
  var canvas = document.getElementById('hero-portrait');
  if (!canvas || !canvas.getContext) return;
  var frame = canvas.closest('.portrait-frame');
  var photo = frame ? frame.querySelector('.portrait-photo') : null;
  if (!frame || !photo) return;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return; /* keep the static full-colour photo */
  /* The dot-matrix is a mouse interaction; phones get the clean photograph. */
  if (window.matchMedia && window.matchMedia('(max-width: 720px), (hover: none), (pointer: coarse)').matches) return;

  var ctx = canvas.getContext('2d');
  var N = 68;
  var pixels = null, size = 0, cell = 0, dpr = 1, pointer = null, raf = 0;
  var img = new Image();
  img.onload = function () {
    try {
      var oc = document.createElement('canvas');
      oc.width = N; oc.height = N;
      var octx = oc.getContext('2d');
      octx.drawImage(img, 0, 0, N, N);
      pixels = octx.getImageData(0, 0, N, N).data;
    } catch (e) {
      pixels = null;
    }
    if (!pixels) {
      document.documentElement.classList.remove('portrait-pending');
      return; /* keep the photo fallback */
    }
    frame.classList.add('is-canvas');
    document.documentElement.classList.remove('portrait-pending');
    canvas.hidden = false;
    resize();
  };
  img.onerror = function () {
    document.documentElement.classList.remove('portrait-pending');
  };
  img.src = photo.getAttribute('data-matrix-src') || photo.currentSrc || photo.src;

  function resize() {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !pixels) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = rect.width;
    cell = size / N;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function paint(context, cssSize, dark, usePointer) {
    if (!pixels || !cssSize) return;
    var c = cssSize / N;
    context.clearRect(0, 0, cssSize, cssSize);
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var idx = (y * N + x) * 4;
        var r = pixels[idx], g = pixels[idx + 1], bl = pixels[idx + 2];
        var lum = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;
        var darkness = 1 - lum;
        var px = x * c + c / 2;
        var py = y * c + c / 2;
        var near = false;
        if (usePointer && pointer) {
          var dx = px - pointer.x, dy = py - pointer.y;
          near = (dx * dx + dy * dy) < (cssSize * 0.19) * (cssSize * 0.19);
        }
        var rad = 0.45 + darkness * c * 0.56;
        context.beginPath();
        if (near) {
          context.fillStyle = 'rgb(' + r + ',' + g + ',' + bl + ')';
          context.arc(px, py, rad + 0.4, 0, Math.PI * 2);
        } else {
          var alpha = 0.16 + 0.8 * darkness;
          context.fillStyle = dark
            ? 'rgba(95, 224, 150, ' + alpha.toFixed(3) + ')'
            : 'rgba(8, 84, 46, ' + alpha.toFixed(3) + ')';
          context.arc(px, py, rad, 0, Math.PI * 2);
        }
        context.fill();
      }
    }
  }

  function draw() {
    if (!pixels || !size) return;
    paint(ctx, size, document.documentElement.dataset.theme === 'dark', true);
  }

  /* Theme transitions clone the page and need the portrait drawn in the new
     theme before the snapshot is taken. */
  window.__hdsPaintPortrait = function (target, dark) {
    if (!pixels || !size || !target || !target.getContext) return false;
    try {
      target.width = Math.round(size * dpr);
      target.height = Math.round(size * dpr);
      var tctx = target.getContext('2d');
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(tctx, size, !!dark, false);
      return true;
    } catch (e) {
      return false;
    }
  };

  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; draw(); });
  }
  function setPointer(ev) {
    var rect = canvas.getBoundingClientRect();
    pointer = {
      x: (ev.clientX - rect.left) * (size / rect.width),
      y: (ev.clientY - rect.top) * (size / rect.height)
    };
    schedule();
  }
  canvas.addEventListener('pointermove', setPointer);
  canvas.addEventListener('pointerleave', function () { pointer = null; frame.classList.remove('is-touching'); schedule(); });
  canvas.addEventListener('pointercancel', function () { pointer = null; frame.classList.remove('is-touching'); schedule(); });
  canvas.addEventListener('pointerdown', function (ev) { frame.classList.add('is-touching'); setPointer(ev); });
  canvas.addEventListener('pointerup', function () { frame.classList.remove('is-touching'); });

  window.addEventListener('resize', resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  document.addEventListener('hds-theme-sync', draw);
  if ('MutationObserver' in window) new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
