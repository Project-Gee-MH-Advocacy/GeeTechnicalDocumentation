// Run with Node 24 from any directory. Only repository links are checked.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { headings, prose, repositoryEntries } from './markdown.mjs'
import { renderPaths } from './answer-paths.mjs'
import { icons } from './icons.mjs'
import { renderArchitecture, sizes, views } from './system-architecture.mjs'
import { renderBanner, renderTopology } from './topology.mjs'
import { dirname, join, resolve } from 'node:path'

const args = process.argv.slice(2)
const usage = `Usage: node documentation/scripts/check-docs.mjs [--refresh-images]
With no arguments, check the guide without writing files.
--refresh-images updates diagram versions in Markdown before checking.`
if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
  console.log(usage)
  process.exit(0)
}
if (args.length && (args.length !== 1 || args[0] !== '--refresh-images')) {
  console.error(usage)
  process.exit(2)
}

const root = resolve(import.meta.dirname, '../..')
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

// The contract uses the same GitHub links in the backend and the public guide.
const guideUrl = 'https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/blob/main/'
function checkLink(from, href) {
  const inGuide = href.startsWith(guideUrl)
  if (inGuide) href = href.slice(guideUrl.length)
  if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) return
  links++
  const [path, fragment] = href.split('#')
  const file = decodeURIComponent(path.split('?')[0])
  const target = file ? join(inGuide ? '' : dirname(from), file) : from
  if (!files.has(target)) errors.push(`${from} → missing file ${href}`)
  else if (fragment && pages.has(target) && !pages.get(target).ids.has(decodeURIComponent(fragment))) {
    errors.push(`${from} → unknown heading ${href}`)
  }
}

scan('')
const read = path => readFileSync(join(root, path), 'utf8')

// A new URL keeps a cached diagram from describing an older version of the README.
const versioned = (file, from = '') => file + '?v=' + createHash('sha256').update(read(join(from, file))).digest('hex').slice(0, 12)
const design = 'documentation/architecture/system-design.md'
const diagramPages = ['README.md', 'documentation/ENGINEERING.md', 'documentation/architecture/aws.md', design]
if (args[0] === '--refresh-images') {
  for (const page of diagramPages) {
    const original = read(page)
    const updated = original.replace(/(src(?:set)?=")((?:\.\.\/|documentation\/)?assets\/\w[\w-]*\.svg)(?:\?v=[\da-f]+)?"/g,
      (_, attr, file) => attr + versioned(file, dirname(page)) + '"')
    if (updated !== original) writeFileSync(join(root, page), updated)
  }
}

for (const file of files) {
  if (!file.endsWith('.md')) continue
  const raw = read(file)
  if (raw.match(/^```/gm)?.length % 2) errors.push(file + ' → unbalanced code fence')
  if (raw.includes('{{') && diagramPages.includes(file)) errors.push(file + ' → unresolved placeholder')
  const body = prose(raw)
  pages.set(file, { body, ids: headings(body) })
}

for (const [file, { body }] of pages) {
  // A citation example inside an inline code span is literal Markdown.
  const markdown = body.replace(/(?<!`)(`+)(?!`)[^\n]*?(?<!`)\1(?!`)/g, ' ')
  for (const [, href] of markdown.matchAll(/(?:\]\(|^ {0,3}\[[^\]\n]+\]:)\s*<?([^\s)>]+)/gm)) {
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
        if (diagramPages.includes(file)) images.add(file + ':' + join(dirname(file), url))
      }
    }
  }
}

