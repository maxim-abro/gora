import releases from '../shared/releases.json' with { type: 'json' }
import { releaseMarkdown } from '../shared/release-notes.ts'

const version = process.argv[2]?.replace(/^v/, '') ?? releases[0].version
const release = releases.find(entry => entry.version === version)
if (!release) {
  console.error('Нет опубликованной версии ' + version)
  process.exitCode = 1
} else {
  console.log(releaseMarkdown(release))
}
