// BRIEF: A single responsive map. Lead with three large, lifelike portraits, then show the
// public website and the Developer & Provider Platform above their dependencies.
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

const region = `Region: Canada Central (${inventory.region})`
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
  const radius = phone ? 92 : 174
  const portraitY = 220 + radius
  const labelOffset = radius + (phone ? 43 : 59)
  const connectorY = portraitY + labelOffset + (phone ? 18 : 22)
  const top = connectorY + (phone ? 156 : 68)
  const panelHeight = 1136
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
    text(x, y + px / 2 + 22, name, 21, 650)
    if (detail) text(x, y + px / 2 + 44, detail, 18, 450, grey)
  }
  function side(key, x, y, name, detail, px = 46) {
    stamp(key, x, y - px / 2, px)
    text(x+px+12, y-3, name, 21, 650, ink, 'start')
    text(x+px+12, y+20, detail, 18, 450, grey, 'start')
  }
  function panel(id, col, row, label, colour) {
    const x = phone ? 20 : 40 + col * 612
    const w = phone ? 560 : 588
    const inset = (w-560)/2
    start(id, x+inset, support + step * (phone ? row*2+col : row) + 11)
    box(-inset, -11, w, 328, '#21394e', '#0d2033')
    add(`<path d="M${-inset} 40h${w}" stroke="#21394e"/>`)
    text(22-inset, 23, label, 22, 600, colour, 'start')
  }
  // The source is a horizontal strip of three square portraits. Reuse its bytes
  // in both layouts and mask each portrait at its display size.
  function person(id, name, x, accent) {
    const offset = radius * (2 * portraits.roles.indexOf(id) + 1)
    start(id, x, portraitY)
    add(`<defs><radialGradient id="${id}-halo">
<stop stop-color="${accent}" stop-opacity=".42"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
</radialGradient></defs>
<circle r="${radius*1.4}" fill="url(#${id}-halo)"/>
<circle r="${radius + (phone ? 3 : 7)}" stroke="${accent}" stroke-opacity=".4" fill="none"/>
<g clip-path="url(#portrait-crop)"><use href="#portraits" x="-${offset}" y="-${radius}"/></g>
<circle r="${radius}" fill="none" stroke="${accent}" stroke-opacity=".85" stroke-width="2"/>`)
    text(0, labelOffset, name, phone ? 27 : 37, 600)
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
    text(280, 93, caption, 21, 450, grey)
  }
  add(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="${siteFont}">
<!-- BRIEF: A single people-first AWS map, generated by topology.mjs. -->
<title id="title">Project Gee | System Architecture on AWS</title>
<desc id="desc">${region}. The patient and nurse can read the public rights guide without AI. The nurse and developer can use the public Developer &amp; Provider Platform to see repositories and site checks. Preview sites use snapshots. Preprod serves Gamma, and Alpha has its own copy. The inventory is a dated snapshot.</desc>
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
  text(46, 5, 'AWS Cloud', 20, 650, ink, 'start')
  text(178, 5, region, phone ? 19 : 20, 500, teal, 'start')
  const lx = phone ? 4 : 657
  const ly = phone ? 43 : 0
  stamp('Lambda',lx,ly-14,26)
  text(lx+36,ly+6,'AWS Lambda',18,550,grey,'start')
  line(`M${lx+166} ${ly}h36`)
  text(lx+215,ly+6,'Call or access',18,500,grey,'start')
  line(`M${lx+366} ${ly}h36`,true)
  text(lx+415,ly+6,'Event signal',18,500,teal,'start')
  end()

  start('people')
  person('patient', 'Patient', phone ? 106 : 241, teal)
  person('nurse', 'Nurse', width / 2, '#ffbbbf')
  person('developer', 'Developer', phone ? 494 : 1039, blue)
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
    text(154, connectorY + 98, 'Public website', 25, 600, teal)
    text(446, connectorY + 87, 'Developer &', 25, 600, blue)
    text(446, connectorY + 117, 'Provider Platform', 25, 600, blue)
  }
  end()

  // Both columns share the same drawing coordinates. The phone stacks them.
  section('public-site', false, phone ? 'projectgee.com' : 'Public website', 'The rights guide works without AI.')
  start('ingress')
  service('APIGateway', 158, 161, 'API Gateway', phone ? 'HTTPS' : 'projectgee.com', 60)
  service('CertificateManager', 428, 161, 'ACM', 'TLS certificate')
  line('M394 161H196')
  line('M158 247V250Q158 263 145 263H51Q36 263 36 278V720', false, false)
  end()

  start('web-integrations')
  const x = 158
  const dx = 428
  const rows = [315, 450, 585, 720]
  const [page, stats, metrics, router] = rows
  for (const y of rows) {
    line(`M36 ${y}H${x-33}`)
    if (y !== router) dot(36,y)
  }
  service('Lambda',x,page,'Page renderer','$default')
  service('Lambda',x,stats,'Public stats','/statistics/summary')
  service('Lambda',x,metrics,'Metrics','/answer-metrics')
  service('Lambda',x,router,'Revision router','/gee-answer')
  service('S3',dx,page,'Amazon S3','Site and rights guide')
  service('DynamoDB',dx,stats,'DynamoDB','Page and visitor totals')
  service('CloudWatch',dx,metrics,'CloudWatch','Usage metrics')
  for (const y of [page, stats, metrics]) line(`M${x+32} ${y}H${dx-33}`)
  for (const [a,b] of [[page,stats],[stats,metrics]]) {
    const turn = x + 112
    line(`M${turn} ${a}V${b-34}q0 13 13 13H${dx-33}`)
    dot(turn,a)
  }
  text(dx-89,page-10,'Read',18,500,grey)
  text(dx-89,stats-31,'Update',18,500,grey)
  text(dx-89,stats+25,'Read',18,500,grey)
  text(dx-89,metrics-31,'Read',18,500,grey)
  text(dx-89,metrics+25,'Write',18,500,grey)
  end()

  start('answer-service')
  const mid = 931, worker = 307, model = 484
  box(27, 818, 372, 215, '#786949', '#1e303b', 18, '6 5')
  text(43,852,'AI answers',19,650,'#ffd393','start')
  text(180,852,'2 revisions · Java 21',19,500,'#ffd393','start')
  line(`M${x} ${router+80}V${mid-33}`)
  service('Lambda',x,mid,'Gateway')
  for (const [y,label] of [[mid-48,'Draft'],[mid+35,'Fact check']]) {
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

  // Portal requests come from the page. The regional REST API serves
  // the page and checks just two homepages. GitHub is outside AWS.
  section('platform', true, 'Developer & Provider Platform', 'developer-platform.projectgee.com')
  start('portal')
  add('<g transform="translate(280 161)" stroke="#afd5ff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="-32" y="-26" width="64" height="52" rx="7"/><path d="M-32-12H32M-23-19h1m7 0h1m7 0h1M-11 0l-8 7 8 7M11 0l8 7-8 7M3-2l-6 18"/></g>')
  text(280, 221, 'Public portal', 23, 650)
  text(280, 248, 'Code and site checks', 20, 450, grey)
  line('M280 265V279H132Q116 279 116 295V318')
  line('M280 279H426Q442 279 442 295V318')
  dot(280,279)
  add('<g transform="translate(116 352)" fill="none" stroke="#c6d8ef" stroke-width="4"><circle cx="-15" cy="-17" r="7"/><circle cx="-15" cy="18" r="7"/><circle cx="15" cy="-17" r="7"/><path d="M-15-10V11M15-10Q15 3-1 3Q-15 3-15 12"/></g>')
  text(116,400,'GitHub API',21,650)
  text(116,422,'Public repositories',18,450,grey)
  text(116,445,'and pull requests',18,450,grey)
  service('APIGateway',442,352,'API Gateway','REST API')
  line('M442 435V464Q442 480 426 480H282Q266 480 266 496V511')
  text(266,543,'Production and Preprod',22,600)
  text(266,570,'Checks each home page over HTTPS',19,450,grey)
  end()
  start('previews')
  add('<path d="M32 611H528" stroke="#30516d" stroke-width="1.5"/>')
  text(280, 665, 'Site previews', 28, 600, blue)
  text(280, 700, 'Testing a snapshot leaves the live site unchanged.', 20, 450, grey)
  service('APIGateway', 113, 768, 'Preprod', 'REST API')
  line('M113 848V864')
  text(226, 764, 'Preprod serves Gamma.', 21, 600, ink, 'start')
  text(226, 792, 'Alpha has its own copy.', 20, 450, grey, 'start')
  for (const [name,y] of [['Gamma',900],['Alpha',1035]]) {
    service('APIGateway',113,y,name,'HTTP API')
    service('Lambda',280,y,'Page','Snapshot only')
    service('S3',447,y,'Amazon S3','Site files')
    line(`M146 ${y}H247`)
    line(`M313 ${y}H414`)
  }
  end()
  end()

  start('supporting-services')
  text(phone ? 20 : 40,support-36,'Supporting systems',phone ? 29 : 36,600,ink,'start')
  text(width-(phone ? 20 : 40),support-36,'Canada Central',20,500,teal,'end')
  panel('health',0,0,'Website health',blue)
  service('EventBridgeScheduler',91,125,'EventBridge','Every 5 min')
  service('Lambda',280,125,'Health check','Public pages')
  service('CloudWatch',467,125,'CloudWatch','Health alarm')
  line('M124 125H247',true)
  line('M313 125H434',true)
  text(280,258,'These checks run separately from patient visits.',19,500,grey)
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
  service('SQS',91,93,'Amazon SQS','4 queues + 4 DLQs')
  service('Lambda',280,93,'4 workers','Text & media')
  service('DynamoDB',467,93,'DynamoDB','Job records')
  line('M124 93H247',true)
  line('M313 93H434')
  service('S3',91,228,'Amazon S3','Fixtures')
  service('Transcribe',280,228,'Transcribe','Audio & video')
  service('EventBridge',467,228,'EventBridge','Job events')
  line('M280 171V196')
  line('M313 228H434',true)
  line('M499 228H538V184H366V111H313',true)
  line('M245 113H199V228H124')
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
  side('Lambda',23,170,'Page switch','Production')
  side('CloudFormation',294,170,'CloudFormation','Stack updates')
  side('APIGateway',23,258,'Former site','Old hostnames')
  side('Lambda',294,258,'Move notice','Retired site')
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
  service('Lambda',280,93,'DEV app','IAM access')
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
  service('DynamoDB',467,93,'DynamoDB','Sessions & totals')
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
