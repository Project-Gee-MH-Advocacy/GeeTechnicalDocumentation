// Keep the mark and its accessible label identical in both dark headers.
import { readFileSync } from 'node:fs'

export const mark = readFileSync(new URL('../assets/hosted-on-aws.svg', import.meta.url), 'utf8').match(
  /<g aria-label="Hosted on AWS"[^>]*>([\s\S]*?)\s*<\/g>\s*<\/g>\s*<\/svg>/
)?.[1].replace(/#252F3E|#233750/g, '#FFFFFF')
if (!mark) throw Error('Missing AWS mark')
