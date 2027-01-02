// BRIEF: Show how patients regain their voice and who reviews flagged answers.
// Keep the engineer’s Agent work first, followed by website features and operations.
// Capitalize the words in icon titles. Keep the detail line in its original case.
import portraits from './portraits.json' with { type: 'json' }
import { readFileSync, writeFileSync } from 'node:fs'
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
<linearGradient id="night" x2="1" y2=".47"><stop stop-color="#0c2d45"/><stop offset=".48" stop-color="#092238"/><stop offset="1" stop-color="#0b3043"/></linearGradient>
<radialGradient id="glow" cx=".5" cy="1.45" r=".85"><stop stop-color="#23546a"/><stop offset="1" stop-color="#23546a" stop-opacity="0"/></radialGradient>
</defs>
<rect width="100%" height="${height}" rx="${radius}" fill="url(#night)"/>
<rect width="100%" height="${height}" rx="${radius}" fill="url(#glow)"/>`
}

function brand(x, y, width, textX, baseline, size) {
  return `<image id="project-gee-logo" x="${x}" y="${y}" width="${width}" height="${width * 178 / 160}" href="data:image/svg+xml;base64,${shield}"/>
<text x="${textX}" y="${baseline}" font-family="${siteFont}" font-size="${size}" font-weight="600" letter-spacing=".026em" fill="#f7fbff">Project <tspan fill="#89ebd6">Gee</tspan></text>`
}

export function renderBanner() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="180" viewBox="0 0 960 180" role="img" aria-labelledby="title desc">
<title id="title">Project Gee · Patient rights in British Columbia</title>
<desc id="desc">The Project Gee shield shows a person between a police officer and a doctor.</desc>
${masthead(180, 24)}
${brand(164, 21, 124, 322, 99, 86)}
<text x="326" y="140" font-family="${siteFont}" font-size="24" font-weight="500" letter-spacing=".15em" fill="#e0edf1">PATIENT RIGHTS IN B.C.</text>
</svg>\n`
}

