# Documentation standards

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

Use the [package template](../templates/package-readme.md) to help a new contributor run one example,
explain the result and make a safe change. Use the [runbook template](../templates/runbook.md) to help
an operator diagnose a failure without needing the author.

## 1. The package README

**DOC-01.** Every first-party package needs a descriptive root `README.md` with at least one meaningful
system diagram or flow diagram. Use Mermaid by default. For responsive diagrams, keep editable SVGs
or their generator alongside the README. Give all layouts the same meaning, a concise text alternative
and an adjacent explanation. A masthead can identify the project. The diagram still needs to explain it.
For an empty repository, keep a clearly labelled proposal until the first authorized documentation change.
Never infer a working service from a repository name.

- **Reader question** — What can I accomplish?
  - **Required evidence** — Named consumer, problem, result, ownership, non-goals and maturity
- **Reader question** — Where does this fit?
  - **Required evidence** — Diagram, text equivalent, upstream inputs, downstream effects and trust boundary
- **Reader question** — How do I see it work?
  - **Required evidence** — Prerequisites, working directory, real commands, expected result and cleanup
- **Reader question** — What can I rely on?
  - **Required evidence** — Interface, types, units, defaults, side effects, errors and compatibility
- **Reader question** — Where do I change one behaviour?
  - **Required evidence** — Worked example from source of truth to result with a regression check
- **Reader question** — What happens to private data?
  - **Required evidence** — Fields, purpose, destination, retention, consent and prohibited logging
- **Reader question** — What if it fails?
  - **Required evidence** — Recognizable symptom, safe diagnosis, failure state, recovery and verification
- **Reader question** — How do I know this is current?
  - **Required evidence** — Revision or status, applicable evidence, owner or issue route and review trigger

Keep the first screen useful. A reader should see the package purpose and either the first safe action or the
system overview without scrolling through badges or a file tree. Add descriptive links to long sections.
Include a directory map only when it explains which file owns which decision.

### 1.1 Adapt to the package

- **Web application** — Explain direct links, history, loading, accessible interaction, failure and performance.
- **Service or library** — Provide one valid request or call, a rejected case, a version boundary and migration advice.
- **Infrastructure** — Show resources, ownership, environment inputs, synthesis, expected diff and replacement risks.
- **Test suite** — Identify fixtures, test isolation, expected failures and the meaning of skipped checks.
- **Prompts** — Give the task, input trust, tool permissions, examples, output contract and evaluation cases.
- **Documentation** — Give a reading path, a checkable example, the evidence behind claims and how to correct errors.

If an operation cannot exist yet, explain what is missing and give a safe design exercise.
Avoid fake setup commands, placeholder owners, fictitious badges and claims of production readiness.

## 2. Diagrams that answer a question

**DOC-02.** Put system architecture directly in the landing README. Use a component view for ownership,
a sequence for timing or handoffs, and a decision flow for branches. Choose a real task. Name the actor and
show what crosses a boundary. Include the important failure or alternate route.
Keep the diagram small enough to read on a phone. Split separate questions into separate diagrams.

Label designs and distinguish them from observed implementations. Every arrow should agree with the
adjacent prose and at least one interface, decision or test. Explain the failure case in plain text.
Check the rendered result in GitHub across the supported layouts. See
[GitHub diagram syntax](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams).

