import { buildIssueReport, redactText } from './redact.js';

const rawLog = document.querySelector('#raw-log');
const safeLog = document.querySelector('#safe-log');
const status = document.querySelector('#scan-state');
const summary = document.querySelector('#redaction-summary');
const reportPreview = document.querySelector('#report-preview');
const copyLogButton = document.querySelector('#copy-log');
const copyReportButton = document.querySelector('#copy-report');
const buildReportButton = document.querySelector('#build-report');
const charCount = document.querySelector('#char-count');
const fileInput = document.querySelector('#log-file');
const MAX_CHARS = 1_000_000;
let sanitized = '';
let report = '';

function currentResult() {
  return redactText(rawLog.value, {
    localPaths: document.querySelector('#redact-paths').checked,
    emails: document.querySelector('#redact-emails').checked,
  });
}

function updatePreview() {
  const result = currentResult();
  sanitized = result.text;
  safeLog.textContent = sanitized || 'Your sanitized log will appear here.';
  charCount.textContent = `${rawLog.value.length.toLocaleString()} chars`;
  copyLogButton.disabled = !rawLog.value;
  buildReportButton.disabled = !rawLog.value;
  copyReportButton.disabled = !report;

  if (!rawLog.value) {
    status.className = 'scan-state';
    status.innerHTML =
      '<span class="state-icon" aria-hidden="true">◌</span><span>Paste a log to preview its sanitized version.</span>';
    summary.replaceChildren();
    report = '';
    reportPreview.textContent = 'Your report draft will appear here after sanitizing a log.';
    return;
  }

  status.className = result.total ? 'scan-state is-safe' : 'scan-state is-clear';
  const stateIcon = document.createElement('span');
  stateIcon.className = 'state-icon';
  stateIcon.setAttribute('aria-hidden', 'true');
  stateIcon.textContent = result.total ? '✓' : '○';
  const stateText = document.createElement('span');
  stateText.textContent = result.total
    ? `${result.total} possible secret or private value${result.total === 1 ? '' : 's'} masked. Review the output below.`
    : 'No known patterns found. This is not proof that the log is secret-free.';
  status.replaceChildren(stateIcon, stateText);

  summary.replaceChildren();
  for (const [type, count] of Object.entries(result.counts)) {
    const chip = document.createElement('span');
    chip.className = 'redaction-chip';
    chip.textContent = `${type.toLowerCase()} · ${count}`;
    summary.append(chip);
  }
}

async function copyText(text, button, doneLabel) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    const prior = button.textContent;
    button.textContent = doneLabel;
    window.setTimeout(() => {
      button.textContent = prior;
    }, 1600);
  } catch {
    status.className = 'scan-state is-warning';
    status.textContent =
      'Clipboard permission was unavailable. Select and copy the preview manually.';
  }
}

rawLog.addEventListener('input', () => {
  if (rawLog.value.length > MAX_CHARS) {
    rawLog.value = rawLog.value.slice(0, MAX_CHARS);
    status.className = 'scan-state is-warning';
    status.textContent = 'Input was limited to 1 MB in this browser tab.';
  }
  report = '';
  reportPreview.textContent = 'Build a report draft after reviewing the sanitized log.';
  copyReportButton.disabled = true;
  updatePreview();
});

function updateOptions() {
  report = '';
  reportPreview.textContent = 'Build a report draft after reviewing the sanitized log.';
  copyReportButton.disabled = true;
  updatePreview();
}

document.querySelector('#redact-paths').addEventListener('change', updateOptions);
document.querySelector('#redact-emails').addEventListener('change', updateOptions);
document.querySelector('#sanitize').addEventListener('click', updatePreview);

document.querySelector('#clear').addEventListener('click', () => {
  rawLog.value = '';
  fileInput.value = '';
  report = '';
  updatePreview();
  rawLog.focus();
});

document.querySelector('#load-sample').addEventListener('click', () => {
  rawLog.value = [
    '2026-07-08T10:04:12Z ERROR request failed: Authorization: Bearer demo_bearer_value_123456789',
    'config: api_key="demo_secret_value_123456789" region=us-east-1',
    'path=/Users/example/dev/app/config.yaml owner=demo@example.test',
    'trace: GET https://demo-user:demo-pass@example.test/api/v1 failed with status 503',
  ].join('\n');
  report = '';
  updatePreview();
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (file.size > MAX_CHARS) {
    status.className = 'scan-state is-warning';
    status.textContent = 'That file is larger than 1 MB. Paste a smaller excerpt instead.';
    fileInput.value = '';
    return;
  }
  try {
    rawLog.value = await file.text();
    report = '';
    updatePreview();
  } catch {
    status.className = 'scan-state is-warning';
    status.textContent = 'Could not read that file in this browser.';
  }
});

buildReportButton.addEventListener('click', () => {
  report = buildIssueReport(
    {
      title: document.querySelector('#bug-title').value,
      environment: document.querySelector('#environment').value,
      steps: document.querySelector('#steps').value,
      expected: document.querySelector('#expected').value,
      actual: document.querySelector('#actual').value,
    },
    sanitized
  );
  reportPreview.textContent = report;
  copyReportButton.disabled = false;
});

copyLogButton.addEventListener('click', () => copyText(sanitized, copyLogButton, 'Copied'));
copyReportButton.addEventListener('click', () => copyText(report, copyReportButton, 'Copied'));
