# Contributing to PasteSafe

Thank you! Every contribution — code, docs, patterns, ideas — makes PasteSafe better for everyone who's ever accidentally pasted a secret into a GitHub issue.

---

## Quick Contribution Guide

| Contribution Type      | How to Start                                                 |
| ---------------------- | ------------------------------------------------------------ |
| **New secret pattern** | Add regex to `redact.js`, add test in `tests/redact.test.js` |
| **Bug fix**            | Open issue → fork → fix → PR with test                       |
| **Docs improvement**   | Edit `README.md`, `index.html` copy                          |
| **Feature**            | Open issue first to discuss scope                            |

---

## Development Setup

```bash
git clone https://github.com/shhrey07/pastesafe
cd pastesafe

# No build step! Just open index.html in a browser
# Or run a local server:
npx serve .     # or: python3 -m http.server 8080
```

---

## Running Tests

```bash
# Requires Node.js 18+
npm test

# Watch mode
npm run test:watch
```

---

## Adding a New Secret Pattern

1. **Open `redact.js`** — find the `PATTERNS` array
2. **Add your pattern**:

```js
{
  name: 'YOUR_PATTERN_NAME',
  // Regex with at least one capture group for the secret part
  regex: /your-regex-here/gi,
  // Replacement text (use capture groups like $1)
  replacement: '[YOUR_PATTERN_NAME]',
  // Optional: minimum length to avoid false positives
  minLength: 20,
},
```

3. **Add tests** in `tests/redact.test.js`:

```js
test('redacts YOUR_PATTERN_NAME', () => {
  const input = 'key = "your-secret-value-here"';
  const result = sanitizeLog(input);
  expect(result).toContain('[YOUR_PATTERN_NAME]');
  expect(result).not.toContain('your-secret-value-here');
});
```

4. **Run tests**: `npm test`
5. **Open PR** with a clear title: `feat: add YOUR_PATTERN_NAME redaction`

---

## Pattern Design Guidelines

| Principle                             | Why                                                        |
| ------------------------------------- | ---------------------------------------------------------- |
| **Capture the secret, not the label** | `api_key = "secret"` → redact `"secret"`, keep `api_key =` |
| **Use named capture groups**          | Easier to maintain: `(?<secret>...)`                       |
| **Set `minLength`**                   | Avoids redacting short false positives like `key="a"`      |
| **Test edge cases**                   | Overlapping patterns, unicode, newlines, escaped quotes    |

---

## Code Style

- **ES Modules** (`type: module` in package.json)
- **ESLint + Prettier** — run `npx eslint . && npx prettier --check .`
- **JSDoc** for exported functions
- **No external deps** in `redact.js` — keep it portable

---

## Testing Checklist

Before submitting a PR:

- [ ] `npm test` passes (6+ tests)
- [ ] `npx eslint app.js redact.js` — no errors
- [ ] `npx prettier --check .` — formatted
- [ ] Manual test in browser: open `index.html`, paste a log, verify redaction
- [ ] New pattern has at least 2 test cases (positive + negative)

---

## Project Structure

```
pastesafe/
├── index.html        # Main app (structure, CSP, accessibility)
├── styles.css        # Dark theme, responsive, CSS variables
├── app.js            # UI logic, state, report builder
├── redact.js         # Pure sanitization logic (reusable, testable)
├── tests/
│   └── redact.test.js   # Node.js test suite
├── package.json      # Test scripts only
├── LICENSE           # MIT
├── README.md         # This file
└── CONTRIBUTING.md   # You are here
```

---

## Priority Areas for Contribution

### 🔴 High Impact — Secret Patterns

- [ ] Azure / GCP service account keys
- [ ] Kubernetes config (`kubeconfig`) tokens
- [ ] Docker registry auth
- [ ] Terraform / Vault tokens
- [ ] CI/CD tokens (GitHub Actions, GitLab, CircleCI, Buildkite)
- [ ] Datadog / New Relic / Sentry API keys
- [ ] PagerDuty / Opsgenie keys
- [ ] SendGrid / Mailgun / Postmark keys
- [ ] Twilio / Plivo / Vonage keys
- [ ] Redis / MongoDB / Elasticsearch connection strings

### 🟡 Medium Impact — Structured Log Support

- [ ] JSON log parser (redact values, keep keys)
- [ ] logfmt parser
- [ ] pino / bunyan structured logs
- [ ] syslog / journald formats

### 🟢 Nice to Have — Integrations

- [ ] VS Code extension
- [ ] GitHub Action (`uses: shhrey07/pastesafe-action@v1`)
- [ ] CLI wrapper (`npx pastesafe file.log`)
- [ ] Browser extension (context menu → "Sanitize with PasteSafe")
- [ ] Raycast / Alfred / Spotlight plugin

---

## Code of Conduct

Be kind. Assume good intent. No harassment. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) (standard Contributor Covenant).

---

## Recognition

Contributors are listed in [README.md](README.md#contributors) and release notes. First-time contributors get a special 🎉 welcome.

---

## Questions?

Open a [Discussion](https://github.com/shhrey07/pastesafe/discussions) or [Issue](https://github.com/shhrey07/pastesafe/issues). We're happy to help.
