<h1 align="center"><img src="assets/project-gee.svg" width="100%" alt="Project Gee"></h1>

<p align="center">
  <strong>Understand your rights. Find&nbsp;an&nbsp;independent&nbsp;advocate.</strong><br>
  <a href="https://projectgee.com/">Project Gee</a> helps people held under&nbsp;B.C.’s&nbsp;<em>Mental&nbsp;Health&nbsp;Act</em>.
</p>

<p align="center">
  <a href="#system-architecture">Architecture</a>&ensp;
  <a href="#request-flow">Request&nbsp;flow</a>&ensp;
  <a href="#run-the-example">Run&nbsp;the&nbsp;example</a>&ensp;
  <a href="#packages">Packages</a>&ensp;
  <a href="#engineering-standards">Standards</a>
</p>

<a name="1-system-architecture"></a>

## System architecture

**The original question stays in the browser.** In the [target design](architecture/system-design.md#11-what-changes-in-the-completed-design),
Ask Gee finds a local answer first. The optional AI service receives only the choices the reader confirms.

<picture>
  <source media="(max-width: 479px)" srcset="assets/system-mobile.svg">
  <source media="(max-width: 1080px)" srcset="assets/system-compact.svg">
  <img src="assets/system-architecture.svg" width="100%"
       alt="Powered by AWS. The browser handles guidance and consent. API Gateway routes pages, AI answers and aggregate metrics to separate functions.">
</picture>

<details>
<summary>What stays in the browser and what reaches AWS?</summary>

| Component | Data and behaviour |
| --- | --- |
| Page renderer | The host and path select a verified S3 bundle. Missing routes return 404. An unusable bundle returns 503. |
| [Routing Logic](architecture/routing-logic.md) | The tab holds the question and search terms. A status check sends neither. |
| Answer service | The reader confirms intent, topic codes, style and tally preference. Only approved public material can support a reply. |
| [Telemetry](examples/GeeAgentTelemetry.md) | The browser batches counts. A failed batch never delays an answer. |
| Readiness | EventBridge checks the service every 30 minutes. DynamoDB stores readiness and budget. |

The companion site has separate access controls. Its private records stay out of the public guide, search
and model context. Engineering prompts stay outside the patient request path.

[Earlier AWS implementation](architecture/system-design.md#1-delivery-architecture) ·
[Web experience](architecture/web-experience.md) · [Sources](architecture/sources-and-search.md) ·
[API contract](architecture/service-contract.md) · [Privacy](architecture/data-boundaries.md)

</details>

<a name="2-sample-request-flow"></a>

## Request flow

For a **Mental Health Review Board (MHRB) hearing**, Ask Gee links to
[Form 7 and the Board’s instructions](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/).
The link appears even when AI is offline. Gee never submits the application.

<picture>
  <source media="(max-width: 479px)" srcset="assets/request-mobile.svg">
  <source media="(max-width: 1080px)" srcset="assets/request-compact.svg">
  <img src="assets/request-flow.svg" width="100%"
       alt="How do I request an MHRB hearing? The browser shows Form 7. After consent, the service checks the selection, retrieves evidence and verifies a draft. The browser rejects late replies.">
</picture>

<details>
<summary>Why does <code>POST /gee-answer</code> appear twice?</summary>

On page load, the browser checks availability. This sends no question and starts no attempt.
The reader can edit or dismiss the preview locally. Only **Send this question to AI** sends the
confirmed selection and starts the second attempt.

</details>

<details>
<summary>What each of the nine steps checks</summary>

1. **Route in the tab.** Count `started` before [Routing Logic](architecture/routing-logic.md) runs.
   The question matches the hearing topic. Ambiguous wording can trigger a clarifying question.
2. **Check the local answer.** Verify the prepared wording, actions and source references before rendering.
   The reader sees suggested wording, Form 7 and section 25 of British Columbia’s *Mental Health Act*. The local attempt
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

### Run the example

Use **Node.js 24** in the root of [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/cb03378c2b9bee8b29eb0c411263a1713ef428c9).
The browser tests run offline with a simulated service. They need no package installation or AWS credentials.

```bash
node web/run.cjs
```

**Expect 4 passing test groups and 0 failures.** The [MHRB test](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs)
checks that the Form 7 link appears offline, previewing sends no question and a late reply stays hidden after the reader clears the chat.

<details>
<summary>Start from a fresh checkout</summary>

Run these commands in a new directory with Git and Node.js 24. The checkout matches the revision used by this README’s tests.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform.git &&
cd GeeTestingPlatform &&
git checkout --detach cb03378c2b9bee8b29eb0c411263a1713ef428c9 &&
node web/run.cjs
```

</details>

<details>
<summary>What does GitHub Actions verify?</summary>

The [documentation workflow](.github/workflows/documentation.yml) checks links, headings and all three diagram layouts.
It runs the same browser tests on pushes and pull requests. The tests exercise the browser’s behaviour.
AWS and the proposed telemetry batches need separate verification.

[View test runs](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/actions/workflows/documentation.yml)

</details>

### Outcomes and failure paths

**One question can start two attempts.** If the reader sees Form 7 and the optional AI request times out,
the browser records two starts, one `ready` and one `timed_out`. A late reply changes neither result.

<details>
<summary>How the browser handles failures and cancellations</summary>

The browser counts `started` before routing a question and again before validating a confirmed send.
Only the first observed outcome closes each attempt. If AI is offline at startup, the local answer counts
as `ready` and the second attempt never starts.

| Outcome | What the browser does |
| --- | --- |
| `ready` | Shows local guidance, a clarification or a verified answer with sources. |
| `unavailable` | Withholds a failed or unsupported reply. Keeps local guidance and **Find an advocate**. |
| `timed_out` | Keeps local help, ignores late replies and never resends automatically. |
| `cancelled` | Aborts pending work where possible. A cleared conversation stays cleared. |
| `interrupted` | Stops on connection loss or session expiry without an automatic retry. |
| Unknown | Keeps only the start if the tab closes before an outcome is observed. |

The [acceptance cases](quality/acceptance-cases.md#5-unavailable-ai-and-malformed-replies) cover duplicate citations,
a deadline and a cleared conversation. The offline fixture uses numeric reports.

</details>

<details>
<summary>Trace counts, latency and errors to CloudWatch</summary>

- **Browser** — Count starts and first outcomes in memory. Exclude edits, status checks, duplicate clicks and internal retries.
- **`POST /answer-metrics`** — API Gateway routes aggregate batches to the telemetry function. A lost batch cannot trigger another answer request.
- **CloudWatch** — Compare validated totals with service latency and errors. A successful API call cannot prove that the browser displayed an answer.

Exclude text, topic codes, source IDs, URLs, timestamps and visitor identifiers from batches.
Keep page views, synthetic checks and optional usage tallies separate. An abrupt exit can lose an unsent batch.

[Telemetry contract](examples/GeeAgentTelemetry.md) · [Unfinished attempts](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts)

</details>

<a name="3-work-in-a-gee-package"></a>

## Packages

| Area | Start here |
| --- | --- |
| Browser | [Web app](examples/GeeFrontendWebApplication.md) · [Routing](examples/GeeHorizontalPromptAndRouting.md) · [Privacy](examples/GeePrivacySafeguards.md) |
| Answers | [Orchestrator](examples/GeeAgentOrchestrator.md) · [Source lookup](examples/GeeAgentMCP.md) · [Fact checker](examples/GeeFactCheckerOracle.md) |
| Services | [Private API](architecture/service-contract.md) · [AWS CDK](examples/GeeAwsInfrastructureCDK.md) · [Telemetry](examples/GeeAgentTelemetry.md) |
| Contributors | [Tests](examples/GeeTestingPlatform.md) · [Prompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee) · [Documentation](standards/documentation.md) |

<details>
<summary>All 12 repositories and their responsibilities</summary>

- [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP) — Look up approved public sources. [Guide](examples/GeeAgentMCP.md)
- [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator) — Coordinate requests, deadlines and fallback. [Guide](examples/GeeAgentOrchestrator.md)
- [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry) — Count attempts and observed outcomes. [Guide](examples/GeeAgentTelemetry.md)
- [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK) — Define AWS infrastructure in TypeScript. [Guide](examples/GeeAwsInfrastructureCDK.md)
- [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle) — Check claims, citations and conflicting evidence. [Guide](examples/GeeFactCheckerOracle.md)
- [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication) — Render the guide and search locally. [Guide](examples/GeeFrontendWebApplication.md)
- [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) — Define shared prompts and Routing Logic. [Guide](examples/GeeHorizontalPromptAndRouting.md)
- [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) — Version Ask Gee and engineering prompts. [Catalogue](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee)
- [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards) — Control what readers share and clear. [Guide](examples/GeePrivacySafeguards.md)
- [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) **(Private)** — Run the Java API and protected operations. [Contract](architecture/service-contract.md)
- [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation) — Document the system and its standards. [Standards](standards/engineering.md)
- [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform) — Run synthetic checks and record results. [Guide](examples/GeeTestingPlatform.md)

</details>

<a name="4-engineering-standards"></a>

## Engineering standards

- [Technology](standards/technology.md) — Use native browser features, Java services, TypeScript for AWS CDK and Bash for automation.
- [Code](standards/engineering.md) — Define the contract, handle failures explicitly and test the boundaries.
- [Documentation](standards/documentation.md) — Include a diagram, a worked example and a way to verify it.
- [Review and release](standards/review-and-release.md) — Record [test evidence](quality/acceptance-cases.md) and explain how to recover if the change fails.

<details>
<summary>Start a package or review a change</summary>

Use `Gee` followed by a descriptive name in PascalCase. New repositories are public unless designated private.
Review every file and its history before publication.

Start with the [README template](templates/package-readme.md) and
[frontend example](examples/GeeFrontendWebApplication.md). Use a [decision record](templates/decision-record.md)
for a design choice, a [runbook](templates/runbook.md) for recovery and the
[review template](.github/pull_request_template.md) for evidence.

Pair the [package engineer prompt](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/package-engineer.md)
with the [frontend search work order](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/work-orders/frontend-source-search.txt).
Replace the package, task and write scope to match your change. Supply only the relevant, reviewed package files.

</details>

<details>
<summary>Preview and check the documentation locally</summary>

Read the guides on GitHub or use a Markdown viewer with Mermaid support. To work locally, clone the repository
with Git. Use Node.js 24 for the checks and `xmllint` for SVG syntax.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation.git
cd GeeTechnicalDocumentation
node scripts/check-docs.mjs
node scripts/request-flow.mjs --check
xmllint --nonet --noout assets/*.svg
```

The checks validate local references and headings, diagram labels and all three request layouts.
Edit [the shared request flow](scripts/request-flow.mjs), then run `node scripts/request-flow.mjs` to regenerate all three SVGs.
Preview the rendered README at desktop, compact and phone widths and check the text alternatives.
The architecture SVGs embed the [AWS mark](assets/hosted-on-aws.svg) so it remains visible in standalone views.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.

</details>

---

[Report a documentation issue](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/issues/new) · Use synthetic examples only.
