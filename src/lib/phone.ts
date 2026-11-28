/** Formats any input into the Uzbek mask "+998 XX XXX XX XX". */
export function formatUzPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('998')) digits = digits.slice(3);
  digits = digits.slice(0, 9);
  const parts = [
    digits.slice(0, 2),
    digits.slice(2, 5),
    digits.slice(5, 7),
    digits.slice(7, 9),
  ].filter(Boolean);
  return parts.length ? `+998 ${parts.join(' ')}` : '+998 ';
}

/** "998901234567" → "+998 90 123 45 67" */
export function prettyUzPhone(digits: string): string {
  return formatUzPhone(digits).trim();
}
