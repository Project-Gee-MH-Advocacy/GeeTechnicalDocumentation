// Keep the desktop, compact and phone diagrams on the same architecture contract.
import { readFileSync, writeFileSync } from 'node:fs'

const mark = readFileSync(new URL('../assets/hosted-on-aws.svg', import.meta.url), 'utf8')
  .match(/<g aria-label="Powered by AWS"[^>]*>([\s\S]*?)\s*<\/g>\s*<\/g>\s*<\/svg>/)?.[1]
if (!mark) throw Error('Missing AWS mark')

const icons = {
  browser: 'M2 4h20v16H2zM2 9h20M5 6.5h.3M8 6.5h.3',
  api: 'M7 3H3v18h4M17 3h4v18h-4M7 10l3-3m-3 3h10m0 4-3 3m3-3H7',
  page: 'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h5',
  chat: 'M3 4h18v13H10l-6 4v-4H3zM7 9h10M7 13h6',
  pulse: 'M1 13h5l4-10 4.5 18L18 13h5',
  source: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  model: 'M12 2l10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6',
  check: 'M12 2Q9 5 3 5v6q0 7 9 11 9-4 9-11V5q-6 0-9-3zM8 12l3 3 5-6',
  clock: 'M12 2a10 10 0 1 1-10 10A10 10 0 0 1 12 2Zm0 5v5l4 2'
}
const ink = '#102542', muted = '#405675', teal = '#00685F', blue = '#1559A9', purple = '#5939B0'
const routes = [
  ['page', blue, 'GET /rights', 'Page renderer', 'Verify the Amazon S3 bundle.', 'Count views in DynamoDB.'],
  ['chat', purple, 'POST /gee-answer', 'Answer service', 'Check the selection, readiness', 'and budget before generation.'],
  ['pulse', teal, 'POST /answer-metrics', 'Agent telemetry', 'Validate batches of counts.', 'Send totals to CloudWatch.']
]
const pipeline = [
  ['source', '#85ECDA', 'Local catalogue', 'Match passages by edition.', 'MCP supplies metadata.'],
  ['model', '#C7BAFF', 'Amazon Bedrock', 'Draft from the evidence.', 'Run a separate audit.'],
  ['check', '#9CD3FF', 'GeeFactCheckerOracle', 'Match claims to passages.', 'Reject gaps and conflicts.']
]

