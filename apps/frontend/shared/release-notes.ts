export const changeLabels = { added: 'Добавлено', changed: 'Изменено', fixed: 'Исправлено' }
export type Change = keyof typeof changeLabels
export type Release = {
  version: string
  date: string
  title: string
} & Partial<Record<Change, string[]>>
export const changes = Object.keys(changeLabels) as Change[]

const normalize = (text: string) => text.toLowerCase().replaceAll('ё', 'е').trim()

export function filterReleases(entries: Release[], query: string, filter: Change | 'all') {
  const text = normalize(query)
  return entries.filter(entry => {
    if (filter !== 'all' && !entry[filter]?.length) return false
    if (!text) return true
    if (/^v?\d+\.\d*(?:\.\d*)?$/.test(text)) {
      const version = text.replace(/^v/, '')
      return version.split('.').length === 3 && !version.endsWith('.')
        ? entry.version === version
        : entry.version.startsWith(version)
    }
    return normalize([entry.title, ...changes.flatMap(key => entry[key] ?? [])].join(' ')).includes(text)
  })
}

export function releaseMarkdown(entry: Release) {
  const lines = ['## ' + entry.title, entry.date]
  for (const key of changes) {
    const notes = entry[key]
    if (notes?.length) lines.push('### ' + changeLabels[key], notes.map(note => '- ' + note).join('\n'))
  }
  return lines.join('\n\n')
}
