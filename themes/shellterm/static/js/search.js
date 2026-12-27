document.addEventListener('DOMContentLoaded', async function () {
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  if (!input || !results) return;

  var data = [];
  try {
    var res = await fetch('/posts/index.json');
    if (res.ok) data = await res.json();
  } catch (err) {
    data = [];
  }

  if (!data.length) {
    var empty = document.createElement('p');
    empty.className = 'search-empty';
    empty.textContent = 'No posts indexed yet.';
    results.appendChild(empty);
    return;
  }

  var fuse = new window.Fuse(data, {
    keys: ['title', 'description', 'content'],
    threshold: 0.3,
    ignoreLocation: true,
    includeScore: true
  });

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
    a.href = item.permalink;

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

    var matches = fuse.search(value);
    if (!matches.length) {
      var none = document.createElement('p');
      none.className = 'search-empty';
      none.textContent = 'No results for “' + value + '”.';
      results.appendChild(none);
      return;
    }

    var frag = document.createDocumentFragment();
    matches.forEach(function (match) {
      frag.appendChild(renderRow(match.item));
    });
    results.appendChild(frag);
  });
});