export function renderArchitecture(layout) {
  const wide = layout === 'architecture', phone = layout === 'mobile'
  const width = wide ? 960 : phone ? 360 : 520
  const inset = wide ? 24 : phone ? 12 : 18
  const mid = width / 2, span = width - inset * 2
  const out = []
  function box(x, y, w, h, fill, stroke = 'none', rx = 14) {
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`)
  }
  function label(x, y, value, size, colour = ink, weight = 400, anchor = 'start', spacing = 0) {
    out.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${colour}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${spacing}">${value}</text>`)
  }
  function line(path, colour, transform = '') {
    out.push(`<path d="${path}" fill="none" stroke="${colour}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" transform="${transform}"/>`)
  }
  function icon(name, x, y, colour, scale = 1) {
    line(icons[name], colour, `translate(${x} ${y}) scale(${scale})`)
  }
  function down(x, y, colour) {
    line(`M${x} ${y}v19m-5-5 5 5 5-5`, colour)
  }

  const left = inset + 16, right = width - left
  label(left, 34, 'ProjectGee.com', wide ? 27 : 22, ink, 700, 'start', -0.6)
  label(left, 56, 'TARGET DESIGN', wide ? 14 : 12, purple, 700, 'start', 1.6)
  out.push(`<g transform="translate(${width - inset - 74} 11) scale(.78)">${mark}</g>`)

  // Start at the browser and show all three routes through the same HTTP API.
  const small = phone ? 15 : 16
  box(inset, 74, span, wide ? 74 : 96, '#FFFFFF', '#CFDDEC')
  icon('browser', left, wide ? 98 : 90, teal)
  label(left + 35, wide ? 117 : 109, 'Browser', wide ? 22 : 19, teal, 700)
  if (wide) {
    label(left + 186, 106, 'Routing Logic', 19, ink, 700)
    label(left + 186, 130, 'Search and answer locally', 17, muted)
    label(left + 520, 106, 'Privacy review', 19, ink, 700)
    label(left + 520, 130, 'Confirm choices before sharing', 17, muted)
  } else {
    label(left, 134, 'Routing Logic finds local guidance.', small, muted)
    label(left, 155, 'Review the choices before sharing.', small, muted)
  }
  let y = wide ? 148 : 170
  down(mid, y + 3, muted)
  label(mid + 14, y + 17, 'HTTPS', 12, muted, 650)
  y += 26
  box(inset, y, span, wide ? 60 : 76, '#183955')
  icon('api', left, y + 18, '#89E7DB')
  label(left + 35, y + 37, 'Amazon API Gateway', wide ? 22 : 19, '#FFFFFF', 700)
  label(wide ? right : left, y + (wide ? 36 : 60), 'GeePrivateBackend  ·  Java on AWS Lambda',
    wide ? 17 : phone ? 14 : 16, '#D9ECFF', 500, wide ? 'end' : 'start')
  y += wide ? 60 : 76
  if (wide) {
    routes.forEach(([name, colour, path, title, first, second], i) => {
      const x = inset + 310 * i
      down(x + 146, y + 3, colour)
      box(x, y + 26, 292, 139, '#FFFFFF', i === 1 ? '#AC96E2' : '#D0DDEA')
      icon(name, x + 17, y + 43, colour, .83)
      label(x + 45, y + 59, path, 16, colour, 650)
      label(x + 18, y + 91, title, 21, ink, 700)
      label(x + 18, y + 119, first, 17, muted)
      label(x + 18, y + 142, second, 17, muted)
    })
    y += 165
  } else {
    // Show the two independent routes first so that only the answer feeds the pipeline.
    y += 10
    for (const i of [0, 2, 1]) {
      const [name, colour, path, title, first, second] = routes[i]
      box(inset, y, span, 111, '#FFFFFF', i === 1 ? '#AC96E2' : '#D0DDEA')
      icon(name, left, y + 12, colour, .8)
      label(left + 27, y + 28, path, small, colour, 650)
      label(left, y + 53, title, 18, ink, 700)
      label(left, y + 76, first, small, muted)
      label(left, y + 96, second, small, muted)
      y += 120
    }
    y -= 9
  }

  down(mid, y + 3, purple)
  y += 26
  const h = wide ? 274 : 466
  box(inset, y, span, h, 'url(#agent)', 'none', 18)
  label(left + 4, y + 36, 'GeeAgentOrchestrator', wide ? 23 : 20, '#FFFFFF', 700, 'start', -.5)
  label(wide ? right - 4 : left + 4, y + (wide ? 35 : 59), 'One deadline for the whole request',
    wide ? 17 : small, '#DDE4FF', 500, wide ? 'end' : 'start')
  pipeline.forEach(([name, colour, title, first, second], i) => {
    const x = wide ? inset + 20 + 302 * i : left + 4
    const top = y + (wide ? 59 : 78 + 102 * i)
    if (wide) {
      box(x, top, 268, 137, '#203554', '#415675')
      icon(name, x + 16, top + 13, colour)
      label(x + 16, top + 63, title, 21, colour, 700, 'start', -.5)
      label(x + 16, top + 92, first, 17, '#F3F7FF')
      label(x + 16, top + 115, second, 17, '#F3F7FF')
      if (i < 2) line(`M${x + 275} ${top + 68}h19m-5-5 5 5-5 5`, '#A7C7E6')
    } else {
      icon(name, x, top, colour)
      label(x + 38, top + 19, title, 19, colour, 700, 'start', -.4)
      label(x + 38, top + 44, first, small, '#F3F7FF')
      label(x + 38, top + 65, second, small, '#F3F7FF')
      if (i < 2) line(`M${x + 12} ${top + 34}v54m-4-4 4 4 4-4`, '#8DAAC9')
    }
  })
  const rule = y + h - (wide ? 60 : 97)
  line(`M${left + 4} ${rule}H${right - 4}`, '#3A5276')
  label(left + 4, rule + (wide ? 36 : 27), 'Pass', wide ? 17 : small, '#85ECDA', 700)
  label(left + 53, rule + (wide ? 36 : 27), 'Return proof to the active view.', wide ? 17 : small, '#FFFFFF')
  const stop = wide ? left + 435 : left + 4
  label(stop, rule + (wide ? 36 : 55), 'Fail', wide ? 17 : small, '#FFCF89', 700)
  label(stop + 49, rule + (wide ? 36 : 55), wide ? 'Withhold the draft. Keep local help.' : 'Withhold the draft.', wide ? 17 : small, '#FFFFFF')
  if (!wide) label(stop + 49, rule + 77, 'Keep local help.', small, '#FFFFFF')
  y += h
  icon('clock', left, y + 19, purple, .9)
  label(left + 30, y + 36, 'Readiness', wide ? 17 : 16, purple, 700)
  label(wide ? left + 148 : left, y + (wide ? 36 : 60), 'EventBridge checks every 30 minutes.', wide ? 17 : small, muted)
  label(wide ? left + 467 : left, y + (wide ? 36 : 81), 'DynamoDB holds readiness and budget.', wide ? 17 : small, muted)
  y += wide ? 57 : 101
  line(`M${left} ${y}H${right}`, '#D1DFEB')
  label(left, y + 29, 'AWS CDK in TypeScript  ·  Bash', wide ? 16 : 14, muted, 600)
  label(phone ? left : right, y + (phone ? 51 : 29), 'GeeTestingPlatform', wide ? 16 : 14, muted, 600, phone ? 'start' : 'end')
  const height = y + (phone ? 70 : 48)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Project Gee · Target website architecture</title>
  <desc id="desc">After local routing and consent, API Gateway sends choices to the answer service. The orchestrator retrieves reviewed passages, Amazon Bedrock drafts and GeeFactCheckerOracle verifies. Failed checks preserve local help. Page delivery and telemetry use separate routes.</desc>
  <defs>
    <linearGradient id="agent" x2="1" y2=".6"><stop stop-color="#0D3540"/><stop offset=".55" stop-color="#0C1C35"/><stop offset="1" stop-color="#21274F"/></linearGradient>
  </defs>
  <rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="20" fill="#F2F6FB" stroke="#CDDBEB"/>
  <g font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
    ${out.join('\n    ')}
  </g>
</svg>
`
}

if (import.meta.main) {
  for (const layout of ['architecture', 'compact', 'mobile']) {
    const path = new URL(`../assets/system-${layout}.svg`, import.meta.url)
    writeFileSync(path, renderArchitecture(layout))
  }
}
