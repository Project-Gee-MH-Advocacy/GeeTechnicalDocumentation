// BRIEF: Show how patients regain their voice and who reviews flagged answers.
// Match each title to its portrait ring and align the two duties across roles.
// Use sentence case for roles and duties. Keep agent work first for the engineer.
// Show direct checks of Production and Gamma, with separate Gamma and Alpha previews.
// Capitalize the words in icon titles. Keep the detail line in its original case.
import portraits from './portraits.json' with { type: 'json' }
import { readFileSync } from 'node:fs'
import { diagrams } from './diagram-cli.mjs'
import { icon } from './icons.mjs'
import inventory from '../architecture/stack-counts.json' with { type: 'json' }

const assets = new URL('../assets/', import.meta.url)
const awsLogo = readFileSync(new URL('hosted-on-aws.svg', assets), 'utf8')
  .match(/<g transform="translate\(-30\.72 0\) scale\(0\.24\)">([\s\S]*?)<\/g>/)[1]
  .replaceAll('#252F3E', '#FFFFFF')
// Keep the site's shield intact and self-contained when GitHub loads an SVG as an image.
const shield = readFileSync(new URL('gee-shield.svg', assets)).toString('base64')
const siteFont = '-apple-system, system-ui, Arial, sans-serif'

function masthead(height, radius = 0) {
  return `<defs>
<linearGradient id="night" x2="1" y2=".3"><stop stop-color="#0d253f"/><stop offset=".47" stop-color="#121e3b"/><stop offset="1" stop-color="#0e3246"/></linearGradient>
<clipPath id="frame"><rect width="100%" height="${height}" rx="${radius}"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="100%" height="${height}" fill="url(#night)"/>
<svg width="960" height="${height}" viewBox="0 0 800 232" preserveAspectRatio="none">
  <path fill="#1b5060" opacity=".49" d="M0 172C102 209 186 222 276 214C391 203 461 208 566 220Q706 226 800 169V232H0Z"/>
  <path fill="#0a2441" d="M0 195C120 230 211 202 337 218C461 236 672 243 800 183V232H0Z"/>
  <path fill="none" stroke="#68e6cc" opacity=".6" stroke-width="3" d="M0 203C175 240 194 193 354 220S637 238 800 193"/>
  <path fill="none" stroke="#59b5d7" opacity=".48" stroke-width="2" d="M0 213C136 244 238 199 376 223S670 235 800 205"/>
</svg>
</g>`
}

function brand(x, y, width, textX, baseline, size, endWidth) {
  const fit = endWidth ? ` text-anchor="end" textLength="${endWidth}" lengthAdjust="spacingAndGlyphs"` : ''
  return `<image id="project-gee-logo" x="${x}" y="${y}" width="${width}" height="${width * 178 / 160}" href="data:image/svg+xml;base64,${shield}"/>
<text x="${textX}" y="${baseline}"${fit} font-family="Helvetica Neue, Arial, sans-serif" font-size="${size}" font-weight="500" letter-spacing="-.01em" fill="#f9fbff">Project <tspan font-family="Baskerville, Georgia, serif" font-size="1.24em" font-weight="600" font-style="italic" fill="#88f5da">Gee</tspan></text>`
}

