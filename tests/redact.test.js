import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIssueReport, redactText } from '../redact.js';

test('redacts credential assignments and authorization headers', () => {
  const result = redactText('password="demo-value" Authorization: Bearer demo_bearer_value');
  assert.match(result.text, /password="\[REDACTED:SECRET\]"/);
  assert.match(result.text, /Bearer \[REDACTED:AUTHORIZATION\]/);
  assert.equal(result.total, 2);
});

test('redacts common provider tokens and URL credentials', () => {
  const github = `ghp_${'A'.repeat(26)}`;
  const slack = `xoxb-${'b'.repeat(20)}`;
  const result = redactText(`${github} ${slack} https://demo:demo-pass@example.test/path`);
  assert.doesNotMatch(result.text, /ghp_A/);
  assert.doesNotMatch(result.text, /xoxb-/);
  assert.doesNotMatch(result.text, /demo-pass/);
  assert.equal(result.counts['GITHUB TOKEN'], 1);
  assert.equal(result.counts['SERVICE TOKEN'], 1);
  assert.equal(result.counts['URL CREDENTIALS'], 1);
});

test('redacts a private key block as one item', () => {
  const result = redactText(
    '-----BEGIN PRIVATE KEY-----\nprivate-demo-material\n-----END PRIVATE KEY-----'
  );
  assert.equal(result.text, '[REDACTED:PRIVATE KEY]');
  assert.equal(result.counts['PRIVATE KEY'], 1);
});

test('hides home paths by default and emails only when opted in', () => {
  const input = 'file=/Users/alex/work/app.log contact=alex@example.test home=/home/sam/project';
  const defaultResult = redactText(input);
  assert.match(defaultResult.text, /\/Users\/\[REDACTED:LOCAL PATH\]/);
  assert.match(defaultResult.text, /\/home\/\[REDACTED:LOCAL PATH\]/);
  assert.match(defaultResult.text, /alex@example\.test/);

  const privateResult = redactText(input, { emails: true });
  assert.doesNotMatch(privateResult.text, /alex@example\.test/);
  assert.equal(privateResult.counts.EMAIL, 1);
});

test('can preserve local paths when requested', () => {
  const result = redactText('/Users/alex/project/file.log', {
    localPaths: false,
  });
  assert.equal(result.text, '/Users/alex/project/file.log');
  assert.equal(result.total, 0);
});

test('builds a report and safely fences log text containing backticks', () => {
  const report = buildIssueReport(
    { title: 'Crash after update', environment: 'Node 22' },
    'line 1\n```\nline 3'
  );
  assert.match(report, /## Summary\nCrash after update/);
  assert.match(report, /Steps to reproduce/);
  assert.match(report, /````text/);
  assert.match(report, /\n````\n/);
});
