import assert from 'node:assert/strict'
import test from 'node:test'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import pkg from '../package.json' with { type: 'json' }
import releases from '../shared/releases.json' with { type: 'json' }
import draft from '../../../releases/draft.json' with { type: 'json' }
import { changes, changeLabels, filterReleases, releaseMarkdown } from '../shared/release-notes.ts'

function checkNotes(notes) {
  for (const [section, items] of Object.entries(notes)) {
    assert.ok(changes.includes(section), section)
    assert.ok(Array.isArray(items) && items.length)
    assert.equal(new Set(items).size, items.length)
    for (const item of items) assert.ok(typeof item === 'string' && item.trim())
  }
}

test('published history matches the site and is strictly ordered without rebuilds or drafts', () => {
  assert.equal(releases[0].version, pkg.version)
  assert.equal(releases.at(-1).version, '0.1.1')
  const compare = new Intl.Collator('en', { numeric: true }).compare
  for (const [i, entry] of releases.entries()) {
    const { version, title, date, ...notes } = entry
    assert.match(version, /^\d+\.\d+\.\d+$/)
    assert.ok(title.trim())
    assert.equal(new Date(date).toISOString().slice(0, 10), date)
    if (i) {
      assert.ok(releases[i - 1].date >= date, date)
      assert.ok(compare(releases[i - 1].version, version) > 0, version)
    }
    assert.ok(Object.keys(notes).length > 0, version)
    checkNotes(notes)
  }
  checkNotes(draft)
})

test('release search accepts version labels, letters with ё and combined filters', () => {
  assert.deepEqual(
    filterReleases(releases, ' v0.5.0 ', 'all').map(r => r.version),
    ['0.5.0'],
  )
  assert.deepEqual(filterReleases(releases, 'КРАФТ', 'added').filter(r => r.version === '0.42.0').length, 1)
  assert.ok(filterReleases(releases, '300', 'added').some(r => r.version === '0.39.0'))
  assert.ok(filterReleases(releases, 'счетчик', 'fixed').some(r => r.version === '0.53.3'))
  assert.equal(filterReleases(releases, '0.55.0', 'fixed').length, 0)
  assert.equal(filterReleases(releases, '', 'all').length, releases.length)
})

test('GitHub Release uses the same public notes and omits empty sections', () => {
  const entry = releases.find(r => r.version === '0.7.1')
  const script = fileURLToPath(new URL('./release-notes.mjs', import.meta.url))
  const output = execFileSync(process.execPath, [script, 'v0.7.1'], { encoding: 'utf8' })
  assert.equal(output.trim(), releaseMarkdown(entry))
  assert.ok(output.includes(entry.date) && output.includes(entry.title))
  for (const key of changes) {
    assert.equal(output.includes('### ' + changeLabels[key]), !!entry[key])
    for (const note of entry[key] ?? []) assert.ok(output.includes('- ' + note))
  }
})
