// Run with Node.js 24. Each row is a flow (arrows) or a set of related components (no arrows).
import { writeFileSync } from 'node:fs'
import { icon } from './icons.mjs'
import inventory from '../architecture/packages.json' with { type: 'json' }

const { groups } = inventory
const entries = groups.flatMap(group => group.items)
const repos = entries.filter(item => !item.owner)
const nested = entries.filter(item => item.owner)

const sections = [
  // One set of route and consent labels for desktop, compact and phone.
  ['site', '01', 'ProjectGee.com', 'ROUTES   /   31 DEC 2026   +   SOURCE   /   1 JAN 2027', '#08675e', [
    ['GET /rights   ·   Open the public guide', true,
      ['tab', 'Browser', 'Search locally after load'],
      ['APIGateway', 'Amazon API Gateway', 'Default route'],
      ['Lambda', 'Page Lambda', 'Verify the page bundle']],
    ['Page delivery and readiness', false,
      ['CertificateManager', 'Certificate Manager', 'HTTPS for both domains'],
      ['S3', 'Amazon S3', 'Versioned website bundle'],
      ['DynamoDB', 'Amazon DynamoDB', 'Readiness and counters']],
    ['POST /gee-answer   ·   One matching revision', true,
      ['APIGateway', 'API Gateway', 'Page revision and origin'],
      ['Lambda', 'Revision Router', 'Forward once to one slot'],
      ['Lambda', 'Java 21 Gateway', 'Check type and readiness']],
    ['Rights codes   ·   Java 21 on AWS Lambda', true,
      ['doc', 'Selected Passages', 'Match public topic codes'],
      ['Lambda', 'Gee Find Answer', 'Draft with Amazon Bedrock'],
      ['Lambda', 'Gee Fact Check', 'Audit with the same model']],
    ['Rights reply   ·   Withhold a failed draft', true,
      ['check', 'Gateway', 'Check the worker replies'],
      ['tab', 'Browser', 'Verify proof and selection'],
      ['doc', 'Reader', 'Checked reply or guide']],
    ['Everyday chat   ·   Only after consent', true,
      ['tab', 'Screened Message', 'Up to three earlier pairs'],
      ['Bedrock', 'Amazon Bedrock', 'Via gee-find-answer'],
      ['check', 'Screen The Reply', 'No rights grade or replay']],
    ['POST /answer-metrics   ·   Send counts separately', true,
      ['APIGateway', 'API Gateway', 'Numeric reports'],
      ['Lambda', 'Metrics Lambda', 'Validate fixed fields'],
      ['CloudWatch', 'Amazon CloudWatch', 'Aggregate measurements']],
    ['GET /statistics/summary   ·   Read public totals', true,
      ['APIGateway', 'API Gateway', 'Separate read route'],
      ['Lambda', 'Summary Lambda', 'Java 21 handler'],
      ['tab', 'Our Stats', 'Check the reporting period']],
    ['Health check   ·   Five-minute schedule at inspection', true,
      ['EventBridgeScheduler', 'EventBridge Scheduler', 'No model generation'],
      ['Lambda', 'Health Lambda', 'Pages, status and visits'],
      ['CloudWatch', 'CloudWatch', 'Health alarm']]
  ]],
  ['operations', '02', 'Delivery and operations', 'AWS   /   SHARED SERVICES', '#3452a0', [
    ['Alpha and Gamma   ·   Separate previews', true,
      ['APIGateway', 'API Gateway', 'Two preview domains'],
      ['Lambda', 'Preview Lambdas', 'Read-only page handlers'],
      ['S3', 'Amazon S3', 'Two snapshot buckets']],
    ['Website release   ·   Infrastructure exists, GitHub Actions paused', false,
      ['S3', 'Amazon S3', 'Alpha and Gamma builds'],
      ['Lambda', 'Switch Lambda', 'Versioned promotion logic'],
      ['CloudFormation', 'AWS CloudFormation', '19 stacks in this audit']],
    ['Role assumption and encryption', false,
      ['IAM', 'AWS IAM', 'OIDC and scoped roles'],
      ['STSAlternate', 'AWS STS', 'Temporary credentials'],
      ['KMS', 'AWS KMS', 'Keys for stored data']],
    ['Former site   ·   Separate from the guide', true,
      ['APIGateway', 'API Gateway', 'Former domain aliases'],
      ['Lambda', 'Retirement Lambda', 'Serve a move notice'],
      ['CloudWatchLogs', 'CloudWatch Logs', 'Function logs']],
    ['Regional services   ·   Some resources outlive the former site', false,
      ['Lambda', 'Regional Lambdas', 'Pages, totals and metrics'],
      ['DynamoDB', 'DynamoDB', 'Guest sessions and visits'],
      ['CloudWatch', 'CloudWatch', 'Activity dashboards']],
    ['Identity   ·   Separate DEV and production stacks', false,
      ['Cognito', 'Amazon Cognito', 'User pools and clients'],
      ['Lambda', 'Login Lambdas', 'Session handling'],
      ['SecretsManager', 'Secrets Manager', 'DEV configuration']],
    ['Paused checks   ·   Distinct from the five-minute health schedule', false,
      ['EventBridge', 'Amazon EventBridge', 'Two disabled timers'],
      ['Lambda', 'Answer Lambda', '30-minute model probe'],
      ['CodeBuild', 'AWS CodeBuild', 'Six-hour gateway check']],
    ['Account operations   ·   Outside the reader request', false,
      ['CloudTrail', 'AWS CloudTrail', 'Multi-region audit trail'],
      ['ResourceExplorer', 'Resource Explorer', 'Regional resource index'],
      ['ManagementGovernance', 'Service Quotas', 'Model quota checks']]
  ]],
  ['development', '03', 'Development systems', 'DEV   /   SEPARATE FROM THE GUIDE', '#633d97', [
    ['Synthetic processing   ·   Four media types', true,
      ['SQS', 'Amazon SQS', 'Four queues and four DLQs'],
      ['Lambda', 'Worker Lambdas', 'Text, image, audio, video'],
      ['DynamoDB', 'DynamoDB', 'Job state and results']],
    ['Files and transcription   ·   Completion events return to workers', false,
      ['S3', 'Amazon S3', 'Versioned fixture objects'],
      ['GuardDuty', 'Amazon GuardDuty', 'S3 malware protection'],
      ['Transcribe', 'Amazon Transcribe', 'Audio and video speech']],
    ['Legal reference collection   ·   DEV only', true,
      ['S3', 'Amazon S3', 'Knowledge base source'],
      ['Bedrock', 'Amazon Bedrock', 'DEV knowledge base'],
      ['S3Vectors', 'Amazon S3 Vectors', 'Vector index']],
    ['Model watch   ·   Thirty-minute DEV timer enabled', true,
      ['EventBridge', 'Amazon EventBridge', 'Invoke the watcher'],
      ['Lambda', 'Watch Lambda', 'Check Sonnet availability'],
      ['SES', 'Amazon SES', 'Notification capability']],
    ['DEV tools and recovery', false,
      ['Lambda', 'App And Chat Lambdas', 'DEV app and model trials'],
      ['Backup', 'AWS Backup', 'Plan, selection and vault'],
      ['SQS', 'Amazon SQS', 'Operations alerts']],
    ['Synthetic delivery   ·   Source change trigger disabled', true,
      ['CodeCommit', 'AWS CodeCommit', 'Synthetic source'],
      ['CodePipeline', 'AWS CodePipeline', 'Build orchestration'],
      ['CodeBuild', 'AWS CodeBuild', 'Run fixture checks']]
  ]],
  ['packages', '04', 'Package ownership', 'SOURCE   /   '+repos.length+' ACTIVE REPOSITORIES', '#12475d', []],
  ['context', '05', 'Account context', 'OBSERVED   /   NO APP PATH INFERRED', '#495571', [
    ['Network inventory   ·   Default VPC and resolver configuration', false,
      ['VPC','Amazon VPC','Default network'],
      ['EC2','Amazon EC2','Network configuration'],
      ['Route53Resolver','Route 53 Resolver','Recursive rule']],
    ['Default resources   ·   No dependency established', false,
      ['Athena','Amazon Athena','Primary workgroup'],
      ['MemoryDB','Amazon MemoryDB','Defaults, zero clusters'],
      ['XRay','AWS X-Ray','Default group and rule']]
  ]]
]

