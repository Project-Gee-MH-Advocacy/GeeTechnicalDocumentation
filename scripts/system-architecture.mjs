// Keep the desktop, compact and phone diagrams on the same architecture contract.
import { writeFileSync } from 'node:fs'
import { mark } from './aws-mark.mjs'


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

Object.assign(icons, {
  fork: 'M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 9v1q0 2 3 2h6q3 0 3-2V9M12 12v3',
  lock: 'M4 10h16v11H4zM7 10V7a5 5 0 1 1 10 0v3M12 14v3',
  layers: 'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
  test: 'M7 3h10M9 3v7L3 20q0 1 2 1h14q2 0 2-1l-6-10V3M7 14h10M11 17h.5',
  book: 'M5 2h14v20H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM3 20q0-2 2-2h14M8 7h7m-7 4h5',
  hub: 'M6 9l6-4 6 4M6 15l6 4 6-4M12 9v6M9 12h6M3 9v6M21 9v6',
  ok: 'M12 2a10 10 0 1 1-10 10A10 10 0 0 1 12 2ZM7 12l3 3 7-7',
  help: 'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M8 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0M5 5l4 4m6 6 4 4M19 5l-4 4M9 15l-4 4'
})

// All three layouts use the same contracts. A component is a responsibility,
// not necessarily a separately deployed process.
const browser = [
  [
    'browser',
    'Read and search',
    'GeeFrontendWebApplication',
    'Open the guide, search the local',
    'index and follow a source link.'
  ],
  [
    'fork',
    'Choose a topic',
    'GeeHorizontalPromptAndRouting',
    'Use context to match intent.',
    'Clarify ambiguous requests.'
  ],
  [
    'lock',
    'Review and send',
    'GeePrivacySafeguards',
    'Review the codes. A change',
    'requires fresh confirmation.'
  ]
]
const routes = [
  [
    'page',
    'Page renderer',
    'GET /rights',
    'Verify the versioned S3 bundle.',
    'Set a fresh page security nonce.',
    'Count page loads in DynamoDB.'
  ],
  [
    'chat',
    'Answer service',
    'POST /gee-answer',
    'GeePrivateBackend · Private',
    'Check consent, access, codes,',
    'edition, readiness and budget.'
  ],
  [
    'pulse',
    'GeeAgentTelemetry',
    'POST /answer-metrics',
    'Validate batches of counts.',
    'Export totals to CloudWatch.',
    'Keep attempts and views apart.'
  ]
]
const agent = [
  [
    'source',
    'Retrieve passages',
    'GeeAgentMCP',
    'MCP returns source metadata.',
    'The catalogue supplies passages',
    'from up to seven sources.'
  ],
  [
    'model',
    'Amazon Bedrock',
    'GeeLargeLanguageModelPrompts',
    'Draft from the general question',
    'and passages. Audit the claims',
    'in a second call to the model.'
  ],
  [
    'check',
    'Verify every claim',
    'GeeFactCheckerOracle',
    'Compare claims with the sources.',
    'Reject lost conditions, changed',
    'numbers and unresolved conflicts.'
  ]
]
const release = [
  [
    'layers',
    'Infrastructure',
    'GeeAwsInfrastructureCDK',
    'Define resources, permissions',
    'and environment boundaries.'
  ],
  [
    'test',
    'Verification',
    'GeeTestingPlatform',
    'Test consent, citations, failures',
    'and rollback with fictional data.'
  ],
  [
    'book',
    'Contracts',
    'GeeTechnicalDocumentation',
    'Trace an interface change to its',
    'examples and acceptance tests.'
  ]
]

const ink = '#0E223E',
  slate = '#405673',
  teal = '#006B62',
  blue = '#1559A4',
  violet = '#6040A4'
const mint = '#79EDD2',
  sky = '#93C9FF',
  lilac = '#D1BEFF'
