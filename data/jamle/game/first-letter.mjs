export function firstLetter(name) {
  return Array.from(name.replace(/^the\s+/i, ''))[0];
}
