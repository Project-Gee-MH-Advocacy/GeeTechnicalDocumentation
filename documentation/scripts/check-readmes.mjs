// Node.js 24. Read only the guide and named sibling checkouts. No API or credentials.
import { readFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { headings, prose } from './markdown.mjs'
import inventory from '../architecture/packages.json' with { type: 'json' }

const guide = 'GeeTechnicalDocumentation'
const org = 'https://github.com/Project-Gee-MH-Advocacy/'
const here = resolve(import.meta.dirname, '../..')
const nav = '[ProjectGee.com](https://projectgee.com/) · [How Gee works](https://projectgee.com/rights/how-it-works) · ' +
  '[Technical documentation](' + org + guide + '#readme)'
const pages = new Map()
const errors = new Set()
let checked = 0
function page(file) {
  if (!pages.has(file)) {
    try {
      const body = prose(readFileSync(file, 'utf8'))
      pages.set(file, { body, ids: headings(body) })
    } catch (error) {
      errors.add(file + ' (' + error.code + ')')
      pages.set(file, { body: '', ids: new Set() })
    }
  }
  return pages.get(file)
}

const overview = page(join(here, 'README.md')).body
const index = overview.split('### Repository index')[1]?.split(/^##+ /m)[0] || ''
const roots = new Map([[guide, here]])
const mapped = inventory.groups.flatMap(group => group.items).filter(item => !item.owner)
const repositories = new Map([...mapped, ...inventory.additionalRepositories].map(item => [item.name, item]))
const restricted = new Set()
for (const [, name, href] of index.matchAll(/^\| \[(Gee\w+)\]\(([^)]+)\) \|/gm)) {
  if (href !== org + name) errors.add('Check the repository link for ' + name)
  const item = repositories.get(name)
  if (!item) {
    errors.add('Unknown package ' + name)
    continue
  }
  const privateLabel = item.visibility === 'private'
  if (privateLabel) restricted.add(name)
  if (name !== guide && item.readme !== 'none' && (!privateLabel || process.argv.includes('--include-private'))) {
    roots.set(name, resolve(here, '..', name))
  }
}
if (roots.size < 2) errors.add('No packages found in the repository index')

const queue = new Set()
for (const [name, root] of roots) {
  const file = join(root, 'README.md')
  queue.add(file)
  const { body } = page(file)
  if (!body || name === guide) continue
  if (!body.startsWith('# ' + name + '\n')) errors.add(name + ' needs its package title')
  // A starter README has a title and description. Check its links below too.
  if (repositories.get(name)?.readme === 'starter' && body.trim().split('\n').length === 2) continue
  if (!body.includes(nav)) errors.add(name + ' needs the shared navigation')
  if (!body.includes('> **Local verification**')) errors.add(name + ' needs a local check')
  if (name === 'GeeBackendService') {
    if (!body.includes('[DEV web](#github-actions-for-dev-web)') || !body.includes('[DEV workers](#github-actions-for-dev-workers)') ||
        !body.includes('github.event.repository.private == true') || !body.includes('While this repository is public, GitHub skips')) {
      errors.add('Describe the two DEV workflows and their private repository requirement')
    }
  } else if (overview.includes('GitHub Actions is paused') !== body.includes('GitHub Actions is paused')) {
    errors.add(name + ' disagrees with the guide on the GitHub Actions pause')
  }
}

// Follow linked README files once. Treat pinned links as historical snapshots.
for (const file of queue) {
  const { body } = page(file)
  for (const [, href] of body.matchAll(/(?:\]\(|<a\b[^>]*\shref=")([^\s)"]+)/gi)) {
    let [path, fragment] = href.split('#')
    let target
    if (path.startsWith(org)) {
      const match = path.slice(org.length).match(/^(Gee\w+)(?:\/blob\/main\/(.+\.md))?\/?$/)
      if (!match) continue
      if (repositories.get(match[1])?.readme === 'none' && path === org + match[1] && !fragment) continue
      if (!roots.has(match[1])) {
        if (!restricted.has(match[1])) errors.add(file + ' → unknown repository ' + href)
        continue
      }
      target = resolve(roots.get(match[1]), match[2] || 'README.md')
      if (!match[2] && fragment === 'readme') fragment = ''
    } else {
      if (path && (!path.endsWith('.md') || /^(?:[a-z]+:|\/)/i.test(path))) continue
      target = path ? resolve(dirname(file), decodeURIComponent(path)) : file
    }
    if (![...roots.values()].some(root => target.startsWith(root + sep))) {
      errors.add(file + ' → outside the checkouts ' + href)
      continue
    }
    checked++
    const { ids } = page(target)
    if (target.endsWith(sep + 'README.md')) queue.add(target)
    if (fragment && !ids.has(decodeURIComponent(fragment))) errors.add(file + ' → unknown heading ' + href)
  }
}

if (errors.size) {
  console.error([...errors].join('\n'))
  process.exitCode = 1
} else {
  console.log(roots.size + ' repositories, ' + queue.size + ' READMEs, ' + checked + ' Markdown links checked offline.')
}
