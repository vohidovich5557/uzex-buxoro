/**
 * Content QA: uz/ru message files have identical keys, Uzbek text uses ʻ (U+02BB) / ʼ (U+02BC)
 * instead of ASCII apostrophes, and the car-plate service never mentions an auction.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const uz = JSON.parse(fs.readFileSync(path.join(root, 'messages/uz.json'), 'utf8'));
const ru = JSON.parse(fs.readFileSync(path.join(root, 'messages/ru.json'), 'utf8'));
const errors: string[] = [];

function shape(v: unknown, p = ''): string[] {
  if (Array.isArray(v))
    return [`${p}[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${p}[${i}]`))];
  if (v && typeof v === 'object')
    return Object.entries(v).flatMap(([k, x]) => shape(x, p ? `${p}.${k}` : k));
  return [p];
}
const a = new Set(shape(uz));
const b = new Set(shape(ru));
for (const k of a) if (!b.has(k)) errors.push(`ru.json is missing ${k}`);
for (const k of b) if (!a.has(k)) errors.push(`uz.json is missing ${k}`);

function strings(v: unknown, p = ''): Array<[string, string]> {
  if (typeof v === 'string') return [[p, v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => strings(x, `${p}[${i}]`));
  if (v && typeof v === 'object')
    return Object.entries(v).flatMap(([k, x]) => strings(x, p ? `${p}.${k}` : k));
  return [];
}
for (const [k, s] of strings(uz)) {
  if (/['‘’`]/.test(s))
    errors.push(`uz.${k}: ASCII/curly apostrophe — use ʻ (U+02BB) or ʼ (U+02BC): "${s}"`);
}
const plate = JSON.stringify([uz.services.items.plate, ru.services.items.plate]).toLowerCase();
if (/auksion|аукцион/.test(plate))
  errors.push('Car plate service must never be described as an auction');

if (errors.length) {
  console.error('✖ check-messages:\n' + errors.map((e) => '  • ' + e).join('\n'));
  process.exit(1);
}
console.log(`✔ check-messages: ${a.size} keys match, Uzbek apostrophes OK, plate wording OK.`);
