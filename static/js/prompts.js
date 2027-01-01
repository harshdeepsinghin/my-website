/**
 * Prompt lab: placeholders, form generation, preview, copy, and run-with-AI.
 */

var AI_URLS = {
  chatgpt: 'https://chatgpt.com/?q=',
  perplexity: 'https://www.perplexity.ai/search?q='
};

var PLACEHOLDER_REGEX = /\{\{(\w+)\}\}/g;

function extractPlaceholders(text) {
  var matches = text.matchAll(PLACEHOLDER_REGEX);
  var placeholders = new Set();
  for (var match of matches) placeholders.add(match[1]);
  return Array.from(placeholders);
}

function getInputType(name) {
  var lower = name.toLowerCase();
  if (lower.includes('count') || lower.includes('length') || lower.includes('number') || lower.includes('limit')) {
    return { type: 'number', min: 1 };
  }
  if (lower.includes('code') || lower.includes('content') || lower.includes('text') || lower.includes('description') || lower.includes('syllabus')) {
    return { type: 'textarea' };
  }
  return { type: 'text' };
}

function formatLabel(name) {
  return name.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
}

function generateFormInputs(placeholders, formElement) {
  formElement.textContent = '';

  if (!placeholders.length) {
    var note = document.createElement('p');
    note.className = 'prompt-hint';
    note.textContent = 'No parameters needed, copy the prompt or run it as is.';
    formElement.appendChild(note);
    return;
  }

  placeholders.forEach(function (placeholder) {
    var config = getInputType(placeholder);
    var fieldId = 'field-' + placeholder;
    var field = document.createElement('div');
    field.className = 'form-field';

    var label = document.createElement('label');
    label.htmlFor = fieldId;
    label.textContent = formatLabel(placeholder);

    var input;
    if (config.type === 'textarea') {
      input = document.createElement('textarea');
      input.rows = 4;
    } else {
      input = document.createElement('input');
      input.type = config.type;
      if (config.min) input.min = config.min;
    }

    input.id = fieldId;
    input.name = placeholder;
    input.placeholder = 'Enter ' + formatLabel(placeholder).toLowerCase() + '…';
    input.className = 'form-input';

    input.addEventListener('input', function () {
      if (input.value.trim()) input.classList.remove('is-missing');
      updatePreview();
    });

    field.appendChild(label);
    field.appendChild(input);
    formElement.appendChild(field);
  });
}

/* Build the highlighted text with DOM nodes instead of innerHTML. One pass over the
   template, so a value that contains "{{other}}" is never substituted again. */
function renderHighlighted(target, template, values) {
  target.textContent = '';
  var last = 0;
  var m;
  var re = new RegExp(PLACEHOLDER_REGEX.source, 'g');
  function text(t) { if (t) target.appendChild(document.createTextNode(t)); }
  function span(cls, t) {
    var s = document.createElement('span');
    s.className = cls;
    s.textContent = t;
    target.appendChild(s);
  }
  while ((m = re.exec(template)) !== null) {
    text(template.slice(last, m.index));
    var v = values ? values[m[1]] : '';
    if (v && v.trim() !== '') span('filled-value', v);
    else span('placeholder', '{{' + m[1] + '}}');
    last = m.index + m[0].length;
  }
  text(template.slice(last));
}

function getFormValues() {
  var form = document.getElementById('prompt-form');
  var values = {};
  if (!form) return values;
  form.querySelectorAll('.form-input').forEach(function (input) {
    values[input.name] = input.value;
  });
  return values;
}

/* Single pass with a replacer function. A string replacement would expand "$&", "$1"
   and "$$" typed by the user, and a second pass would re-expand "{{other}}" inside a value. */
function fillPrompt(template, values) {
  return template.replace(PLACEHOLDER_REGEX, function (whole, key) {
    var v = values[key];
    return v ? v : whole;
  });
}

function getRawPrompt() {
  var rawElement = document.getElementById('prompt-raw');
  return rawElement ? rawElement.textContent.trim() : '';
}

function updatePreview() {
  var preview = document.getElementById('prompt-preview');
  if (!preview) return;
  renderHighlighted(preview, getRawPrompt(), getFormValues());
}

function allFieldsFilled() {
  var values = getFormValues();
  return Object.values(values).every(function (v) { return v && v.trim() !== ''; });
}

function getFinalPrompt() {
  return fillPrompt(getRawPrompt(), getFormValues());
}

function executeWithAI(aiPlatform) {
  var baseUrl = AI_URLS[aiPlatform];
  if (!baseUrl) return;

  var inputs = document.querySelectorAll('#prompt-form .form-input');
  var firstMissing = null;
  inputs.forEach(function (input) {
    var missing = !input.value.trim();
    input.classList.toggle('is-missing', missing);
    if (missing && !firstMissing) firstMissing = input;
  });

  var hint = document.getElementById('prompt-hint');
  if (firstMissing) {
    if (hint) {
      hint.textContent = 'Fill in the highlighted fields first.';
      hint.classList.add('is-error');
    }
    firstMissing.focus();
    return;
  }

  if (hint) {
    hint.textContent = 'Opens ChatGPT or Perplexity in a new tab. Your filled-in prompt is sent to them inside the link. Use Copy to keep it on this device.';
    hint.classList.remove('is-error');
  }

  var url = baseUrl + encodeURIComponent(getFinalPrompt());
  /* Most of these sites drop or reject very long query strings. */
  if (url.length > 6000) {
    if (hint) {
      hint.textContent = 'This prompt is too long to send by link. Use Copy prompt and paste it in.';
      hint.classList.add('is-error');
    }
    return;
  }
  window.open(url, '_blank', 'noopener');
}

async function copyPrompt() {
  var button = document.getElementById('copy-prompt');
  var inputs = document.querySelectorAll('#prompt-form .form-input');
  var firstMissing = null;
  inputs.forEach(function (input) {
    var missing = !input.value.trim();
    input.classList.toggle('is-missing', missing);
    if (missing && !firstMissing) firstMissing = input;
  });
  var hint = document.getElementById('prompt-hint');
  if (firstMissing) {
    if (hint) {
      hint.textContent = 'Fill in the highlighted fields first.';
      hint.classList.add('is-error');
    }
    firstMissing.focus();
    return;
  }
  if (hint) {
    hint.textContent = 'Opens ChatGPT or Perplexity in a new tab. Your filled-in prompt is sent to them inside the link. Use Copy to keep it on this device.';
    hint.classList.remove('is-error');
  }
  try {
    await navigator.clipboard.writeText(getFinalPrompt());
    var original = button.textContent;
    button.textContent = 'Copied';
    setTimeout(function () { button.textContent = original; }, 1600);
  } catch (err) {
    if (button) {
      var old = button.textContent;
      button.textContent = 'Copy failed';
      setTimeout(function () { button.textContent = old; }, 1600);
    }
  }
}

function initPromptPage() {
  var rawPrompt = getRawPrompt();
  if (!rawPrompt) return;

  var placeholders = extractPlaceholders(rawPrompt);

  var formElement = document.getElementById('prompt-form');
  if (formElement) generateFormInputs(placeholders, formElement);

  var templateElement = document.getElementById('prompt-template');
  if (templateElement) renderHighlighted(templateElement, rawPrompt, null);

  document.querySelectorAll('.ai-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      executeWithAI(btn.dataset.ai);
    });
  });

  var copyBtn = document.getElementById('copy-prompt');
  if (copyBtn) copyBtn.addEventListener('click', copyPrompt);

  updatePreview();
}
