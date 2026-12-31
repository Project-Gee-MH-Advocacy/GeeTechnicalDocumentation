# Project Gee

[Project Gee](https://projectgee.com/) helps people held under British Columbia’s *Mental Health Act*
understand their rights and find an independent advocate.

[Architecture](#1-system-architecture) · [MHRB hearing example](#2-sample-request-flow) ·
[Packages](#3-work-in-a-gee-package) · [Standards](#4-engineering-standards)

## 1. System architecture

<p>
<picture>
  <source media="(max-width: 640px)" srcset="assets/system-mobile.svg">
  <img src="assets/system-architecture.svg" width="100%"
       alt="Powered by AWS. The browser handles guidance. API Gateway separates pages, AI answers and metrics.">
</picture>
</p>

**The original question stays in the browser.** In the [completed design](architecture/system-design.md),
search and prepared answers run locally. Readers choose which topics to share for an optional AI answer.

<details>
<summary>What crosses each boundary?</summary>

Compare the [earlier AWS implementation](architecture/system-design.md#1-delivery-architecture) with the
[completed architecture](architecture/system-design.md#11-what-changes-in-the-completed-design).

| Path                                     | Input                                                     | What happens                                                                                                                              |
| ---------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Public page                              | Host and route                                            | The renderer verifies a pinned S3 bundle. A missing route returns 404. An unusable bundle returns 503.                                    |
| Local guidance                           | Question in tab memory                                    | [Routing Logic](architecture/routing-logic.md) selects prepared help or asks for clarification. Search terms stay in the tab.             |
| Availability                             | Status check without a question                           | The local guide remains available if the model is offline.                                                                                |
| Optional answer                          | Confirmed intent, topic codes, style and count preference | The orchestrator looks up approved sources through the Model Context Protocol (MCP) adapter. The fact checker rejects unsupported claims. |
| [Metrics](examples/GeeAgentTelemetry.md) | Batches of approved counts                                | CloudWatch receives totals without text, topic codes or visitor identifiers. A failed batch never delays an answer.                       |
| Readiness                                | Scheduled test                                            | EventBridge starts a check every 30 minutes. DynamoDB holds readiness and budget state.                                                   |

The companion site has separate access controls. Its private records never supply the public guide, search
or model context. Engineering prompts stay outside the patient request path.

[Web experience](architecture/web-experience.md) · [Sources and search](architecture/sources-and-search.md) ·
[Service contract](architecture/service-contract.md) · [Privacy](architecture/data-boundaries.md)

</details>

## 2. Sample request flow

In the [target design](architecture/system-design.md#11-what-changes-in-the-completed-design), the browser first shows
[Form 7 and the instructions](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/) from BC’s Mental Health Review Board (MHRB).
The reader can stop here or ask for a checked AI reply. Neither action submits a hearing application.

<p>
<picture>
  <source media="(max-width: 640px)" srcset="assets/request-mobile.svg">
  <img src="assets/request-flow.svg" width="100%"
       alt="How do I request an MHRB hearing? Gee shows Form 7 locally. After consent, the service validates choices, retrieves evidence and checks the draft. The browser rejects stale replies and batches counts separately.">
</picture>
</p>

**Why does `POST /gee-answer` appear twice?** On an eligible host, the first call checks availability at startup
without a question. The reader can submit the question, inspect sources and edit the preview locally.
The answer request uses the same route only after the reader confirms **Send this question to AI**.

<details>
<summary>Follow the data through all nine steps</summary>

1. **Route in the tab.** Count `started` before [Routing Logic](architecture/routing-logic.md) runs.
   The request matches review hearings. An ambiguous question can produce a clarification instead.
2. **Check the local answer.** Verify the prepared wording, actions and source references before rendering.
   The reader sees suggested wording, Form 7 and section 25 of the *Mental Health Act*. The local attempt
   ends as `ready`. If AI is unavailable, the prepared answer still works and Send stays hidden.
3. **Preview the selection.** The preview reads “How can someone ask for review hearings in B.C.?”
   The reader keeps **Answer and next step** and leaves the optional tally off. Editing a topic updates the
   preview. Dismissing it ends this path without an answer request.
4. **Confirm and validate.** Send starts a second attempt. API Gateway routes the selection to the
   [Java service](architecture/service-contract.md). Validate the intent, 1–8 distinct approved topic codes,
   style and tally preference independently. If the catalogue now maps the selection differently, stop and
   require another preview. The original wording stays in the tab.
5. **Check readiness and budget.** The [orchestrator](examples/GeeAgentOrchestrator.md) checks DynamoDB
   again at request time. Readiness or budget can change after the startup check. If either check fails,
   stop before generation. One deadline covers the whole request.
6. **Resolve evidence.** For up to seven approved sources, the [MCP adapter](examples/GeeAgentMCP.md)
   returns metadata one ID at a time. The orchestrator matches the exact reviewed passage and edition.
   A link to Form 7 or section 25 alone cannot establish support for a claim.
7. **Draft from the matched passages.** Amazon Bedrock receives the general question and approved evidence.
   The tally preference stays out of generation and verification.
8. **Check the candidate.** Require 1–3 distinct, relevant citations. Reject unsupported numbers and missing
   qualifications. The [fact checker](examples/GeeFactCheckerOracle.md) independently compares claims with
   the original passages. Failed checks withhold the draft.
9. **Check the active view.** Verify the current selection, reply structure and supporting passages before
   displaying an answer and its sources. On failure, keep the prepared answer and **Find an advocate**.
   A cleared request stays cleared even if a verified reply arrives later.

</details>

### Outcomes and failure paths

| Event | What the reader sees | Browser outcome |
| --- | --- | --- |
| AI is offline before Send | Form 7 and the local answer remain available. | Local `ready` only |
| A confirmed reply passes all checks | The answer and its supporting sources appear. | `ready` |
| Validation, service or evidence checks fail | Gee withholds the draft and offers local help and **Find an advocate**. | `unavailable` |
| The deadline expires | Local guidance remains. Gee ignores a late reply and never resends automatically. | `timed_out` |
| The reader clears a pending request | The conversation stays cleared even if the service finishes. | `cancelled` |
| A connection loss or session expiry stops the request | The attempt ends without an automatic retry. | `interrupted` |
| The tab closes without an observed result | The outcome remains unknown. | Start only |

### What to measure

The browser counts `started` before local routing and again before validating a confirmed send.
Only the first observed outcome closes each attempt. **A local answer followed by an AI timeout gives two
starts, one ready and one timeout.** A later service success cannot change those counts.

<details>
<summary>Trace counts, latency and errors to CloudWatch</summary>

| Where | What to record | What to check |
| --- | --- | --- |
| Browser memory | [Starts and first outcomes](examples/GeeAgentTelemetry.md) | Exclude edits, availability checks, duplicate clicks and retries. |
| `POST /answer-metrics` | Batches of approved totals | API Gateway routes them to the telemetry function. Failed delivery never blocks an answer or repeats a request. |
| CloudWatch | Validated counts and separate service latency and error metrics | Compare service failures and slow responses with browser timeouts. A successful API call cannot prove the browser displayed an answer. |

Exclude question text, topics, source IDs, timestamps, URLs and visitor identifiers from counter batches.
Keep page views, synthetic checks and optional usage tallies separate. An abrupt exit can lose an unsent batch.
See the [unfinished-attempt cases](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts).

</details>

<details>
<summary>Run the MHRB regression locally or in GitHub Actions</summary>

From the root of [GeeTestingPlatform at cb03378c](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/cb03378c2b9bee8b29eb0c411263a1713ef428c9),
run the four offline web test groups with Node.js 24. They use in-memory fixtures and require no AWS credentials.

```bash
node web/run.cjs
```

The [consent test](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs)
asks “How do I request an MHRB hearing?” and checks that the local answer links to Form 7, even offline.
It also checks the privacy response when a fictional identifier accompanies the question.
The preview starts closed. Only Send adds an answer request. The accepted reply links to section 25.

Repeat with duplicate citations, a timeout or a cleared conversation. The
[failure cases](quality/acceptance-cases.md#5-unavailable-ai-and-malformed-replies)
check that an unsupported or late reply cannot appear. The [documentation workflow](.github/workflows/documentation.yml)
runs the pinned fixture on pushes and pull requests. It uses a simulated service and numeric reports.
The target AWS services and telemetry batches need separate verification.

</details>

## 3. Work in a Gee package

| Repository                                                                                                | Responsibility                                   | Reference                                                                                                               |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP)                                     | Look up approved public sources                  | [Guide](examples/GeeAgentMCP.md)                                                                                        |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator)                   | Coordinate requests, deadlines and fallback      | [Guide](examples/GeeAgentOrchestrator.md)                                                                               |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry)                         | Count attempts and observed outcomes             | [Guide](examples/GeeAgentTelemetry.md)                                                                                  |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK)             | Define AWS infrastructure in TypeScript          | [Guide](examples/GeeAwsInfrastructureCDK.md)                                                                            |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle)                   | Check claims, citations and conflicting evidence | [Guide](examples/GeeFactCheckerOracle.md)                                                                               |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication)         | Render the guide and search locally              | [Guide](examples/GeeFrontendWebApplication.md)                                                                          |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) | Define shared prompts and Routing Logic          | [Guide](examples/GeeHorizontalPromptAndRouting.md)                                                                      |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts)   | Version Ask Gee and engineering prompts          | [Catalogue](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee)                          |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards)                   | Control what readers share and clear             | [Guide](examples/GeePrivacySafeguards.md)                                                                               |
| [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) **(Private)**           | Run the Java API and protected operations        | [Contract](architecture/service-contract.md)                                                                            |
| [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation)         | Document the system and its standards            | [Standards](standards/engineering.md)                                                                                   |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform)                       | Run synthetic checks and record results          | [Guide](examples/GeeTestingPlatform.md)                                                                                 |

