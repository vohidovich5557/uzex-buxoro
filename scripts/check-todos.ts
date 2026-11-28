/**
 * Pre-build check (02-FRONTEND-ARCHITECTURE.md §10).
 * Production deploys (VERCEL_ENV=production, or CHECK_TODOS=strict) FAIL while any
 * "TODO(company)" value remains in content/company.ts, the message files, or the site URL.
 * Local builds and preview deploys only print a warning, so the site can be reviewed
 * before the company supplies its data.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const files = ['src/content/company.ts', 'messages/uz.json', 'messages/ru.json'];
const MARK = 'TODO(company)';

const hits: string[] = [];
for (const rel of files) {
  const lines = fs.readFileSync(path.join(root, rel), 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    const code = line.replace(/\/\*\*?.*?\*\/|^\s*\*.*$|\/\/.*$/g, ''); // ignore comments
    if (
      code.includes(`'${MARK}'`) ||
      code.includes(`"${MARK}"`) ||
      (rel.endsWith('.json') && code.includes(MARK))
    ) {
      hits.push(`${rel}:${i + 1}  ${line.trim()}`);
    }
  });
}
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
if (!siteUrl || siteUrl.includes('TODO'))
  hits.push(`env NEXT_PUBLIC_SITE_URL is not set to the real domain`);

const strict = process.env.VERCEL_ENV === 'production' || process.env.CHECK_TODOS === 'strict';

if (hits.length === 0) {
  console.log('✔ check-todos: no TODO(company) values remain.');
  process.exit(0);
}

const header = `${hits.length} TODO(company) value(s) still missing:`;
const body = hits.map((h) => `  • ${h}`).join('\n');
if (strict) {
  console.error(
    `\n✖ check-todos: ${header}\n${body}\n\nFill them in before deploying to production.\n`,
  );
  process.exit(1);
} else {
  console.warn(
    `\n⚠ check-todos: ${header}\n${body}\n(Allowed for local/preview builds. Production deploys will fail.)\n`,
  );
}
