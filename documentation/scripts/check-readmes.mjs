// Node.js 24. Read only the guide and named sibling checkouts. No API or credentials.
import { readFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { headings, prose, repositoryEntries } from './markdown.mjs'
import inventory from '../architecture/packages.json' with { type: 'json' }

const guide = 'GeeTechnicalDocumentation'
const org = 'https://github.com/Project-Gee-MH-Advocacy/'
const here = resolve(import.meta.dirname, '../..')
const nav = '[ProjectGee.com](https://projectgee.com/) · [How Gee works](https://projectgee.com/rights/how-it-works) · ' +
  '[Technical documentation](' + org + guide + '#readme)'
const pages = new Map()
const errors = new Set()
let checked = 0

// Equal backtick runs can span lines, but not a blank line.
const codeSpan = /(?<![\\`])(`+)(?!`)(?:[^\n]|\n(?![ \t]*\n))*?(?<!`)\1(?!`)/g
const hidden = /<!--[\s\S]*?(?:-->|$)|<pre(?=[\s>])[^>]*>[\s\S]*?(?:<\/pre\s*>|$)/
const markup = new RegExp(codeSpan.source + '|' + hidden.source, 'gi')

function page(file) {
  if (!pages.has(file)) {
    try {
      // Keep literal tags inside code and preserve line breaks for headings.
      const body = prose(readFileSync(file, 'utf8')).replace(markup,
        (text, ticks) => ticks ? text : text.replace(/[^\n]/g, ''))
      pages.set(file, { body, ids: headings(body) })
    } catch (error) {
      errors.add(file + ' (' + error.code + ')')
      pages.set(file, { body: '', ids: new Set() })
    }
  }
  return pages.get(file)
}

// A quote consumes the marker and up to one column. Tabs reach the next tab stop.
function quoteIndent(prefix) {
  let column = 0
  for (const char of prefix) column += char === '\t' ? 4 - column % 4 : 1
  return ' '.repeat(Math.max(0, column - prefix.indexOf('>') - 2))
}

// shortcut: The template uses one quote level. Use a full parser for nested lists or quotes.
function noteText(body) {
  // Parse fences within each quote. Inline code cannot cross a quote boundary.
  const blocks = body.replace(/^ {0,3}>.*(?:\n {0,3}>.*)*/gm, quote => {
    const content = quote.replace(/^ {0,3}>[ \t]*/gm, quoteIndent)
    return '\n\n' + prose(content).replace(/^ {0,3}(?=\S)/gm, '> ') + '\n\n'
  })
  return blocks.replace(/^(?: {4}| {0,3}\t).*$/gm, '').replace(codeSpan, ' ')
}

const overview = page(join(here, 'README.md')).body
const paused = noteText(overview).includes('GitHub Actions is paused')
const index = overview.split('### Repository index')[1]?.split(/^##+ /m)[0] || ''
const roots = new Map([[guide, here]])
const mapped = inventory.groups.flatMap(group => group.items).filter(item => !item.owner)
const repositories = new Map([...mapped, ...inventory.additionalRepositories].map(item => [item.name, item]))
const restricted = new Set()
for (const [, name, href] of repositoryEntries(index)) {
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
  if (name === guide) continue
  if (!body.startsWith('# ' + name + '\n')) errors.add(name + ' needs its package title')
  const notes = noteText(body)
  if (!notes.includes(nav)) errors.add(name + ' needs the shared navigation')
  if (!/^ {0,3}> \*\*Local verification\*\*/m.test(notes)) errors.add(name + ' needs a local check')
  if (name === 'GeeBackendService') {
    if (!notes.includes('[DEV web](#github-actions-for-dev-web)') || !notes.includes('[DEV workers](#github-actions-for-dev-workers)') ||
        !body.includes('github.event.repository.private == true') || !notes.includes('While this repository is public, GitHub skips')) {
      errors.add('Describe the two DEV workflows and their private repository requirement')
    }
  } else if (paused !== notes.includes('GitHub Actions is paused')) {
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
      const match = path.slice(org.length).match(/^(\w+)(?:\/blob\/main\/(.+\.md))?\/?$/)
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
