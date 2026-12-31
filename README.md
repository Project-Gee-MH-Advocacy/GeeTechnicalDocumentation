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

**“How do I ask for a review hearing in BC?”** Ask Gee answers in the browser and links to the
[Mental Health Review Board (MHRB) instructions for Form 7](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/).
Opening the instructions or asking Gee for an answer does not file a hearing application.

The diagram follows the [target design](architecture/system-design.md#11-what-changes-in-the-completed-design).
The [browser test](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/033fbad5d9b549ff981143fe8c95f69d706fddfc/web/consent.cjs#L96-L109)
uses this exact question and a simulated service.

<p>
<picture>
  <source media="(max-width: 640px)" srcset="assets/request-mobile.svg">
  <img src="assets/request-flow.svg" width="100%"
       alt="MHRB hearing. The browser prepares Form 7 guidance locally. Send starts a separate request. The browser checks the reply, keeps local help on failure and discards late results.">
</picture>
</p>

**Why does `POST /gee-answer` appear twice?** On an eligible host, the first call checks availability at startup
without a question. The reader can submit the question, inspect sources and edit the preview locally.
The second call happens only after **Send this question to AI**.

<details>
<summary>Follow the data through all nine steps</summary>

1. **Route in the tab.** Count `started` before [Routing Logic](architecture/routing-logic.md) runs.
   The request matches review hearings. An ambiguous question can produce a clarification instead.
2. **Check the local answer.** Verify the prepared wording, actions and source references before rendering.
   The reader sees suggested wording, Form 7 and section 25 of the *Mental Health Act*. The local attempt
   ends as `ready`. If the availability check failed, the prepared answer still works and Send stays hidden.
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

<details>
<summary>Reproduce the browser behaviour and three failure cases</summary>

From the root of [GeeTestingPlatform at 033fbad5](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/033fbad5d9b549ff981143fe8c95f69d706fddfc),
run the four browser suites with Node.js 24. They use in-memory fixtures and require no AWS credentials.

```bash
node web/run.cjs
```

The consent suite checks that the preview starts closed and only Send adds an answer request.
The accepted reply links to section 25. The [failure cases](quality/acceptance-cases.md#5-unavailable-ai-and-malformed-replies)
exercise the browser’s fallback behaviour.

| Simulated event                    | Expected browser behaviour                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| Offline at startup                 | Show prepared guidance without the Send control.                                         |
| The reply repeats one citation     | Reject the entire reply, including sentence view. Keep local help and the advocacy link. |
| The reader clears before the reply | Abort the pending request. A late success cannot restore the conversation.               |

</details>

<details>
<summary>How do we count requests that never finish?</summary>

Record a start before validation. The first outcome observed by the browser closes the attempt.
If the tab closes before a result arrives, the start still counts and the outcome stays unknown.
Timeouts, interruptions and cancellations never trigger an automatic resend.

| Reader action or event                  | Starts | Observed outcomes                 |
| --------------------------------------- | ------ | --------------------------------- |
| Keep the local answer                   | 1      | One ready                         |
| Request and receive a verified reply    | 2      | Two ready                         |
| Evidence fails verification             | 2      | One ready, one unavailable        |
| Clear while waiting for AI              | 2      | One ready, one cancelled          |
| The AI request reaches its deadline     | 2      | One ready, one timed out          |
| The connection drops during the request | 2      | One ready, one interrupted        |
| The tab closes before the reply arrives | 2      | One ready, second outcome unknown |

[Telemetry](examples/GeeAgentTelemetry.md) batches approved totals through `POST /answer-metrics`.
Exclude text, topics and visitor identifiers. The optional rephrasing tally is separate. A lost batch
can leave the service with fewer observations. Never replay a question to repair a counter.
The [acceptance cases](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts)
distinguish what the browser counts from what the service receives.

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
with Git and list its Markdown files.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation.git
cd GeeTechnicalDocumentation
git ls-files '*.md'
```

The listing should include this README, architecture guides, standards, templates and examples. If a diagram appears
as source text, use GitHub's rendered Markdown view. Each diagram also has a text explanation.
Check both diagrams at desktop and phone widths. Keep their text alternatives and route labels in sync.
The architecture SVGs embed the [AWS mark](assets/hosted-on-aws.svg) so it remains visible in standalone views.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.
Report public documentation errors through this repository's issues using synthetic examples only.

</details>
