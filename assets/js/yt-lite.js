/* assets/js/yt-lite.js: click-to-load YouTube (privacy-enhanced domain). No request before the click. */
(function () {
  'use strict';
  var ID_RE = /^[A-Za-z0-9_-]{11}$/;
  document.querySelectorAll('.yt-lite').forEach(function (box) {
    var id = box.getAttribute('data-yt-id');
    if (!ID_RE.test(id || '')) return;
    var btn = box.querySelector('.yt-lite__play');
    if (!btn) return;
    btn.hidden = false; // JS works, so the button is usable; without JS the plain link remains.
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      f.title = box.getAttribute('data-yt-title') || 'YouTube video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube needs the origin or it refuses to play
      f.setAttribute('loading', 'lazy');
      box.replaceChildren(f);
      f.focus();
    });
  });
})();
