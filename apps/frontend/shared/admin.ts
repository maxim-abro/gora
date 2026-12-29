// Return only to known sections. Never use a login query parameter as a URL.
export function adminLink(origin: string, next: unknown, review?: unknown, player?: unknown) {
  if (next === 'admin-franchises') return new URL('/franchises', origin).href
  if (next === 'admin-ai') return new URL('/ai', origin).href
  if (next === 'admin-operations') return new URL('/operations', origin).href
  if (next === 'admin-legal') return new URL('/legal', origin).href
  if (next === 'admin-users') return new URL('/users', origin).href
  if (next === 'admin-tasks') return new URL('/tasks', origin).href
  if (next === 'admin-interface') return new URL('/interface', origin).href
  if (next === 'admin-games') return new URL('/games', origin).href
  if (next === 'admin-editions') return new URL('/editions', origin).href
  if (next === 'admin-history') {
    const url = new URL('/history', origin)
    if (
      typeof player === 'string' &&
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(player)
    ) {
      url.searchParams.set('player', player)
    }
    return url.href
  }
  if (next !== 'admin' && next !== 'admin-choices' && next !== 'admin-review') return
  const valid = typeof review === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(review)
  const queue = next === 'admin-review' || (next === 'admin-choices' && valid)
  const url = new URL(queue ? '/review' : next === 'admin' ? '/' : '/choices', origin)
  if (queue && valid) url.searchParams.set('review', review)
  return url.href
}
