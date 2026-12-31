<a href="architecture/system-design.md#1-delivery-architecture">
  <img align="right" width="156" src="assets/hosted-on-aws.svg" alt="Hosted on AWS">
</a>

# Project Gee

Engineering guide for [projectgee.com](https://projectgee.com/), where involuntary patients in British Columbia
can learn about their rights and find an independent advocate.

## 1. System architecture

<picture>
  <source media="(max-width: 640px)" srcset="assets/system-mobile.svg">
  <img src="assets/system-architecture.svg" width="100%"
       alt="Ask Gee routes questions locally or, with approval, to a checked AI answer. Every attempt emits metrics.">
</picture>

**Target design.** [Routing Logic](architecture/routing-logic.md) runs in the browser. Only an explicit **Send**
shares reviewed choices with the private Java service. If an answer fails its checks, the guide stays available.

[Metrics](examples/GeeAgentTelemetry.md) start at submission, even if the attempt never finishes.
Counts exclude question text, topics and identifiers.

<details>
<summary>How Gee verifies an optional answer</summary>

```mermaid
flowchart TD
    accTitle: Checking a proposed answer
    accDescr: The generator and checker use the same reviewed passage. The browser ignores obsolete replies.
    P["Reviewed passage"] --> B["Amazon Bedrock"]
    P --> F["Fact checker"]
    B -->|Draft| F
    F -->|Verdict| C["Browser checks current request"]
    C -->|Supported| D["Cited answer"]
    C -->|Unverified| H["Fallback"]
    C -->|Obsolete| X["Discard reply"]
```

The [orchestrator](examples/GeeAgentOrchestrator.md) resolves an approved source to its exact passage and edition.
The checker compares each claim with that evidence. The browser ignores late results, including a fallback
for a cancelled request. See [system design](architecture/system-design.md) for delivery on AWS and proposed changes.

</details>

## 2. Follow a feature

[System design](architecture/system-design.md) · [Web experience](architecture/web-experience.md) ·
[Sources and search](architecture/sources-and-search.md) · [Service contract](architecture/service-contract.md) ·
[Privacy](architecture/data-boundaries.md) · [Acceptance cases](quality/acceptance-cases.md)

## 3. Work in a Gee package

These guides describe package responsibilities and proposed interfaces. See
[GitHub](https://github.com/Project-Gee-MH-Advocacy) for available repositories.

| Package                                                                                                 | Responsibility                                                        |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [GeeAgentMCP](examples/GeeAgentMCP.md)                                                                  | Approved public source lookup                                         |
| [GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md)                                                | Request lifetime and fallback                                         |
| [GeeAgentTelemetry](examples/GeeAgentTelemetry.md)                                                      | Attempt metrics and coverage                                          |
| [GeeAwsInfrastructureCDK](examples/GeeAwsInfrastructureCDK.md)                                          | TypeScript AWS infrastructure                                         |
| [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md)                                                | Claims, qualifications and conflicting evidence                       |
| [GeeFrontendWebApplication](examples/GeeFrontendWebApplication.md)                                      | Native web interface and local search                                 |
| [GeeHorizontalPromptAndRouting](examples/GeeHorizontalPromptAndRouting.md)                              | Shared interaction patterns and Routing Logic                         |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) | Engineering prompts and evaluation                                    |
| [GeePrivacySafeguards](examples/GeePrivacySafeguards.md)                                                | Review, data minimization and clearing                                |
| [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) **(Private)**         | [Java API and protected operations](architecture/service-contract.md) |
| [GeeTechnicalDocumentation](README.md)                                                                  | Architecture and engineering standards                                |
| [GeeTestingPlatform](examples/GeeTestingPlatform.md)                                                    | Synthetic checks and test evidence                                    |

Use `Gee` followed by descriptive PascalCase. Repositories are public by default. Keep the backend and other
explicitly private work private. Check every file and its history before publication.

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
Check the wide and mobile system diagrams together.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.
Report public documentation errors through this repository's issues using synthetic examples only.

</details>
