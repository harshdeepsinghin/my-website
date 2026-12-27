(function () {
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;

  var root = document.documentElement;
  root.classList.add('has-cursor');

  var halo = document.createElement('div');
  halo.className = 'cursor-glow-halo';
  halo.setAttribute('aria-hidden', 'true');
  document.body.appendChild(halo);

  var dot = document.createElement('div');
  dot.className = 'cursor-glow-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  var tx = 0, ty = 0, hx = 0, hy = 0, raf = 0, shown = false;

  function overNative(el) {
    return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  }
  function overLink(el) {
    return !!(el && el.closest && el.closest('a, button, [role="button"], summary, label, .post-row, .social-card'));
  }
  function show() {
    if (shown) return;
    shown = true;
    halo.style.opacity = '';
    dot.style.opacity = '';
  }
  function hide() {
    shown = false;
    halo.style.opacity = '0';
    dot.style.opacity = '0';
  }
  function tick() {
    raf = 0;
    hx += (tx - hx) * 0.24;
    hy += (ty - hy) * 0.24;
    halo.style.transform = 'translate3d(' + hx.toFixed(2) + 'px,' + hy.toFixed(2) + 'px,0)';
    if (Math.abs(tx - hx) > 0.15 || Math.abs(ty - hy) > 0.15) raf = requestAnimationFrame(tick);
  }
  function place(x, y) {
    tx = x; ty = y;
    dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
    if (!shown) { hx = x; hy = y; }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  document.addEventListener('pointermove', function (ev) {
    if (ev.pointerType === 'touch') return;
    if (overNative(ev.target)) { hide(); return; }
    if (!shown) {
      hx = ev.clientX; hy = ev.clientY;
      halo.style.transform = 'translate3d(' + hx + 'px,' + hy + 'px,0)';
    }
    show();
    var link = overLink(ev.target);
    dot.classList.toggle('is-link', link);
    halo.classList.toggle('is-link', link);
    place(ev.clientX, ev.clientY);
  }, { passive: true });

  document.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType === 'touch' || overNative(ev.target)) return;
    halo.classList.add('is-down');
    setTimeout(function () { halo.classList.remove('is-down'); }, 180);
  }, { passive: true });

  document.addEventListener('mouseleave', hide);
  document.addEventListener('mouseout', function (ev) { if (!ev.relatedTarget) hide(); });
  document.addEventListener('pointercancel', hide);
  window.addEventListener('blur', hide);
})();
