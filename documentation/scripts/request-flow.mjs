// One source for all three GitHub layouts. Run from the repository root with Node.js 24.
import { icon as awsIcon } from './icons.mjs'
import { readFileSync, writeFileSync } from 'node:fs'

function render(layout) {
  const mobile = layout === 'mobile'
  const compact = layout === 'compact'
  const size = (desktop, phone, middle = phone) => mobile ? phone : compact ? middle : desktop
  const width = size(910, 360, 520)
  const margin = size(40, 18, 24)
  const radius = size(20, 15, 16)
  const rail = margin + radius
  const body = size(102, 62, 74)
  const mint = '#7DEAD8', iris = '#C2B5FF', blue = '#93C9FF'
  const ink = '#F9FBFF', secondary = '#D5E1F2', warning = '#FFD491'
  const out = []
  const add = line => out.push(`    ${line}`)
  function label(x, y, value, font, colour = ink, weight = 400, space = 0, align = 'start') {
    add(`<text x="${x}" y="${y}" fill="${colour}" font-size="${font}" font-weight="${weight}" letter-spacing="${space}" text-anchor="${align}">${value}</text>`)
  }

  // Wrap at word boundaries, keeping the same wording on all screens.
  function lines(value, y, x = body) {
    const limit = x === body ? size(72, 35, 52) : size(80, 41, 56)
    const font = size(20, 15, 16.5)
    if (value.length > limit) {
      const breaks = [...value.matchAll(/ /g)].map(match => match.index)
      const split = breaks.sort((a, b) => Math.abs(a - value.length / 2) - Math.abs(b - value.length / 2))[0]
      if (!split || Math.max(split, value.length - split - 1) > limit) throw Error('Shorten this label: ' + value)
      label(x, y, value.slice(0, split), font, secondary)
      y += size(26, 20, 22)
      value = value.slice(split + 1)
    }
    label(x, y, value, font, secondary)
    return y
  }
  function section(y, title, icon, colour) {
    add(`<path transform="translate(${margin} ${y - size(20, 16)}) scale(${size(1.1, 0.9)})" d="${icon}" stroke="${colour}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
    label(margin + size(40, 31), y, title, size(16.5, 12, 13), colour, 650, size(2.1, 1.4))
  }

  // Step numbers have one vertical axis. Each service sits beside its action on
  // desktop. Stack long service names wherever they compete for space.
  const services = {
    1: ['Routing Logic', 'M4 20v-3a5 5 0 0 1 5-5h5a5 5 0 0 0 5-5V3m-4 4 4-4 4 4M11 12h4a4 4 0 0 1 4 4v5l-4-4m4 4 4-4'],
    9: ['Browser', 'M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM2 9h20M6 6h.25M10 6h.25'],
    4: ['API Gateway · Java on Lambda', null],
    5: ['DynamoDB', null],
    6: ['Local catalogue', 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
    7: ['Amazon Bedrock', null],
    8: ['GeeAgentFactChecker', 'M12 2Q9 5 3 5v6q0 7 9 11 9-4 9-11V5q-6 0-9-3zM8 12l3 3 5-6']
  }

  let y
  let last = null
  function step(n, title, description, stop) {
    const colour = n <= 3 ? mint : n === 8 ? '#9CD3FF' : n <= 7 ? iris : blue
    const cy = y - size(8, 6)
    if (last !== null) {
      const mid = Math.round((last + cy) / 2)
      add(`<path d="M${rail} ${last + radius + 4}V${cy - radius - 4}" stroke="${colour}" stroke-opacity=".4" stroke-width="1.6"/>`)
      add(`<path d="M${rail - 5} ${mid - 3}l5 5 5-5" fill="none" stroke="${colour}" stroke-linejoin="round" stroke-width="2"/>`)
    }
    add(`<circle cx="${rail}" cy="${cy}" r="${radius}" fill="${colour}"/>`)
    label(rail, cy + size(7, 5), n, size(20, 15), '#0D1930', 700, 0, 'middle')
    label(body, y, title, size(25, 18, 19), ink, 650, -0.4)
    if (services[n]) {
      const [name, icon] = services[n]
      const stacked = (mobile && n >= 4 && n <= 8) || (compact && n === 4)
      if (stacked) y += 23
      const x = stacked ? body : mobile ? (n === 1 ? 219 : 248) : compact ? 301 : 526
      const aws = {4:['APIGateway','Lambda'],5:['DynamoDB'],7:['Bedrock']}[n]
      const side = size(26,20,21)
      if (aws) aws.forEach((key,i)=>add(awsIcon(key, x+i*(side+3), y-side+5, side)))
      else add(`<path d="${icon}" transform="translate(${x} ${y - size(18, 15)}) scale(${size(1, 0.8)})" stroke="${colour}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
      label(x + size(33, 25) + (n===4 ? side+3 : 0), y, name, size(19, 15, 15.5), colour, 600, -0.18)
    }
    y = lines(description, y + size(31, 23, 25))
    if (stop) {
      y += size(29, 23, 24)
      add(`<path d="M${body} ${y - 9}v5h8" stroke="${warning}" stroke-width="1.8" fill="none"/>`)
      label(body + 16, y, stop, size(18, 14, 15), warning, 550)
    }
    last = cy
    y += size(61, 44, 48)
  }

  section(size(51, 36), 'ASK GEE', 'M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-6 4v-4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM7 9h10M7 13h6', mint)
  label(width - margin, size(51, 36), 'JAVA INTEGRATION DESIGN', size(15, 10.7, 12.5), secondary, 600, 1.3, 'end')
  if (mobile) {
    label(margin, 80, 'How do I request', 29, ink, 670, -0.85)
    label(margin, 114, 'an MHRB hearing?', 29, mint, 670, -0.85)
  } else {
    label(margin, compact ? 83 : 107, 'How do I request an <tspan fill="#7DEAD8">MHRB hearing?</tspan>', compact ? 27 : 42, ink, 670, compact ? -0.8 : -1.3)
  }

  // This check runs on load. It is independent of both attempts.
  const header = size(151, 152, 116)
  label(margin, header, 'POST /gee-answer', size(18, 15), mint, 600)
  label(size(233, margin, 172), header + (mobile ? 22 : 0), 'On load · Check availability without a question', size(18, 14), secondary)
  const start = header + size(53, 66, 44)
  label(margin, start, 'BROWSER', size(15.5, 12, 13), mint, 650, 1.5)
  label(width - margin, start, 'ATTEMPT 1  ·  LOCAL', size(15, 11.5, 12.5), mint, 650, 1.3, 'end')

  y = start + size(49, 40, 40)
  step(1, 'Find the topic', 'Match the question to the review hearing topic.')
  step(2, 'Show Form 7', 'Verify the guidance and show the Board’s link.',
    'AI offline? Keep the Form 7 link.')
  step(3, 'Review the AI request', '“How can someone ask for review hearings in B.C.?”')

  const boundary = y - size(22, 14)
  last = null
  section(boundary + size(51, 38), 'AFTER CONSENT', 'M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 15v2', iris)
  label(width - margin, boundary + size(51, 38), 'ATTEMPT 2  ·  AI', size(15, 11.5, 12.5), iris, 650, 1.3, 'end')
  y = boundary + size(109, 86, 87)
  step(4, 'Send confirmed choices', 'POST /gee-answer · GeeRpcFormat checks the internal selection.')
  step(5, 'Check readiness', 'Check the budget. Start GeeAgentOrchestrator.',
    'Timeout? Stop without retrying.')
  step(6, 'Match the evidence', 'Use one edition and up to seven sources.')
  step(7, 'Draft and audit', 'GeeAgentBusinessLogicImpl selects draft and audit prompts.')
  step(8, 'Verify each claim', 'Compare the audit with the cited passages.',
    'Any gap? Withhold the draft.')
  step(9, 'Show the reply', 'Check the proof and the active request.',
    'Cancelled? Discard late replies.')

  const metrics = y - size(20, 12)
  y = metrics + size(50, 39)
  section(y, 'ASYNC METRICS', 'M1 13h5l4-10 4.5 18L18 13h5', mint)
  if (mobile) y += 24
  label(mobile ? margin : width - margin, y, 'POST /answer-metrics', size(17, 13.5), mint, 600, 0, mobile ? 'start' : 'end')
  y = lines('Count every start, even when no ending arrives.', y + size(35, 25), margin)
  y = lines('Count only the first outcome. Export totals to CloudWatch.', y + size(28, 21), margin)
  const height = y + size(39, 30)
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <title id="title">How do I request an MHRB hearing?</title>
  <desc id="desc">Java integration design. The browser offers Form 7 before consent. Only confirmed choices reach the Java API. GeeRpcFormat checks the internal selection. The service checks readiness and budget before orchestration. GeeAgentBusinessLogicImpl selects the prompt pair. Amazon Bedrock drafts from reviewed evidence and GeeAgentFactChecker verifies each claim. Unsupported or late replies stay hidden. Metrics run separately.</desc>
  <defs>
    <linearGradient id="local" x2="1" y2=".8"><stop stop-color="#0D3540"/><stop offset="1" stop-color="#0C1C35"/></linearGradient>
    <linearGradient id="service" x2="1" y2=".7"><stop stop-color="#20274C"/><stop offset="1" stop-color="#101C34"/></linearGradient>
    <clipPath id="frame"><rect width="${width}" height="${height}" rx="${size(24, 18)}"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${width}" height="${boundary}" fill="url(#local)"/>
    <rect y="${boundary}" width="${width}" height="${metrics - boundary}" fill="url(#service)"/>
    <rect y="${metrics}" width="${width}" height="${height - metrics}" fill="#102C3D"/>
    <path d="M0 ${boundary}H${width}M0 ${metrics}H${width}" stroke="#3D4D70"/>
  </g>
  <g font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
${out.join('\n')}
  </g>
</svg>
`
}

for (const layout of ['flow', 'compact', 'mobile']) {
  const path = new URL(`../assets/request-${layout}.svg`, import.meta.url)
  const svg = render(layout)
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== svg) {
      throw Error(path.pathname + ' is out of date. Run node documentation/scripts/request-flow.mjs')
    }
  } else {
    writeFileSync(path, svg)
  }
}