// Public guide chapters share one compact menu. Templates are copied into other repositories.
const commonMenu = ['Overview', 'Website', 'Answer checks', 'Testing', 'Privacy', 'Sources', 'Packages']
for (const [file, { body }] of pages) {
  if (!/^documentation\/(architecture|quality|standards|examples)\//.test(file)) continue
  const menu = body.match(/<p align="center">([\s\S]*?)<\/p>/)?.[1] || ''
  const labels = [...menu.matchAll(/<a href="[^"]+">(.+?)<\/a>/g)].map(m => m[1].replace(/<[^>]+>/g, ''))
  if (labels.join('|') !== commonMenu.join('|')) errors.push(file + ' → inconsistent guide navigation')
}

const readme = pages.get('README.md').body
// The contents list every following section in reading order, starting with the map.
// Inline links to subsections are welcome, but don't count as another entry.
const sections = [...readme.matchAll(/^## (.+)$/gm)]
const indexedSections = sections.slice(1)
const contents = readme.slice(sections[0]?.index ?? 0, sections[1]?.index)
const entries = [...contents.matchAll(/^\d+\. \[([^\]]+)\]\(#([^)]+)\)/gm)]
if (sections[0]?.[1] !== 'Table of contents' || !entries.length || entries.length !== indexedSections.length) {
  errors.push('README.md → put a numbered table of contents before System Architecture')
} else {
  for (const [i, [, label, target]] of entries.entries()) {
    const [heading, title] = indexedSections[i]
    if (label !== title || !headings(heading).has(target)) {
      errors.push('README.md → contents entry ' + (i + 1) + ' should link to “' + title + '”')
    }
  }
}
const routes = ['POST /gee-answer', 'POST /answer-metrics']
const question = 'How do I request an MHRB hearing?'
const branding = 'Hosted on AWS'
const answerComponents = ['Amazon Bedrock', 'GeeAgentFactChecker', 'GeeAgentOrchestrator']
function requireLabels(file, text, labels) {
  for (const label of labels) {
    if (!text.includes(label)) errors.push(`${file} → missing “${label}”`)
  }
}

requireLabels('README.md', readme, [branding, question, ...routes, ...answerComponents, 'Fact Checker confidence', 'GEE-OPERATING-CONTRACT.md', 'documentation/LOCAL_DEVELOPMENT.md', '](CONTRIBUTING.md)', 'documentation/PACKAGES.md', 'documentation/architecture/aws.md', 'documentation/architecture/verification.md', 'GET /statistics/summary', 'documentation/ENGINEERING.md'])
requireLabels('documentation/architecture/service-contract.md', read('documentation/architecture/service-contract.md'),
  [...routes, 'GET /statistics/summary', 'X-Gee-Answer', 'status', 'ask/', 'chat/', 'consent', 'history'])
requireLabels('documentation/LOCAL_DEVELOPMENT.md', read('documentation/LOCAL_DEVELOPMENT.md'), ['JDK 21', 'node web/run.cjs', 'documentation/scripts/trace-answer.mjs'])
requireLabels('documentation/standards/technology.md', read('documentation/standards/technology.md'), ['JDK 21', 'Java 21'])
for (const library of ['GeeAgentMCP', 'GeeAgentOrchestrator', 'GeeAgentTelemetry', 'GeeAgentFactChecker', 'GeeTestingPlatform']) {
  const guide = 'documentation/examples/' + library + '.md'
  requireLabels(guide, read(guide), ['JDK 21'])
}
requireLabels('documentation/examples/GeeAwsInfrastructureCDK.md', read('documentation/examples/GeeAwsInfrastructureCDK.md'), ['Java 21'])
// The fresh checkout and fixture links must use the same test revision as CI.
const workflow = read('.github/workflows/documentation.yml')
const revision = workflow.match(/repository: Project-Gee-MH-Advocacy\/GeeTestingPlatform\s+ref: ([a-f0-9]{40})\b/)?.[1]
if (!revision) errors.push('documentation.yml → missing GeeTestingPlatform revision')
else requireLabels('documentation/LOCAL_DEVELOPMENT.md', read('documentation/LOCAL_DEVELOPMENT.md'), [
  'GeeTestingPlatform/tree/' + revision,
  'GeeTestingPlatform/blob/' + revision + '/web/consent.cjs',
  'git checkout --detach ' + revision
])

if (revision) requireLabels('documentation/ENGINEERING.md', read('documentation/ENGINEERING.md'), ['GeeTestingPlatform/blob/' + revision + '/web/consent.cjs'])
const layouts = [
  'topology-wide', 'topology-mobile',
  'paths-wide', 'paths-compact', 'paths-mobile',
  ...['system', ...views].flatMap(part => sizes.map(size => part + '-' + size)),
  'request-flow', 'request-compact', 'request-mobile'
]
// The diagrams describe the reviewed build. The live index and audit also cover newer repositories.
const catalogue = JSON.parse(read('documentation/architecture/packages.json'))
const items = catalogue.groups.flatMap(group => group.items)
const active = items.filter(item => !item.owner)
const internal = items.filter(item => item.owner)
const components = active.map(item => item.name).sort()
const repositories = [...active, ...catalogue.additionalRepositories]
const expectedIndex = repositories.map(item => item.name).sort()
const internalPackages = internal.map(item => item.name).sort()
const componentIndex = readme.split('### Repository index')[1]?.split(/^##+ /m)[0] ?? ''
const rows = [...repositoryEntries(componentIndex)]
const listed = rows.map(match => match[1])
const audit = read('documentation/scripts/check-actions-pause.sh')
const inventory = audit.match(/repos=\(([\s\S]*?)\n\)/)?.[1].trim().split(/\s+/) || []
const names = [...items,...catalogue.history].map(item => item.name)
if (new Set(names).size !== names.length || names.some(n => !/^Gee\w+$/.test(n))) {
  errors.push('documentation/architecture/packages.json → invalid or repeated package')
}
if (new Set(expectedIndex).size !== repositories.length || listed.join('|') !== expectedIndex.join('|') ||
    inventory.sort().join('|') !== expectedIndex.join('|')) {
  errors.push('README.md → list and audit each public repository once in alphabetical order')
}
const org = 'https://github.com/Project-Gee-MH-Advocacy/'
for (const {name, visibility} of repositories) {
  if (visibility !== 'public') errors.push(name + ' → expected a public repository')
}
for (const [, name, url, type] of rows) {
  if (url !== org + name) errors.push(name + ' → check the repository link')
  if (!type.trim() || /^(public|private)$/i.test(type.replaceAll('*', '').trim())) errors.push(name + ' → specify a package type')
}
requireLabels('README.md', readme, [components.length + ' repositories and ' + internal.length + ' internal Java packages',
  repositories.length + ' public repositories'])
const backendPackages = readme.split('### Inside GeeBackendService')[1]?.split(/^##+ /m)[0] ?? ''
for (const {name,owner} of internal) {
  if (!components.includes(owner)) errors.push(name + ' → unknown host repository')
  // The dated diagram still groups libraries that now have a separate repository.
  const path = expectedIndex.includes(name) ? name : owner+'/blob/main/agent/'+name+'/README.md'
  requireLabels('README.md', backendPackages, ['['+name+']('+org+path+')'])
}
for (const {name,successor,status} of catalogue.history) {
  const packages = read('documentation/PACKAGES.md')
  if (!components.includes(successor)) errors.push(name+' → unknown successor')
  if (status === 'deleted') {
    if (audit.includes(name) || packages.includes(org+name)) errors.push(name+' → remove deleted repository from audit and links')
    requireLabels('documentation/PACKAGES.md', packages, ['`'+name+'`',successor])
  } else {
    if (!audit.includes(name)) errors.push(name+' → check history and workflow audit')
    requireLabels('documentation/PACKAGES.md', packages, ['['+name+']('+org+name+')',successor])
  }
}
const directory = [...read('documentation/PACKAGES.md').matchAll(/^- \*\*(?:Package|Component)\*\* — \[(Gee\w+)\]\(/gm)].map(m => m[1]).sort()
if (directory.join('|') !== items.map(i => i.name).sort().join('|')) {
  errors.push('documentation/PACKAGES.md → include each active repository and internal package once')
}
const owners = [...read('documentation/architecture/system-design.md').matchAll(/^- \*\*Package\*\* — (Gee\w+)$/gm)].map(m => m[1])
if (owners.join('|') !== components.join('|')) errors.push('documentation/architecture/system-design.md → check repository responsibilities')
const aws = read('documentation/architecture/aws.md')
const snapshot = JSON.parse(read('documentation/architecture/stack-counts.json'))
const counts = new Map()
let total = 0
const platform = new Set(snapshot.stacks.map(s => s.name))
if (platform.size !== snapshot.stacks.length) errors.push('Duplicate stack role')
for (const { name, scope, types } of snapshot.stacks) {
  let n = 0
  for (const [type, quantity] of Object.entries(types)) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) errors.push(name + ' → check ' + type)
    n += quantity
    counts.set(type, (counts.get(type) || 0) + quantity)
  }
  const entry = '- **Stack role** — ' + name + '\n  - **Scope** — ' + scope + '\n  - **Resources** — ' + n + '\n'
  requireLabels('documentation/architecture/aws.md', aws, [entry])
  total += n
}
requireLabels('README.md', readme, [platform.size + ' CloudFormation stacks', total + ' stack resources'])
if (sections[1]?.[1] !== 'System Architecture' || !readme.slice(sections[1].index, sections[2]?.index).includes('topology-wide.svg')) {
  errors.push('README.md → place System Architecture and its AWS service map immediately after the table of contents')
}
requireLabels('documentation/architecture/aws.md', aws, [
  '**All ' + platform.size + ' stacks**', '**' + total + '**',
  counts.get('ApiGateway::Method') + ' methods', ...expectedIndex
])
requireLabels('documentation/architecture/aws.md', aws, [platform.size + ' Project Gee CloudFormation stacks', total + ' managed resources',
  counts.get('Lambda::Function') + ' Lambda functions', counts.get('ApiGatewayV2::Route') + ' route records',
  counts.get('IAM::Role') + ' IAM roles', counts.get('Logs::LogGroup') + ' log groups', counts.get('CloudWatch::Alarm') + ' alarms'])
const architectureLabels = [
  ...components, ...internalPackages, 'Amazon API Gateway', 'Amazon Bedrock', 'DynamoDB', 'Amazon S3',
  'Java 21 on AWS Lambda', 'EventBridge', 'CloudWatch', ...routes,
  'GET /rights', 'Service Quotas', 'AWS Backup', 'Amazon S3 Vectors', 'Amazon GuardDuty'
]
for (const name of ['project-gee', ...layouts]) {
  const file = `documentation/assets/${name}.svg`
  if (!files.has(file)) {
    errors.push(`Missing image ${file}`)
    continue
  }
  const url = versioned(file)
  const family = name.split('-')[0]
  if (family === 'system') requireLabels('README.md', readme, ['(' + file + ')'])
  else {
    const expected = family === 'request' || family === 'paths' ? ['documentation/ENGINEERING.md']
      : family === 'topology' ? ['README.md', 'documentation/architecture/aws.md', design]
      : family === 'project' ? ['README.md'] : ['README.md','documentation/architecture/aws.md']
    for (const page of expected) {
      if (!images.has(page + ':' + url)) errors.push(page + ' → expected ' + url + '. Run node documentation/scripts/check-docs.mjs --refresh-images')
    }
  }
  const svg = read(file)
  for (const tag of ['title', 'desc']) {
    const label = svg.match(new RegExp(`<${tag}\\b[^>]*>([^<]*)</${tag}>`))?.[1]
    if (!label?.trim()) errors.push(`${file} → missing ${tag}`)
  }
  const visible = [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)]
    .map(([, label]) => label.replace(/<[^>]*>/g, '')).join(' ').replace(/\s+/g, ' ')
  if (name === 'project-gee') {
    requireLabels(file, visible, ['Project Gee', 'Advocacy for Involuntary Patients'])
    if (svg !== renderBanner()) errors.push(file + ' → regenerate with node documentation/scripts/topology.mjs')
    continue
  }
  if (family === 'topology') {
    requireLabels(file, visible, ['Project Gee Advocacy for Involuntary Patients | System Architecture',
      'Supporting Systems Canada Central &amp; Globalized Services', snapshot.asOf,
      platform.size + ' stacks', total + ' resources', counts.get('Lambda::Function') + ' Lambda functions',
      'API Gateway', 'Page Renderer', 'Public Stats', 'Revision Router', 'Draft', 'Fact Check', 'Bedrock',
      'Public Portal', 'Health Check', '4 Workers', 'Page Switch', 'Former Site', 'Move Notice', 'DEV App',
      'CloudWatch', 'DynamoDB', 'Amazon SQS', 'S3 Vectors', 'Cognito', 'AWS Backup', 'CodePipeline'])
    requireLabels(file, svg, ['id="project-gee-logo"', 'id="aws-logo"', 'id="supporting-services"'])
    // Both layouts start with the same three people and two public entry points.
    const [people, services = ''] = svg.split('<g id="public-site"')
    const [site, portal = ''] = services.split('<g id="platform"')
    const legend = people.split('<g id="legend"')[1]?.split('</g>')[0] ?? ''
    requireLabels(file, legend, ['>AWS Cloud</text>', `>Region: Canada Central (${snapshot.region})</text>`,
      '>Call or access</text>', '>Read</text>', '>Write</text>', '>Event</text>'])
    if (/AWS Lambda|#icon-Lambda/.test(legend) || />(Read|Write|Update|HTTPS checks)<\/text>/.test(services)) {
      errors.push(file + ' → keep arrow labels in the legend and Lambda icons on services')
    }
    const integrations = site.split('<g id="web-integrations"')[1]?.split('</g>')[0] ?? ''
    for (const [kind, count] of [['read', 3], ['write', 2]]) {
      const marker = 'marker-end="url(#' + kind + ')"'
      if (!legend.includes(marker) || integrations.split(marker).length - 1 !== count) {
        errors.push(file + ' → check ' + kind + ' arrows against the legend')
      }
    }
    requireLabels(file, people, ['id="people"', 'id="portraits"', 'id="public-access"', 'id="platform-access"'])
    requireLabels(file, name === 'topology-mobile' ? people : site, ['>Public Website</text>'])
    for (const [role, label, first, second] of [
      ['patient', 'Patient', 'Reads our website and talks to our agent, Gee',
        'Finds the knowledge they need to regain their voice'],
      ['nurse', 'Nurse', 'Uploads, amends, or cancels a document in the knowledge base',
        'Reviews and updates Gee’s real answers flagged as low-evidence'],
      ['engineer', 'Engineer', 'Develops and tests the agent and adds website features',
        'Handles end-to-end testing, deployments, and operations']
    ]) {
      const group = people.split('<g id="' + role + '"')[1]?.split('<g id=')[0] ?? ''
      const lines = [...group.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m => m[1])
      if (lines.join(' ') !== [label, first, second].join(' ')) errors.push(file + ' → check ' + role + ' and tasks')
      if (lines[0] !== label) {
        errors.push(file + ' → start the first ' + role + ' task on a new line')
      }
      if (!lines.some((_, i) => lines.slice(i).join(' ') === second)) {
        errors.push(file + ' → start the second ' + role + ' task on a new line')
      }
    }
    requireLabels(file, site, ['>API Gateway</text>', 'id="answer-service"', 'AI answers and fact-checking',
      'The rights guide works without AI.'])
    const [checks, previewSection = ''] = portal.split('<g id="previews"')
    const [previews] = previewSection.split('<g id="supporting-services"')
    requireLabels(file, checks, ['>Developer &amp; Provider Platform</text>', 'id="portal"', '>GitHub API</text>',
      '>API Gateway</text>', '>Production</text>', '>Live site and statistics</text>', '>Gamma</text>', '>Test pages</text>'])
    requireLabels(file, previews, ['>Gamma</text>', '>Alpha</text>'])
    if (/preprod/i.test(visible) || previews.includes('>REST API</text>') ||
        previews.match(/href="#icon-APIGateway"/g)?.length !== 2) {
      errors.push(file + ' → show only the Gamma and Alpha preview endpoints')
    }
    if (visible.includes('Read-only previews')) errors.push(file + ' → label the full platform')
    if (visible.includes('Browser')) errors.push(file + ' → label the person using each service')
    if (svg !== renderTopology(name.split('-')[1])) {
      errors.push(file + ' → regenerate with node documentation/scripts/topology.mjs')
    }
    continue
  }
  if (name.startsWith('paths-')) {
    requireLabels(file, visible, [
      branding, 'ProjectGee.com', 'RIGHTS', 'Revision router', 'Source support', 'PRIVATE DEV', 'Simulated model', 'Java 21', 'GeeBackendService', ...internalPackages, ...answerComponents
    ])
    if (svg !== renderPaths(name.slice('paths-'.length))) {
      errors.push(`${file} → regenerate with node documentation/scripts/answer-paths.mjs`)
    }
    continue
  }
  if (family === 'system' || views.includes(family)) {
    if (family === 'site' || family === 'system') {
      requireLabels(file, visible, ['GET /rights', ...routes, 'GET /statistics/summary', 'Revision Router',
        'Java 21 Gateway', 'Selected Passages', 'Screened Message', 'Screen The Reply', 'Gee Find Answer', 'Gee Fact Check',
        'Rights codes', 'Everyday chat', 'Only after consent', 'Up to three earlier pairs'])
      requireLabels(file, svg, ['gee-find-answer', 'gee-fact-check'])
    }
    if (family === 'development' || family === 'system') {
      requireLabels(file, visible, ['App And Chat Lambdas'])
    }
    if (family === 'system' || family === 'packages') {
      requireLabels(file, visible, [...components, ...internalPackages, components.length + ' ACTIVE REPOSITORIES'])
      const cards = [...svg.matchAll(/<g data-package="(\w+)">/g)].map(m => m[1]).sort()
      if (cards.join('|') !== directory.join('|')) errors.push(file+' → verify package ownership cards')
    }
    if (family === 'system') {
      requireLabels(file, visible, architectureLabels)
      requireLabels(file, svg, Object.keys(icons).map(key => 'data-icon="' + key + '"'))
    }
    if (svg !== renderArchitecture(name.split('-')[1], family)) {
      errors.push(file + ' → regenerate with node documentation/scripts/system-architecture.mjs')
    }
  }
  if (family === 'request') {
    requireLabels(file, visible, ['JAVA INTEGRATION DESIGN', question, ...routes, ...answerComponents, ...internalPackages])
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
  console.log(`Checked ${pages.size} Markdown files, ${links} local references and ${layouts.length} architecture and request diagrams.`)
}
