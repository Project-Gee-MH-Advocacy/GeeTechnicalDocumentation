# Project Gee coding standards

<!-- Project Gee navigation -->
<p align="center">
  <a href="../../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="../../README.md#amazon-bedrock-and-fact-checker">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="../../README.md#packages">Packages</a>
</p>

Edition 1.0 · Applies to new and changed code in every first-party Gee package.

A maintainer should be able to locate the rule behind a result, reproduce it without real patient data and
change it without surprising existing callers. Cite the rule IDs below when a review needs a specific correction.

Use the [technology standard](technology.md) to choose languages and dependencies.
The [engineering index](../ENGINEERING.md#engineering-standards) links the companion guides.

## 1. Package design

**ENG-01 · Name the responsibility.** Use `Gee` followed by PascalCase for every new first-party package and repository.
Use the same spelling in the repository, individual package README title and dependency inventory.
An overview spanning multiple packages can use the project name and link to the [package directory](../../README.md#packages).
A name should explain a capability.
`GeeFrontendWebApplication` names an application. `GeeUtils` gives no clue about what belongs there.

If a registry requires another spelling, keep the canonical name and document the registry mapping.
Do not rename third-party dependencies or public identifiers to satisfy a naming convention.

**ENG-02 · Define the boundary.** Write down the consumer, the one outcome the package owns and what it delegates.
Expose the smallest interface that supports that outcome. Keep dependencies one-way. Call public interfaces instead
of importing another package's internal files. Document any temporary cross-tree build inputs and an exit plan.

**ENG-03 · Make one change explainable.** A reviewer should be able to state the intended behaviour in one sentence.
Separate unrelated formatting, migrations and dependency upgrades. Preserve the caller's existing edits.
Introduce an abstraction when it removes a concrete source of repeated change or isolates a real dependency.
Keep similar-looking rules separate if they have different owners or can change independently.

## 2. Readable code

**ENG-04 · Follow the language.** Use the checked-in formatter and linter. Where no configuration exists, use these
defaults for new files. Avoid reformatting untouched source.

| Surface                | Convention                                                       | Example                      |
| ---------------------- | ---------------------------------------------------------------- | ---------------------------- |
| JavaScript             | Two spaces, single quotes, `const` first, `let` for reassignment | `selectedTopic`              |
| Functions and booleans | Use an action for work and a predicate for a condition           | `filterSources`, `isVisible` |
| Classes and types      | PascalCase, singular domain nouns                                | `SourceIndex`                |
| Java                   | Four spaces, UpperCamelCase types, lowerCamelCase methods        | `SourceCatalogue`            |
| TypeScript CDK         | Strict types, descriptive construct IDs, typed properties        | `PublicSiteStack`            |
| Bash                   | Two spaces, quoted expansions, descriptive functions             | `check_source_links`         |
| HTML and CSS           | Semantic elements, kebab-case classes, custom properties         | `.source-count`              |
| Constants and units    | Name stable policies and make scale explicit                     | `REQUEST_TIMEOUT_MS`         |

Prefer an explicit return over deeply nested conditions. Keep a function focused on one decision or effect.
Pass dependencies such as clocks, random generators and clients at an appropriate boundary.
Document units, side effects, ordering and error semantics on public entry points. Explain why a constraint exists.
Delete comments that merely narrate syntax. A deferred defect needs a trigger, consequence and tracked follow-up.

**ENG-05 · Separate computation from effects.** The following illustrative function defines the exact semantics of
a topic filter. The caller owns input validation and rendering. This function neither mutates rows nor reads the DOM.

```js
/**
 * Preserve catalogue order. "all" is reserved for the unfiltered view.
 * @param {Array<{id: string, topics: string[]}>} rows - Validated public entries.
 * @param {string} topic - A topic ID or "all". Unknown IDs yield no matches.
 * @returns {string[]} Matching entry IDs, in display order.
 */
function visibleSourceIds(rows, topic) {
  return rows
    .filter(row => topic === 'all' || row.topics.includes(topic))
    .map(row => row.id)
}
```

```js
const assert = require('node:assert/strict')
const rows = [
  { id: 'b', topics: ['forms', 'hearings'] },
  { id: 'a', topics: ['hearings'] }
]
assert.deepEqual(visibleSourceIds(rows, 'all'), ['b', 'a'])
assert.deepEqual(visibleSourceIds(rows, 'forms'), ['b'])
assert.deepEqual(visibleSourceIds(rows, 'hearings'), ['b', 'a'])
assert.deepEqual(visibleSourceIds(rows, 'form'), [])
assert.deepEqual(visibleSourceIds([], 'all'), [])
```

Run both blocks together as a CommonJS script with Node.js. A successful run exits zero with no output.
The fourth assertion catches an accidental change from exact topic matching to prefix matching.

## 3. Inputs, failures and state

**ENG-06 · Specify the contract.** Define input shape, size limits, units, output, errors and side effects.
Validate external data before use. Distinguish “no matches” from “search unavailable”. Preserve compatibility for
existing consumers or provide a migration with tests covering the transition. Reject malformed or unexpected values
at a trust boundary. Never pass a raw exception to a user.

**ENG-07 · Put a limit on waiting and work.** Set a finite deadline from the caller's budget. Bound payloads, pages,
parallelism and retry attempts. Where the contract permits retries, retry transient failures at one layer,
with backoff and jitter, within that deadline.
For writes, first prove duplicates cannot repeat the effect. If a write times out after acceptance, reconcile the
original request before retrying. Cancel obsolete work and ignore results that arrive after cancellation.

**Example.** When an Ask Gee answer times out, the browser keeps the prepared guidance and ignores a late reply.
It never resends the question automatically. See [outcomes and failure paths](../ENGINEERING.md#outcomes-and-failure-paths).

**ENG-08 · Design recovery before changing persistent state.** Identify the source of truth, concurrent writers,
retention and deletion semantics. Use atomic operations or explicit reconciliation. A schema migration must allow
the prior reader to handle new data during rollback. Introduce compatible readers, migrate, verify and only then
retire the old representation. A destructive step needs a tested restoration or forward recovery plan.

## 4. Patient privacy and content integrity

**ENG-09 · Minimize exposure.** For each boundary list the permitted fields, purpose, recipient and lifetime.
Authorize protected operations server-side for every request, including after access changes. Deny on uncertainty.
Keep private content, identifiers, credentials and free-text questions out of logs, URLs, analytics, examples and
browser persistence. Use synthetic fixtures. Allowlist diagnostics and test the outbound payloads directly.

**ENG-10 · Preserve evidence.** Record the authoritative source, jurisdiction, edition, section, verification date
and material exceptions behind rights information. Separate facts, examples and generated suggestions.
Test missing, mismatched and stale evidence. Withhold an unsupported answer and offer a safe next step.
Changing a checksum requires a review of the underlying content and its dependent tests.

## 5. Web applications

**WEB-01 · Build for interrupted use.** Use native controls and labelled fields. Provide keyboard operation, visible
focus, logical reading order, text alternatives and a status message for dynamic results. Restore focus when a dialog
closes. Pair colour with text or a selected state. Preserve access to core support information when scripts,
chat or connectivity fail. Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/).

**WEB-02 · Test the user-visible states.** Check initial, busy, empty, partial, denied, failed and recovered states
where applicable. For layout changes, inspect 320, 390, 768, 1024 and 1440 CSS pixels, plus 200% text sizing.
Test direct links, Back, rapid repeated input and a stale response after closing. Record manual checks separately
from automated checks. A passing viewport test alone cannot demonstrate accessibility conformance.

**WEB-03 · Respect the existing build.** The reference frontend assembles HTML, CSS and vanilla JavaScript.
Keep script ordering and content checks intact. Scope listeners to a feature and avoid duplicate initialization.
Use `textContent` for untrusted strings and validate link destinations. Compare source and built behaviour.
Keep public guidance independent of private sign-in and administrative features.

## 6. Dependencies and build output

**ENG-11 · Make builds repeatable.** Pin toolchains and application dependencies using the ecosystem's supported
version and lock files. Record the source, regeneration command and verification step for generated assets.
For example, the [request flow generator](../scripts/request-flow.mjs) produces three SVGs from one sequence
and supports a read-only `--check` mode.

Review source, licence, maintenance, permissions,
size, cost and removal path for new dependencies. Prefer existing capabilities when they meet the requirement.
Record a baseline and measured change for work that affects page weight, latency, memory or cost.

See [review and release](review-and-release.md) for verification and
[documentation](documentation.md) for the package contract.

---

[← Standards](../ENGINEERING.md#engineering-standards) &nbsp;·&nbsp; [Documentation standards →](documentation.md)