**Example.** The [request flow](../ENGINEERING.md#request-flow) follows a Mental Health Review Board (MHRB)
hearing question from top to bottom. The reader can follow the Form 7 link before deciding whether to send
an AI request. Keep that order visible in every layout, even when labels move below the step they describe.

## 3. Write precise instructions

**DOC-03.** Use active verbs, Canadian English and the labels people see in the product.
Use **Routing Logic** consistently. Distinguish between opening, filling out, sending and receiving confirmation.
Avoid implying an action took place when only instructions appeared.

**Weak** — The system handles bad requests gracefully.

**Actionable** — When the source catalogue cannot load, show an unavailable message and a retry action.
Keep the advocacy link visible. Check that the page does not claim there were zero matches.

Define acronyms on first use. Use one title. Number reference chapters and subsections such as `## 1. Setup`
and `### 1.1 Requirements`. Landing pages can use short unnumbered headings. Preserve published anchors when
renaming sections. Aim for 128 characters per prose line. Keep a blank line after headings and before lists.
Use CommonMark lists with clear labels for comparisons. Use plain lists for checklists and bold text for warnings. Never wrap a literal command, link destination,
citation, official form number or source identifier just to fit a width.

## 4. Keep claims traceable

**DOC-04.** Use a relative link for another file in the same package. Use a stable source and edition for factual
guidance. Document important conditions alongside the claim. Cite the reviewed revision for a test result.
Keep private evidence in its authorized location. A public document should explain the behaviour with synthetic inputs.

Separate observed results from requirements, proposals and unknowns. Say precisely whether a check was local,
mocked, browser-based or live. A simulated API response proves only what the consumer does with that response.
Do not describe a local build as a deployment.

## 5. Keep code and documentation in step

**DOC-05.** Change the README, diagram, examples and tests alongside any changed public contract.
Record long-lived choices in a [decision record](../templates/decision-record.md).
Use a [runbook](../templates/runbook.md) for time-sensitive recovery steps. Link to a single authoritative definition
instead of maintaining copies that can disagree.

Before accepting the change, have someone follow the quickstart without verbal help. Confirm commands, links,
diagram labels, examples and cleanup. Ask the reviewer to locate the first diagnostic check for a failed request.
If they need the author to explain a missing step, improve the document.

### 5.1 Check this repository

Run these commands at the root of `GeeTechnicalDocumentation` with Node.js 24 and `xmllint`.

```bash
node documentation/scripts/check-docs.mjs
node documentation/scripts/request-flow.mjs --check
xmllint --nonet --noout documentation/assets/*.svg
```

The first check validates internal links, image descriptions, diagram versions and the pinned test revision.
It also regenerates the [website and Java comparison](../scripts/answer-paths.mjs) and
[system architecture](../scripts/system-architecture.mjs) in memory to catch stale diagrams.
The second compares the three request layouts with their [generator](../scripts/request-flow.mjs).
The last command checks XML syntax.

After editing a generator, run it with Node.js from the repository root. Run
`node documentation/scripts/check-docs.mjs --refresh-images` to update the image links, then repeat the checks above.

The [workflow](../../.github/workflows/documentation.yml) is disabled. Run the [offline MHRB example](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example).
With that checkout beside the guide, run `node documentation/scripts/trace-answer.mjs ../GeeTestingPlatform`.
The [trace](../ENGINEERING.md#replay-a-failed-answer) exercises the engineering guide’s request and JSON against the
simulated browser. Keep the output in sync with the guide when changing an example.
When updating the test revision, keep the workflow, local guide and example links on the same reviewed commit.
Inspect external links, Mermaid rendering and actual line breaks on GitHub separately. Example viewport widths
are 390, 884 and 1280 CSS pixels for the phone, compact and desktop layouts.

### 5.2 Check package READMEs

Place the public repositories from the [index](../../README.md#repository-index) in the same parent directory,
using their GitHub names. From `GeeTechnicalDocumentation`, run the [offline checker](../scripts/check-readmes.mjs).

```bash
node documentation/scripts/check-readmes.mjs
```

It checks each package title, shared navigation, local verification note and Actions status against this guide.
It follows linked READMEs and checks Markdown targets and headings within and between those checkouts.
A missing checkout or a stale heading fails the check. Correct the link or restore the expected checkout and rerun.

Keep the [repository index](../../README.md#repository-index) alphabetical. Label restricted repositories
and links clearly and give public contributors a runnable example. Document nested packages with their
own diagrams, compatibility rules and build commands under their parent repository. Update the [package inventory](../architecture/packages.json) and the [workflow audit](../scripts/check-actions-pause.sh) together.
Keep historical repositories separate and give each internal package its parent repository. Regenerate the
[architecture diagrams](../scripts/system-architecture.mjs) and run the README checker after an access change.

Every package README needs the shared notes. A title and description alone fail the check.
For repositories marked `none` in the inventory, link to the repository root. They have no README to check.
Run `node --test documentation/test/check-readmes.test.mjs` to test the checker without sibling checkouts.

The checker leaves the bundled web fixture alone. Verify that copy against its upstream revision.
Review pinned historical links, source files, rendered diagrams and external websites separately.

---

[← Standards](../ENGINEERING.md#engineering-standards) &nbsp;·&nbsp; [Review and release →](review-and-release.md)
