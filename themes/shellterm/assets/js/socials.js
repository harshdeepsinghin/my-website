(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.page-socials .ms'));
  if (!items.length) return;

  /* Fresh playful angle on every page load. Every sticker gets its own
     orientation, with at least 0.12deg between any two so no two match. */
  var mobile = window.matchMedia && window.matchMedia('(max-width: 720px)').matches;
  var min = 0.3;
  var max = mobile ? 0.95 : 1.25;
  var gap = 0.12;
  var used = [];
  function tooClose(deg) {
    for (var i = 0; i < used.length; i++) {
      if (Math.abs(used[i] - deg) < gap - 0.001) return true;
    }
    return false;
  }
  function pickAngle() {
    var chosen = null;
    for (var tries = 0; tries < 500; tries++) {
      var sign = Math.random() < 0.5 ? -1 : 1;
      var deg = Math.round((min + Math.random() * (max - min)) * 100) / 100 * sign;
      if (!tooClose(deg)) { chosen = deg; break; }
    }
    if (chosen === null) {
      var slots = [];
      for (var d = min; d <= max + 0.0001; d += gap) {
        var pos = Math.round(d * 100) / 100;
        slots.push(pos, -pos);
      }
      for (var i = slots.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = slots[i]; slots[i] = slots[j]; slots[j] = t;
      }
      for (var k = 0; k < slots.length; k++) {
        if (!tooClose(slots[k])) { chosen = slots[k]; break; }
      }
      if (chosen === null) chosen = 0;
    }
    used.push(chosen);
    return chosen;
  }
  items.forEach(function (el) {
    var deg = pickAngle();
    el.style.setProperty('--st-rot', deg.toFixed(2) + 'deg');
  });

  /* Press and hold on touch shows the brand hover state; desktop right-click is untouched. */
  function release(el) { el.classList.remove('is-touching'); }
  items.forEach(function (el) {
    el.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse') return;
      el.classList.add('is-touching');
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'pointerout', 'blur'].forEach(function (name) {
      el.addEventListener(name, function () { release(el); });
    });
  });
  document.addEventListener('contextmenu', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('.ms.is-touching') : null;
    if (el) ev.preventDefault();
  }, { passive: false });
})();
