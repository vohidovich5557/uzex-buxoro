/**
 * Pre-build check (02-FRONTEND-ARCHITECTURE.md §10).
 * Lists every "TODO(company)" value still missing in content/company.ts and the message files.
 * By default it only WARNS, so the site can be deployed while the company supplies its data
 * (missing rows are hidden in production builds). Set CHECK_TODOS=strict (e.g. as a Vercel
 * environment variable) to make the build FAIL until everything is filled in.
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
    if (/export const TODO\s*=/.test(code)) return; // the marker definition itself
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
  hits.push('env NEXT_PUBLIC_SITE_URL is not set to the real domain');

const strict = process.env.CHECK_TODOS === 'strict';

if (hits.length === 0) {
  console.log('✔ check-todos: no TODO(company) values remain.');
  process.exit(0);
}

const header = `${hits.length} TODO(company) value(s) still missing:`;
const body = hits.map((h) => `  • ${h}`).join('\n');
if (strict) {
  console.error(
    `\n✖ check-todos: ${header}\n${body}\n\nFill them in before deploying (CHECK_TODOS=strict).\n`,
  );
  process.exit(1);
} else {
  console.warn(
    `\n⚠ check-todos: ${header}\n${body}\n(Build continues; these rows are hidden on the live site. Set CHECK_TODOS=strict to block deploys.)\n`,
  );
}
