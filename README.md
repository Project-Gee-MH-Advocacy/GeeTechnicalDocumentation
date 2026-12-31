# Project Gee <img align="right" width="146" src="assets/hosted-on-aws.svg" alt="Hosted on AWS">

[Project Gee](https://projectgee.com/) helps involuntary patients in British Columbia understand their rights
and find an independent advocate.

## 1. System architecture

Both views show the completed design. [Earlier AWS build](architecture/system-design.md#1-delivery-architecture).

<p>
<picture>
  <source media="(max-width: 640px)" srcset="assets/system-mobile.svg">
  <img src="assets/system-architecture.svg" width="100%"
       alt="Local guidance and three AWS paths for page delivery, verified answers and aggregate metrics.">
</picture>
</p>

The guide works locally after the first load. The private Java backend separates page delivery, optional AI
and [metrics](examples/GeeAgentTelemetry.md) so a failed counter cannot block an answer.

<details>
<summary>What crosses each boundary</summary>

| Path            | Input                                                            | Result and failure behaviour                                                                                                 |
| --------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Public page     | Host and route                                                   | The page function checks a pinned S3 bundle. Distinguish a missing page from an unavailable bundle.                          |
| Local guidance  | Question in tab memory                                           | Routing Logic selects prepared help or asks for clarification. Search terms stay in the tab.                                 |
| Availability    | Status check without a question                                  | An unavailable model leaves the local guide usable.                                                                          |
| Optional answer | Confirmed intent, topic codes, answer style and count preference | The orchestrator obtains reviewed evidence through the Model Context Protocol (MCP) adapter. Unsupported claims stay hidden. |
| Measurements    | Batches of approved counts                                       | CloudWatch receives aggregates. Exclude text, topic codes and visitor identifiers.                                           |
| Readiness       | Scheduled synthetic check                                        | EventBridge invokes the check every 30 minutes. DynamoDB holds readiness and budget state.                                   |

The companion site has separate access controls. Its private records never supply the public guide, search
or model context. The engineering prompts support contributors and stay outside the patient request path.

</details>

## 2. Sample request flow

<p>
<picture>
  <source media="(max-width: 640px)" srcset="assets/request-mobile.svg">
  <img src="assets/request-flow.svg" width="100%"
       alt="Review hearing question from local guidance and optional approval to cited reply, fallback or cancellation.">
</picture>
</p>

A reader can stop at the prepared answer. **Send this question to AI** starts a separate attempt.
The original question stays in the browser. Opening Form 7 does not submit an application.

<details>
<summary>Trace the example and test failure cases</summary>

1. **Ask locally.** “How do I request a review hearing?” selects the hearing topic.
   The reader sees prepared wording, Form 7 and the source links. The availability check carries no question.
2. **Review the selection.** Choose the review hearing topic and the **Answer and next step** style.
   Leave the optional tally off. Only the confirmed choices can proceed.
3. **Check the evidence.** The private service validates the selection. The orchestrator resolves public sources
   such as Form 7 and section 25 to the appropriate editions. Bedrock drafts from the selected excerpts.
   The fact checker examines each claim, number and citation against the original passages.
4. **Return to the reader.** Check that the request is current and the evidence matches. Present the explanation,
   wording to show and source links. An unsupported reply leaves prepared help and **Find an advocate** available.
   Clearing stops the active attempt and prevents any late reply from restoring it.

| Run                                                | Starts    | Observed results                 |
| -------------------------------------------------- | --------- | -------------------------------- |
| Reader keeps the local answer                      | 1         | One ready                        |
| Reader also sends and receives a verified response | 2         | Two ready                        |
| AI evidence fails verification                     | 2         | One ready, one unavailable       |
| Reader clears during the AI request                | 2         | One ready, one cancelled         |
| AI request reaches its deadline                    | 2         | One ready, one timed out         |
| Connection loss stops the AI request               | 2         | One ready, one interrupted       |
| Tab exits before a second result can be observed   | 2 emitted | One ready, second result unknown |

Record the start before validation. The first observed ending wins. A sudden exit can lose an unsent batch.
The [acceptance cases](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts) separate emission from delivery.

</details>

[System design](architecture/system-design.md) · [Routing Logic](architecture/routing-logic.md) ·
[Web experience](architecture/web-experience.md) ·
[Sources and search](architecture/sources-and-search.md) · [Service contract](architecture/service-contract.md) ·
[Privacy](architecture/data-boundaries.md) · [Acceptance cases](quality/acceptance-cases.md)

## 3. Work in a Gee package

Select a package to open its repository. Select a responsibility to read its design guide.

| Package                                                                                                   | Responsibility                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP)                                     | [Approved public source lookup](examples/GeeAgentMCP.md)                                                                                            |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator)                   | [Request lifetime and fallback](examples/GeeAgentOrchestrator.md)                                                                                   |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry)                         | [Attempt metrics and coverage](examples/GeeAgentTelemetry.md)                                                                                       |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK)             | [TypeScript AWS infrastructure](examples/GeeAwsInfrastructureCDK.md)                                                                                |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle)                   | [Claims, qualifications and conflicting evidence](examples/GeeFactCheckerOracle.md)                                                                 |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication)         | [Native web interface and local search](examples/GeeFrontendWebApplication.md)                                                                      |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) | [Shared interaction patterns and Routing Logic](examples/GeeHorizontalPromptAndRouting.md)                                                          |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts)   | [Engineering prompts and evaluation](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/package-engineer.md) |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards)                   | [Review, data minimization and clearing](examples/GeePrivacySafeguards.md)                                                                          |
| [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) **(Private)**           | [Java API and protected operations](architecture/service-contract.md)                                                                               |
| [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation)         | [Architecture and engineering standards](standards/engineering.md)                                                                                  |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform)                       | [Synthetic checks and test evidence](examples/GeeTestingPlatform.md)                                                                                |

Use `Gee` followed by descriptive PascalCase. New repositories are public unless designated private.
Check every file and its history before publication.

[Technology choices](standards/technology.md) · [Coding standards](standards/engineering.md) ·
[Documentation standards](standards/documentation.md) · [Review and release](standards/review-and-release.md)

### 3.1 Use the engineering prompt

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

## 4. Maintain this repository

<details>
<summary>Read locally, verify a change or report a correction</summary>

Read it on GitHub or open `README.md` in a Markdown viewer with Mermaid support. There is no application service,
cloud account or installation step. For a local copy, run the following with Git installed.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation.git
cd GeeTechnicalDocumentation
git ls-files '*.md'
```

The listing should include this README, architecture guides, standards, templates and examples. If a diagram appears
as source text, use GitHub's rendered Markdown view. Each diagram also has a text explanation.
Check both diagrams at desktop and phone widths. Keep their text alternatives and route labels in sync.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.
Report public documentation errors through this repository's issues using synthetic examples only.

</details>
