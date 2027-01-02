// BRIEF: One AWS map for two people. Follow the patient to the public guide
// and the developer to read-only previews. Reflow both paths on phones.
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
const ink = '#f7fbff', blue = '#9bceff', teal = '#89ebd6', grey = '#bed2e2'
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const count = type => inventory.stacks.reduce((sum, s) => sum + (type
  ? s.types[type] || 0 : Object.values(s.types).reduce((a,b) => a+b, 0)), 0)
const answers = inventory.stacks.find(s => s.name === 'Answer service')
if (answers.types['Lambda::Function'] !== 7) throw Error('Review the router and its two sets of three functions')

// Original portraits share the ink outlines and mint highlights of the site shield.
function portrait(id, scale) {
  const patient = id === 'patient'
  const accent = patient ? teal : blue
  const skin = patient ? '#ffdbb0' : '#d99870'
  const outline = '#092337'
  return `<g transform="scale(${scale})">
<defs><clipPath id="${id}-crop"><circle r="56"/></clipPath></defs>
<circle r="65" fill="${accent}" fill-opacity=".06" stroke="${accent}" stroke-opacity=".24"/>
<circle r="56" fill="${patient ? '#176060' : '#214e77'}"/>
<g clip-path="url(#${id}-crop)" stroke="${outline}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
${patient ? '' : '<path d="M-26 29Q-55 16-35-9C-53-36-24-55-10-38Q20-50 31-13L35 26Z" fill="#11283d"/>'}
<path d="M-54 62Q-52 28-18 23L10 22Q47 24 53 63Z" fill="${patient ? '#42b8aa' : '#5b95d6'}"/>
<path d="M-14 11L-15 26Q-2 43 14 27L13 11" fill="${skin}"/>
<path d="M-14 13L13 15V24Q6 30-14 19Z" fill="${patient ? '#e7a577' : '#ae6448'}" stroke="none"/>
<path d="M-20-16Q-28-8-21 4Q-19 9-15 8Q-8 21 6 22Q29 21 29-10Q28-34 3-34Q-21-32-20-16Z" fill="${skin}"/>
${patient ? `<path d="M-21 2Q-34-8-29-23L-33-25Q-28-39-13-39Q3-52 22-38Q35-33 32-15Q20-14 11-26Q3-15-14-14L-15-3Q-22-9-21 2Z" fill="#18374b"/>
<path d="M-23-24Q-15-35-3-35M4-38Q16-39 22-32" stroke="#527588" fill="none"/>
<path d="M-11 52L-30 27L-17 20L1 38L15 21L27 27L11 55" fill="#c9fff2"/>
<path d="M1 39V56" stroke="#18665f"/>` :
  `<path d="M-21 3Q-30-10-23-29Q-15-45 5-41Q28-41 30-16Q12-17 5-29Q1-18-15-14L-16-5Q-23-9-21 3Z" fill="#142c42"/>
<path d="M-31-24Q-33-33-23-35M-16-29Q-11-37 0-36" fill="none" stroke="#4d6381"/>
<path d="M-15 21Q-29 18-32 27L-8 45L0 36L13 45L28 26Q24 21 16 22L1 35Z" fill="#bddfff"/>
<path d="M-13-9H3V-3Q-4 6-12-3ZM12-9H28L27-3Q20 6 13-3ZM4-7H12M-19-9H-14" fill="none" stroke-width="2.6"/>
<path d="M-42 36H19L26 62H-36Z" fill="#203f5a"/><path d="M-15 42L-19 45L-15 48M-7 42L-3 45L-7 48" stroke="${accent}" stroke-width="2" fill="none"/>`}
<path d="M-7-5V-4M20-5V-4M-10-13Q-6-15-2-13M17-13Q21-15 24-13" fill="none" stroke-width="2.8"/>
<path d="M8-5L10 2L7 3" stroke="#aa634a" fill="none" stroke-width="2"/>
<path d="M2 9Q8 14 15 9" fill="none" stroke-width="2.4"/>
</g>
<circle r="56" fill="none" stroke="${accent}" stroke-width="2.5"/>
</g>`
}

