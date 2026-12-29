(function () {
  if (!navigator || !navigator.clipboard) return;

  document.querySelectorAll('.post-body pre').forEach(function (pre) {
    var codeBlock = pre.querySelector('code');
    if (!codeBlock) return;

    var button = document.createElement('button');
    button.className = 'copy-code-button';
    button.type = 'button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code');
    pre.appendChild(button);

    button.addEventListener('click', function () {
      navigator.clipboard.writeText(codeBlock.innerText).then(function () {
        button.textContent = 'Copied';
        setTimeout(function () { button.textContent = 'Copy'; }, 1600);
      }, function () {
        button.textContent = 'Error';
      });
    });
  });
})();
