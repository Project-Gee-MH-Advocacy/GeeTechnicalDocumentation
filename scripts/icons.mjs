// Unmodified AWS Architecture Icons. See assets/ICONS.md for attribution.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
export const icons = JSON.parse(readFileSync(new URL('aws-icons.json', import.meta.url), 'utf8'))
for (const { source, sha, png } of Object.values(icons)) {
  const bytes = Buffer.from(png, 'base64')
  const hash = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex')
  if (hash !== sha || bytes.readUInt32BE(16) !== 64 || bytes.readUInt32BE(20) !== 64) {
    throw Error('Check original AWS artwork for ' + source)
  }
}
export function icon(key, x, y, size) {
  return '<image data-icon="' + key + '" x="' + x + '" y="' + y + '" width="' + size + '" height="' + size +
    '" href="data:image/png;base64,' + icons[key].png + '"/>'
}
