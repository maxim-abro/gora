// Return only to known sections. Never use a login query parameter as a URL.
export function adminLink(origin: string, next: unknown, review?: unknown) {
  if (next !== 'admin' && next !== 'admin-choices' && next !== 'admin-review') return
  const valid = typeof review === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(review)
  const queue = next === 'admin-review' || (next === 'admin-choices' && valid)
  const url = new URL(queue ? '/review' : next === 'admin' ? '/' : '/choices', origin)
  if (queue && valid) url.searchParams.set('review', review)
  return url.href
}
