(function () {
  var root = document.getElementById('socials');
  if (!root) return;

  /* ---------- category tabs (progressive enhancement) ---------- */
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var panes = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));

  function select(tab, focus) {
    var target = tab.getAttribute('aria-controls');
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    panes.forEach(function (p) { p.hidden = p.id !== target; });
    if (focus) tab.focus();
  }

  if (tabs.length && panes.length) {
    root.classList.add('is-enhanced');
    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (ev) {
        var next = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = tabs[(idx + 1) % tabs.length];
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if (ev.key === 'Home') next = tabs[0];
        else if (ev.key === 'End') next = tabs[tabs.length - 1];
        if (next) { ev.preventDefault(); select(next, true); }
      });
    });
    var hash = (window.location.hash || '').replace('#', '');
    var initial = tabs.filter(function (t) { return t.id === 'tab-' + hash; })[0] || tabs[0];
    select(initial, false);
    window.addEventListener('hashchange', function () {
      var h = (window.location.hash || '').replace('#', '');
      var match = tabs.filter(function (t) { return t.id === 'tab-' + h; })[0];
      if (match) select(match, false);
    });
  }

  /* ---------- copy email ---------- */
  var btn = document.getElementById('copy-email');
  var status = document.getElementById('copy-status');
  if (!btn || !status) return;
  var email = btn.getAttribute('data-email');
  var timer = null;

  function done(ok) {
    btn.textContent = ok ? 'Copied ✓' : 'Copy failed';
    status.textContent = ok ? email + ' copied to clipboard.' : 'Could not copy — the address is ' + email;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      btn.textContent = 'Copy email';
      status.textContent = '';
    }, 2000);
  }
  function fallback() {
    try {
      var ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      done(ok);
    } catch (e) {
      done(false);
    }
  }

  btn.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  });
})();