const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const ink = '#11263e'
const custom = {
  tab:'M3 5H29V27H3ZM3 11H29M8 8H9M13 8H14',
  check:'M16 2L28 7V15Q28 25 16 30Q4 25 4 15V7ZM10 16L14 20L22 12',
  doc:'M7 3H19L26 10V29H7ZM19 3V10H26M12 16H21M12 22H21'
}
// Use the same flow renderer for every size so a route cannot disappear on desktop.

export const views = sections.map(x => x[0])
export const sizes = ['architecture', 'compact', 'mobile']
export function renderArchitecture(layout, part = 'system') {
  const phone = layout === 'mobile', narrow = layout !== 'architecture'
  const width = phone ? 360 : narrow ? 540 : 1020
  const pad = phone ? 14 : 24, gutter = 30
  const box = narrow ? width - 2*pad : (width-2*pad-2*gutter)/3
  const h = narrow ? 66 : 84
  const svg = []
  const rect = (x,y,w,height,r,fill,stroke='none') => svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${height}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`)
  function text(x,y,str,size,colour=ink,weight=400,max=width-pad-x) {
    if (str.length*size*.52 > max && /[A-Z]/.test(str)) size = Math.min(size, max / (str.length*.52))
    svg.push(`<text x="${x}" y="${y}" font-size="${+size.toFixed(2)}" fill="${colour}" font-weight="${weight}" data-right="${x+max}">${esc(str)}</text>`)
  }
  function arrow(x,y,colour) {
    const d = narrow ? 'v12m-4-4 4 4 4-4' : 'h19m-5-5 5 5-5 5'
    svg.push(`<path d="M${x} ${y}${d}" fill="none" stroke="${colour}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)
  }
  // Each source appears once. Repository visibility and internal ownership come from the inventory.
  function packageMap(y) {
    const count = repos.filter(r => r.visibility === 'public').length
    const summary = count+' public repos   ·   '+nested.length+' internal packages'
    text(pad,y+26,summary,phone?12.5:16,'#3d536d',600)
    y += 37
    for (const { title, subtitle, items } of groups) {
      if (narrow) {
        text(pad,y+23,title,17,'#12475d',700)
        text(pad,y+43,subtitle,14,'#425472')
        y += 56
      } else {
        text(pad,y+31,title+'   ·   '+subtitle,19,'#12475d',700)
        y += 45
      }
      const gap = 16
      const w = narrow ? width - 2*pad : (width-2*pad-gap*(items.length-1))/items.length
      const height = phone ? 89 : 102
      for (const [i, entry] of items.entries()) {
        const { name, role, visibility, owner } = entry
        const x = pad + (narrow ? 0 : i*(w+gap))
        const access = owner ? 'INTERNAL PACKAGE' : visibility.toUpperCase()+' REPOSITORY'
        const tint = owner ? '#674899' : visibility === 'private' ? '#8c430d' : '#006b5a'
        const background = owner ? '#f5f1ff' : visibility === 'private' ? '#fff5e8' : 'white'
        const cdk = name === 'GeeAwsInfrastructureCDK'
        const left = x + (cdk && !phone ? 72 : 15)
        const room = x+w-left-11
        svg.push('<g data-package="'+esc(name)+'">')
        rect(x,y,w,height,12,background,'#cedae5')
        if (cdk) svg.push(icon('CDK',phone?x+w-42:x+14,phone?y+10:y+28,phone?30:44))
        text(left,y+(phone?20:24),access,phone?11:12,tint,700,room)
        text(left,y+(phone?46:54),name,name.length>25?16.5:phone?16.5:18.5,ink,700,room)
        text(left,y+(phone?70:80),role,phone?14.5:16,'#3d536d',400,room)
        svg.push('</g>')
        if(narrow) y+=height+7
      }
      y+=narrow?0:height+6
    }
    return y
  }
  let y = 0
  for (const [id,n,title,tag,colour,rows] of sections) {
    if (part !== 'system' && part !== id) continue
    const start = y
    const index = svg.length
    rect(0,y,width,narrow?80:96,18,ink)
    text(pad,y+(narrow?25:31),n+'    /    '+tag,phone?11.5:15,'#99edda',700)
    text(pad,y+(narrow?58:73),title,phone?24:33,'white',700)
    y += narrow ? 82 : 104
    if (id==='packages') y=packageMap(y)
    else for (const [label,flow,...nodes] of rows) {
      const terms = label.split('   ·   ')
      if (phone && terms.length>1) {
        text(pad,y+25,terms[0],16,colour,700)
        text(pad,y+45,terms[1],14,'#425472')
        y += 57
      } else {
        text(pad,y+(narrow?26:32),label.replaceAll('   ',' '),narrow?16:19,colour,700)
        y += narrow?40:46
      }
      for (const [i,[key,label,detail]] of nodes.entries()) {
        const x = pad + (narrow ? 0 : i*(box+gutter))
        rect(x,y,box,h,12,'white','#cddae5')
        const img = narrow ? 38 : 46
        const a = key === 'pkg' ? 15 : img + (narrow?25:30)
        if (key in custom) {
          rect(x+13,y+(h-img)/2,img,img,8,'#e1f1f4')
          svg.push(`<path transform="translate(${x+13+(img-32)/2} ${y+(h-32)/2})" d="${custom[key]}" stroke="#0f5868" fill="none" stroke-linejoin="round" stroke-width="2"/>`)
        } else if (key !== 'pkg') svg.push(icon(key,x+13,y+(h-img)/2,img))
        const room = box - a - 10
        text(x+a,y+h/2-4,label,!narrow && label.length>26 ? 16 : label.startsWith('LOCAL_') ? 15.5 : phone?16.5:18.5,ink,700,room)
        text(x+a,y+h/2+(phone?17:21),detail,phone?14.5:16.5,'#3d536d',400,room)
        if (flow && i < 2) arrow(narrow?x+box/2:x+box+5, narrow?y+h+4:y+h/2, colour)
        if(narrow) y += h+(i===2 ? 0 : flow?20:7)
      }
      y += narrow ? 9 : h+8
    }
    y += 11
    svg.splice(index,0,`<rect y="${start}" width="${width}" height="${y-start}" rx="18" fill="#f1f5fa"/>`)
    y += 18
  }
  if(!y) throw Error('Unknown architecture section ' + part)
  y-=18
  const title = part==='system'?'Project Gee system architecture':sections.find(row=>row[0]===part)[2]
  const description = part === 'site' || part === 'system'
    ? 'Routes inspected on 31 December 2026 and source reviewed on 1 January 2027. Four API paths cover pages, answers, numeric reports and public statistics. Rights use codes. The gee-find-answer worker drafts the answer and gee-fact-check reviews it. Consented chat can send text and up to three recent pairs. See architecture/aws.md for the evidence limits.'
    : 'Project Gee, 31 December 2026. Follow arrows within a row. Cards without arrows describe related components. The deployed website, AWS operations, development workloads and package designs have separate boundaries. See architecture/aws.md and PACKAGES.md for the text equivalent.'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}" viewBox="0 0 ${width} ${y}" role="img" aria-labelledby="title desc">
<title id="title">${title}</title>
<desc id="desc">${description}</desc>
<g font-family="Arial,Helvetica,sans-serif">
${svg.join('\n')}
</g>
</svg>
`
}
if (import.meta.main) {
  for (const part of ['system',...views]) for (const size of sizes) {
    writeFileSync(new URL(`../assets/${part}-${size}.svg`, import.meta.url), renderArchitecture(size, part))
  }
}