const region = `AWS Region: ${inventory.region}`
const ink = '#f7fbff', blue = '#a5ceff', teal = '#89ebd6', grey = '#bfd0e3'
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
  const portraitY = 220 + radius
  const labelOffset = radius + (phone ? 40 : 52)
  const labelStep = 36
  const taskStep = 28
  const people = [
    { id: 'patient', x: phone ? 106 : 241, accent: teal,
      heading: ['Patient'],
      first: phone ? ['Reads our', 'website and', 'talks to our', 'agent, Gee.']
        : ['Reads our website and', 'talks to our agent, Gee.'],
      second: phone ? ['Finds the', 'knowledge', 'they need', 'to regain', 'their voice.']
        : ['Finds the knowledge they', 'need to regain their voice.'] },
    { id: 'nurse', x: width / 2, accent: '#ffbbbf',
      heading: phone ? ['Registered', 'Nurse'] : ['Registered Nurse'],
      first: phone ? ['Amends, cancels,', 'or creates', 'Knowledge Base', 'documents.']
        : ['Amends, cancels, or creates', 'Knowledge Base documents.'],
      second: phone ? ['Reviews and', 'updates Gee’s real', 'answers flagged', 'as low-evidence.']
        : ['Reviews and updates Gee’s real', 'answers flagged as low-evidence.'] },
    { id: 'engineer', x: phone ? 494 : 1039, accent: blue,
      heading: phone ? ['Software', 'Engineer'] : ['Software Engineer'],
      first: phone ? ['Develops and', 'Tests the Agent.', 'Adds website', 'features.']
        : ['Develops and Tests the Agent.', 'Adds website features.'],
      second: phone ? ['Handles', 'end-to-end', 'testing,', 'deployments,', 'and operations.']
        : ['Handles end-to-end testing,', 'deployments, and operations.'] }
  ]
  // Centre each duty in a shared row and keep connectors below the longest caption.
  const headingRows = Math.max(...people.map(person => person.heading.length))
  const firstRows = Math.max(...people.map(person => person.first.length))
  const secondRows = Math.max(...people.map(person => person.second.length))
  const firstY = labelOffset + headingRows * labelStep
  const secondY = firstY + firstRows * taskStep + 18
  const connectorY = portraitY + secondY + (secondRows - 1) * taskStep + 24
  const top = connectorY + (phone ? 156 : 68)
  const panelHeight = 1248
  const platformTop = top + (phone ? panelHeight + 28 : 0)
  const support = platformTop + panelHeight + 125
  const step = 356
  const height = support + step * (phone ? 8 : 4) + (phone ? 92 : 60)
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
  function text(x, y, label, font = 19, weight = 600, colour = ink, align = 'middle') {
    add(`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${font}" font-weight="${weight}" fill="${colour}">${esc(label)}</text>`)
  }
  function box(x, y, w, h, stroke, fill, radius = 18, dash = '') {
    add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" rx="${radius}" stroke-dasharray="${dash || 'none'}"/>`)
  }
  function line(d, event = false, end = true, colour = event ? teal : grey) {
    const marker = colour === blue ? 'preview' : colour === teal ? 'event' : 'arrow'
    add(`<path fill="none" d="${d}" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round"${event ? ' stroke-dasharray="7 5"' : ''}${end ? ' marker-end="url(#' + marker + ')"' : ''}/>`)
  }
  function dot(x,y) {
    add(`<circle cx="${x}" cy="${y}" r="4.2" fill="${grey}"/>`)
  }
  function start(id, x = 0, y = 0) {
    add(`<g id="${id}" transform="translate(${x} ${y})">`)
  }
  const end = () => add('</g>')
  function service(key, x, y, name, detail = '', px = 52) {
    stamp(key, x - px / 2, y - px / 2, px)
    text(x, y + px / 2 + 23, name, 22, 650)
    if (detail) text(x, y + px / 2 + 47, detail, 20, 450, grey)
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
    start(id, x+inset, support + step * (phone ? row*2+col : row) + 11)
    box(-inset, -11, w, 328, '#21394e', '#0d2033')
    add(`<path d="M${-inset} 40h${w}" stroke="#21394e"/>`)
    text(22-inset, 23, label, 24, 600, colour, 'start')
  }
  // The source is a horizontal strip of three square portraits. Reuse its bytes
  // in both layouts and mask each portrait at its display size.
  function person({ id, heading, first, second, x, accent }) {
    const offset = radius * (2 * portraits.roles.indexOf(id) + 1)
    start(id, x, portraitY)
    add(`<defs><radialGradient id="${id}-halo">
<stop stop-color="${accent}" stop-opacity=".42"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
</radialGradient></defs>
<circle r="${radius*1.4}" fill="url(#${id}-halo)"/>
<circle r="${radius + (phone ? 3 : 7)}" stroke="${accent}" stroke-opacity=".4" fill="none"/>
<g clip-path="url(#portrait-crop)"><use href="#portraits" x="-${offset}" y="-${radius}"/></g>
<circle r="${radius}" fill="none" stroke="${accent}" stroke-opacity=".85" stroke-width="2"/>`)
    const headingY = labelOffset + (headingRows - heading.length) * labelStep / 2
    heading.forEach((label, i) => text(0, headingY + i * labelStep, label, phone ? 27 : 37, 600))
    for (const [lines, y, rows] of [[first, firstY, firstRows], [second, secondY, secondRows]]) {
      const startY = y + (rows - lines.length) * taskStep / 2
      lines.forEach((label, i) => text(0, startY + i * taskStep, label, phone ? 21 : 22, 500, accent))
    }
    add(`<path d="M-20 ${secondY - 30}h40" stroke="${accent}" stroke-opacity=".5" stroke-width="2"/>`)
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
    add('<path d="M62 692H498" stroke="#426079" stroke-width="1.5"/>')
    text(280, 740, title, 28, 620, colour)
    text(280, 776, caption, 21, 450, grey)
  }
  add(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="${siteFont}">
<!-- BRIEF: A single people-first AWS map, generated by topology.mjs. -->
<title id="title">Project Gee | System Architecture on AWS</title>
<desc id="desc">${region} (Canada Central). The patient reads our website and talks to our agent, Gee. They find the knowledge they need to regain their voice. The registered nurse amends, cancels, or creates Knowledge Base documents. The nurse reviews and updates Gee’s real answers flagged as low-evidence. The software engineer develops and tests the Agent and adds website features. They handle end-to-end testing, deployments, and operations. The rights guide works without AI. A second AI worker checks drafts against sources. The Developer &amp; Provider Platform shows public code and service checks. Gamma uses the test site. Alpha has its own copy.</desc>
<defs>
${[['arrow',grey],['event',teal],['preview',blue]].map(([id,colour]) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${colour}"/></marker>`).join('\n')}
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
  start('legend', phone ? 20 : 40, phone ? 132 : 157)
  add(`<path d="M8 7a7 7 0 0 1-1-14 10 10 0 0 1 19-1 8 8 0 0 1 0 15Z" stroke="${teal}" fill="none" stroke-width="2"/>`)
  text(43, 6, 'AWS Cloud', phone ? 21 : 22, 650, ink, 'start')
  text(phone ? 181 : 190, 6, region, phone ? 20 : 22, 500, teal, 'start')
  const lx = phone ? 2 : 633
  const ly = phone ? 43 : 0
  stamp('Lambda',lx,ly-15,30)
  text(lx+40,ly+7,'AWS Lambda',21,550,ink,'start')
  line(`M${lx+202} ${ly}h38`)
  text(lx+250,ly+7,'Call or access',21,500,ink,'start')
  line(`M${lx+424} ${ly}h38`,true)
  text(lx+472,ly+7,'Event',21,500,teal,'start')
  end()

  start('people')
  people.forEach(person)
  // These are two independent public entry points. Each pair of lines
  // converges on its own destination, without linking the two services.
  for (const right of [false, true]) {
    const colour = right ? blue : teal
    const target = phone ? 154 : 334
    const centre = width / 2
    const outside = phone ? 106 : 241
    const y = connectorY
    const join = y + (phone ? 29 : 33)
    start(right ? 'platform-access' : 'public-access')
    if (right) add(`<g transform="translate(${width} 0) scale(-1 1)">`)
    line(`M${outside} ${y}Q${outside} ${join} ${outside+30} ${join}H${target}`, false, false, colour)
    line(`M${centre-18} ${y}Q${centre-18} ${join} ${centre-52} ${join}H${target}`, false, false, colour)
    line(`M${target} ${join}v26`, false, true, colour)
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
  const router = 843
  section('public-site', false, phone ? 'projectgee.com' : 'Public Website', 'The rights guide works without AI.')
  start('ingress')
  service('APIGateway', 158, 161, 'API Gateway', phone ? 'HTTPS' : 'projectgee.com', 60)
  service('CertificateManager', 428, 161, 'ACM', 'TLS certificate')
  line('M394 161H196')
  line(`M158 249V252Q158 265 145 265H51Q36 265 36 280V${router}`, false, false)
  end()

  start('web-integrations')
  const x = 158
  const dx = 428
  const rows = [315, 450, 585, router]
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
  for (const y of [page, stats, metrics]) line(`M${x+32} ${y}H${dx-33}`)
  for (const [a,b] of [[page,stats],[stats,metrics]]) {
    const turn = x + 112
    line(`M${turn} ${a}V${b-34}q0 13 13 13H${dx-33}`)
    dot(turn,a)
  }
  text(dx-89,page-10,'Read',20,500,grey)
  text(dx-89,stats-31,'Update',20,500,grey)
  text(dx-89,stats+26,'Read',20,500,grey)
  text(dx-89,metrics-31,'Read',20,500,grey)
  text(dx-89,metrics+26,'Write',20,500,grey)
  end()

  start('answer-service')
  subsection('AI answers and fact-checking', 'AI checks rights answers against sources.', '#ffd393')
  service('Lambda',x,router,'Revision Router','/gee-answer')
  text(390,846,'Two Java 21 revisions',22,600)
  text(390,876,'One handles each request.',20,450,grey)
  const mid = 1046, worker = 307, model = 484
  box(27, mid-98, 372, 196, '#917449', '#1e303b', 18, '6 5')
  line(`M${x} ${router+84}V${mid-33}`)
  service('Lambda',x,mid,'Gateway')
  for (const [y,label] of [[mid-48,'Draft'],[mid+35,'Fact Check']]) {
    line(`M${x+32} ${mid}H${x+60}V${y}H${worker-29}`)
    service('Lambda',worker,y,label,'',40)
    line(`M${worker+26} ${y}H${model-64}V${mid}`,false,false)
  }
  line(`M${model-64} ${mid}H${model-33}`)
  dot(model-64,mid)
  service('Bedrock',model,mid,'Bedrock','Inference')
  line(`M${x} ${mid+58}V${mid+115}`)
  side('DynamoDB',x-20,mid+143,'DynamoDB','Readiness and counts',40)
  end()
  end()

  // The browser reads public GitHub data separately from the regional REST API.
  section('platform', true, 'Developer & Provider Platform', 'Public code, service checks and site previews.')
  start('portal')
  add('<g transform="translate(280 161)" stroke="#afd5ff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="-32" y="-26" width="64" height="52" rx="7"/><path d="M-32-12H32M-23-19h1m7 0h1m7 0h1M-11 0l-8 7 8 7M11 0l8 7-8 7M3-2l-6 18"/></g>')
  text(280, 221, 'Public Portal', 23, 650)
  text(280, 250, 'developer-platform.projectgee.com', 21, 450, grey)
  line('M280 268V293H132Q116 293 116 309V318')
  line('M280 293H426Q442 293 442 309V318')
  dot(280,293)
  add('<g transform="translate(116 352)" fill="none" stroke="#c6d8ef" stroke-width="4"><circle cx="-15" cy="-17" r="7"/><circle cx="-15" cy="18" r="7"/><circle cx="15" cy="-17" r="7"/><path d="M-15-10V11M15-10Q15 3-1 3Q-15 3-15 12"/></g>')
  text(116,401,'GitHub API',22,650)
  text(116,425,'Public repositories',20,450,grey)
  text(116,450,'and pull requests',20,450,grey)
  service('APIGateway',442,352,'API Gateway','REST API')
  line('M442 438V543')
  line('M442 502H132Q116 502 116 518V543')
  dot(442,502)
  text(280,490,'HTTPS checks',20,500,grey)
  text(116,581,'Production',24,600)
  text(116,612,'Live site and statistics',21,450,grey)
  text(442,581,'Preprod',24,600)
  text(442,612,'Test pages',21,450,grey)
  end()
  start('previews')
  subsection('Site previews', 'Engineers can test changes on a copy.', blue)
  service('APIGateway', 113, 843, 'Preprod', 'REST API')
  line('M113 927V969')
  text(226,846,'Gamma uses the test site.',22,600,ink,'start')
  text(226,876,'Alpha has its own copy.',20,450,grey,'start')
  for (const [name,y] of [['Gamma',1002],['Alpha',1150]]) {
    service('APIGateway',113,y,name,'HTTP API')
    service('Lambda',280,y,'Page','Snapshot only')
    service('S3',447,y,'Amazon S3','Site files')
    line(`M146 ${y}H247`)
    line(`M313 ${y}H414`)
  }
  end()
  end()

  start('supporting-services')
  text(phone ? 20 : 40,support-36,'Supporting Systems',phone ? 29 : 36,600,ink,'start')
  text(width-(phone ? 20 : 40),support-36,'Region: Canada Central',20,500,teal,'end')
  panel('health',0,0,'Website health',blue)
  service('EventBridgeScheduler',91,125,'EventBridge','Every 5 min')
  service('Lambda',280,125,'Health Check','Public pages')
  service('CloudWatch',467,125,'CloudWatch','Health alarm')
  line('M124 125H247',true)
  line('M313 125H434',true)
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
  line('M135 93H247',true)
  line('M313 93H425')
  service('S3',102,228,'Amazon S3','Fixtures')
  service('Transcribe',280,228,'Transcribe','Audio & video')
  service('EventBridge',458,228,'EventBridge','Job events')
  line('M280 171V196')
  line('M313 228H425',true)
  line('M490 228H538V184H366V111H313',true)
  line('M245 113H199V228H135')
  end()

  panel('development',1,1,'Reference index and builds · DEV',teal)
  service('S3',91,93,'Amazon S3','Public sources')
  service('Bedrock',280,93,'Bedrock','Knowledge base')
  service('S3Vectors',467,93,'S3 Vectors','One index')
  line('M248 93H124')
  line('M313 93H434')
  service('CodeCommit',91,228,'CodeCommit','Source')
  service('CodePipeline',280,228,'CodePipeline','Verification')
  service('CodeBuild',467,228,'CodeBuild','Build only')
  line('M248 228H124')
  line('M313 228H434')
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
  line('M219 170H284',true)
  side('GuardDuty',23,258,'GuardDuty','Fixture scans')
  side('Backup',294,258,'AWS Backup','DEV recovery')
  end()

  panel('dev-app',0,3,'App and model checks · DEV',teal)
  service('S3',91,93,'Amazon S3','DEV files')
  service('Lambda',280,93,'DEV App','IAM access')
  service('DynamoDB',467,93,'DynamoDB','App store')
  line('M248 93H124')
  line('M313 93H434')
  service('EventBridge',91,228,'EventBridge','Every 30 min')
  service('Lambda',280,228,'Watcher','Model checks')
  service('Lambda',467,228,'Chat','Synthetic only')
  line('M124 228H247',true)
  line('M313 228H434')
  end()

  panel('shared',1,3,'Shared regional metrics',blue)
  service('APIGateway',91,93,'HTTP API','15 routes')
  service('Lambda',280,93,'Page','Regional site')
  service('DynamoDB',467,93,'DynamoDB','Sessions, totals')
  line('M124 93H247')
  line('M313 93H434')
  service('Lambda',91,228,'Metrics','Shared handler')
  service('CloudWatch',280,228,'CloudWatch','Dashboard')
  service('Lambda',467,228,'Totals','Widget')
  line('M91 171V196')
  line('M124 228H247')
  line('M313 228H434')
  line('M467 196V171')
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
  writeFileSync(new URL('project-gee.svg', assets), renderBanner())
  for (const size of ['wide','mobile']) {
    writeFileSync(new URL('topology-' + size + '.svg',assets),renderTopology(size))
  }
}
