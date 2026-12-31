// Two independent executions. Stack the columns on smaller screens.
import { writeFileSync } from 'node:fs'

const website = {
  title: 'ProjectGee.com', tag: 'WEBSITE CODE', colour: '#00675D', tint: '#DCFAF2', bg: '#0B3C42',
  steps: [
    ['Browser', 'Match the question locally.', 'Send codes for eligible topics.'],
    ['API Gateway and Lambda', 'Python builds the general question', 'and selects reviewed passages.'],
    ['Amazon Bedrock', 'Draft a reply or pick a follow-up.', 'A second call checks the claims.'],
    ['Oracle confidence', 'The browser checks the proof', 'and any grade before display.']
  ],
  output: ['If a check fails', 'Keep the guide and sources available.']
}
const development = {
  title: 'Java 17', tag: 'PRIVATE DEV', colour: '#5635A5', tint: '#EEE9FF', bg: '#2C2755',
  steps: [
    ['Private Lambda', 'Load a fictional scenario.', 'No public requests or Bedrock calls.'],
    ['GeeAgentOrchestrator', 'Load the test passages.', 'Apply one deadline to all steps.'],
    ['Simulated model', 'Supply a fixed draft and audit', 'for the selected test case.'],
    ['GeeFactCheckerOracle', 'Check each claim and citation', 'against the trusted passages.']
  ],
  output: ['If a check fails', 'Return an outcome without the draft.']
}

export function renderPaths(layout) {
  const wide = layout === 'wide', phone = layout === 'mobile'
  const width = wide ? 960 : phone ? 360 : 520
  const gap = wide ? 20 : 14
  const panel = wide ? (width - gap) / 2 : width
  const margin = phone ? 17 : 24
  const top = phone ? 60 : 74
  const stride = phone ? 86 : 99
  const height = top + stride * 4 + (phone ? 82 : 92)
  const total = wide ? height : 2 * height + gap
  const out = []
  function text(x, y, message, size, colour, weight = 400, anchor = 'start', spacing = 0) {
    out.push(`<text x="${x}" y="${y}" fill="${colour}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${spacing}">${message}</text>`)
  }
  function draw({ title, tag, colour, tint, bg, steps, output }, x, y) {
    out.push(`<g transform="translate(${x} ${y})">`)
    out.push(`<rect x="1" y="1" width="${panel-2}" height="${height-2}" rx="20" fill="#F9FBFF" stroke="#CCD8E6" stroke-width="1.5"/>`)
    out.push(`<path d="M20 0H${panel-20}q20 0 20 20V${top}H0V20Q0 0 20 0" fill="${bg}"/>`)
    text(margin, top/2 + 8, title, phone ? 21 : 27, '#FFFFFF', 700, 'start', -.65)
    text(panel - margin, top/2 + 5, tag, phone ? 11.5 : 14, tint, 700, 'end', 1.4)
    const rail = margin + 15
    const body = rail + (phone ? 29 : 36)
    const start = top + (phone ? 26 : 31)
    steps.forEach(([name, first, second], index) => {
      const cy = start + index * stride
      if (index + 1 < steps.length) {
        out.push(`<path d="M${rail} ${cy+20}V${cy+stride-20}m-4-5 4 5 4-5" stroke="${colour}" stroke-opacity=".65" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`)
      }
      out.push(`<circle cx="${rail}" cy="${cy}" r="15" fill="${tint}"/>`)
      text(rail, cy + 5.5, index + 1, 16, colour, 700, 'middle')
      text(body, cy + 6, name, phone ? 18 : 22, colour, 700, 'start', -.35)
      text(body, cy + (phone ? 29 : 34), first, phone ? 15 : 18, '#273C56')
      text(body, cy + (phone ? 49 : 57), second, phone ? 15 : 18, '#273C56')
    })
    const bottom = top + steps.length * stride + 3
    out.push(`<path d="M${margin} ${bottom}H${panel-margin}" stroke="#CFDCEB" stroke-width="1.5"/>`)
    text(margin, bottom + 29, output[0], phone ? 15 : 17, '#8C4817', 700)
    text(margin, bottom + (phone ? 51 : 55), output[1], phone ? 15 : 18, '#273C56')
    out.push('</g>')
  }
  draw(website, 0, 0)
  draw(development, wide ? panel + gap : 0, wide ? 0 : height + gap)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${total}" viewBox="0 0 ${width} ${total}" role="img" aria-labelledby="title desc">
  <title id="title">Ask Gee website and Java development stack</title>
  <desc id="desc">Two separate paths. The website calls Amazon Bedrock and checks source support in the browser. The private Java stack runs GeeFactCheckerOracle on synthetic data without calling Bedrock. A failed check withholds the draft.</desc>
  <g font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
    ${out.join('\n    ')}
  </g>
</svg>
`
}

if (import.meta.main) {
  for (const layout of ['wide', 'compact', 'mobile']) {
    writeFileSync(new URL(`../assets/paths-${layout}.svg`, import.meta.url), renderPaths(layout))
  }
}
