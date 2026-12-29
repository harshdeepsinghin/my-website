(function () {
  /* ---------- rotating headline (B) ---------- */
  var track = document.getElementById('rotTrack');
  if (track) {
    var words = track.querySelectorAll('.rot-word');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.rot-tab'));
    var headline = document.querySelector('.hero-title');
    var tabGroup = document.querySelector('.rot-tabs');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var narrow = window.matchMedia ? window.matchMedia('(max-width: 720px)') : { matches: false };
    var canHover = window.matchMedia ? window.matchMedia('(hover: hover)').matches : true;
    var i = 0, timer = null, hovering = false, focused = false;

    function delay() { return narrow.matches ? 2000 : 3200; }
    function set(idx, user) {
      i = ((idx % words.length) + words.length) % words.length;
      track.style.transform = 'translateY(-' + (i * 1.32) + 'em)';
      tabs.forEach(function (t) {
        var on = Number(t.dataset.i) === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', String(on));
      });
      if (user) restart();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() {
      stop();
      if (reduce || hovering || focused) return;
      timer = setInterval(function () { set(i + 1, false); }, delay());
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { set(Number(tab.dataset.i), true); });
    });
    [headline, tabGroup].forEach(function (el) {
      if (!el) return;
      /* Touch screens auto-cycle; only a real hover pointer pauses the rotation. */
      if (canHover) {
        el.addEventListener('pointerenter', function () { hovering = true; stop(); });
        el.addEventListener('pointerleave', function () { hovering = false; restart(); });
      }
      el.addEventListener('focusin', function () { focused = true; stop(); });
      el.addEventListener('focusout', function () { focused = false; restart(); });
    });
    if (narrow.addEventListener) narrow.addEventListener('change', restart);
    else if (narrow.addListener) narrow.addListener(restart);
    set(0, false);
    restart();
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
    if (!pixels) return; /* keep the photo fallback */
    frame.classList.add('is-canvas');
    canvas.hidden = false;
    resize();
  };
  img.src = photo.getAttribute('src');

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

  function draw() {
    if (!pixels || !size) return;
    var dark = document.documentElement.dataset.theme === 'dark';
    ctx.clearRect(0, 0, size, size);
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var idx = (y * N + x) * 4;
        var r = pixels[idx], g = pixels[idx + 1], bl = pixels[idx + 2];
        var lum = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;
        var darkness = 1 - lum;
        var px = x * cell + cell / 2;
        var py = y * cell + cell / 2;
        var near = false;
        if (pointer) {
          var dx = px - pointer.x, dy = py - pointer.y;
          near = (dx * dx + dy * dy) < (size * 0.19) * (size * 0.19);
        }
        var rad = 0.45 + darkness * cell * 0.56;
        ctx.beginPath();
        if (near) {
          ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + bl + ')';
          ctx.arc(px, py, rad + 0.4, 0, Math.PI * 2);
        } else {
          var alpha = 0.16 + 0.8 * darkness;
          ctx.fillStyle = dark
            ? 'rgba(95, 224, 150, ' + alpha.toFixed(3) + ')'
            : 'rgba(8, 84, 46, ' + alpha.toFixed(3) + ')';
          ctx.arc(px, py, rad, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    }
  }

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
  if ('MutationObserver' in window) new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
