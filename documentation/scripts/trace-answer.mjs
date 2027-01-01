// Replay the engineering guide’s synthetic transcript against the pinned, in-memory web harness.
// Usage from the documentation checkout: node documentation/scripts/trace-answer.mjs ../GeeTestingPlatform
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { setImmediate as tick } from 'node:timers/promises'

const guide = readFileSync(new URL('../ENGINEERING.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const example = guide.split('### Decode the request and inspect the evidence\n')[1]?.split('\n### ')[0]
const json = example?.match(/^```json\r?\n([\s\S]*?)^```$/m)?.[1]
const code = example?.match(/`(ask\/[^\s`]+)`/)?.[1]
assert(json && code, 'Expected a request body and JSON reply in the evidence example')
const reply = JSON.parse(json)
const trace = ['Offline fixture · POST /gee-answer · status then ' + code]
const hearing = 'How do I request an MHRB hearing?'
const checkedOut = process.argv[2]
const harness = checkedOut && resolve(checkedOut, 'web/harness.cjs')
if (!harness || !existsSync(harness)) {
  console.error('Use node documentation/scripts/trace-answer.mjs <GeeTestingPlatform checkout>. See documentation/LOCAL_DEVELOPMENT.md → Replay the evidence example.')
  process.exit(2)
}
const { session } = createRequire(import.meta.url)(harness)

async function run(label, payload, expected) {
  const calls = []
  const { promise, resolve: release } = Promise.withResolvers()
  const { ask, page, q } = session({
    async fetch(url, options) {
      calls.push([options.method, url, options.body])
      const status = options.body === 'status'
      if (!status) await promise
      return {
        status: 200, headers: { get: () => 'application/json' },
        text: async () => JSON.stringify(status ? { state: 'ready' } : payload)
      }
    }
  })
  await tick()
  const preview = ask(hearing)
  assert.equal(q('.qa-action')?.href, 'https://example.invalid/forms/7')
  preview.open = true
  assert.deepEqual(calls, [['POST', '/gee-answer', 'status']])
  const pending = q('.ask-ai').onclick()
  if (expected === 'cleared') q('.erase').onclick()
  release()
  await pending
  assert.deepEqual(calls, [['POST', '/gee-answer', 'status'], ['POST', '/gee-answer', code]])
  const answer = q('.ai-answer')
  if (expected === 'shown') {
    assert(answer?.textContent.includes(reply.answer))
    assert.match(q('.ai-source').href, /#section25$/)
  } else {
    assert(!answer && !page.textContent.includes(reply.answer))
    if (expected === 'withheld') {
      assert(!q('.prepared-answer').hidden)
      assert.equal(q('.qa-action').href, 'https://example.invalid/forms/7')
      assert.equal(q('.ai-source').href, '/get-help')
    } else {
      assert.equal(q('.chat-log').children.length, 0)
    }
  }
  page.endSession()
  trace.push(label.padEnd(22) + expected)
}

await run('Supported reply', reply, 'shown')
await run('Missing proof', { ...reply, proof: [] }, 'withheld')
await run('Repeated citation', { ...reply, cite: [...reply.cite, reply.cite[0]] }, 'withheld')
await run('Clear before reply', reply, 'cleared')
const output = trace.join('\n')
assert(guide.includes('```text\n' + output + '\n```'), 'Update the engineering guide trace to match these results:\n' + output)
console.log(output)
