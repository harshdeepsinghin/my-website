(function () {
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!els.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  var vh = window.innerHeight || document.documentElement.clientHeight;
  var below = [];
  els.forEach(function (el) {
    var rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.94 && rect.bottom > 0) return; /* already in view: leave visible */
    el.classList.add('reveal-pending');
    below.push(el);
  });
  if (!below.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  below.forEach(function (el) { io.observe(el); });

  /* safety net for browsers that throttle IntersectionObserver while a tab is backgrounded */
  function revealInView() {
    var h = window.innerHeight || document.documentElement.clientHeight;
    for (var i = below.length - 1; i >= 0; i--) {
      var el = below[i];
      if (el.classList.contains('is-in')) { below.splice(i, 1); continue; }
      var rect = el.getBoundingClientRect();
      if (rect.top < h * 0.94 && rect.bottom > 0) {
        el.classList.add('is-in');
        io.unobserve(el);
        below.splice(i, 1);
      }
    }
  }
  window.addEventListener('scroll', revealInView, { passive: true });
  window.addEventListener('resize', revealInView);
})();