export function renderTopology(size) {
  const phone = size === 'mobile'
  const width = phone ? 600 : 1280
  const support = phone ? 1860 : 1456
  const step = phone ? 354 : 350
  const height = support + step * (phone ? 8 : 4) + (phone ? 84 : 46)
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
    text(x, y + px / 2 + 22, name, phone ? 21 : 19, 700)
    if (detail) text(x, y + px / 2 + 44, detail, phone ? 18 : 17, 400, grey)
  }
  function side(key, x, y, name, detail, px = 46) {
    stamp(key, x, y - px / 2, px)
    text(x+px+12, y-3, name, phone ? 21 : 19, 700, ink, 'start')
    text(x+px+12, y+20, detail, phone ? 18 : 17, 400, grey, 'start')
  }
  function panel(id, col, row, label, colour) {
    const x = phone ? 20 : 40 + col * 612
    const w = phone ? 560 : 588
    const inset = (w-560)/2
    start(id, x+inset, support + step * (phone ? row*2+col : row) + 11)
    box(-inset, -11, w, 328, '#2a495e', '#0e2b40')
    add(`<path d="M${-inset} 40h${w}" stroke="#2a495e"/>`)
    text(22-inset, 23, label, 21, 650, colour, 'start')
  }
  function person(id, x, y) {
    start(id, x, y)
    const patient = id === 'patient'
    add(portrait(id, phone ? .82 : 1))
    text(0, phone ? 84 : 104, patient ? 'Patient' : 'Developer', phone ? 26 : 30, 650, patient ? teal : blue)
    text(phone ? 122 : 0, phone ? -12 : 134, 'HTTPS', 18, 500, grey)
    end()
  }
  add(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="${siteFont}">
<!-- BRIEF: A single AWS map with a patient on the public site and a developer viewing snapshots. Generated by topology.mjs. -->
<title id="title">Project Gee | System Architecture on AWS</title>
<desc id="desc">${region}. A patient opens the rights guide through API Gateway. The guide loads from S3 independently of the Bedrock answer workers. A developer opens read-only previews. Preprod serves Gamma, and Alpha has its own snapshot. Identity and development systems are separate from patient requests.</desc>
<defs>
${[['arrow',grey],['event',teal],['preview',blue]].map(([id,colour]) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${colour}"/></marker>`).join('\n')}
<linearGradient id="ocean" x2=".95" y2=".22"><stop stop-color="#0c3746"/><stop offset="1" stop-color="#0a2338"/></linearGradient>
<linearGradient id="sky" x2="1" y2=".25"><stop stop-color="#123754"/><stop offset="1" stop-color="#0d263f"/></linearGradient>
</defs>
<rect width="100%" height="100%" fill="#071e31"/>`)
  start('heading')
  add(masthead(phone ? 100 : 122))
  // A low-contrast contour behind the masthead leaves the service paths clear.
  if (!phone) {
    for (let i=0; i<15; i++) {
      add(`<path d="M${730+i*21} 0C935 129 1014 ${4+i*7} 1280 ${5+i*8}" fill="none" stroke="#89ebd6" stroke-opacity=".12"/>`)
    }
  }
  add(phone ? brand(20, 15, 60, 94, 61, 34) : brand(38, 15, 82, 143, 78, 50))
  text(phone ? 318 : 484, phone ? 60 : 76, '|', phone ? 37 : 44, 300, '#80a9bb')
  if (phone) {
    text(338, 43, 'System', 23, 500, ink, 'start')
    text(338, 70, 'Architecture', 23, 500, ink, 'start')
  } else text(518, 75, 'System Architecture', 35, 450, ink, 'start')
  add(`<g id="aws-logo" aria-label="AWS" transform="${phone ? 'translate(497 29) scale(.29)' : 'translate(1132 31) scale(.42)'}">${awsLogo}</g>`)
  end()
  start('legend', phone ? 20 : 40, phone ? 132 : 157)
  add(`<path d="M8 7a7 7 0 0 1-1-14 10 10 0 0 1 19-1 8 8 0 0 1 0 15Z" stroke="${teal}" fill="none" stroke-width="2"/>`)
  text(46, 5, 'AWS Cloud', 20, 650, ink, 'start')
  text(178, 5, region, phone ? 19 : 20, 550, teal, 'start')
  const lx = phone ? 4 : 657
  const ly = phone ? 43 : 0
  stamp('Lambda',lx,ly-14,26)
  text(lx+36,ly+6,'AWS Lambda',18,550,grey,'start')
  line(`M${lx+166} ${ly}h36`)
  text(lx+215,ly+6,'Call or access',18,500,grey,'start')
  line(`M${lx+366} ${ly}h36`,true)
  text(lx+415,ly+6,'Event signal',18,500,teal,'start')
  end()

  // Each person sits outside the regional services they use.
  const left = phone ? 178 : 216
  start('aws-cloud')
  start('public-site')
  if (phone) {
    add('<path d="M198 216H560Q580 216 580 236V1248Q580 1268 560 1268H40Q20 1268 20 1248V456Q20 436 40 436H158Q178 436 178 416V236Q178 216 198 216Z" fill="url(#ocean)" stroke="#296064" stroke-width="1.5"/>')
  } else box(left,192,1024,776,'#296064','url(#ocean)',22)
  text(left+26,phone ? 256 : 237,'Public website',26,650,teal,'start')
  if (!phone) text(1210,237,'The rights guide works without AI.',21,500,ink,'end')
  else text(204,283,'The rights guide works without AI.',19,500,ink,'start')
  const by = phone ? 344 : 445
  person('patient',phone ? 93 : 108,by)
  start('ingress')
  if (phone) {
    line('M151 344H255',false,true,teal)
    service('APIGateway',292,344,'API Gateway','projectgee.com',58)
    service('CertificateManager',490,344,'ACM','TLS certificate')
    line('M457 344H329')
    line('M292 423V444H54V865',false,false)
  } else {
    line('M181 445H306',false,true,teal)
    service('APIGateway',346,445,'API Gateway','projectgee.com',64)
    service('CertificateManager',346,302,'ACM','TLS certificate')
    line('M346 380V405')
    line('M386 445H461M461 302V782',false,false)
    dot(461,445)
  }
  end()
  start('web-integrations')
  const x = phone ? 177 : 601
  const dx = phone ? 448 : 951
  const rows = phone ? [494,619,744,865] : [302,445,584,782]
  const [page, stats, metrics, router] = rows
  const spine = phone ? 54 : 461
  for (const y of rows) {
    line(`M${spine} ${y}H${x-33}`)
    if (y !== router && (phone || y !== page)) dot(spine,y)
  }
  service('Lambda',x,page,'Page renderer','$default')
  service('Lambda',x,stats,'Public stats','/statistics/summary')
  service('Lambda',x,metrics,'Metrics','/answer-metrics')
  service('Lambda',x,router,'Revision router','/gee-answer')
  function destination(key, y, name, detail) {
    if (phone) service(key,dx,y,name,detail)
    else side(key,dx-26,y,name,detail,52)
  }
  destination('S3',page,'Amazon S3','Site and rights guide')
  destination('DynamoDB',stats,'DynamoDB','Page and visitor totals')
  destination('CloudWatch',metrics,'CloudWatch','Usage metrics')
  for (const y of [page,stats,metrics]) line(`M${x+32} ${y}H${dx-33}`)
  // Separate arrowheads distinguish the two callers of each shared dependency.
  for (const [a,b] of [[page,stats],[stats,metrics]]) {
    const turn = x + 112
    line(`M${turn} ${a}V${b-21}H${dx-33}`)
    dot(turn,a)
  }
  text(dx-89,page-10,'Read',17,500,grey)
  text(dx-89,stats-31,'Update',17,500,grey)
  text(dx-89,stats+23,'Read',17,500,grey)
  text(dx-89,metrics-31,'Read',17,500,grey)
  text(dx-89,metrics+23,'Write',17,500,grey)
  end()
  start('answer-service')
  const gateway = phone ? x : 794
  const mid = phone ? 1070 : 782
  const worker = phone ? 326 : 990
  const model = phone ? 505 : 1157
  const frame = phone ? 48 : 710
  box(frame,mid-111,phone ? 371 : 365,210,'#9d8f70','#233541',14,'6 5')
  text(frame+16,mid-82,'AI answers',19,650,'#ffd393','start')
  text(frame+149,mid-82,'2 revisions  ·  Java 21',19,500,'#ffd393','start')
  line(phone ? `M${x} ${router+80}V${mid-33}` : `M${x+32} ${mid}H${gateway-33}`)
  service('Lambda',gateway,mid,'Gateway')
  for (const [y,label] of [[mid-48,'Draft'],[mid+31,'Fact check']]) {
    line(`M${gateway+32} ${mid}H${gateway+60}V${y}H${worker-29}`)
    service('Lambda',worker,y,label,'',40)
    line(`M${worker+26} ${y}H${model-64}V${mid}`,false,false)
  }
  line(`M${model-64} ${mid}H${model-33}`)
  dot(model-64,mid)
  service('Bedrock',model,mid,'Bedrock','Inference')
  line(`M${gateway} ${mid+58}V${mid+108}`)
  side('DynamoDB',gateway-20,mid+136,'DynamoDB','Readiness and counts',40)
  end()
  end()

  // Preprod forwards to Gamma. Only Gamma and Alpha have snapshots.
  start('previews')
  if (phone) {
    add('<path d="M198 1292H560Q580 1292 580 1312V1764Q580 1784 560 1784H40Q20 1784 20 1764V1520Q20 1500 40 1500H158Q178 1500 178 1480V1312Q178 1292 198 1292Z" fill="url(#sky)" stroke="#36597a" stroke-width="1.5"/>')
  } else box(left,992,1024,368,'#36597a','url(#sky)',22)
  text(left+26,phone ? 1333 : 1036,'Read-only previews',26,650,blue,'start')
  text(phone ? 204 : 1210,phone ? 1362 : 1036,'Test pages without changing the live site.',phone ? 19 : 21,500,ink,phone ? 'start' : 'end')
  person('developer',phone ? 93 : 108,phone ? 1400 : 1170)
  if (phone) {
    line('M151 1400H354',false,true,blue)
    line('M225 1400V1511H48V1689H116',false,true,blue)
    dot(225,1400)
    service('APIGateway',387,1400,'Preprod','REST API')
    line('M387 1479V1525H149V1540')
  } else {
    line('M181 1170H276V1103H363',false,true,blue)
    line('M276 1170V1254H582',false,true,blue)
    dot(276,1170)
    service('APIGateway',396,1103,'Preprod','REST API')
    line('M429 1103H582')
  }
  const api = phone ? 149 : 615
  const renderer = phone ? 320 : 853
  const store = phone ? 491 : 1091
  for (const [name,y] of [['Gamma',phone ? 1573 : 1103],['Alpha',phone ? 1689 : 1254]]) {
    service('APIGateway',api,y,name,'HTTP API')
    service('Lambda',renderer,y,'Page','Read only')
    service('S3',store,y,'Amazon S3','Snapshot')
    line(`M${api+33} ${y}H${renderer-33}`)
    line(`M${renderer+33} ${y}H${store-33}`)
  }
  end()
  end()
  start('supporting-services')
  text(phone ? 20 : 40,support-28,'Supporting systems',phone ? 26 : 30,650,ink,'start')
  text(width-40,support-28,'Canada Central',19,500,teal,'end')
  panel('health',0,0,'Website health',blue)
  service('EventBridgeScheduler',91,125,'EventBridge','Every 5 min')
  service('Lambda',280,125,'Health check','Public pages')
  service('CloudWatch',467,125,'CloudWatch','Health alarm')
  line('M124 125H247',true)
  line('M313 125H434',true)
  text(280,258,'These checks run separately from patient visits.',19,500,grey)
  end()

  panel('identity',1,0,'Identity | sign-in and sessions',blue)
  service('Cognito',91,93,'Cognito','DEV & prod')
  service('Lambda',280,93,'Login','Two functions')
  service('DynamoDB',467,93,'DynamoDB','Sessions')
  line('M248 93H124')
  line('M312 93H434')
  side('SecretsManager',27,235,'Secrets Manager','DEV settings')
  side('KMS',312,235,'AWS KMS','Encryption keys')
  end()

  panel('synthetic',0,1,'DEV | synthetic files only',teal)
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

  panel('development',1,1,'DEV | reference index and builds',teal)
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

  panel('release',0,2,'Delivery | release controls',blue)
  side('IAM',23,82,'IAM & STS','Release roles')
  side('S3',294,82,'Amazon S3','Release buckets')
  side('Lambda',23,170,'Page switch','Production')
  side('CloudFormation',294,170,'CloudFormation','Stack updates')
  side('APIGateway',23,258,'Former site','Old hostnames')
  side('Lambda',294,258,'Move notice','Retired site')
  line('M224 258H284')
  end()

  panel('operations',1,2,'Operations | monitoring and recovery',teal)
  side('CloudWatchLogs',23,82,'CloudWatch Logs','Metric filters')
  side('CloudWatch',294,82,'CloudWatch',count('CloudWatch::Alarm')+' alarms')
  side('EventBridge',23,170,'EventBridge','DEV alerts')
  side('SQS',294,170,'Amazon SQS','Alert queue')
  line('M219 170H284',true)
  side('GuardDuty',23,258,'GuardDuty','Fixture scans')
  side('Backup',294,258,'AWS Backup','DEV recovery')
  end()

  panel('dev-app',0,3,'DEV | app and model watch',teal)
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

  panel('shared',1,3,'Regional services | shared metrics',blue)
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
  text(phone ? 300 : 40,height-(phone ? 62 : 28),'CloudFormation inventory | ' + inventory.asOf,19,500,grey,phone ? 'middle' : 'start')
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
