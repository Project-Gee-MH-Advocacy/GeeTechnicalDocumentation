import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

test('package READMEs must include the shared notes, even for former starters', t => {
  const root = mkdtempSync(join(tmpdir(), 'gee-readmes-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const guide = join(root, 'GeeTechnicalDocumentation')
  for (const file of ['scripts/check-readmes.mjs', 'scripts/markdown.mjs', 'architecture/packages.json']) {
    cpSync(join(import.meta.dirname, '..', file), join(guide, 'documentation', file))
  }

  const org = 'https://github.com/Project-Gee-MH-Advocacy/'
  function check(name, source, error) {
    mkdirSync(join(root, name), { recursive: true })
    writeFileSync(join(root, name, 'README.md'), source)
    writeFileSync(join(guide, 'README.md'), 'GitHub Actions is paused\n\n### Repository index\n\n' +
      '- **Repository** — [' + name + '](' + org + name + ')\n  - **Type** — Test\n  - **What it owns** — Example\n')
    const result = spawnSync(process.execPath, ['documentation/scripts/check-readmes.mjs'], {
      cwd: guide, encoding: 'utf8'
    })
    assert.equal(result.status, error ? 1 : 0, JSON.stringify(source) + '\n' + result.stderr)
    if (error instanceof RegExp) assert.match(result.stderr, error)
    else if (error) assert.ok(result.stderr.includes(name + ' ' + error), result.stderr)
  }

  const portal = 'GeeDeveloperTools'
  const integration = 'GeeAgentIntegrationTests'
  const journey = 'GeeAgentPatientJourneyTests'
  const title = '# ' + portal + '\n'
  const stub = title + 'Developer portal for Project Gee public repositories, pull requests and AWS site checks.\n'
  check(portal, stub, 'needs the shared navigation')
  check('GeeAgentBusinessLogicImpl', '# GeeAgentBusinessLogicImpl\n' +
    'Java 21 answer drafting and evidence verification for Project Gee.\n', 'needs the shared navigation')
  check(integration, '# ' + integration + '\nOffline integration tests.\n', 'needs the shared navigation')
  check(journey, '# ' + journey + '\nBrowser journeys.\n', 'needs the shared navigation')
  check(portal, stub.replace(portal, journey), 'needs its package title')
  for (const description of ['', '## Tests', '<!-- placeholder -->', '---', '[]()', 'A different portal.']) {
    check(portal, title + description + '\n', 'needs the shared navigation')
  }
  for (const extra of ['More text', '~~~sh\nnpm test\n~~~', '```sh\nnpm test']) {
    check(portal, stub + extra + '\n', 'needs the shared navigation')
  }

  const nav = '[ProjectGee.com](https://projectgee.com/) · [How Gee works](https://projectgee.com/rights/how-it-works) · ' +
    '[Technical documentation](' + org + 'GeeTechnicalDocumentation#readme)'
  const local = '> **Local verification**'
  const pause = 'GitHub Actions is paused'
  const notes = '\n' + nav + '\n\n' + local + '\n> ' + pause + '\n'
  for (const name of [integration, journey, portal, 'GeeAgentBusinessLogicImpl']) {
    const heading = '# ' + name + '\n'
    const full = heading + notes
    check(name, full)
    check(name, '', 'needs its package title')
    check(name, heading + '~~~md\n' + notes + '~~~\n', 'needs the shared navigation')
    check(name, heading + '<!--' + notes + '-->\n', 'needs the shared navigation')
    check(name, heading + notes.replace(/^(.+)$/gm, '    $1'), 'needs the shared navigation')
    check(name, heading + notes.replace(/^(.+)$/gm, '`$1`'), 'needs the shared navigation')
    check(name, full.replace('How Gee works', 'Guide'), 'needs the shared navigation')
    check(name, full.replace('Local verification', 'Tests'), 'needs a local check')
    check(name, full.replace('GitHub Actions is paused', ''), 'disagrees with the guide')
  }
  const full = title + notes
  const visible = nav + '\n\n' + local + ' · ' + pause + '.\n'
  const example = 'Type `<!--` to start a comment.\n\n'
  const missing = '[broken](absent.md)\n'
  check(portal, title + '\n' + visible + '\n' + example + missing, /absent\.md \(ENOENT\)/)
  check(portal, title + '\n<pre>\n' + visible + '</pre>\n', 'needs the shared navigation')
  check(portal, title + '\n' + example + visible)
  check(portal, title + '\n<PRE class="sample">\n' + missing + '</PRE>\n\n' + visible)
  check(portal, title + '\n``<pre>`` <!-- example --> ' + nav + '\n\n' + local +
    ' · [Setup](#2-run-locally). ' + pause + '.\n\n## 2. Run locally\n')
  check(portal, full.replace(nav, '\t' + nav), 'needs the shared navigation')
  check(portal, full.replace(nav, '``example\n' + nav + '\n``'), 'needs the shared navigation')
  check(portal, full.replace(local, '`' + local + '`'), 'needs a local check')
  check(portal, full.replace(pause, '`' + pause + '`'), 'disagrees with the guide')
  check(portal, full.replace('> ' + pause, '\n>     ' + pause), 'disagrees with the guide')
  check(portal, full.replace('> ' + pause, '\n>\t\t' + pause), 'disagrees with the guide')
  const quoted = '> ' + nav + '\n>\n' + local + '\n> ' + pause + '\n'
  check(portal, title + '\n' + quoted)
  check(portal, title + '\n> ~~~md\n' + quoted + '> ~~~\n', 'needs the shared navigation')
  check(portal, title + '\n' + nav + '\n\n> ~~~md\n' + local + '\n> ' + pause + '\n> ~~~\n', 'needs a local check')
  check(portal, full.replace(local, 'An unmatched `\n' + local + ' · Run `npm test`.'))
  check(portal, title + '\n> ~~~md\n> example\n' + notes)
  check(portal, title + '\n   ' + nav + ' · [More](https://projectgee.com/)\n\n' +
    local + ' · Run `npm test`. ' + pause + '.\n')
})
