// One source for both GitHub layouts. Run from the repository root with Node.js 24.
import { readFileSync, writeFileSync } from 'node:fs'

function render(mobile) {
  const size = (desktop, phone) => mobile ? phone : desktop
  const width = size(960, 360)
  const margin = size(44, 18)
  const radius = size(21, 15)
  const rail = margin + radius
  const body = size(110, 62)
  const mint = '#7DEAD8', iris = '#C2B5FF', blue = '#93C9FF'
  const ink = '#F9FBFF', secondary = '#D5E1F2', warning = '#FFD491'
  const out = []
  const add = line => out.push(`    ${line}`)
  function label(x, y, value, font, colour = ink, weight = 400, space = 0, align = 'start') {
    add(`<text x="${x}" y="${y}" fill="${colour}" font-size="${font}" font-weight="${weight}" letter-spacing="${space}" text-anchor="${align}">${value}</text>`)
  }

  // Wrap at word boundaries, keeping both renderings verbatim.
  function lines(value, y, x = body) {
    let line = ''
    for (const word of value.split(' ')) {
      if (mobile && line.length + word.length + 1 > (x === body ? 35 : 41)) {
        label(x, y, line, 15, secondary)
        y += 20
        line = ''
      }
      line += (line ? ' ' : '') + word
    }
    label(x, y, line, size(20, 15), secondary)
    return y
  }
  function section(y, title, icon, colour) {
    add(`<path transform="translate(${margin} ${y - size(20, 16)}) scale(${size(1.1, 0.9)})" d="${icon}" stroke="${colour}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
    label(margin + size(40, 31), y, title, size(16.5, 12), colour, 650, size(2.1, 1.4))
  }

  // Step numbers have one vertical axis. Each service sits beside its action on
  // desktop and immediately beneath the action on mobile.
  const services = {
    4: ['API Gateway · Java on Lambda', 'M2 7l5-4 5 4-5 4zM2 7v9l5 4 5-4V7M7 11v9M13 12h9m-4-4 4 4-4 4'],
    5: ['DynamoDB', 'M3 6a9 3.5 0 1 0 18 0a9 3.5 0 1 0-18 0M3 6v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0'],
    6: ['MCP adapter', 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
    7: ['Amazon Bedrock', 'M12 2l10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6'],
    8: ['Fact checker', 'M12 2Q9 5 3 5v6q0 7 9 11 9-4 9-11V5q-6 0-9-3zM8 12l3 3 5-6']
  }

  let y = size(244, 249)
  let last = null
  function step(n, title, description, stop) {
    const colour = n <= 3 ? mint : n <= 8 ? iris : blue
    const cy = y - size(8, 6)
    if (last !== null) {
      const mid = Math.round((last + cy) / 2)
      add(`<path d="M${rail} ${last + radius + 4}V${cy - radius - 4}" stroke="${colour}" stroke-opacity=".4" stroke-width="1.6"/>`)
      add(`<path d="M${rail - 5} ${mid - 3}l5 5 5-5" fill="none" stroke="${colour}" stroke-linejoin="round" stroke-width="2"/>`)
    }
    add(`<circle cx="${rail}" cy="${cy}" r="${radius}" fill="${colour}"/>`)
    label(rail, cy + size(7, 5), n, size(20, 15), '#0D1930', 700, 0, 'middle')
    label(body, y, title, size(25, 18), ink, 650, -0.4)
    if (services[n]) {
      const [name, icon] = services[n]
      if (mobile) y += 23
      const x = mobile ? body : 564
      add(`<path d="${icon}" transform="translate(${x} ${y - size(18, 15)}) scale(${size(1, 0.8)})" stroke="${iris}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
      label(x + size(33, 25), y, name, size(19, 15), iris, 600, -0.18)
    }
    y = lines(description, y + size(31, 23))
    if (stop) {
      y += size(29, 23)
      add(`<path d="M${body} ${y - 9}v5h8" stroke="${warning}" stroke-width="1.8" fill="none"/>`)
      label(body + 16, y, stop, size(18, 14), warning, 550)
    }
    last = cy
    y += size(60, 43)
  }

  section(size(51, 36), 'ASK GEE', 'M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-6 4v-4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM7 9h10M7 13h6', mint)
  label(width - margin, size(51, 36), 'TARGET DESIGN', size(15, 11.5), secondary, 600, 1.3, 'end')
  if (mobile) {
    label(margin, 80, 'How do I request', 29, ink, 670, -0.85)
    label(margin, 114, 'an MHRB hearing?', 29, mint, 670, -0.85)
  } else {
    label(margin, 112, 'How do I request an <tspan fill="#7DEAD8">MHRB hearing?</tspan>', 43, ink, 670, -1.3)
  }

  // This check runs on load. It is independent of both attempts.
  const header = size(157, 152)
  label(margin, header, 'POST /gee-answer', size(18, 15), mint, 600)
  label(mobile ? margin : 240, header + size(0, 22), 'Availability only · No question · No attempt', size(18, 14), secondary)
  const start = header + size(36, 55)
  label(margin, start, 'BROWSER', size(15.5, 12), mint, 650, 1.5)
  label(width - margin, start, 'ATTEMPT 1  /  SUBMIT', size(15, 11.5), mint, 650, 1.3, 'end')

  step(1, 'Routing Logic', 'Match the hearing topic locally. Keep the original words in the tab.')
  step(2, 'Show the prepared answer', 'Check the wording and sources before showing Form 7.',
    'AI offline? Keep the local answer.')
  step(3, 'Review the selection', 'Edit the topic, style and tally choice or stop without sending.')

  const boundary = y - size(22, 14)
  last = null
  section(boundary + size(51, 38), 'OPTIONAL AI', 'M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 15v2', iris)
  label(width - margin, boundary + size(51, 38), 'ATTEMPT 2  /  SEND', size(15, 11.5), iris, 650, 1.3, 'end')
  y = boundary + size(110, 86)
  step(4, 'POST /gee-answer', 'Validate intent, 1–8 distinct topic codes, style and tally choice.')
  step(5, 'Agent orchestrator', 'Recheck readiness and budget. Apply one deadline end to end.',
    'Timeout? Never resend automatically.')
  step(6, 'Resolve up to 7 sources', 'Look up one ID at a time. Match each passage and edition.')
  step(7, 'Generate a draft', 'Draft from reviewed passages and a general question.')
  step(8, 'Verify the evidence', 'Require 1–3 distinct citations. Check each claim and number.',
    'Unsupported? Withhold the draft.')
  step(9, 'Back in the browser', 'Check the request is current. Show the reply and sources.',
    'Cancelled? Discard late replies.')

  const metrics = y - size(20, 12)
  y = metrics + size(50, 39)
  section(y, 'ASYNC METRICS', 'M1 13h5l4-10 4.5 18L18 13h5', mint)
  if (mobile) y += 24
  label(mobile ? margin : width - margin, y, 'POST /answer-metrics', size(17, 13.5), mint, 600, 0, mobile ? 'start' : 'end')
  y = lines('The browser counts each start and the first outcome it sees.', y + size(35, 25), margin)
  y = lines('CloudWatch tracks batch totals, service latency and errors.', y + size(28, 21), margin)
  const height = y + size(39, 30)
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <title id="title">How do I request an MHRB hearing?</title>
  <desc id="desc">Target design. The browser offers Form 7 before consent. Only confirmed choices reach the Java API. The orchestrator checks sources, Bedrock drafts and the fact checker verifies. Unsupported or late replies stay hidden. Metrics run separately.</desc>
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

for (const mobile of [false, true]) {
  const path = mobile ? 'assets/request-mobile.svg' : 'assets/request-flow.svg'
  const svg = render(mobile)
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== svg) {
      throw Error(path + ' is out of date. Run node scripts/request-flow.mjs')
    }
  } else {
    writeFileSync(path, svg)
  }
}
