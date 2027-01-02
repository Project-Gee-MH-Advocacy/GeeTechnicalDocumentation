import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

const root = resolve(import.meta.dirname, '..')
const scripts = ['answer-paths', 'request-flow', 'system-architecture', 'topology']
function run(dir, name, args, status = 0, write = false) {
  const access = ['--permission', '--allow-fs-read=' + dir]
  if (write) access.push('--allow-fs-write=' + join(dir, 'assets'))
  const child = spawnSync(process.execPath, [...access, join(dir, 'scripts', name + '.mjs'), ...args],
    { encoding: 'utf8', cwd: dir, timeout: 15000 })
  assert.ifError(child.error)
  assert.equal(child.status, status, [name, ...args, child.stderr].join(' '))
  return child
}

test('help and invalid arguments never regenerate files', () => {
  for (const name of [...scripts, 'check-docs']) {
    const help = run(root, name, ['--help']).stdout
    assert.match(help, /Usage:/)
    assert.equal(run(root, name, ['-h']).stdout, help)
    assert.match(run(root, name, ['--chek'], 2).stderr, /Usage:/)
    const flag = name === 'check-docs' ? '--refresh-images' : '--check'
    assert.match(run(root, name, [flag, '--help'], 2).stderr, /Usage:/)
  }
})

test('check mode compares all committed diagrams without write permission', () => {
  for (const name of scripts) assert.match(run(root, name, ['--check']).stdout, /Checked \d+ SVG files/)
})

test('report stale and missing files together, then regenerate only in a temporary copy', t => {
  const dir = mkdtempSync(join(tmpdir(), 'gee diagrams-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const assets = join(dir, 'assets')
  mkdirSync(assets)
  cpSync(join(root, 'scripts'), join(dir, 'scripts'), { recursive: true })
  mkdirSync(join(dir, 'architecture'))
  for (const file of ['architecture/packages.json', 'architecture/stack-counts.json',
    'assets/gee-shield.svg', 'assets/hosted-on-aws.svg']) {
    copyFileSync(join(root, file), join(dir, file))
  }
  const changed = join(assets, 'request-flow.svg')
  writeFileSync(changed, 'stale')
  const check = run(dir, 'request-flow', ['--check'], 1)
  for (const size of ['flow', 'compact', 'mobile']) assert.ok(check.stderr.includes('request-' + size + '.svg'))
  assert.equal(readFileSync(changed, 'utf8'), 'stale')
  assert.equal(readdirSync(assets).length, 3)
  for (const name of scripts) {
    run(dir, name, [], 0, true)
    run(dir, name, ['--check'])
  }
  for (const file of readdirSync(assets)) {
    assert.equal(readFileSync(join(assets, file), 'utf8'), readFileSync(join(root, 'assets', file), 'utf8'), file)
  }
})
