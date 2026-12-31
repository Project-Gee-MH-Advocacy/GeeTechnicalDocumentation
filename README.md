# GeeTechnicalDocumentation

**Project Gee · System architecture and engineering standards**

[Project Gee](https://projectgee.com/) helps involuntary patients in British Columbia understand their rights,
find an independent advocate and choose words they can show someone. This repository explains what happens
between a person opening the guide and seeing an answer, which data leaves their device and how to verify a change.

[System design](architecture/system-design.md) · [Routing Logic](architecture/routing-logic.md) ·
[Engineering standards](standards/engineering.md) · [README template](templates/package-readme.md) ·
[Engineering prompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts)

## 1. System architecture

**Target architecture.** The browser handles reading, search and prepared responses locally after the page loads.
A visitor can choose to send a reviewed selection for an additional answer. The Java services and new package
boundaries below are the engineering target. [Reference implementation](architecture/system-design.md) describes
the earlier AWS delivery path and where the new design differs.

```mermaid
flowchart TD
    accTitle: Project Gee target architecture
    accDescr: Local guidance remains available if an optional checked answer cannot be produced.
    V["Visitor"] --> B["Native web application"]
    B -->|Read and search| C["Public guide and sources"]
    B -->|Ask Gee| R["Routing Logic"]
    R -->|Local match| A["Prepared help"]
    R -->|Optional AI| P["Privacy review"]
    P -->|Send approved choices| J["Private Java backend"]
    J --> O["Agent orchestrator"]
    O -->|Approved ID| S["MCP source lookup"]
    S -->|Metadata| E["Resolve passage and edition"]
    E -->|Reviewed material| M["Amazon Bedrock"]
    E -->|Evidence| F["Fact checker"]
    M -->|Draft| F
    F -->|Checked result or refusal| U["Browser checks active request"]
    O -->|Service unavailable| U
    U -->|Accepted| D["Answer with citations"]
    U -->|Rejected or unavailable| H["Fallback and advocacy"]
    U -.->|Completed outcomes only| T["Aggregate telemetry"]
```

**How to read the diagram.** The site delivers a versioned bundle. Once loaded, the browser can find a
source, select prepared wording or show a single sentence without sending the typed question. An availability
probe carries no question. If the visitor chooses AI, the browser sends reviewed choices and a count preference.
Even these choices can reveal sensitive interests. The answer service and browser check the reply before display.
MCP means Model Context Protocol. The orchestrator uses source metadata to locate the reviewed passage and edition.
It supplies that evidence to both generation and checking. Results return through the Java service to the browser.
Only the browser knows whether a reply is still current. It discards cancelled work without counting an outcome.

**A separate boundary protects private work.** The companion site has its own entry and access controls.
No private records feed the public guide, search index or question preview by design. The public engineering
prompts in GitHub guide contributors. Patient conversations use separate instructions.

**Delivery and verification.** TypeScript AWS CDK defines the target infrastructure. Bash coordinates builds and
checks. The testing platform exercises synthetic scenarios before release. A telemetry failure must never prevent
a visitor from reading an answer.

## 2. Follow a feature

| If you are working on…    | Start here                                               | Question to answer                                   |
| ------------------------- | -------------------------------------------------------- | ---------------------------------------------------- |
| Components and deployment | [System design](architecture/system-design.md)           | What changes together, and what can fail separately? |
| Pages and navigation      | [Web experience](architecture/web-experience.md)         | What survives navigation, refresh or a deep link?    |
| Question handling         | [Routing Logic](architecture/routing-logic.md)           | How does Gee handle ambiguity and follow-ups?        |
| Client and service        | [Service contract](architecture/service-contract.md)     | What happens when a cancelled question completes?    |
| AI and personal data      | [Data boundaries](architecture/data-boundaries.md)       | What leaves the browser, when and why?               |
| Knowledge base            | [Sources and search](architecture/sources-and-search.md) | Which edition, tags and citation apply?              |
| Verification              | [Acceptance cases](quality/acceptance-cases.md)          | What result would disprove a change?                 |

**First walkthrough.** Start with [Sources](https://projectgee.com/rights/data-sources) and search for `Form 7.`
Trace that example through [search normalization](architecture/sources-and-search.md), then compare a failed
lookup with an empty result. Neither case should silently copy the search text into chat. A local preview
might differ from the public site. Record which build you used.

## 3. Work in a Gee package

Open a package below for a worked README or its public contract. These are design documents. Publishing a design
does not mean its package is deployed. Browse the [GitHub account](https://github.com/Project-Gee-MH-Advocacy)
for available repositories.

| Package                                                                                                 | Design responsibility                           |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| [GeeFrontendWebApplication](examples/GeeFrontendWebApplication.md)                                      | Native web interface and local search           |
| [GeeHorizontalPromptAndRouting](examples/GeeHorizontalPromptAndRouting.md)                              | Shared interaction patterns and Routing Logic   |
| [GeePrivacySafeguards](examples/GeePrivacySafeguards.md)                                                | Review, data minimization and clearing          |
| [GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md)                                                | Request lifetime and fallback                   |
| [GeeAgentMCP](examples/GeeAgentMCP.md)                                                                  | Approved public source lookup                   |
| [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md)                                                | Claims, qualifications and conflicting evidence |
| [GeeAgentTelemetry](examples/GeeAgentTelemetry.md)                                                      | Aggregate outcomes and coverage                 |
| [GeeTestingPlatform](examples/GeeTestingPlatform.md)                                                    | Synthetic checks and test evidence              |
| [GeeAwsInfrastructureCDK](examples/GeeAwsInfrastructureCDK.md)                                          | TypeScript AWS infrastructure                   |
| [Private Java backend](architecture/service-contract.md)                                                | Validation and protected operations             |
| [GeeTechnicalDocumentation](README.md)                                                                  | Architecture and engineering standards          |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) | Engineering prompts and evaluation              |

Use `Gee` followed by descriptive PascalCase. Public is the default for new Project Gee repositories.
Keep the backend and explicitly private work private. Review the complete publication set before sharing.
A public repository name never authorizes copying sensitive data, production instructions or existing history.

1. Start with the [technology choices](standards/technology.md), then read the
   [coding standards](standards/engineering.md) and [documentation standards](standards/documentation.md).
2. Adapt the [package README](templates/package-readme.md). See the
   [worked frontend example](examples/GeeFrontendWebApplication.md) for a full walkthrough.
3. Record a material technical choice in a [decision record](templates/decision-record.md).
   Capture repeatable operational steps in a [runbook](templates/runbook.md) at the right visibility.
4. Use the [review and release criteria](standards/review-and-release.md) and
   [change review template](.github/pull_request_template.md) to show what was checked.

### 3.1 Use the engineering prompt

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

## 4. Maintain this repository

Read it on GitHub or open `README.md` in a Markdown viewer with Mermaid support. There is no application service,
cloud account or installation step. For a local copy, run the following with Git installed.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation.git
cd GeeTechnicalDocumentation
git ls-files '*.md'
```

The listing should include this README, architecture guides, standards, templates and examples. If a diagram appears
as source text, use GitHub's rendered Markdown view. Each diagram also has a text explanation.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.
Report public documentation errors through this repository's issues using synthetic examples only.
