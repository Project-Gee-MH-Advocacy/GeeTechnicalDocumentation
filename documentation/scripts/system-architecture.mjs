// Run with Node.js 24. Each row is a flow (arrows) or a set of related components (no arrows).
import { writeFileSync } from 'node:fs'
import { icon } from './icons.mjs'
import inventory from '../architecture/packages.json' with { type: 'json' }

const { groups } = inventory
const entries = groups.flatMap(group => group.items)
const repos = entries.filter(item => !item.owner)
const nested = entries.filter(item => item.owner)

const sections = [
  ['site', '01', 'ProjectGee.com', 'DEPLOYED   /   CANADA CENTRAL', '#08675e', [
    ['A reader opens the guide', true,
      ['tab', 'Browser', 'Match wording in the tab'],
      ['APIGateway', 'Amazon API Gateway', 'Apex and www domains'],
      ['Lambda', 'Page Lambda', 'Default route · GET /rights']],
    ['The page reads a verified bundle and shared counters', false,
      ['CertificateManager', 'Certificate Manager', 'HTTPS for custom domains'],
      ['S3', 'Amazon S3', 'Versioned website bundle'],
      ['DynamoDB', 'Amazon DynamoDB', 'Visits and page totals']],
    ['POST /gee-answer   ·   A topic selection, then two model calls', true,
      ['APIGateway', 'API Gateway', 'Selected topic codes'],
      ['Lambda', 'Java 21 gateway', 'Check edition and sources'],
      ['DynamoDB', 'DynamoDB', 'Check model readiness']],
    ['Java 21 on AWS Lambda   ·   Two workers call Amazon Bedrock', false,
      ['Lambda', 'gee-find-answer', 'Draft from the passages'],
      ['Lambda', 'gee-fact-check', 'Review claim by claim'],
      ['Bedrock', 'Amazon Bedrock', 'Same model, two calls']],
    ['What can stop an answer', false,
      ['DynamoDB', 'DynamoDB', 'Optional answer counts'],
      ['check', 'Fact Checker', 'Claims, citations and limits'],
      ['tab', 'Browser', 'Check proof and selection']],
    ['POST /answer-metrics   ·   Counts travel separately', true,
      ['APIGateway', 'API Gateway', 'Numeric reports'],
      ['Lambda', 'Metrics Lambda', 'Regional handler'],
      ['CloudWatch', 'Amazon CloudWatch', 'Aggregate measurements']],
    ['Every five minutes   ·   No model generation', true,
      ['EventBridgeScheduler', 'EventBridge Scheduler', 'Enabled health schedule'],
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
      ['Lambda', 'App and chat Lambdas', 'DEV app and model trials'],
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
// The large view follows the shared HTTPS entry point to its three integrations.
// Narrow screens use the same requests in reading order instead of shrinking a graph.
function websiteGraph(y,rect,text,svg) {
  const teal='#08675e'
  const line=(d,colour=teal)=>svg.push(`<path d="${d}" fill="none" stroke="${colour}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`)
  const edge=(a,b)=>line(`M${a} ${y+b}v28m-5-6 5 6 5-6`)
  const box=(x,b,key,name,note)=>{
    rect(x,y+b,304,84,12,'#fff','#c5d8e4')
    if (key in custom) {
      rect(x+14,y+b+19,46,46,8,'#e1f1f4')
      svg.push(`<path transform="translate(${x+21} ${y+b+26})" d="${custom[key]}" fill="none" stroke="#0f5868" stroke-width="2" stroke-linejoin="round"/>`)
    } else svg.push(icon(key,x+14,y+b+19,46))
    text(x+73,y+b+38,name,18.5,ink,700,222)
    text(x+73,y+b+62,note,16.5,'#3d536d',400,222)
  }
  const right=(x,b)=>line(`M${x} ${y+b}h21m-6-5 6 5-6 5`)
  text(24,y+28,'One public API, three destinations',21,teal,700)
  box(24,48,'tab','Browser','Match wording in the tab')
  right(332,90)
  box(358,48,'APIGateway','Amazon API Gateway','projectgee.com and www')
  line(`M688 ${y+90}h-21m6-5-6 5 6 5`)
  box(692,48,'CertificateManager','Certificate Manager','HTTPS for both domains')
  line(`M510 ${y+132}v24M176 ${y+156}h668`)
  for (const [i,label] of ['GET /rights','POST /gee-answer','POST /answer-metrics'].entries()) {
    const x=24+i*334
    edge(x+152,156)
    svg.push(`<text x="${x+152}" y="${y+211}" font-weight="700" font-size="18.5" text-anchor="middle" fill="${teal}">${label}</text>`)
    edge(x+152,315)
  }
  box(24,226,'Lambda','Page Lambda','Render the current view')
  box(358,226,'Lambda','Java 21 gateway','Select bundled passages')
  box(692,226,'Lambda','Metrics Lambda','Validate numeric reports')
  box(24,348,'S3','Amazon S3','Verified page bundle')
  box(358,348,'DynamoDB','Amazon DynamoDB','Check model readiness')
  box(692,348,'CloudWatch','Amazon CloudWatch','Aggregate measurements')
  text(24,y+474,'Java 21 on AWS Lambda   ·   The gateway calls two private workers in order',20,teal,700)
  box(24,493,'Lambda','1. gee-find-answer','Draft from the passages')
  right(332,535)
  box(358,493,'Bedrock','Amazon Bedrock','Same model, two calls')
  line(`M688 ${y+535}h-21m6-5-6 5 6 5`)
  box(692,493,'Lambda','2. gee-fact-check','Review claim by claim')
  y+=146
  rect(24,y+452,972,86,12,'#dff3ee')
  svg.push(icon('DynamoDB',38,y+472,46))
  text(101,y+486,'Amazon DynamoDB',19,ink,700)
  text(101,y+512,'Page loads and visits use separate counters from model readiness and optional answer tallies.',17)
  text(24,y+578,'Before a reply appears',20,teal,700)
  box(24,596,'check','Fact Checker','Check each claim')
  right(332,638)
  box(358,596,'tab','Browser','Check proof and selection')
  right(666,638)
  box(692,596,'doc','Reader sees','Checked reply or guide')
  text(24,y+721,'Every five minutes   ·   Checks availability without generating a reply',20,teal,700)
  box(24,739,'EventBridgeScheduler','EventBridge Scheduler','Enabled health schedule')
  right(332,781)
  box(358,739,'Lambda','Health Lambda','Pages, status and visits')
  right(666,781)
  box(692,739,'CloudWatch','CloudWatch','Health alarm')
  return y+832
}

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
    const counts = ['public','private'].map(v => repos.filter(r => r.visibility === v).length)
    const summary = counts[0]+' public repos   ·   '+counts[1]+' private repos   ·   '+nested.length+' internal packages'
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
    if(id==='site' && !narrow) y=websiteGraph(y,rect,text,svg)
    else if (id==='packages') y=packageMap(y)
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}" viewBox="0 0 ${width} ${y}" role="img" aria-labelledby="title desc">
<title id="title">${title}</title>
<desc id="desc">Project Gee, 31 December 2026. Follow arrows within a row. Cards without arrows describe related components. The deployed website, AWS operations, development workloads and package designs have separate boundaries. See architecture/aws.md and PACKAGES.md for the text equivalent.</desc>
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
