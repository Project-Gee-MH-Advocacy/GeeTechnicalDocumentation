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

To request a hearing with BC’s **Mental Health Review Board (MHRB)**, follow the
[Board’s instructions for Form 7](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/).
Opening the form does not submit an application.

<p>
<picture>
  <source media="(max-width: 640px)" srcset="assets/request-mobile.svg">
  <img src="assets/request-flow.svg" width="100%"
       alt="How do I request an MHRB hearing? Gee shows Form 7 locally. A separate AI request requires your approval. If verification fails, the local answer remains available.">
</picture>
</p>

<details>
<summary>How Gee handles this question</summary>

1. **Find the topic.** [Routing Logic](architecture/routing-logic.md) matches the question to the hearing topic
   in the browser. A separate availability check sends no question.
2. **Show the local answer.** The reader sees suggested wording, Form 7 and links to the sources.
   No AI request is needed.
3. **Confirm the selection.** In this example the reader selects the hearing topic, chooses **Answer and next step**
   and leaves the optional tally off. Choosing **Send this question to AI** starts a second attempt.
   The [private Java API](architecture/service-contract.md) validates the intent, topic codes, answer style
   and tally preference. The original wording stays in the tab.
4. **Check the evidence.** The [orchestrator](examples/GeeAgentOrchestrator.md) checks availability, budget
   and time remaining. It uses the MCP adapter to find the relevant editions of Form 7 and section 25 of the
   *Mental Health Act*. Amazon Bedrock drafts a reply with one to three distinct citations. The
   [fact checker](examples/GeeFactCheckerOracle.md) verifies claims, numbers and citations against the passages.
5. **Show the result.** The browser displays a supported answer and its sources only while the request is current.
   If verification fails or the service is unavailable, the reader keeps the local answer and **Find an advocate**.
   After cancellation, interruption or timeout, the browser discards late replies and never resends automatically.

</details>

<details>
<summary>How do we count requests that never finish?</summary>

Record a start before validation. Count only the first outcome the browser observes, including cancellation.
If the tab closes before a result arrives, the start still counts. The outcome stays unknown.

| Reader action or event                  | Starts | Observed outcomes                 |
| --------------------------------------- | ------ | --------------------------------- |
| Keep the local answer                   | 1      | One ready                         |
| Request and receive a verified reply    | 2      | Two ready                         |
| Evidence fails verification             | 2      | One ready, one unavailable        |
| Clear while waiting for AI              | 2      | One ready, one cancelled          |
| The AI request reaches its deadline     | 2      | One ready, one timed out          |
| The connection drops during the request | 2      | One ready, one interrupted        |
| The tab closes before the reply arrives | 2      | One ready, second outcome unknown |

A sudden exit can lose an unsent batch. The [acceptance cases](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts)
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
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts)   | Write and evaluate engineering prompts           | [Prompt](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/package-engineer.md) |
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

Use this short request with the
[package engineer prompt](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/package-engineer.md)
and the relevant package files. Replace the task and write scope for each use.

```text
Package       GeeFrontendWebApplication
Mode          DRAFT
Task          Explain how a source search works and how a contributor can change it safely.
Evidence      Supplied source revision, tests and Project Gee documentation standards.
Acceptance    Include a Mermaid diagram, one example, one failed lookup and an executable check if verified.
Write scope   Response only. Do not edit, commit, push or deploy.
```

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