const escapeText = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export function renderArchitecture(layout) {
  if (!['architecture', 'compact', 'mobile'].includes(layout)) throw Error('Unknown architecture layout')
  const wide = layout === 'architecture',
    phone = layout === 'mobile'
  const tablet = layout === 'compact'
  const w = wide ? 1024 : phone ? 360 : 632
  const inset = wide ? 28 : phone ? 12 : 20
  const inside = wide ? 20 : phone ? 15 : 22
  const span = w - 2 * inset,
    mid = w / 2,
    col = wide ? (span - 32) / 3 : span
  const base = inset + inside,
    font = phone ? 15.4 : 17
  const shapes = []
  const put = (xml) => shapes.push(xml)
  function rect(x, y, width, height, fill, stroke = 'none', r = 15) {
    put(
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
    )
  }
  function text(x, y, label, size = font, color = ink, weight = 400, spacing = 0, anchor = 'start') {
    put(
      `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" letter-spacing="${spacing}" text-anchor="${anchor}">${escapeText(label)}</text>`
    )
  }
  function line(d, color, weight = 1.6, attrs = '') {
    put(
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`
    )
  }
  function symbol(name, x, y, color, scale = 0.9) {
    line(icons[name], color, 1.9, `transform="translate(${x} ${y}) scale(${scale})"`)
  }
  function arrow(x, y, length, color, horizontal = false) {
    line(horizontal ? `M${x} ${y}h${length}m-5-5 5 5-5 5` : `M${x} ${y}v${length}m-5-5 5 5 5-5`, color, 2)
  }
  function group(y, title, color) {
    text(inset + 2, y, title, phone ? 11.7 : 13.5, color, 700, 1.65)
  }
  // The contour lines echo the header and stay clear of the AWS mark.
  const mast = wide ? 108 : 97
  rect(0, 0, w, mast, 'url(#night)', 'none', 0)
  put('<g clip-path="url(#header)">')
  for (let i = 0; i < 12; i++) {
    const start = wide ? 275 : w * 0.42
    line(
      `M${start} ${mast + 4} C${w * 0.52} ${mast - 4},${w * 0.52} ${20 + i * 8},${w * 0.66} ${51 + i * 5} S${w * 0.82} ${5 + i * 4},${w + 8} ${14 + i * 7}`,
      'url(#contours)',
      1.1,
      `opacity="${wide ? 0.28 : 0.16}"`
    )
  }
  put('</g>')
  text(inset + 6, 33, 'JAVA INTEGRATION DESIGN', phone ? 11.5 : 13, mint, 700, phone ? 1.4 : 2.1)
  text(inset + 5, wide ? 79 : 70, 'ProjectGee.com', wide ? 39 : phone ? 25 : 30, '#FFFFFF', 700, -1)
  const scale = phone ? 0.62 : 0.8,
    markX = w - inset - (phone ? 54 : 70)
  put(`<g transform="translate(${markX} ${mast / 2 - 31 * scale}) scale(${scale})">${mark}</g>`)

  // On mobile the gateway fans into three parallel routes along a left rail.
  // Only the answer route continues to the orchestrator.
  const routeH = tablet ? 102 : 161
  const agentH = tablet ? 102 : 157
  const infoH = tablet ? 92 : 134
  function cards(rows, y, kind, height) {
    const dark = kind === 'agent',
      api = kind === 'routes'
    const step = height + (dark ? 23 : 9)
    rows.forEach(([icon, title, id, ...body], i) => {
      const rail = api && !wide ? 16 : 0
      const left = inset + (wide ? i * (col + 16) : rail)
      const top = y + (wide ? 0 : i * step)
      const accent = api ? [blue, teal, violet][i] : kind === 'release' ? slate : teal
      const x = left + inside,
        color = dark ? [sky, lilac, mint][i] : accent
      const fill = api && i === 1 ? '#EBFAF5' : '#FFFFFF'
      const stroke = api && i === 1 ? '#56BBA7' : '#CEDAE7'
      rect(left, top, col - rail, height, dark ? '#162F4C' : fill, dark ? '#30516C' : stroke)
      const titleY = top + (api ? 66 : tablet ? 39 : 35)
      symbol(icon, x, titleY - 18, color, 0.86)
      text(x + 29, titleY, title, phone ? 18.8 : 20.2, dark ? '#FFFFFF' : ink, 700, -0.38)
      if (api) {
        text(x, top + (tablet ? 38 : 29), id, 15.5, color, 700, 0.1)
        if (!wide) {
          const cy = top + height / 2
          line(`M${inset} ${cy}h14`, '#7891AE')
          put(`<circle cx="${inset}" cy="${cy}" r="3.6" fill="${accent}"/>`)
        }
      } else {
        text(x, top + (tablet ? 65 : 61), id, phone ? 14.2 : 15.1, color, 600, -0.12)
      }
      const bodyX = tablet ? left + 288 : x
      const bodyY = tablet ? top + height / 2 + 5 - (body.length - 1) * 11 : top + (api ? 96 : 91)
      if (tablet) line(`M${bodyX - 14} ${top + 17}v${height - 34}`, dark ? '#395771' : '#D7E2ED', 1)
      body.forEach((label, j) => text(bodyX, bodyY + j * 22, label, font, dark ? '#D7E6F5' : slate))
      if (dark && i < rows.length - 1) {
        if (wide) arrow(left + col + 2, top + height / 2, 12, sky, true)
        else arrow(mid, top + height + 4, 14, sky)
      }
    })
    return y + height + (wide ? 0 : 2 * step)
  }
  group(mast + 35, '01   IN THE BROWSER', teal)
  let y = cards(browser, mast + 51, 'browser', infoH)
  arrow(mid, y + 2, 25, teal)
  text(mid + 12, y + 19, 'HTTPS', 12, teal, 700, 1)
  y += 30
  const gatewayH = wide ? 67 : 82
  rect(inset, y, span, gatewayH, '#0F4153')
  symbol('api', base, y + (wide ? 21 : 15), mint, 1.05)
  text(base + 38, y + (wide ? 42 : 35), 'Amazon API Gateway', phone ? 20 : 23, 'white', 700, -0.4)
  text(
    wide ? w - base : base,
    y + (wide ? 40 : 62),
    'Java 21 on AWS Lambda',
    font,
    '#CEEBF1',
    500,
    0,
    wide ? 'end' : 'start'
  )
  y += gatewayH
  if (wide) {
    for (let i = 0; i < 3; i++) arrow(inset + col / 2 + i * (col + 16), y + 2, 23, [blue, teal, violet][i])
  } else line(`M${inset + 16} ${y}q0 9-8 9t-8 9v${2 * (routeH + 9) + routeH / 2}`, '#7891AE')
  y = cards(routes, y + (wide ? 28 : 18), 'routes', routeH)
  if (wide) arrow(mid, y + 2, 25, teal)
  else {
    const start = y - (routeH + 9) - routeH / 2
    line(`M${w - inset} ${start}h5q3 0 3 5V${y + 9}q0 5-5 5H${mid}`, teal, 2)
    arrow(mid, y + 14, 13, teal)
  }
  y += 30
  const headerH = wide ? 126 : phone ? 163 : 142,
    blockH = headerH + (wide ? agentH : 3 * agentH + 46) + 20
  rect(0, y, w, blockH, 'url(#night)', 'none', 0)
  text(inset + 3, y + 28, '02   ANSWER REQUEST ONLY', phone ? 11.7 : 13.5, mint, 700, 1.6)
  text(inset + 2, y + 63, 'GeeAgentOrchestrator', phone ? 24 : 30, 'white', 700, -0.7)
  text(
    wide ? w - inset : inset + 3,
    y + (wide ? 61 : 88),
    'One deadline across all three steps',
    font,
    '#C5DAED',
    400,
    0,
    wide ? 'end' : 'start'
  )
  const contractLine = wide ? 96 : 117
  text(inset + 3, y + contractLine, 'GeeRpcFormat  ·  Validate v1 messages', phone ? 15.4 : 17, sky, 600, -0.2)
  text(phone ? inset + 3 : w - inset, y + contractLine + (phone ? 24 : 0),
    phone || tablet ? 'GeeAgentBusinessLogicImpl' : 'GeeAgentBusinessLogicImpl  ·  Select prompts and check evidence',
    phone ? 15.4 : 17, lilac, 600, -0.2, phone ? 'start' : 'end')
  y = cards(agent, y + headerH, 'agent', agentH) + 20
  const signalH = wide ? 78 : 101
  rect(0, y, w, signalH, '#DDEBF7', 'none', 0)
  symbol('clock', inset + 1, y + 17, blue)
  text(inset + 30, y + 35, 'Model readiness', 18.5, ink, 700, -0.3)
  const signal = wide
    ? ['Amazon EventBridge schedules a probe every 30 minutes. DynamoDB stores the result by model and edition.']
    : ['EventBridge runs a probe every 30 min.', 'DynamoDB stores the readiness result.']
  signal.forEach((s, i) => text(inset + 2, y + 59 + i * 21, s, font, slate))
  y += signalH
  group(y + 34, '03   BACK IN THE BROWSER', teal)
  const half = wide ? (span - 16) / 2 : span
  for (const [i, item] of [
    ['ok', 'Display the reply', 'Match the active selection, citations', 'and proof. Discard late responses.'],
    ['help', 'If a check fails', 'Withhold the draft. Keep the guide,', 'sources and advocacy links available.']
  ].entries()) {
    const x = inset + (wide ? i * (half + 16) : 0),
      top = y + 49 + (wide ? 0 : i * 120)
    rect(x, top, half, 111, i ? '#F4F0FC' : '#E3F6EF', i ? '#DBCFED' : '#B9E4D6')
    symbol(item[0], x + inside, top + 15, i ? violet : teal)
    text(x + inside + 30, top + 34, item[1], 20, i ? violet : teal, 700, -0.4)
    text(x + inside, top + 63, item[2], font, ink)
    text(x + inside, top + 85, item[3], font, ink)
  }
  y += wide ? 188 : 308
  line(`M${inset} ${y}h${span}`, '#A9BDD1', 1.3, 'stroke-dasharray="4 5"')
  group(y + 31, 'BUILD AND RELEASE', slate)
  const h = cards(release, y + 47, 'release', infoH) + inset
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc">
  <title id="title">Project Gee · System architecture</title>
  <desc id="desc">Java integration design. The browser handles search, routing and privacy. API Gateway separates page delivery, answers and counts. GeePrivateBackend validates internal messages with GeeRpcFormat. GeeAgentBusinessLogicImpl connects the orchestrator to its prompts and evidence. It retrieves evidence, calls Bedrock and checks every claim. A failed check leaves the guide available. The release tools run separately.</desc>
  <defs>
    <linearGradient id="night" x2="1" y2=".25"><stop stop-color="#091B33"/><stop offset="1" stop-color="#0C3549"/></linearGradient>
    <linearGradient id="contours" gradientUnits="userSpaceOnUse" x1="0" x2="${w - inset - (phone ? 103 : 130)}"><stop offset="0.72" stop-color="#58D6DE"/><stop offset="1" stop-color="#58D6DE" stop-opacity="0"/></linearGradient>
    <clipPath id="header"><rect width="${w}" height="${mast}"/></clipPath>
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="21"/></clipPath>
  </defs>
  <g clip-path="url(#frame)" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
    <rect width="${w}" height="${h}" fill="#F4F8FC"/>
    ${shapes.join('\n    ')}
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
