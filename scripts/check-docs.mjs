// Run with Node 24 from any directory. Only repository links are checked.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { renderPaths } from './answer-paths.mjs'
import { renderArchitecture } from './system-architecture.mjs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const files = new Set()
const pages = new Map()
const images = new Set()
const errors = []
let links = 0

function scan(dir) {
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (['.git', 'node_modules', 'regression'].includes(entry.name)) continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) scan(path)
    if (entry.isFile()) files.add(path)
  }
}

// Ignore example snippets. Preserve line breaks so headings keep their boundaries.
function prose(source) {
  let fence
  return source.split(/\r?\n/).map(line => {
    if (fence) {
      if (fence.test(line)) fence = undefined
      return ''
    }
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1]
    if (!marker) return line
    fence = new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`)
    return ''
  }).join('\n')
}

// GitHub-style anchors for the ATX headings used here, including duplicate titles.
function headings(body) {
  const ids = new Set()
  for (const [, title] of body.matchAll(/^ {0,3}#{1,6}[ \t]+(.+)$/gm)) {
    const slug = title.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-')
    let id = slug
    for (let i = 1; ids.has(id); i++) id = `${slug}-${i}`
    ids.add(id)
  }
  // Older bookmarks still point at the original numbered section names.
  for (const [, name] of body.matchAll(/<a\b[^>]*\sname=["']([^"']+)["']/gi)) ids.add(name)
  return ids
}

function checkLink(from, href) {
  if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) return
  links++
  const [path, fragment] = href.split('#')
  const file = decodeURIComponent(path.split('?')[0])
  const target = file ? join(dirname(from), file) : from
  if (!files.has(target)) errors.push(`${from} → missing file ${href}`)
  else if (fragment && pages.has(target) && !pages.get(target).ids.has(decodeURIComponent(fragment))) {
    errors.push(`${from} → unknown heading ${href}`)
  }
}

scan('')
const read = path => readFileSync(join(root, path), 'utf8')

// A new URL keeps a cached diagram from describing an older version of the README.
const versioned = file => file + '?v=' + createHash('sha256').update(read(file)).digest('hex').slice(0, 12)
if (process.argv.includes('--refresh-images')) {
  const original = read('README.md')
  const updated = original.replace(/(src(?:set)?=")(assets\/(?:(?:request|system|paths)-[\w-]+|project-gee)\.svg)(?:\?v=[\da-f]+)?"/g,
    (_, attr, file) => attr + versioned(file) + '"')
  if (updated !== original) writeFileSync(join(root, 'README.md'), updated)
}

for (const file of files) {
  if (!file.endsWith('.md')) continue
  const body = prose(read(file))
  pages.set(file, { body, ids: headings(body) })
}

for (const [file, { body }] of pages) {
  for (const [, href] of body.matchAll(/(?:\]\(|^ {0,3}\[[^\]\n]+\]:)\s*<?([^\s)>]+)/gm)) {
    checkLink(file, href)
  }
  for (const [, href] of body.matchAll(/<a\b[^>]*\shref=["']([^"']+)["']/gi)) {
    checkLink(file, href)
  }
  for (const [tag] of body.matchAll(/<(?:source|img)\b[^>]*>/gi)) {
    if (/^<img/i.test(tag) && !tag.match(/\salt=(["'])(.*?)\1/is)?.[2].trim()) {
      errors.push(`${file} → missing image alt text`)
    }
    for (const [, urls] of tag.matchAll(/\ssrc(?:set)?=["']([^"']+)["']/gi)) {
      for (const candidate of urls.split(',')) {
        const url = candidate.trim().split(/\s+/)[0]
        checkLink(file, url)
        if (file === 'README.md') images.add(url)
      }
    }
  }
}

// Public guide chapters share one compact menu. Templates are copied into other repositories.
const commonMenu = ['Overview', 'Website', 'Answer checks', 'Testing', 'Privacy', 'Sources', 'Packages']
for (const [file, { body }] of pages) {
  if (file !== 'README.md' && !/^(architecture|quality|standards|examples)\//.test(file)) continue
  const menu = body.match(/<p align="center">([\s\S]*?)<\/p>/)?.[1] || ''
  const labels = [...menu.matchAll(/<a href="[^"]+">(.+?)<\/a>/g)].map(m => m[1].replace(/<[^>]+>/g, ''))
  if (labels.join('|') !== commonMenu.join('|')) errors.push(file + ' → inconsistent guide navigation')
}

const readme = pages.get('README.md').body
const routes = ['POST /gee-answer', 'POST /answer-metrics']
const question = 'How do I request an MHRB hearing?'
const branding = 'Powered by AWS'
const answerComponents = ['Amazon Bedrock', 'GeeFactCheckerOracle', 'GeeAgentOrchestrator']
function requireLabels(file, text, labels) {
  for (const label of labels) {
    if (!text.includes(label)) errors.push(`${file} → missing “${label}”`)
  }
}

requireLabels('README.md', readme, [branding, question, ...routes, ...answerComponents, 'Oracle confidence'])
// The fresh checkout and fixture links must use the same test revision as CI.
const workflow = read('.github/workflows/documentation.yml')
const revision = workflow.match(/repository: Project-Gee-MH-Advocacy\/GeeTestingPlatform\s+ref: ([a-f0-9]{40})\b/)?.[1]
if (!revision) errors.push('documentation.yml → missing GeeTestingPlatform revision')
else requireLabels('README.md', read('README.md'), [
  'GeeTestingPlatform/tree/' + revision,
  'GeeTestingPlatform/blob/' + revision + '/web/consent.cjs',
  'git checkout --detach ' + revision
])

const layouts = [
  'paths-wide', 'paths-compact', 'paths-mobile',
  'system-architecture', 'system-compact', 'system-mobile',
  'request-flow', 'request-compact', 'request-mobile'
]
// Keep all three architecture diagrams in sync with the public package index.
const componentIndex = readme.split('### Repository index')[1]?.split('### ')[0] ?? ''
const components = [...componentIndex.matchAll(/^\| \[(Gee\w+)\]\(/gm)].map(match => match[1])
if (new Set(components).size < 11) errors.push('README.md → incomplete public component index')
const architectureLabels = [
  ...components, 'Answer service', 'Amazon API Gateway', 'AWS Lambda', 'S3', 'DynamoDB',
  'EventBridge', 'CloudWatch', 'Model readiness', 'BUILD AND RELEASE'
]
for (const name of ['project-gee', ...layouts]) {
  const file = `assets/${name}.svg`
  if (!files.has(file)) {
    errors.push(`Missing image ${file}`)
    continue
  }
  const url = versioned(file)
  if (!images.has(url)) errors.push(`README.md → expected ${url}. Run node scripts/check-docs.mjs --refresh-images`)
  const svg = read(file)
  for (const tag of ['title', 'desc']) {
    const label = svg.match(new RegExp(`<${tag}\\b[^>]*>([^<]*)</${tag}>`))?.[1]
    if (!label?.trim()) errors.push(`${file} → missing ${tag}`)
  }
  const visible = [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)]
    .map(([, label]) => label.replace(/<[^>]*>/g, '')).join(' ').replace(/\s+/g, ' ')
  if (name === 'project-gee') {
    requireLabels(file, visible, ['Project Gee', 'TECHNICAL DOCUMENTATION'])
    continue
  }
  if (name.startsWith('paths-')) {
    requireLabels(file, visible, [
      'ProjectGee.com', 'WEBSITE CODE', 'Oracle confidence', 'PRIVATE DEV', 'Simulated model', ...answerComponents
    ])
    if (svg !== renderPaths(name.slice('paths-'.length))) {
      errors.push(`${file} → regenerate with node scripts/answer-paths.mjs`)
    }
    continue
  }
  const labels = name.startsWith('system') ? [branding, 'GET /rights'] : [question]
  requireLabels(file, visible, ['JAVA INTEGRATION DESIGN', ...labels, ...routes, ...answerComponents])
  if (name.startsWith('system-')) {
    requireLabels(file, visible, architectureLabels)
    if (svg !== renderArchitecture(name.slice('system-'.length))) {
      errors.push(`${file} → regenerate with node scripts/system-architecture.mjs`)
    }
  }
  if (name.startsWith('request')) {
    const steps = [...svg.matchAll(/<circle cx="(\d+)" cy="(\d+)"/g)]
    if (steps.length !== 9 || steps.some(([, x, y], i) =>
      x !== steps[0][1] || (i > 0 && Number(y) <= Number(steps[i - 1][2])))) {
      errors.push(`${file} → expected nine steps in one vertical column`)
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(`Checked ${pages.size} Markdown files, ${links} local references and ${layouts.length} README diagrams.`)
}
