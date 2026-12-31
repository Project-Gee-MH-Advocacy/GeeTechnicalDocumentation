# Documentation standards

A good package README lets a new contributor explain the system, reproduce a result and make a safe change.
A good runbook lets an operator diagnose a problem without interviewing the author. Review both by doing the work.

## 1. The package README

**DOC-01.** Every first-party package needs a descriptive root `README.md` with at least one meaningful
system diagram or flow diagram. Start with the [template](../templates/package-readme.md). Use Mermaid by default.
For a diagram that needs different layouts on small screens, keep editable SVGs alongside the README.
Give both layouts the same meaning, a concise text alternative and an adjacent explanation.
For an empty repository, keep a clearly labelled proposal until the first authorized documentation change.
Never infer a working service from a repository name.

| Reader question                  | Required evidence                                                                |
| -------------------------------- | -------------------------------------------------------------------------------- |
| What can I accomplish?           | Named consumer, problem, result, ownership, non-goals and maturity               |
| Where does this fit?             | Diagram, text equivalent, upstream inputs, downstream effects and trust boundary |
| How do I see it work?            | Prerequisites, working directory, real commands, expected result and cleanup     |
| What can I rely on?              | Interface, types, units, defaults, side effects, errors and compatibility        |
| Where do I change one behaviour? | Worked example from source of truth to result with a regression check            |
| What happens to private data?    | Fields, purpose, destination, retention, consent and prohibited logging          |
| What if it fails?                | Recognizable symptom, safe diagnosis, failure state, recovery and verification   |
| How do I know this is current?   | Revision or status, applicable evidence, owner or issue route and review trigger |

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

Label target designs and distinguish them from observed implementations. Every arrow should agree with the
adjacent prose and at least one interface, decision or test. Explain the diagram in plain text, including the
failure case. Check the rendered result in GitHub at narrow and wide widths. See
[GitHub diagram syntax](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams).

## 3. Write precise instructions

**DOC-03.** Use active verbs, Canadian English and the labels people see in the product.
Use **Routing Logic** consistently. Distinguish between opening, filling out, sending and receiving confirmation.
Avoid implying an action took place when only instructions appeared.

**Weak** — The system handles bad requests gracefully.

**Actionable** — When the source catalogue cannot load, show an unavailable message and a retry action.
Keep the advocacy link visible. Check that the page does not claim there were zero matches.

Define acronyms on first use. Write one unnumbered title, then numbered headings such as `## 1. Setup`
and `### 1.1 Requirements`. Aim for 128 characters per prose line. Keep a blank line after headings and before lists.
Pad table columns to the longest cell and preserve alignment. Never wrap a literal command, link destination,
citation, official form number or source identifier just to fit a width.

## 4. Keep claims traceable

**DOC-04.** Use a relative link for another file in the same package. Use a stable source and edition for factual
guidance. Document important conditions alongside the claim. Cite the reviewed revision for a test result.
Keep private evidence in its authorized location. A public document should explain the behaviour with synthetic inputs.

Separate observed results from requirements, proposals and unknowns. Say precisely whether a check was local,
mocked, browser-based or live. A simulated API response proves only what the consumer does with that response.
Do not describe a local preview as a deployment.

## 5. Keep code and documentation in step

**DOC-05.** Change the README, diagram, examples and tests alongside any changed public contract.
Record long-lived choices in a [decision record](../templates/decision-record.md).
Use a [runbook](../templates/runbook.md) for time-sensitive recovery steps. Link to a single authoritative definition
instead of maintaining copies that can disagree.

Before accepting the change, have someone follow the quickstart without verbal help. Confirm commands, links,
diagram labels, examples and cleanup. Ask the reviewer to locate the first diagnostic check for a failed request.
If they need the author to explain a missing step, improve the document.
