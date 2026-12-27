(function () {
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;

  var root = document.documentElement;
  root.classList.add('has-cursor');

  var canvas = document.createElement('canvas');
  canvas.className = 'cursor-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  var dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  var cw = 0, ch = 0, dpr = 1, pts = [], raf = 0, tx = 0, ty = 0;
  var strokeColor = '10, 122, 61';
  var LIFE = 320;

  function refreshColor() {
    var v = getComputedStyle(root).getPropertyValue('--accent').trim();
    if (v && v.charAt(0) === '#' && (v.length === 7 || v.length === 4)) {
      if (v.length === 4) v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
      var n = parseInt(v.slice(1), 16);
      strokeColor = ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255);
    }
  }
  function resize() {
    cw = window.innerWidth;
    ch = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function clear() {
    pts.length = 0;
    ctx.clearRect(0, 0, cw, ch);
  }
  refreshColor();
  resize();
  window.addEventListener('resize', resize);
  if ('MutationObserver' in window) new MutationObserver(refreshColor).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  function addPoint(x, y, t) {
    var last = pts[pts.length - 1];
    if (!last) { pts.push({ x: x, y: y, t: t }); return; }
    var dx = x - last.x, dy = y - last.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 0.8) return;
    if (dist > 7) {
      var steps = Math.ceil(dist / 7);
      for (var s = 1; s <= steps; s++) {
        var f = s / steps;
        pts.push({ x: last.x + dx * f, y: last.y + dy * f, t: last.t + (t - last.t) * f });
      }
    } else {
      pts.push({ x: x, y: y, t: t });
    }
  }
  function overNative(el) {
    return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  }
  function hide() {
    dot.style.opacity = '0';
    clear();
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function onMove(ev) {
    tx = ev.clientX;
    ty = ev.clientY;
    if (overNative(ev.target)) { hide(); return; }
    var link = !!(ev.target && ev.target.closest && ev.target.closest('a, button, [role="button"], summary, label'));
    dot.classList.toggle('is-link', link);
    dot.style.opacity = '';
    dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
    addPoint(tx, ty, performance.now());
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    raf = 0;
    ctx.clearRect(0, 0, cw, ch);
    var now = performance.now();
    while (pts.length && (now - pts[0].t > LIFE || pts.length > 600)) pts.shift();
    if (pts.length >= 2) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1.5;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i];
        var age = (now - a.t) / LIFE;
        if (age < 0) age = 0;
        if (age > 1) age = 1;
        var fade = 1 - age;
        ctx.strokeStyle = 'rgba(' + strokeColor + ', ' + (0.62 * fade * fade).toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      raf = requestAnimationFrame(tick);
    }
  }
  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('mouseleave', hide);
  document.addEventListener('mouseout', function (ev) { if (!ev.relatedTarget) hide(); });
  document.addEventListener('pointercancel', hide);
  window.addEventListener('blur', hide);
})();
