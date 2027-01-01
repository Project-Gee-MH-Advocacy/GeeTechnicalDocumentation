// Two independent executions. Stack the columns on smaller screens.
import { writeFileSync } from 'node:fs'
import { icon } from './icons.mjs'
import { mark } from './aws-mark.mjs'

const website = {
  title: 'ProjectGee.com', tag: 'RIGHTS', colour: '#00675D', tint: '#DCFAF2', bg: '#0B3C42',
  steps: [
    ['Browser', 'Match a rights question locally.', 'Send codes for eligible topics.'],
    ['Revision router', 'Select the matching Java 21', 'gateway to retrieve passages.'],
    ['Amazon Bedrock', 'gee-find-answer drafts a reply.', 'gee-fact-check audits each claim.'],
    ['Source support', 'The browser checks each citation,', 'its evidence and any grade.']
  ],
  output: ['If the draft fails', 'Keep the guide and sources available.']
}
const development = {
  title: 'DEV agent', tag: 'PRIVATE DEV', colour: '#5635A5', tint: '#EEE9FF', bg: '#2C2755',
  steps: [
    ['GeeBackendService', 'Count the start. GeeRpcFormat', 'checks the v1 request.'],
    ['GeeAgentOrchestrator', 'Set one deadline for retrieval,', 'drafting and verification.'],
    ['GeeAgentBusinessLogicImpl', 'Simulated model callbacks draft', 'and audit a fictional answer.'],
    ['GeeAgentFactChecker', 'Check each claim and citation', 'against the trusted passages.']
  ],
  output: ['If verification fails', 'Return an outcome without the draft.']
}

export function renderPaths(layout) {
  const wide = layout === 'wide', phone = layout === 'mobile'
  const width = wide ? 960 : phone ? 360 : 520
  const gap = wide ? 20 : 14
  const panel = wide ? (width - gap) / 2 : width
  const margin = phone ? 17 : 24
  const top = phone ? 64 : 78
  const stride = phone ? 86 : 97
  const height = top + stride * 4 + (phone ? 82 : 92)
  const banner = phone ? 80 : 92
  const startY = banner + gap
  const total = startY + (wide ? height : 2 * height + gap)
  const out = []
  function text(x, y, message, size, colour, weight = 400, anchor = 'start', spacing = 0) {
    out.push(`<text x="${x}" y="${y}" fill="${colour}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${spacing}">${message}</text>`)
  }
  function draw({ title, tag, colour, tint, bg, steps, output }, x, y) {
    const web = tag === 'RIGHTS'
    const glyph = web
      ? 'M2 4h20v16H2zM2 10h20M5 7h.5M8 7h.5'
      : 'M8 3h8m-6 0v6L4 19q-1 2 1 2h14q2 0 1-2L14 9V3M8 14h8'
    out.push(`<g transform="translate(${x} ${y})">`)
    out.push(`<rect x="1" y="1" width="${panel-2}" height="${height-2}" rx="20" fill="#F9FBFF" stroke="#CCD8E6" stroke-width="1.5"/>`)
    out.push(`<path d="M20 0H${panel-20}q20 0 20 20V${top}H0V20Q0 0 20 0" fill="${bg}"/>`)
    const ratio = phone ? 1 : 1.2
    out.push(`<path transform="translate(${margin} ${top / 2 - 12*ratio}) scale(${ratio})" d="${glyph}" fill="none" stroke="${web ? '#81E8D4' : '#CFBFFF'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`)
    text(margin + (phone ? 32 : 42), top/2 + 8, title, phone ? 21 : 27, '#FFFFFF', 700, 'start', -.65)
    text(panel - margin, top/2 + 5, tag, phone ? 11.4 : 14, tint, 700, 'end', phone ? 1 : 1.4)
    const rail = margin + 15
    const body = rail + (phone ? 29 : 36)
    const start = top + (phone ? 26 : 31)
    steps.forEach(([name, first, second], index) => {
      const cy = start + index * stride
      if (index + 1 < steps.length) {
        out.push(`<path d="M${rail} ${cy+20}V${cy+stride-20}m-4-5 4 5 4-5" stroke="${colour}" stroke-opacity=".65" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`)
      }
      if (web && index === 1) {
        out.push(icon('APIGateway', rail-15, cy-29, 28),icon('Lambda',rail-15,cy+1,28))
      } else if (web && index === 2) {
        out.push(icon('Bedrock',rail-16,cy-16,32))
      } else {
        out.push(`<circle cx="${rail}" cy="${cy}" r="15" fill="${tint}"/>`)
        text(rail, cy + 5.5, index + 1, 16, colour, 700, 'middle')
      }
      text(body, cy + 6, name, phone ? 18 : 22, colour, 700, 'start', -.35)
      text(body, cy + (phone ? 29 : 34), first, phone ? 15 : 18, '#273C56')
      text(body, cy + (phone ? 49 : 57), second, phone ? 15 : 18, '#273C56')
    })
    const bottom = top + steps.length * stride + 3
    out.push(`<path d="M2 ${bottom}H${panel-2}V${height-20}q0 18-18 18H20Q2 ${height-2} 2 ${height-20}Z" fill="#FFF5E4"/>`)
    out.push(`<path transform="translate(${margin+2} ${bottom+15})" d="M3 0v8q0 3 3 3h11m-5-5 5 5-5 5" fill="none" stroke="#93480F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)
    text(margin + 30, bottom + 29, output[0], phone ? 16 : 18, '#833D0C', 700)
    text(margin + 30, bottom + (phone ? 51 : 55), output[1], phone ? 15 : 18, '#4E382C')
    out.push('</g>')
  }
  out.push(`<rect width="${width}" height="${banner}" rx="20" fill="#0C263D"/>`)
  text(margin, phone ? 26 : 31, 'JAVA 21    /    SOURCE CODE', phone ? 11 : 13, '#87EBD9', 700, 'start', 1.5)
  text(margin, phone ? 57 : 67, 'Two Java builds', phone ? 23 : 31, '#FFFFFF', 700, 'start', -.7)
  const scale = phone ? .61 : .78
  out.push(`<g transform="translate(${width - margin - 72*scale} ${banner/2 - 31*scale}) scale(${scale})">${mark}</g>`)
  draw(website, 0, startY)
  draw(development, wide ? panel + gap : 0, startY + (wide ? 0 : height + gap))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${total}" viewBox="0 0 ${width} ${total}" role="img" aria-labelledby="title desc">
  <title id="title">Website answer service and the Java development stack</title>
  <desc id="desc">Two separate paths. The router selects a rights gateway. Its workers use Amazon Bedrock. The browser checks source support. Everyday chat follows a separate consent path. The private Java handler validates the request with GeeRpcFormat. GeeAgentBusinessLogicImpl uses a simulated model and GeeAgentFactChecker checks the claims. A failed check withholds the draft.</desc>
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
