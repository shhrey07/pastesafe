const rules = [
  {
    name: 'private key block',
    type: 'PRIVATE KEY',
    pattern:
      /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/g,
  },
  {
    name: 'authorization header',
    type: 'AUTHORIZATION',
    pattern: /(\bAuthorization\s*:\s*(?:Bearer|Basic)\s+)[^\s,;]+/gi,
    replacement: '$1[REDACTED:AUTHORIZATION]',
  },
  {
    name: 'credential assignment',
    type: 'SECRET',
    pattern:
      /(["']?\b(?:api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|passwd|secret|token)\b["']?\s*[:=]\s*["']?)([^"'\s,;}]+)(["']?)/gi,
    replacement: '$1[REDACTED:SECRET]$3',
  },
  {
    name: 'GitHub token',
    type: 'GITHUB TOKEN',
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
  },
  {
    name: 'cloud or model API key',
    type: 'API KEY',
    pattern: /\b(?:AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,})\b/g,
  },
  {
    name: 'chat service token',
    type: 'SERVICE TOKEN',
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
  },
  {
    name: 'URL credentials',
    type: 'URL CREDENTIALS',
    pattern: /([a-z][a-z0-9+.-]*:\/\/)[^\s/@:]+:[^\s/@]+@/gi,
    replacement: '$1[REDACTED]@',
  },
];

function applyReplacement(text, counts, rule) {
  let matched = 0;
  const output = text.replace(rule.pattern, (...args) => {
    matched += 1;
    if (rule.replacement) {
      return rule.replacement.replace(/\$(\d+)/g, (_, group) => args[Number(group)] ?? '');
    }
    return `[REDACTED:${rule.type}]`;
  });
  if (matched) counts[rule.type] = (counts[rule.type] ?? 0) + matched;
  return output;
}

export function redactText(input, options = {}) {
  let text = String(input ?? '');
  const counts = {};
  for (const rule of rules) text = applyReplacement(text, counts, rule);

  if (options.localPaths !== false) {
    text = applyReplacement(text, counts, {
      name: 'local home path',
      type: 'LOCAL PATH',
      pattern: /(\/Users\/|\/home\/)([^/\s]+)|([A-Za-z]:\\Users\\)([^\\\s]+)/g,
      replacement: '$1[REDACTED:LOCAL PATH]$3',
    });
  }
  if (options.emails === true) {
    text = applyReplacement(text, counts, {
      name: 'email address',
      type: 'EMAIL',
      pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    });
  }

  return {
    text,
    counts,
    total: Object.values(counts).reduce((sum, count) => sum + count, 0),
  };
}

export function buildIssueReport(fields, sanitizedLog) {
  const title = fields.title?.trim() || 'Bug report';
  const environment = fields.environment?.trim() || 'Not provided';
  const steps = fields.steps?.trim() || '1. Describe the steps that trigger the problem.';
  const expected = fields.expected?.trim() || 'Not provided';
  const actual = fields.actual?.trim() || 'Not provided';
  const log = String(sanitizedLog ?? '').trim() || 'No sanitized log attached.';
  const longestFence = Math.max(0, ...Array.from(log.matchAll(/`+/g), (match) => match[0].length));
  const fence = '`'.repeat(Math.max(3, longestFence + 1));
  return `## Summary\n${title}\n\n## Environment\n${environment}\n\n## Steps to reproduce\n${steps}\n\n## Expected behavior\n${expected}\n\n## Actual behavior\n${actual}\n\n## Sanitized log\n\n${fence}text\n${log}\n${fence}\n`;
}
