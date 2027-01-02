// BRIEF: Editable AWS topology for Project Gee. The website is the focal point.
// Lead with the Gee mark and name, keep AWS at top right and name the region.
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
const ink = '#162d45', blue = '#166385', teal = '#087769', grey = '#425872'
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const count = type => inventory.stacks.reduce((sum, s) => sum + (type
  ? s.types[type] || 0 : Object.values(s.types).reduce((a,b) => a+b, 0)), 0)
const answers = inventory.stacks.find(s => s.name === 'Answer service')
if (answers.types['Lambda::Function'] !== 7) throw Error('Review the router and its two sets of three functions')

export function renderTopology(size) {
  const phone = size === 'mobile'
  const width = phone ? 600 : 1220
  const support = phone ? 1410 : 880
  const height = support + (phone ? 2780 : 1368)
  const nodes = []
  const add = s => nodes.push(s)
  // Store each original PNG once, even when the map shows many Lambda functions.
  const symbols = new Set()
  function stamp(key, x, y, px) {
    symbols.add(key)
    add(`<use href="#icon-${key}" x="${x}" y="${y}" width="${px}" height="${px}"/>`)
  }
  function text(x, y, label, font = 19, weight = 600, colour = ink, align = 'middle') {
    add(`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${font}" font-weight="${weight}" fill="${colour}">${esc(label)}</text>`)
  }
  function box(x, y, w, h, stroke, fill = '#fff', radius = 0, dash = '') {
    add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" rx="${radius}" stroke-dasharray="${dash || 'none'}"/>`)
  }
  function line(d, event = false, end = true) {
    add(`<path fill="none" d="${d}" stroke="${event ? teal : grey}" stroke-width="2.4" stroke-linejoin="round"${event ? ' stroke-dasharray="7 5"' : ''}${end ? ' marker-end="url(#' + (event ? 'event' : 'arrow') + ')"' : ''}/>`)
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
    start(id, phone ? 20 : 32 + col * 596, support + (phone ? 343 * (row*2+col) : row*332))
    box(0, 0, 560, 314, colour, '#fff', 3)
    add(`<rect width="7" height="39" fill="${colour}"/>`)
    text(21, 27, label, 21, 700, colour, 'start')
  }
  add(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="Arial, Helvetica, sans-serif">
<!-- BRIEF: Project Gee mark and name at left, AWS at right, region above the services. Generated by topology.mjs. -->
<title id="title">Project Gee | System Architecture on AWS</title>
<desc id="desc">${region}. The regional HTTP API connects the browser to four Lambda integrations. Two answer slots share counters and use Bedrock. Preprod reaches Gamma. Identity, synthetic processing and the DEV vector index are separate from public answers.</desc>
<defs>
<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${grey}"/></marker>
<marker id="event" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${teal}"/></marker>
</defs>
<rect width="100%" height="100%" fill="#fff"/>`)
  start('heading')
  add(masthead(phone ? 125 : 94))
  add(phone ? brand(18, 13, 56, 87, 56, 35) : brand(22, 9, 68, 110, 49, 46))
  text(phone ? 323 : 411, phone ? 56 : 48, '|', phone ? 38 : 42, 400, '#82aebd')
  if (phone) {
    text(343, 37, 'System', 22, 500, '#f7fbff', 'start')
    text(343, 62, 'Architecture', 22, 500, '#f7fbff', 'start')
  } else text(439, 47, 'System Architecture', 31, 400, '#f7fbff', 'start')
  text(phone ? 24 : 112, phone ? 105 : 78, inventory.stacks.length + ' stacks   ·   ' + count() + ' resources   ·   ' + count('Lambda::Function') + ' Lambda functions', phone ? 22 : 20, 500, '#e0edf1', 'start')
  add(`<g id="aws-logo" aria-label="AWS" transform="${phone ? 'translate(506 26) scale(.28)' : 'translate(1098 21) scale(.36)'}">${awsLogo}</g>`)
  end()

  // The browser is outside the AWS boundary. No VPC, CDN or DNS provider is inferred.
  const left = phone ? 20 : 146
  const base = phone ? 1315 : 818
  const top = phone ? 142 : 108
  start('aws-cloud')
  add(`<path d="M${left} ${top}H${width-20}V${base}H${left}${phone ? 'V331H134V182H20' : ''}Z" fill="#f9fbfd" stroke="${ink}" stroke-width="2"/>`)
  box(left, top, 175, 40, ink, ink)
  add(`<path transform="translate(${left+13} ${top+7})" d="M8 23a7 7 0 0 1-1-14 10 10 0 0 1 19-1 8 8 0 0 1 0 15Z" stroke="white" fill="none" stroke-width="2"/>`)
  text(left+60, top+27, 'AWS Cloud', 19, 700, '#fff', 'start')
  text(left+193, top+27, region, 19, 700, teal, 'start')
  if (!phone) {
    stamp('Lambda',707,115,26)
    text(743,134,'AWS Lambda',17,600,grey,'start')
    line('M877 128h32')
    text(918,134,'Call or access',17,500,grey,'start')
    line('M1043 128h32', true)
    text(1084,134,'Event signal',17,500,teal,'start')
  }
  const by = phone ? 232 : 393
  start('browser', 70, by)
  add(`<path d="M-30-24H30V16H-30ZM-39 24H39M-30-13H30M-23-18H-20M-14-18H-11" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`)
  text(0,50,'Browser',20,700)
  text(0,73,'HTTPS',17,500,grey)
  end()
  start('ingress')
  if (phone) {
    line('M111 232H231')
    service('APIGateway',269,232,'API Gateway','projectgee.com',60)
    service('CertificateManager',478,232,'ACM','TLS certificate')
    line('M447 232H307')
    line('M269 313V345H48V787',false,false)
  } else {
    line('M111 393H197')
    service('APIGateway',237,393,'API Gateway','projectgee.com',64)
    service('CertificateManager',237,233,'ACM','TLS certificate')
    line('M237 314V354')
    line('M275 393H345M345 215V655',false,false)
    dot(345,393)
  }
  end()
  start('web-integrations')
  const x = phone ? 173 : 467
  const dx = phone ? 436 : 747
  const rows = phone ? [403,539,675,787] : [215,337,459,655]
  const [page, stats, metrics, router] = rows
  const spine = phone ? 48 : 345
  for (const y of rows) {
    line(`M${spine} ${y}H${x-33}`)
    if (y !== router && (phone || y !== page)) dot(spine,y)
  }
  service('Lambda',x,page,'Page renderer','$default')
  service('Lambda',x,stats,'Public stats','/statistics/summary')
  service('Lambda',x,metrics,'Metrics','/answer-metrics')
  service('Lambda',x,router,'Revision router','/gee-answer')
  service('S3',dx,page,'Amazon S3','Site bundle')
  service('DynamoDB',dx,stats,'DynamoDB','Page & visitor totals')
  service('CloudWatch',dx,metrics,'CloudWatch','Measurements')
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
  const gateway = phone ? 155 : 680
  const mid = phone ? 1010 : 655
  const worker = phone ? 322 : 886
  const model = phone ? 498 : 1094
  const frame = phone ? 47 : 566
  box(frame,mid-113,phone ? 363 : 408,203,'#b66b1b','#fffbf3',4,'6 4')
  text(frame+14,mid-86,'2 revision slots  ·  Java 21',19,700,'#8b4e10','start')
  if (phone) line('M205 787H302V877H35V1010H122')
  else line('M499 655H647')
  service('Lambda',gateway,mid,'Gateway')
  for (const [y,label] of [[mid-48,'Draft'],[mid+31,'Fact check']]) {
    line(`M${gateway+32} ${mid}H${gateway+60}V${y}H${worker-29}`)
    service('Lambda',worker,y,label,'',40)
    line(`M${worker+26} ${y}H${model-64}V${mid}`,false,false)
  }
  line(`M${model-64} ${mid}H${model-33}`)
  dot(model-64,mid)
  service('Bedrock',model,mid,'Bedrock','Inference')
  line(`M${gateway} ${mid+58}V${mid+103}`)
  side('DynamoDB',gateway-22,mid+125,'DynamoDB','Readiness & counts',38)
  end()
  start('health')
  if (phone) {
    line('M136 1230H264',true)
    line('M336 1230H465',true)
    service('EventBridgeScheduler',103,1230,'Scheduler','Every 5 min')
    service('Lambda',300,1230,'Health check','Public pages')
    service('CloudWatch',500,1230,'CloudWatch','Health alarm')
  } else {
    box(921,167,244,363,'#9fb7c6','#fff',3)
    service('EventBridgeScheduler',1043,203,'EventBridge Scheduler','Every 5 min',44)
    line('M1043 276V302',true)
    service('Lambda',1043,330,'Health check','Public pages',44)
    line('M1043 402V428',true)
    service('CloudWatch',1043,455,'CloudWatch','Health alarm',44)
  }
  end()
  end()
  start('supporting-services')
  text(24, support-24, 'Supporting systems', 24, 700, ink, 'start')
  text(width-32, support-24, 'Canada Central', 19, 500, teal, 'end')
  panel('previews',0,0,'Preproduction | read-only snapshots',blue)
  service('APIGateway',71,93,'Preprod','REST API')
  service('APIGateway',210,93,'Gamma','HTTP API')
  service('APIGateway',210,228,'Alpha','HTTP API')
  line('M104 93H177')
  for (const y of [93,228]) {
    service('Lambda',346,y,'Page','Read only')
    service('S3',482,y,'S3','Snapshot')
    line(`M242 ${y}H313`)
    line(`M378 ${y}H449`)
  }
  end()

  panel('identity',1,0,'Identity | separate from public reading',blue)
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

  panel('release',0,2,'Delivery | roles and release controls',blue)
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

  if (phone) {
    stamp('Lambda',24,1327,26)
    text(60,1346,'AWS Lambda',18,600,grey,'start')
    line('M194 1340h38')
    text(243,1346,'Call or access',18,500,grey,'start')
    line('M390 1340h38',true)
    text(439,1346,'Event signal',18,500,teal,'start')
  }
  text(24,height-21,'CloudFormation inventory | ' + inventory.asOf,18,500,grey,'start')
  if (!phone) text(width-32,height-21,'Nodes group related resources. Arrows show dependencies.',17,400,grey,'end')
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