## 4. Engineering standards

Use `Gee` followed by a descriptive name in PascalCase. New repositories are public unless designated private.
Review every file and its history before publication.

- [Technology](standards/technology.md) — Prefer native browser features. Use Java for services, TypeScript for AWS CDK
  and Bash for automation.
- [Code](standards/engineering.md) — Define the contract, handle failures explicitly and test the boundaries.
- [Documentation](standards/documentation.md) — Give every package a README with a diagram, a worked example
  and a way to verify it.
- [Review and release](standards/review-and-release.md) — Record [test evidence](quality/acceptance-cases.md)
  and explain how to recover if the change fails.

<details>
<summary>Draft a package README or review a change</summary>

Start with the [README template](templates/package-readme.md) and
[frontend example](examples/GeeFrontendWebApplication.md). Use a [decision record](templates/decision-record.md)
for a design choice, a [runbook](templates/runbook.md) for recovery and the
[review template](.github/pull_request_template.md) for evidence.

Pair the [package engineer prompt](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/package-engineer.md)
with the [frontend search work order](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/work-orders/frontend-source-search.txt).
Replace the package, task and write scope to match your change. Supply only the relevant, reviewed package files.

</details>

<details>
<summary>Preview the documentation or report a correction</summary>

Read the guides on GitHub or use a Markdown viewer with Mermaid support. To work locally, clone the repository
with Git. Use Node.js 24 for the checks and `xmllint` for SVG syntax.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation.git
cd GeeTechnicalDocumentation
node scripts/check-docs.mjs
node scripts/request-flow.mjs --check
xmllint --nonet --noout assets/*.svg
```

The checks validate local references and headings, diagram labels and the two generated request layouts.
Edit [the shared request flow](scripts/request-flow.mjs), then run `node scripts/request-flow.mjs` to regenerate both SVGs.
Preview the rendered README at desktop and phone widths and check the text alternatives.
The architecture SVGs embed the [AWS mark](assets/hosted-on-aws.svg) so it remains visible in standalone views.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.
Report public documentation errors through this repository's issues using synthetic examples only.

</details>
