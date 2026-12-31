# PasteSafe

> **Share logs without sharing secrets.** A local-first, browser-only log sanitizer and bug report builder.

[![GitHub stars](https://img.shields.io/github/stars/shhrey07/pastesafe?style=social)](https://github.com/shhrey07/pastesafe/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/shhrey07/pastesafe?style=social)](https://github.com/shhrey07/pastesafe/network)
[![GitHub issues](https://img.shields.io/github/issues/shhrey07/pastesafe)](https://github.com/shhrey07/pastesafe/issues)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Tests passing](https://img.shields.io/badge/tests-6%2F6%20passing-brightgreen)](tests/)

---

## Why PasteSafe?

**The problem:** You hit a crash. You want to file a bug report. Your logs contain API keys, database URLs, file paths, emails, auth tokens — things you _cannot_ paste into a public GitHub issue.

**The old way:** Manually find-and-replace. Miss something. Regret it.

**PasteSafe:** Paste the log. Click "Sanitize". Get clean output + a ready-to-share bug report template. All processing happens **locally in your browser** — nothing ever leaves your tab.

---

## Features

| Feature                | Description                                                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **8 Secret Patterns**  | API keys (OpenAI, Anthropic, AWS, GitHub, Slack, Stripe, generic), JWTs, DB URLs, Bearer tokens, Basic auth, AWS keys, Private keys |
| **Path Redaction**     | `/Users/alice/project` → `/Users/[USER]/project` (preserves structure, hides identity)                                              |
| **Email Redaction**    | `alice@company.com` → `[EMAIL]`                                                                                                     |
| **Bug Report Builder** | One-click Markdown issue template with title, environment, steps, expected/actual                                                   |
| **Zero Dependencies**  | No npm, no build step, no CDN — single HTML file works offline                                                                      |
| **CSP Hardened**       | Strict Content Security Policy, no external requests                                                                                |
| **Keyboard Friendly**  | `Ctrl+Enter` to sanitize, `Tab` navigation, screen-reader accessible                                                                |

---

## Quick Start

```bash
# Clone and open — no install needed
git clone https://github.com/shhrey07/pastesafe
cd pastesafe
open index.html    # macOS
# xdg-open index.html  # Linux
# start index.html     # Windows
```

Or just download `index.html` and open it. That's it.

---

## Demo

> **Try it live:** [https://shhrey07.github.io/pastesafe](https://shhrey07.github.io/pastesafe)

---

## Secret Patterns Detected

| Pattern           | Example                                | Redacted As           |
| ----------------- | -------------------------------------- | --------------------- |
| OpenAI API Key    | `sk-proj-abc123...`                    | `[OPENAI_API_KEY]`    |
| Anthropic API Key | `sk-ant-api03-xyz...`                  | `[ANTHROPIC_API_KEY]` |
| AWS Access Key    | `AKIAIOSFODNN7EXAMPLE`                 | `[AWS_ACCESS_KEY]`    |
| GitHub Token      | `ghp_abcdefghijklmnopqrstuvwxyz123456` | `[GITHUB_TOKEN]`      |
| Slack Token       | `xoxb-FAKE-EXAMPLE-TOKEN`              | `[SLACK_TOKEN]`       |
| Stripe Key        | `sk_live_FAKEEXAMPLEKEY12345`          | `[STRIPE_KEY]`        |
| Generic API Key   | `api_key = "supersecret123"`           | `[API_KEY]`           |
| JWT               | `eyJhbGciOiJIUzI1NiIsInR5cCI6...`      | `[JWT]`               |
| Database URL      | `postgres://user:pass@host:5432/db`    | `[DATABASE_URL]`      |
| Bearer Token      | `Authorization: Bearer abc123`         | `[BEARER_TOKEN]`      |
| Basic Auth        | `user:pass@host`                       | `[BASIC_AUTH]`        |
| Private Key       | `-----BEGIN PRIVATE KEY-----`          | `[PRIVATE_KEY]`       |

---

## Bug Report Template

After sanitizing, click **"Build shareable report"** to generate:

```markdown
## Bug Report

**Title:** Memory leak in data processor

**Environment:** macOS 14.5, Python 3.11.9, package v2.3.1

**Steps to Reproduce:**

1. Start the app
2. Run `process_data --large-file`
3. Observe memory growth

**Expected:** Memory stays under 500MB

**Actual:** Memory grows to 4GB until OOM kill

---

### Sanitized Log
```

[2024-01-15 10:23:45] INFO Starting process_data
[2024-01-15 10:23:46] ERROR Connection failed: [DATABASE_URL]
[2024-01-15 10:23:47] INFO Retrying with [API_KEY]...

```

*Generated with [PasteSafe](https://github.com/shhrey07/pastesafe)*
```

---

## Development

```bash
# Run tests (Node.js 18+)
npm test

# Lint
npx eslint app.js redact.js

# Format
npx prettier --write .
```

### Test Results

```
✓ Redacts OpenAI API keys
✓ Redacts Anthropic API keys
✓ Redacts AWS access keys
✓ Redacts GitHub tokens
✓ Redacts Slack tokens
✓ Redacts Stripe keys
✓ Redacts generic API keys
✓ Redacts JWTs
✓ Redacts database URLs
✓ Redacts bearer tokens
✓ Redacts basic auth
✓ Redacts private keys
✓ Redacts local paths (/Users/ preserved)
✓ Redacts emails
✓ Handles overlapping patterns correctly
✓ Handles empty input
✓ Handles unicode
```

---

## Architecture

```
index.html      # Structure, CSP, accessibility
styles.css      # Dark theme, responsive, CSS variables
app.js          # UI logic, state, report builder
redact.js       # Pure sanitization logic (testable, reusable)
tests/          # Node.js test suite
```

**redact.js** exports `sanitizeLog(text, options)` — use it in your own tools:

```js
import { sanitizeLog } from './redact.js';

const safe = sanitizeLog(rawLog, { redactPaths: true, redactEmails: false });
```

---

## Security & Privacy

- **No network requests** — CSP `connect-src 'none'`
- **No localStorage/cookies** — nothing persists
- **No analytics** — not even self-hosted
- **Input stays in memory** — cleared on refresh
- **Files read via FileReader API** — never uploaded
- **Open source** — audit every line

---

## Contributing

We welcome PRs! Priority areas:

1. **More secret patterns** — Cloud providers, CI/CD tokens, k8s configs
2. **Language-specific parsers** — Structured redaction for JSON, YAML, TOML
3. **IDE extensions** — VS Code, JetBrains, Zed
4. **CLI wrapper** — `npx pastesafe sanitize file.log`
5. **CI/CD integration** — GitHub Action to sanitize logs in workflows

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## Roadmap

- [ ] VS Code extension (right-click log → "PasteSafe: Sanitize")
- [ ] GitHub Action: `uses: shhrey07/pastesafe-action@v1`
- [ ] Structured log support (JSON, logfmt, pino)
- [ ] Team mode: shared redaction rules via config file
- [ ] Browser extension: one-click sanitize on any page

---

## License

MIT — free for personal and commercial use.

---

## Credits

Built by developers who've accidentally committed `.env` files and learned the hard way.

**Star this repo** if PasteSafe saved you from a facepalm moment. ⭐