export function renderBanner() {
  // Match the visible edges of the P and I while sharing the final e's right edge.
  const right = 793
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="180" viewBox="0 0 960 180" role="img" aria-labelledby="title desc">
<title id="title">Project Gee · Involuntary Patient Advocacy Organization</title>
<desc id="desc">The Project Gee shield shows a person between a police officer and a doctor.</desc>
${masthead(180, 24)}
${brand(164, 21, 124, right, 99, 86, 477)}
<text x="${right}" y="141" text-anchor="end" textLength="472" lengthAdjust="spacing" font-family="Avenir Next, Arial, sans-serif" font-size="22" font-weight="600" fill="#e3f2fc">Involuntary Patient Advocacy Organization</text>
</svg>\n`
}

const region = `Region: Canada Central (${inventory.region})`
const ink = '#f7fbff', blue = '#a5ceff', teal = '#89ebd6', grey = '#bfd0e3'
const strokes = { arrow: grey, event: teal, public: teal, preview: blue, read: '#65d5ff', write: '#ffc368' }
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const count = type => inventory.stacks.reduce((sum, s) => sum + (type
  ? s.types[type] || 0 : Object.values(s.types).reduce((a,b) => a+b, 0)), 0)
const answers = inventory.stacks.find(s => s.name === 'Answer service')
if (answers.types['Lambda::Function'] !== 7) throw Error('Review the router and its two sets of three functions')

export function renderTopology(size) {
  const phone = size === 'mobile'
  const width = phone ? 600 : 1280
  // Keep the top of each portrait clear of the legend. The labels, connectors
  // and service panels move together when the portrait diameter changes.
  const radius = phone ? 61 : 116
  // Scale each portrait and caption together, keeping the three column centres fixed.
  const personScale = 0.89
  const portraitY = 220 + Math.round(radius * personScale)
  const labelOffset = radius + (phone ? 43 : 56)
  const taskStep = 28
  const people = [
    { id: 'patient', x: phone ? 106 : 241, accent: teal,
      heading: 'Patient',
      first: phone ? ['Reads our', 'website and', 'talks to our', 'agent, Gee']
        : ['Reads our website and', 'talks to our agent, Gee'],
      second: phone ? ['Finds the', 'knowledge', 'they need', 'to regain', 'their voice']
        : ['Finds the knowledge they', 'need to regain their voice'] },
    { id: 'nurse', x: width / 2, accent: '#ffbbbf',
      heading: 'Nurse',
      first: phone ? ['Uploads, amends,', 'or cancels', 'a document in the', 'knowledge base']
        : ['Uploads, amends, or cancels', 'a document in the knowledge base'],
      second: phone ? ['Reviews and', 'updates Gee’s', 'real answers', 'flagged as', 'low-evidence']
        : ['Reviews and updates Gee’s real', 'answers flagged as low-evidence'] },
    { id: 'engineer', x: phone ? 494 : 1039, accent: blue,
      heading: 'Engineer',
      first: phone ? ['Develops and', 'tests the agent', 'and adds', 'website features']
        : ['Develops and tests the agent', 'and adds website features'],
      second: phone ? ['Handles', 'end-to-end', 'testing,', 'deployments,', 'and operations']
        : ['Handles end-to-end testing,', 'deployments, and operations'] }
  ]
  // Centre each duty in a shared row and keep connectors below the longest caption.
  const firstRows = Math.max(...people.map(person => person.first.length))
  const secondRows = Math.max(...people.map(person => person.second.length))
  const firstY = labelOffset + (phone ? 39 : 42)
  const dutyGap = phone ? 26 : 30
  const secondY = firstY + firstRows * taskStep + dutyGap
  // Centre the rule between the text baselines, accounting for the letter height.
  const dividerY = secondY - (taskStep + dutyGap) / 2 - 7
  const lastLine = secondY + (secondRows - 1) * taskStep
  const connectorY = portraitY + Math.round(lastLine * personScale) + (phone ? 26 : 28)
  const top = connectorY + (phone ? 156 : 68)
  const panelHeight = 1272
  const platformTop = top + (phone ? panelHeight + 28 : 0)
  const supportHeading = platformTop + panelHeight + 89
  const support = supportHeading + (phone ? 72 : 36)
  // The two rows with stacked service icons need space for both sets of captions.
  const panelHeights = [328, 352, 328, 352]
  const panelOffset = row => panelHeights.slice(0, row).reduce((sum, h) => sum + h + 28, 0)
  const height = support + panelOffset(panelHeights.length) * (phone ? 2 : 1) + (phone ? 92 : 60)
  const nodes = []
  const add = s => nodes.push(s)
  // Store each original PNG once, even when the map shows many Lambda functions.
  const symbols = new Set()
  function stamp(key, x, y, px) {
    symbols.add(key)
    // The stand-alone AWS resource marks are transparent and need a light ground.
    if (['EventBridgeScheduler', 'CloudWatchLogs', 'S3Vectors'].includes(key)) {
      add(`<rect x="${x-2}" y="${y-2}" width="${px+4}" height="${px+4}" rx="6" fill="#f7fbff"/>`)
    }
    add(`<use href="#icon-${key}" x="${x}" y="${y}" width="${px}" height="${px}"/>`)
  }
  function text(x, y, label, font = 19, weight = 600, colour = ink, align = 'middle', length = 0) {
    const fit = length ? ` textLength="${length}" lengthAdjust="spacingAndGlyphs"` : ''
    add(`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${font}" font-weight="${weight}" fill="${colour}"${fit}>${esc(label)}</text>`)
  }
  function box(x, y, w, h, stroke, fill, radius = 18, dash = '') {
    add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" rx="${radius}" stroke-dasharray="${dash || 'none'}"/>`)
  }
  function line(d, kind = 'arrow', end = true) {
    const dash = kind === 'event' ? ' stroke-dasharray="7 5"' : ''
    const tip = end ? ' marker-end="url(#' + kind + ')"' : ''
    add(`<path fill="none" d="${d}" stroke="${strokes[kind]}" stroke-width="2.5" stroke-linejoin="round"${dash}${tip}/>`)
  }
  function dot(x,y) {
    add(`<circle cx="${x}" cy="${y}" r="4.2" fill="${grey}"/>`)
  }
  function start(id, x = 0, y = 0) {
    add(`<g id="${id}" transform="translate(${x} ${y})">`)
  }
  const end = () => add('</g>')
  function caption(x, bottom, name, detail, continuation = '') {
    const titleY = bottom + 30
    text(x, titleY, name, 22, 650)
    if (detail) text(x, titleY + 29, detail, 20, 450, grey)
    if (continuation) text(x, titleY + 58, continuation, 20, 450, grey)
  }
  function service(key, x, y, name, detail = '', px = 52) {
    stamp(key, x - px / 2, y - px / 2, px)
    caption(x, y + px / 2, name, detail)
  }
  function side(key, x, y, name, detail, px = 46) {
    stamp(key, x, y - px / 2, px)
    text(x+px+12, y-3, name, 21, 650, ink, 'start')
    text(x+px+12, y+21, detail, 20, 450, grey, 'start')
  }
  function panel(id, col, row, label, colour) {
    const x = phone ? 20 : 40 + col * 612
    const w = phone ? 560 : 588
    const inset = (w-560)/2
    const h = panelHeights[row]
    const y = panelOffset(row) * (phone ? 2 : 1) + (phone ? col * (h + 28) : 0)
    start(id, x+inset, support + y + 11)
    box(-inset, -11, w, h, '#21394e', '#0d2033')
    add(`<path d="M${-inset} 40h${w}" stroke="#21394e"/>`)
    text(22-inset, 23, label, 24, 600, colour, 'start')
  }
  // The source is a horizontal strip of three square portraits. Reuse its bytes
  // in both layouts and mask each portrait at its display size.
  function person({ id, heading, first, second, x, accent }) {
    const offset = radius * (2 * portraits.roles.indexOf(id) + 1)
    add(`<g id="${id}" transform="translate(${x} ${portraitY}) scale(${personScale})">`)
    add(`<defs><radialGradient id="${id}-halo">
<stop stop-color="${accent}" stop-opacity=".42"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
</radialGradient></defs>
<circle r="${radius*1.4}" fill="url(#${id}-halo)"/>
<circle r="${radius + (phone ? 3 : 7)}" stroke="${accent}" stroke-opacity=".4" fill="none"/>
<g clip-path="url(#portrait-crop)"><use href="#portraits" x="-${offset}" y="-${radius}"/></g>
<circle r="${radius}" fill="none" stroke="${accent}" stroke-opacity=".85" stroke-width="2"/>`)
    text(0, labelOffset, heading, phone ? 27 : 34, 630, accent)
    for (const [lines, y, rows] of [[first, firstY, firstRows], [second, secondY, secondRows]]) {
      const startY = y + (rows - lines.length) * taskStep / 2
      lines.forEach((label, i) => text(0, startY + i * taskStep, label, phone ? 21 : 22, phone ? 500 : 450, '#e0edf1'))
    }
    add(`<path d="M-32 ${dividerY}h64" stroke="${accent}" stroke-opacity=".6" stroke-width="2"/>`)
    end()
  }
  function section(id, right, title, caption) {
    const x = phone ? 20 : right ? 666 : 54
    const y = right ? platformTop : top
    const inset = phone ? 0 : 14
    start(id, x, y)
    box(-inset, 0, 560 + 2 * inset, panelHeight, right ? '#304b70' : '#205457',
      right ? 'url(#sky)' : 'url(#ocean)', 28)
    text(280, 56, title, phone ? 30 : 32, 620, right ? blue : teal)
    text(280, 93, caption, 22, 450, grey)
  }
  // Keep the second pair of headings aligned without crossing the router line.
  function subsection(title, caption, colour) {
    add('<path d="M62 716H498" stroke="#426079" stroke-width="1.5"/>')
    text(280, 764, title, 28, 620, colour)
    text(280, 800, caption, 21, 450, grey)
  }
  add(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="${siteFont}">
<!-- BRIEF: A single people-first AWS map, generated by topology.mjs. -->
<title id="title">Project Gee | System Architecture on AWS</title>
<desc id="desc">${region}. The patient reads our website and talks to our agent, Gee. They find the knowledge they need to regain their voice. The nurse uploads, amends, or cancels a document in the knowledge base. The nurse reviews and updates Gee’s real answers flagged as low-evidence. The engineer develops and tests the agent and adds website features. They handle end-to-end testing, deployments, and operations. The rights guide works without AI. A second AI worker checks drafts against sources. The Developer &amp; Provider Platform shows public code and checks Production and Gamma. Gamma and Alpha each serve a separate site snapshot. Supporting systems use both regional and global services. One blue chevron means read. Two amber chevrons mean write or update.</desc>
<defs>
${['arrow','event','public','preview'].map(id =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${strokes[id]}"/></marker>`).join('\n')}
<marker id="read" viewBox="0 0 10 12" refX="8" refY="6" markerWidth="5" markerHeight="6" orient="auto"><path d="M1 1L8 6L1 11" fill="none" stroke="${strokes.read}" stroke-width="2.4" stroke-linejoin="round"/></marker>
<marker id="write" viewBox="0 0 18 12" refX="16" refY="6" markerWidth="9" markerHeight="6" orient="auto"><path d="M1 1L8 6L1 11M9 1L16 6L9 11" fill="none" stroke="${strokes.write}" stroke-width="2.4" stroke-linejoin="round"/></marker>
<clipPath id="portrait-crop"><circle r="${radius}"/></clipPath>
<image id="portraits" width="${6*radius}" height="${2*radius}" href="data:image/jpeg;base64,${portraits.jpeg}"/>
<linearGradient id="ocean" x2=".25" y2=".9"><stop stop-color="#103840"/><stop offset=".5" stop-color="#0a2433"/><stop offset="1" stop-color="#0a1c2c"/></linearGradient>
<linearGradient id="sky" x2=".25" y2=".9"><stop stop-color="#172e50"/><stop offset=".5" stop-color="#10263e"/><stop offset="1" stop-color="#0b1d30"/></linearGradient>
<linearGradient id="horizon"><stop stop-color="#89ebd6" stop-opacity="0"/><stop offset=".32" stop-color="#89ebd6"/><stop offset=".68" stop-color="#b2caff"/><stop offset="1" stop-color="#b2caff" stop-opacity="0"/></linearGradient>
<radialGradient id="light"><stop stop-color="#144052"/><stop offset="1" stop-color="#144052" stop-opacity="0"/></radialGradient>
</defs>
<rect width="100%" height="100%" fill="#071423"/>
<ellipse cx="0" cy="0" rx="${width}" ry="621" fill="url(#light)" opacity=".74"/>`)
  start('heading')
  // A narrow highlight separates the masthead from the legend.
  add(`<path d="M0 ${phone ? 100 : 118}h${width}" stroke="url(#horizon)" stroke-opacity=".6" stroke-width="1.5"/>`)
  add(phone ? brand(20, 15, 60, 94, 61, 34) : brand(38, 15, 82, 143, 78, 50))
  text(phone ? 318 : 484, phone ? 60 : 76, '|', phone ? 37 : 44, 300, '#80a9bb')
  if (phone) {
    text(338, 43, 'System', 23, 500, ink, 'start')
    text(338, 70, 'Architecture', 23, 500, ink, 'start')
  } else text(518, 75, 'System Architecture', 39, 500, ink, 'start')
  add(`<g id="aws-logo" aria-label="AWS" transform="${phone ? 'translate(497 29) scale(.29)' : 'translate(1132 31) scale(.42)'}">${awsLogo}</g>`)
  end()
  // Use measured label widths so font substitutions keep the gaps even.
  // On phones the cloud and region share the first row, above the four arrows.
  const inset = phone ? 20 : 40
  const gap = phone ? 33 : 40
  const cloudWidth = phone ? 109 : 114
  const regionWidth = phone ? 341 : 370
  const regionX = phone ? width - 2 * inset - regionWidth : 43 + cloudWidth + gap
  start('legend', inset, phone ? 132 : 157)
  add(`<path d="M8 7a7 7 0 0 1-1-14 10 10 0 0 1 19-1 8 8 0 0 1 0 15Z" stroke="${teal}" fill="none" stroke-width="2"/>`)
  text(43, 7, 'AWS Cloud', phone ? 21 : 22, 650, ink, 'start', cloudWidth)
  text(regionX, 7, region, phone ? 20 : 22, 500, teal, 'start', regionWidth)
  const ly = phone ? 43 : 0
  let lx = phone ? 0 : regionX + regionWidth + gap
  for (const [kind, label, labelWidth] of [
    ['arrow', 'Call or access', phone ? 125 : 130],
    ['read', 'Read', phone ? 46 : 48],
    ['write', 'Write', phone ? 48 : 50],
    ['event', 'Event', phone ? 50 : 53]
  ]) {
    line(`M${lx} ${ly}h38`, kind)
    text(lx + 48, ly + 7, label, phone ? 20 : 21, 500, kind === 'arrow' ? ink : strokes[kind], 'start', labelWidth)
    lx += 48 + labelWidth + gap
  }
  end()

  start('people')
  people.forEach(person)
  // These are two independent public entry points. Each pair of lines
  // converges on its own destination, without linking the two services.
  for (const right of [false, true]) {
    const kind = right ? 'preview' : 'public'
    const colour = strokes[kind]
    const target = phone ? 154 : 334
    const centre = width / 2
    const outside = phone ? 106 : 241
    const y = connectorY
    const join = y + (phone ? 29 : 33)
    start(right ? 'platform-access' : 'public-access')
    if (right) add(`<g transform="translate(${width} 0) scale(-1 1)">`)
    line(`M${outside} ${y}Q${outside} ${join} ${outside+30} ${join}H${target}`, kind, false)
    line(`M${centre-18} ${y}Q${centre-18} ${join} ${centre-52} ${join}H${target}`, kind, false)
    line(`M${target} ${join}v26`, kind)
    add(`<circle cx="${target}" cy="${join}" r="4" fill="${colour}"/>`)
    if (right) end()
    end()
  }
  if (phone) {
    text(154, connectorY + 98, 'Public Website', 25, 600, teal)
    text(446, connectorY + 87, 'Developer &', 25, 600, blue)
    text(446, connectorY + 121, 'Provider Platform', 25, 600, blue)
  }
  end()

  // Both columns share the same drawing coordinates. The phone stacks them.
  const router = 867
  section('public-site', false, phone ? 'projectgee.com' : 'Public Website', 'The rights guide works without AI.')
  start('ingress')
  service('APIGateway', 158, 161, 'API Gateway', phone ? 'HTTPS' : 'projectgee.com', 60)
  service('CertificateManager', 428, 161, 'ACM', 'TLS certificate')
  line('M394 161H196')
  line(`M158 262V265Q158 278 145 278H51Q36 278 36 293V${router}`, 'arrow', false)
  end()

  start('web-integrations')
  const x = 158
  const dx = 428
  const rows = [315, 462, 609, router]
  const [page, stats, metrics] = rows
  for (const y of rows) {
    line(`M36 ${y}H${x-33}`)
    if (y !== router) dot(36,y)
  }
  service('Lambda',x,page,'Page Renderer','$default')
  service('Lambda',x,stats,'Public Stats','/statistics/summary')
  service('Lambda',x,metrics,'Metrics','/answer-metrics')
  service('S3',dx,page,'Amazon S3','Site and rights guide')
  service('DynamoDB',dx,stats,'DynamoDB','Page and visitor totals')
  service('CloudWatch',dx,metrics,'CloudWatch','Usage metrics')
  // Keep the shared stem neutral until the read and update paths split.
  const turn = x + 112
  line(`M${x+32} ${page}H${turn}`, 'arrow', false)
  line(`M${turn} ${page}H${dx-33}`, 'read')
  line(`M${turn} ${page}V${stats-30}q0 13 13 13H${dx-33}`, 'write')
  dot(turn, page)
  line(`M${x+32} ${stats}H${dx-33}`, 'read')
  line(`M${turn} ${stats}V${metrics-30}q0 13 13 13H${dx-33}`, 'read')
  dot(turn, stats)
  line(`M${x+32} ${metrics}H${dx-33}`, 'write')
  end()

  start('answer-service')
  subsection('AI answers and fact-checking', 'AI checks rights answers against sources.', '#ffd393')
  service('Lambda',x,router,'Revision Router','/gee-answer')
  text(390,router+3,'Two Java 21 revisions',22,600)
  text(390,router+33,'One handles each request.',20,450,grey)
  const mid = 1070, worker = 307, model = 484
  box(27, mid-98, 372, 196, '#917449', '#1e303b', 18, '6 5')
  line(`M${x} ${router+96}V${mid-33}`)
  service('Lambda',x,mid,'Gateway')
  for (const [y,label] of [[mid-56,'Draft'],[mid+35,'Fact Check']]) {
    line(`M${x+32} ${mid}H${x+60}V${y}H${worker-29}`)
    service('Lambda',worker,y,label,'',40)
    line(`M${worker+26} ${y}H${model-64}V${mid}`, 'arrow', false)
  }
  line(`M${model-64} ${mid}H${model-33}`)
  dot(model-64,mid)
  service('Bedrock',model,mid,'Bedrock','Inference')
  line(`M${x} ${mid+65}V${mid+115}`)
  side('DynamoDB',x-20,mid+143,'DynamoDB','Readiness and counts',40)
  end()
  end()

  // The browser reads public GitHub data separately from the regional REST API.
  section('platform', true, 'Developer & Provider Platform', 'Public code, HTTPS checks and site previews.')
  start('portal')
  add('<g transform="translate(280 161)" stroke="#afd5ff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="-32" y="-26" width="64" height="52" rx="7"/><path d="M-32-12H32M-23-19h1m7 0h1m7 0h1M-11 0l-8 7 8 7M11 0l8 7-8 7M3-2l-6 18"/></g>')
  text(280, 221, 'Public Portal', 23, 650)
  text(280, 250, 'developer-platform.projectgee.com', 21, 450, grey)
  line('M280 268V293', 'arrow', false)
  line('M280 293H132Q116 293 116 309V318', 'read')
  line('M280 293H426Q442 293 442 309V318')
  dot(280,293)
  add('<g transform="translate(116 352)" fill="none" stroke="#c6d8ef" stroke-width="4"><circle cx="-15" cy="-17" r="7"/><circle cx="-15" cy="18" r="7"/><circle cx="15" cy="-17" r="7"/><path d="M-15-10V11M15-10Q15 3-1 3Q-15 3-15 12"/></g>')
  caption(116,378,'GitHub API','Public repositories','and pull requests')
  service('APIGateway',442,352,'API Gateway','REST API')
  line('M442 450V567')
  line('M442 526H132Q116 526 116 542V567')
  dot(442,526)
  text(116,605,'Production',24,600)
  text(116,636,'Live site and statistics',21,450,grey)
  text(442,605,'Gamma',24,600)
  text(442,636,'Test pages',21,450,grey)
  end()
  start('previews')
  subsection('Site previews', 'Each preview serves its own copy of the site.', blue)
  for (const [name,y] of [['Gamma',914],['Alpha',1112]]) {
    service('APIGateway',113,y,name,'HTTP API')
    service('Lambda',280,y,'Page','Snapshot only')
    service('S3',447,y,'Amazon S3','Site files')
    line(`M146 ${y}H247`)
    line(`M313 ${y}H414`, 'read')
  }
  end()
  end()

  start('supporting-services')
  text(phone ? width / 2 : 40, supportHeading, 'Supporting Systems', phone ? 29 : 36, 600, ink, phone ? 'middle' : 'start')
  text(phone ? width / 2 : width - 40, support - 36, 'Canada Central & Globalized Services',
    phone ? 22 : 20, 500, teal, phone ? 'middle' : 'end')
  panel('health',0,0,'Website health',blue)
  service('EventBridgeScheduler',91,125,'EventBridge','Every 5 min')
  service('Lambda',280,125,'Health Check','Public pages')
  service('CloudWatch',467,125,'CloudWatch','Health alarm')
  line('M124 125H247', 'event')
  line('M313 125H434', 'event')
  text(280,258,'Checks run even when nobody visits the site.',20,500,grey)
  end()

  panel('identity',1,0,'Sign-in and sessions',blue)
  service('Cognito',91,93,'Cognito','DEV & prod')
  service('Lambda',280,93,'Login','Two functions')
  service('DynamoDB',467,93,'DynamoDB','Sessions')
  line('M248 93H124')
  line('M312 93H434')
  side('SecretsManager',27,235,'Secrets Manager','DEV settings')
  side('KMS',312,235,'AWS KMS','Encryption keys')
  end()

  panel('synthetic',0,1,'Synthetic files · DEV',teal)
  service('SQS',102,93,'Amazon SQS','4 queues, 4 DLQs')
  service('Lambda',280,93,'4 Workers','Text & media')
  service('DynamoDB',458,93,'DynamoDB','Job records')
  line('M135 93H247', 'event')
  line('M313 93H425')
  service('S3',102,240,'Amazon S3','Fixtures')
  service('Transcribe',280,240,'Transcribe','Audio & video')
  service('EventBridge',458,240,'EventBridge','Job events')
  line('M280 185V208')
  line('M313 240H425', 'event')
  line('M490 240H538V196H366V111H313', 'event')
  line('M245 113H199V240H135')
  end()

  panel('development',1,1,'Reference index and builds · DEV',teal)
  service('S3',91,93,'Amazon S3','Public sources')
  service('Bedrock',280,93,'Bedrock','Knowledge base')
  service('S3Vectors',467,93,'S3 Vectors','One index')
  line('M248 93H124', 'read')
  line('M313 93H434')
  service('CodeCommit',91,240,'CodeCommit','Source')
  service('CodePipeline',280,240,'CodePipeline','Verification')
  service('CodeBuild',467,240,'CodeBuild','Build only')
  line('M248 240H124', 'read')
  line('M313 240H434')
  end()

  panel('release',0,2,'Release controls',blue)
  side('IAM',23,82,'IAM & STS','Release roles')
  side('S3',294,82,'Amazon S3','Release buckets')
  side('Lambda',23,170,'Page Switch','Production')
  side('CloudFormation',294,170,'CloudFormation','Stack updates')
  side('APIGateway',23,258,'Former Site','Old hostnames')
  side('Lambda',294,258,'Move Notice','Retired site')
  line('M224 258H284')
  end()

  panel('operations',1,2,'Monitoring and recovery',teal)
  side('CloudWatchLogs',23,82,'CloudWatch Logs','Metric filters')
  side('CloudWatch',294,82,'CloudWatch',count('CloudWatch::Alarm')+' alarms')
  side('EventBridge',23,170,'EventBridge','DEV alerts')
  side('SQS',294,170,'Amazon SQS','Alert queue')
  line('M219 170H284', 'event')
  side('GuardDuty',23,258,'GuardDuty','Fixture scans')
  side('Backup',294,258,'AWS Backup','DEV recovery')
  end()

  panel('dev-app',0,3,'App and model checks · DEV',teal)
  service('S3',91,93,'Amazon S3','DEV files')
  service('Lambda',280,93,'DEV App','IAM access')
  service('DynamoDB',467,93,'DynamoDB','App store')
  line('M248 93H124')
  line('M313 93H434')
  service('EventBridge',91,240,'EventBridge','Every 30 min')
  service('Lambda',280,240,'Watcher','Model checks')
  service('Lambda',467,240,'Chat','Synthetic only')
  line('M124 240H247', 'event')
  line('M313 240H434')
  end()

  panel('shared',1,3,'Shared regional metrics',blue)
  service('APIGateway',91,93,'HTTP API','15 routes')
  service('Lambda',280,93,'Page','Regional site')
  service('DynamoDB',467,93,'DynamoDB','Sessions, totals')
  line('M124 93H247')
  line('M313 93H434')
  service('Lambda',91,240,'Metrics','Shared handler')
  service('CloudWatch',280,240,'CloudWatch','Dashboard')
  service('Lambda',467,240,'Totals','Widget')
  line('M91 186V208')
  line('M124 240H247', 'write')
  line('M313 240H434')
  line('M467 208V186', 'read')
  end()
  end()

  const totals = inventory.stacks.length + ' stacks · ' + count() + ' resources · ' + count('Lambda::Function') + ' Lambda functions'
  text(phone ? 300 : 40,height-(phone ? 62 : 28),'AWS inventory snapshot · ' + inventory.asOf,19,500,grey,phone ? 'middle' : 'start')
  text(phone ? 300 : width-40,height-28,totals,20,600,ink,phone ? 'middle' : 'end')
  const definitions = [...symbols].map(key =>
    `<symbol id="icon-${key}" viewBox="0 0 64 64">${icon(key,0,0,64)}</symbol>`)
  return nodes.join('\n').replace('</defs>', () => definitions.join('\n') + '\n</defs>') + '\n</svg>\n'
}

if (import.meta.main) {
  diagrams(import.meta.url, [
    ['project-gee.svg', renderBanner],
    ['topology-wide.svg', () => renderTopology('wide')],
    ['topology-mobile.svg', () => renderTopology('mobile')]
  ])
}
