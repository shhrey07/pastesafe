# PasteSafe

**Prepare logs for a bug report while keeping the original text on your device.** PasteSafe is a small, browser-only tool that masks common credentials and private values, lets you inspect the result, and builds a Markdown issue draft.

[Use PasteSafe](https://shhrey07.github.io/pastesafe) · [Report a bug](https://github.com/shhrey07/pastesafe/issues/new) · [Contribute](CONTRIBUTING.md)

> PasteSafe uses pattern matching. It can miss secrets and can redact harmless text. Always inspect the output before sharing it. For highly sensitive material, follow your organization’s incident and data-handling process instead of relying on this tool.

## When it helps

A useful bug report often needs the failing command, environment, and relevant log lines. Those same logs can contain credentials, local usernames, or email addresses. PasteSafe helps create a reviewable draft so you can share the debugging details with less manual search-and-replace.

## Use it

1. Open the [web app](https://shhrey07.github.io/pastesafe), or download/clone this repository and open `index.html` in a modern browser.
2. Paste a log or choose a local text file. File contents are read in the page; PasteSafe does not upload them.
3. Select whether to mask local home paths and email addresses, then choose **Sanitize**.
4. Read the sanitized output carefully. The summary counts matches; it does not certify that every secret was found.
5. Fill in the report details, build the Markdown draft, and copy only the content you have reviewed.

Input is limited to 1,000,000 characters in the page. Refreshing or clearing the page removes the text from the current page state.

## What it checks

The built-in rules look for common shapes of:

- Private key blocks
- Bearer and Basic authorization header values
- Values assigned to names such as `api_key`, `access_token`, `client_secret`, `password`, and `token`
- GitHub tokens (`gh*` and `github_pat_*` forms)
- AWS access-key IDs, Google API keys, and `sk-` model/API keys
- Slack-style tokens
- Credentials embedded in URLs
- Local home-directory paths (`/Users/...`, `/home/...`, and `C:\Users\...`), enabled by default
- Email addresses, when enabled

These are heuristics, not a complete secret scanner. Providers change token formats, secrets may be split across lines or encoded, and ordinary text may resemble a credential. PasteSafe does not validate credentials or contact providers.

## Privacy and security model

- The static app processes text in browser memory and has no backend.
- The page’s Content Security Policy blocks connections and external script sources.
- It does not use analytics or browser storage for logs.
- Choosing a file reads it locally through the browser’s `FileReader` API.
- Copying uses the browser Clipboard API only after you choose a copy action.

This describes the app in this repository. When using a hosted copy, verify that you trust the site serving it. A compromised browser, browser extension, device, or modified copy can still access text shown in the page.

## Run locally

No build or runtime install is needed to use the page:

```bash
git clone https://github.com/shhrey07/pastesafe.git
cd pastesafe
open index.html
```

On Linux, use `xdg-open index.html`; on Windows, use `start index.html`. You can also serve the folder locally with `npm run serve` after installing the development dependencies with `npm install`.

## Development

Node.js 18 or newer is used for the test and lint scripts.

```bash
npm install
npm test
npm run lint
npm run format:check
```

The sanitization and report-building functions live in [`redact.js`](redact.js), with tests in [`tests/redact.test.js`](tests/redact.test.js). The app has no production package dependencies.

## Contribute

Useful contributions improve coverage without making the output harder to trust. We especially welcome:

- Tests and carefully scoped detectors for real-world credential formats
- False-positive fixes, regression examples, and clear explanations of detector limits
- Accessibility and browser compatibility improvements
- Structured-log support that preserves valid formatting
- Security reviews of the privacy claims and Content Security Policy

Please include safe, synthetic examples in tests—never real credentials or customer logs. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and pull request guidance. For a suspected vulnerability, use GitHub’s private vulnerability reporting on the repository rather than posting exploit details in a public issue.

## License

PasteSafe is available under the [MIT License](LICENSE).
