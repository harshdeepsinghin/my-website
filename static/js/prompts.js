/**
 * Prompt lab — placeholders, form generation, preview, copy, and run-with-AI.
 */

var AI_URLS = {
  chatgpt: 'https://chat.openai.com/?q=',
  perplexity: 'https://www.perplexity.ai/search?q=',
  gemini: 'https://gemini.google.com/app?q=',
  phind: 'https://www.phind.com/search?q='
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

function escapeHtml(text) {
  var div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function generateFormInputs(placeholders, formElement) {
  formElement.innerHTML = '';

  if (!placeholders.length) {
    var note = document.createElement('p');
    note.className = 'prompt-hint';
    note.textContent = 'No parameters needed — copy the prompt or run it as is.';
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

function highlightPlaceholders(template) {
  return escapeHtml(template).replace(PLACEHOLDER_REGEX, '<span class="placeholder">{{$1}}</span>');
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

function fillPrompt(template, values) {
  var filled = template;
  Object.keys(values).forEach(function (key) {
    var regex = new RegExp('\\{\\{' + key + '\\}\\}', 'g');
    filled = filled.replace(regex, values[key] || '{{' + key + '}}');
  });
  return filled;
}

function fillPromptWithHighlight(template, values) {
  var filled = escapeHtml(template);
  Object.keys(values).forEach(function (key) {
    var regex = new RegExp('\\{\\{' + key + '\\}\\}', 'g');
    var value = values[key];
    if (value && value.trim() !== '') {
      filled = filled.replace(regex, '<span class="filled-value">' + escapeHtml(value) + '</span>');
    } else {
      filled = filled.replace(regex, '<span class="placeholder">{{' + key + '}}</span>');
    }
  });
  return filled;
}

function getRawPrompt() {
  var rawElement = document.getElementById('prompt-raw');
  return rawElement ? rawElement.textContent.trim() : '';
}

function updatePreview() {
  var preview = document.getElementById('prompt-preview');
  if (!preview) return;
  preview.innerHTML = fillPromptWithHighlight(getRawPrompt(), getFormValues());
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
    hint.textContent = 'Opens the tool in a new tab with your filled prompt.';
    hint.classList.remove('is-error');
  }

  window.open(baseUrl + encodeURIComponent(getFinalPrompt()), '_blank', 'noopener');
}

async function copyPrompt() {
  var button = document.getElementById('copy-prompt');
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
  if (templateElement) templateElement.innerHTML = highlightPlaceholders(rawPrompt);

  document.querySelectorAll('.ai-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      executeWithAI(btn.dataset.ai);
    });
  });

  var copyBtn = document.getElementById('copy-prompt');
  if (copyBtn) copyBtn.addEventListener('click', copyPrompt);

  updatePreview();
}
