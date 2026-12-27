(function () {
  var canvas = document.getElementById('signal-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var state = { w: 0, h: 0, cols: 0, rows: 9, cell: 10, raf: 0, t: 0, visible: true };
  var last = 0;

  function sample(x, t) {
    // x runs -1..1. Left side: stepped digital pulse. Right side: smooth musical wave.
    var pulse = Math.floor((x + 1) * 5 + t * 0.55) % 2 === 0 ? 1 : 0;
    var digital = pulse * (0.55 + 0.35 * Math.sin((x + 1) * 2.4)) * 0.78;
    var musical =
      Math.sin((x + 1) * 5.2 + t * 1.35) * 0.34 +
      Math.sin((x + 1) * 11.4 - t * 0.85) * 0.16 +
      Math.sin((x + 1) * 2.1 + t * 0.45) * 0.22;
    var blend = (x + 1) / 2;
    var wave = Math.abs(digital * (1 - blend) + musical * blend);
    return Math.max(0.07, Math.min(1, wave));
  }

  function draw(t) {
    var w = state.w, h = state.h, cols = state.cols, rows = state.rows, cell = state.cell;
    if (!w || !h || !cols) return;
    ctx.clearRect(0, 0, w, h);
    var rad = Math.max(1.2, (cell - 3.8) / 2);
    var mid = (rows - 1) / 2;
    var maxAmp = rows / 2 - 0.35;
    for (var c = 0; c < cols; c++) {
      var x = ((c + 0.5) / cols) * 2 - 1;
      var amp = sample(x, t) * maxAmp;
      for (var r = 0; r < rows; r++) {
        var dist = Math.abs(r - mid);
        var lit = dist <= amp;
        var px = c * cell + cell / 2;
        var py = r * cell + cell / 2;
        ctx.beginPath();
        if (lit) {
          var intensity = 0.55 + 0.45 * (1 - dist / (rows / 2));
          ctx.fillStyle = 'rgba(126, 244, 172, ' + intensity.toFixed(3) + ')';
        } else {
          ctx.fillStyle = 'rgba(160, 204, 178, 0.14)';
        }
        ctx.arc(px, py, lit ? rad : rad * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.w = rect.width;
    state.h = rect.height;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.cell = Math.max(8, Math.floor(rect.height / state.rows));
    state.cols = Math.ceil(rect.width / state.cell);
    draw(state.t);
  }

  function loop(ts) {
    state.raf = 0;
    if (!state.visible) return;
    if (ts - last > 45) {
      last = ts;
      state.t += 0.045;
      draw(state.t);
    }
    state.raf = requestAnimationFrame(loop);
  }

  function start() {
    if (reduce && reduce.matches) { draw(0); return; }
    if (!state.raf) state.raf = requestAnimationFrame(loop);
  }

  function stop() {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
  }

  resize();
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      state.visible = entries[0].isIntersecting;
      if (state.visible) start();
      else stop();
    }, { threshold: 0.05 }).observe(canvas);
  } else {
    start();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (state.visible) start();
  });

  if (reduce && reduce.addEventListener) {
    reduce.addEventListener('change', function () {
      stop();
      if (reduce.matches) draw(0);
      else start();
    });
  }
})();
