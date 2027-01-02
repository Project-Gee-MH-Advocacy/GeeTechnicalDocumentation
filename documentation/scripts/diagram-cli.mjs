import { readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'

// Only each generator's main entry point calls this. The guide checker imports
// the same renderers without writing files or interpreting its own arguments twice.
export function diagrams(script, outputs) {
  const command = 'node documentation/scripts/' + basename(new URL(script).pathname)
  const usage = `Usage: ${command} [--check]
Run without arguments to regenerate SVG files. Use --check to compare without writing.`
  const args = process.argv.slice(2)
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) return console.log(usage)
  if (args.length && (args.length !== 1 || args[0] !== '--check')) {
    console.error(usage)
    process.exitCode = 2
    return
  }
  const stale = []
  for (const [name, render] of outputs) {
    const file = new URL('../assets/' + name, script)
    const svg = render()
    if (!args.length) {
      writeFileSync(file, svg)
      continue
    }
    try {
      if (readFileSync(file, 'utf8') !== svg) stale.push(name)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      stale.push(name)
    }
  }
  if (stale.length) {
    console.error('Missing or out of date: ' + stale.join(', ') + '\nRun ' + command)
    process.exitCode = 1
  } else if (args.length) console.log('Checked ' + outputs.length + ' SVG files.')
}
