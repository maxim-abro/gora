import { readFileSync } from 'node:fs';
export function required(name: string) {
  const v = process.env[name];
  if (!v) throw new Error('Missing ' + name);
  return v;
}
export function secret(name: string) {
  const path = process.env[name + '_FILE'];
  return path ? readFileSync(path, 'utf8').trimEnd() : required(name);
}
export function origin(value: string) {
  const url = new URL(value);
  if (
    url.origin !== value ||
    !['http:', 'https:'].includes(url.protocol) ||
    (process.env.NODE_ENV === 'production' && url.protocol !== 'https:')
  )
    throw new Error('Invalid origin');
  return url.origin;
}
