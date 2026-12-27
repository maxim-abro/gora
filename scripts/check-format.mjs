import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
// Gradually adopt the shared formatter without rewriting untouched legacy files.
const base = process.env.FORMAT_BASE
const args = base
  ? ['diff', '--diff-filter=ACMR', '--name-only', '-z', base, 'HEAD']
  : ['diff', '--diff-filter=ACMR', '--name-only', '-z', 'HEAD']
const git = (...args) => execFileSync('git', args).toString().split('\0')
const files = [
  ...new Set([...git(...args), ...git('ls-files', '--others', '--exclude-standard', '-z')]),
].filter(file => /\.(?:[cm]?js|ts|vue|css)$/.test(file) && existsSync(file))
if (files.length) {
  const check = spawnSync(process.execPath, ['node_modules/prettier/bin/prettier.cjs', '--check', ...files], {
    stdio: 'inherit',
  })
  process.exitCode = check.status ?? 1
}
