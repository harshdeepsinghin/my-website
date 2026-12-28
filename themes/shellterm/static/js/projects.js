(function () {
  var files = document.querySelector('.pr-files');
  if (!files) return;

  /* Split / unified diff view */
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-view-btn]'));
  function setView(view, persist) {
    files.setAttribute('data-view', view);
    buttons.forEach(function (b) {
      var on = b.getAttribute('data-view-btn') === view;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (persist) { try { localStorage.setItem('projectsView', view); } catch (e) {} }
  }
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () { setView(btn.getAttribute('data-view-btn'), true); });
  });
  try {
    var saved = localStorage.getItem('projectsView');
    if ((saved === 'split' || saved === 'unified') && saved !== files.getAttribute('data-view')) setView(saved, false);
  } catch (e) {}

  /* Highlight the current file in the rail */
  var links = {};
  var list = document.querySelectorAll('[data-rail]');
  Array.prototype.forEach.call(list, function (a) { links[a.getAttribute('data-rail')] = a; });
  var hunks = Array.prototype.slice.call(document.querySelectorAll('.pr-files .hunk[id]'));
  if (!hunks.length || !('IntersectionObserver' in window)) return;

  function activate(slug) {
    Object.keys(links).forEach(function (k) {
      var on = k === slug;
      links[k].classList.toggle('is-active', on);
      if (on) links[k].setAttribute('aria-current', 'location');
      else links[k].removeAttribute('aria-current');
    });
  }

  var io = new IntersectionObserver(function (entries) {
    var best = null;
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      if (!best || en.boundingClientRect.top < best.boundingClientRect.top) best = en;
    });
    if (best) activate(best.target.id.replace(/^file-/, ''));
  }, { rootMargin: '-16% 0px -58% 0px', threshold: 0 });
  hunks.forEach(function (h) { io.observe(h); });
})();
