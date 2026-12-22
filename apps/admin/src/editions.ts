import type { AdminEdition } from '@gora/shared'

type Copy = AdminEdition['copies'][number]
export type Status = 'all' | 'owned' | 'burned' | 'available'
export function ownerName(owner: NonNullable<Copy['owner']>) {
  return owner.nickname || 'Игрок ' + owner.publicId.slice(0, 6).toUpperCase()
}

export function searchEditions(editions: AdminEdition[], input: string, status: Status) {
  const term = input.trim().toLowerCase()
  const serial = /^(?:№|#)?\s*\d+$/.test(term) ? Number(term.replace(/^(?:№|#)\s*/, '')) : null
  const counts = { all: 0, owned: 0, available: 0, burned: 0 }
  const results = []
  for (const { theme, slot, copies } of editions) {
    const groups = {
      owned: [] as { serial: number; publicId: string; name: string }[],
      available: [] as number[],
      returned: [] as number[],
      burned: [] as number[],
    }
    let size = 0
    for (const copy of copies) {
      const bucket = copy.state === 'returned' ? 'available' : copy.state
      if (serial !== null && serial !== copy.serial) continue
      if (term && serial === null && (!copy.owner || !ownerName(copy.owner).toLowerCase().includes(term))) continue
      counts.all++
      counts[bucket]++
      if (status !== 'all' && status !== bucket) continue
      size++
      if (copy.state === 'owned') {
        groups.owned.push({ serial: copy.serial, publicId: copy.owner.publicId, name: ownerName(copy.owner) })
      } else groups[copy.state].push(copy.serial)
    }
    if (size) results.push({ theme, slot, groups, size, capacity: copies.length })
  }
  return { counts, results }
}

// Compress consecutive serials without hiding any gaps between them.
export function ranges(numbers: number[]) {
  const segments: string[] = []
  for (let i = 0; i < numbers.length; i++) {
    const first = numbers[i]
    while (i + 1 < numbers.length && numbers[i + 1] === numbers[i] + 1) i++
    segments.push(first === numbers[i] ? '№' + first : '№' + first + '–' + numbers[i])
  }
  return segments.join(', ')
}
