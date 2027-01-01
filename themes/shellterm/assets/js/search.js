document.addEventListener('DOMContentLoaded', async function () {
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  if (!input || !results) return;

  function note(text) {
    var p = document.createElement('p');
    p.className = 'search-empty';
    p.textContent = text;
    results.textContent = '';
    results.appendChild(p);
  }

  var data = [];
  var failed = false;
  try {
    var res = await fetch('/posts/index.json');
    if (res.ok) data = await res.json();
    else failed = true;
  } catch (err) {
    failed = true;
  }

  if (failed) {
    note('The search index could not be loaded. Try again, or browse all posts.');
    return;
  }
  if (!data.length) {
    note('No posts indexed yet.');
    return;
  }

  /* Fuse is optional: if its script is blocked or fails, fall back to a plain
     case-insensitive substring match so the box still works. */
  var fuse = null;
  if (typeof window.Fuse === 'function') {
    try {
      fuse = new window.Fuse(data, {
        keys: ['title', 'description', 'content'],
        threshold: 0.3,
        ignoreLocation: true,
        includeScore: true
      });
    } catch (err) {
      fuse = null;
    }
  }

  function find(query) {
    if (fuse) return fuse.search(query).map(function (m) { return m.item; });
    var q = query.toLowerCase();
    return data.filter(function (item) {
      return ((item.title || '') + ' ' + (item.description || '') + ' ' + (item.content || ''))
        .toLowerCase().indexOf(q) !== -1;
    });
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function renderRow(item) {
    var a = document.createElement('a');
    a.className = 'post-row';
    /* index.json may carry absolute production URLs; keep every click on this host. */
    try { a.href = new URL(item.permalink, window.location.href).pathname; }
    catch (err) { a.href = item.permalink; }

    var meta = document.createElement('div');
    meta.className = 'post-row-meta';
    var time = document.createElement('time');
    time.dateTime = (item.date || '').slice(0, 10);
    time.textContent = formatDate(item.date);
    meta.appendChild(time);

    var main = document.createElement('div');
    main.className = 'post-row-main';
    var title = document.createElement('h3');
    title.textContent = item.title;
    main.appendChild(title);
    if (item.description) {
      var desc = document.createElement('p');
      desc.textContent = item.description;
      main.appendChild(desc);
    }

    var go = document.createElement('span');
    go.className = 'post-row-go';
    go.setAttribute('aria-hidden', 'true');
    go.textContent = '→';

    a.appendChild(meta);
    a.appendChild(main);
    a.appendChild(go);
    return a;
  }

  input.addEventListener('input', function () {
    var value = input.value.trim();
    results.textContent = '';
    if (!value) return;

    var matches = find(value);
    if (!matches.length) {
      var none = document.createElement('p');
      none.className = 'search-empty';
      none.textContent = 'No results for “' + value + '”. Try a shorter word, or see all posts.';
      results.appendChild(none);
      return;
    }

    var frag = document.createDocumentFragment();
    matches.forEach(function (match) {
      frag.appendChild(renderRow(match));
    });
    results.appendChild(frag);
  });
});
