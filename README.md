<h1 align="center"><img src="documentation/assets/project-gee.svg?v=5e2c090d2402" width="100%" alt="Project Gee · Patient rights in British Columbia"></h1>

**Project Gee helps people held under B.C.’s *Mental Health Act* find out what they can do next.** The [rights guide](https://projectgee.com/rights) brings together plain-language explanations, official forms and a way to reach an independent advocate. Anyone can use it without an account.

The [**Gee operating contract**](GEE-OPERATING-CONTRACT.md) sets the rules for every chat reply. It explains how Gee must protect personal information and respond to urgent requests for help. When answering questions about rights, Gee must cite its sources and say what it can’t verify.

[**Try Gee**](https://projectgee.com/) &nbsp; · &nbsp; [**Contents**](#table-of-contents) &nbsp; · &nbsp; [**Set up locally**](documentation/LOCAL_DEVELOPMENT.md) &nbsp; · &nbsp; [**Verification report**](documentation/architecture/verification.md)

## Table of contents

1. [System Architecture](#system-architecture) — See the AWS services and what connects them.
2. [One question, four outcomes](#one-question-four-outcomes) — What happens when an answer fails a check?
3. [Help us get the next question right](#help-us-get-the-next-question-right) — Pick a first contribution.
4. [Request flows](#request-flows) — Follow a question from the browser to AWS.
5. [Amazon Bedrock and Fact Checker](#amazon-bedrock-and-fact-checker) — See how Gee checks a draft and [what confidence means](#what-confidence-means).
6. [Packages](#packages) — Find the [repository](#repository-index) that owns a change.
7. [Java 21 migration](#java-21-migration) — Compare the last runtime inventory with the Java source.
8. [Engineering deep dive](#engineering-deep-dive) — Inspect the contracts, tests and release checks.

<a name="1-system-architecture"></a>
<a name="what-runs-where"></a>

## System Architecture

<picture>
  <source media="(max-width: 799px)" srcset="documentation/assets/topology-mobile.svg?v=401161fc42a6">
  <img src="documentation/assets/topology-wide.svg?v=da968d2bc052" width="100%" alt="Project Gee. Region: Canada Central (ca-central-1). The patient reads our website and talks to our agent, Gee. They find the knowledge they need to regain their voice. The nurse uploads, amends, or cancels a document in the knowledge base. The nurse reviews and updates Gee’s real answers flagged as low-evidence. The engineer develops and tests the agent and adds website features. They handle end-to-end testing, deployments, and operations. The rights guide works without AI. The Developer &amp; Provider Platform shows public code and checks Production and Gamma. Gamma and Alpha each serve a separate site snapshot. Supporting systems use both regional and global services. One blue chevron means read. Two amber chevrons mean write or update.">
</picture>

[**Full size**](documentation/assets/topology-wide.svg) · [Phone](documentation/assets/topology-mobile.svg) · [Text description](documentation/architecture/aws.md#public-website) · [Stack inventory](documentation/architecture/aws.md#stack-inventory) · [Request flows](#request-flows)

**The involuntary patient** reads our website and talks to our agent, Gee. They find the knowledge they need to regain their voice. The rights guide works without AI. The page renderer loads it from S3. Only the answer route calls the model workers.

**The registered nurse** uploads, amends, or cancels a document in the knowledge base. The nurse also reviews and updates Gee’s real answers [flagged as low-evidence](#what-confidence-means). This review is separate from the automated fact check. Patient conversations stay off the public portal.

**The software engineer** develops and tests the agent. They add website features and handle end-to-end testing, deployments, and operations. The [Developer & Provider Platform](documentation/architecture/aws.md#developer--provider-platform) shows public code, proposed changes and service checks. The [preview sites](documentation/architecture/aws.md#delivery-and-operations) let engineers test pages without changing the live site.

**1 January 2027 · Canada Central.** The [AWS review](documentation/architecture/aws.md) found **21 CloudFormation stacks and 302 stack resources**. Each box groups related services. The two answer revisions have separate workers. The DEV vector index sits outside the public answer path.

<a name="run-the-example"></a>
<a name="replay-a-failed-answer"></a>

## One question, four outcomes

> “How do I get someone to review why I’m being held?”

Someone asking that question might never type *review panel*. Gee should still help them find [Form 7](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/). If a generated explanation fails its evidence checks, the form and the link to an advocate should still be there. [Try breaking the example yourself](documentation/LOCAL_DEVELOPMENT.md#replay-the-evidence-example).

The [offline simulation](documentation/scripts/trace-answer.mjs) asks **“How do I request an MHRB hearing?”** The prepared guide can show Form 7 while the answer service works. Run the same question four times, changing just the reply or when it arrives.

- **What changes** — The answer cites a matching passage
  - **What the reader sees** — The explanation and a link to the source
- **What changes** — Remove the supporting passage
  - **What the reader sees** — The prepared guide, Form 7 and **Find an advocate**
- **What changes** — Repeat a citation
  - **What the reader sees** — The same guide and links, with the draft withheld
- **What changes** — Clear the chat before a valid reply arrives
  - **What the reader sees** — An empty conversation

The prepared guide has its own evidence checks. If those fail, Gee withholds the affected guidance too. [Replay the four cases with Node.js](documentation/LOCAL_DEVELOPMENT.md#replay-the-evidence-example) or [inspect the request and reply](documentation/ENGINEERING.md#decode-the-request-and-inspect-the-evidence).

<a name="reading-our-stats"></a>

**A citation can be accurate and still miss the point.** In our [first review of 100 replies](documentation/quality/acceptance-cases.md#answer-review), all 100 had source support, but only **84** fully answered the question. By build 316, all 100 met both checks on that same set. A new way of asking can still expose a gap.

## Help us get the next question right

“Can someone stay with me?” asks for company. “Why do I have to stay?” asks about detention. Combine them into “Can someone stay with me if I have to stay?” and Gee should ask which question to answer first. [See how Gee distinguishes these questions](documentation/architecture/routing-logic.md#2-decisions-in-context).

**What would someone say instead?** A fictional question and the result you expected are enough to get started. Keep personal stories and patient records out of public issues and pull requests.

- **If you work on…** — Plain language or advocacy
  - **Try this first** — [Suggest a question](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/issues/new) and the official page you’d want someone to find. Point out any wording that gets in the way.
- **If you work on…** — Design and accessibility
  - **Try this first** — Try the [public source catalogue](https://projectgee.com/rights/data-sources) with a keyboard. Can you reach each source and return to the list?
- **If you work on…** — Search and testing
  - **Try this first** — [Add a search case](documentation/LOCAL_DEVELOPMENT.md#add-one-search-case) so “Can a lawyer help with my hearing?” leads to representation before paperwork. You need Git and Node.js 24.
- **If you work on…** — AI and verification
  - **Try this first** — [Give the Fact Checker a misleading draft](documentation/PACKAGES.md#pick-a-change). Leave the citation and a favourable review in place, change one number and check that the verifier catches it.

All four tasks use public material. You can start without AWS credentials. [Find the right package](documentation/PACKAGES.md) · [Prepare a pull request](CONTRIBUTING.md)

## Request flows

**What leaves the browser depends on the question.** [Compare the requests](documentation/architecture/data-boundaries.md) before changing a prompt or a test.

- **Reader action** — Search the loaded guide or Knowledge Base
  - **What the website build can send** — The browser filters locally. Opening a result can request a public page.
- **Reader action** — Ask about rights
  - **What the website build can send** — Codes for the question, topics, style, counting and any follow-up. The reader’s wording stays local. Even a code can be sensitive.
- **Reader action** — Allow everyday chat
  - **What the website build can send** — The screened message and up to three recent chat exchanges can go to Amazon Bedrock. Declining keeps the message local.
- **Reader action** — Enter private details or raise an immediate safety concern
  - **What the website build can send** — Local help. The browser excludes the message from model requests.

**Hosted on AWS.** The [last route inspection](documentation/architecture/aws.md#public-website) found four API integrations.
The answer router selects the revision that matches the page. Numeric reports and public statistics have separate routes.
A failed report leaves the answer visible. A failed model call leaves the prepared guide available.

<picture>
  <source media="(max-width: 499px)" srcset="documentation/assets/site-mobile.svg?v=bc2a110e0596">
  <source media="(max-width: 899px)" srcset="documentation/assets/site-compact.svg?v=7137f377d9bd">
  <img src="documentation/assets/site-architecture.svg?v=16e5ca52c028" width="100%" alt="API Gateway separates page delivery, revision routing, numeric reports and public statistics. Rights requests use codes and two model steps. Consented chat uses text. Health checks run separately.">
</picture>

[**All flow diagrams**](documentation/assets/system-architecture.svg) · [Compact](documentation/assets/system-compact.svg) · [Phone](documentation/assets/system-mobile.svg) · [AWS architecture](#system-architecture) · [AWS icon credits](documentation/assets/ICONS.md)

These flows combine the 31 December 2026 snapshot with [request paths in source](documentation/architecture/verification.md). For current counts, use the [stack inventory](documentation/architecture/aws.md#stack-inventory) and [repository index](#repository-index).

<details>
<summary><strong>Delivery, monitoring, identity and the retired site</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="documentation/assets/operations-mobile.svg?v=9e210a9100ef">
  <source media="(max-width: 899px)" srcset="documentation/assets/operations-compact.svg?v=4acf11637e32">
  <img src="documentation/assets/operations-architecture.svg?v=080d4fe35283" width="100%" alt="Preview APIs use S3 snapshots. Release roles and the production switch are separate. Former hostnames serve a move notice. Cognito supports identity. The model probe and gateway timer are paused.">
</picture>

[Follow the release and monitoring paths](documentation/architecture/aws.md#delivery-and-operations)

</details>

<details>
<summary><strong>Development, media processing, backups and the vector knowledge base</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="documentation/assets/development-mobile.svg?v=4d5ca893e16b">
  <source media="(max-width: 899px)" srcset="documentation/assets/development-compact.svg?v=a3a71dccb8b9">
  <img src="documentation/assets/development-architecture.svg?v=27eb8543e36e" width="100%" alt="Synthetic processing, media queues, Transcribe, the DEV Bedrock knowledge base on S3 Vectors, the model watcher, backups and the synthetic build pipeline.">
</picture>

[See which resources belong to development](documentation/architecture/aws.md#development-systems)

</details>

<details>
<summary><strong>Package map · 31 December 2026 · 11 repositories and 2 internal Java packages</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="documentation/assets/packages-mobile.svg?v=617164e9344f">
  <source media="(max-width: 899px)" srcset="documentation/assets/packages-compact.svg?v=8bc40903432f">
  <img src="documentation/assets/packages-architecture.svg?v=c5168c7d53d6" width="100%" alt="Eleven public repositories and two Java packages inside GeeBackendService. GeeLargeLanguageModelPrompts supplies the browser router and model instructions.">
</picture>

[Find the source](documentation/PACKAGES.md#follow-the-code) · [Trace build dependencies](documentation/PACKAGES.md#build-dependencies)

</details>

<details>
<summary><strong>Other resources found in the AWS account</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="documentation/assets/context-mobile.svg?v=787f4d683ad6">
  <source media="(max-width: 899px)" srcset="documentation/assets/context-compact.svg?v=f9b6d4d1cd7a">
  <img src="documentation/assets/context-architecture.svg?v=03cd9de98a20" width="100%" alt="The AWS inventory also includes default network, Athena, MemoryDB and X-Ray resources outside the reader request.">
</picture>

[Read the audit boundaries](documentation/architecture/aws.md#account-context)

</details>

<a name="2-sample-request-flow"></a>
<a name="request-flow"></a>
<a name="website-and-api"></a>
<a name="page-delivery-and-api-routes"></a>

## Amazon Bedrock and Fact Checker

When a reader asks about rights, **`POST /gee-answer`** can start three steps.

1. **Select evidence.** Build a general question from the topic codes and find relevant passages in the catalogue.
2. **Draft and review.** `gee-find-answer` asks Amazon Bedrock to draft an explanation. The Fact Checker (`gee-fact-check`) asks the same model to compare each claim with the passages. Both calls can make the same mistake.
3. **Check before display.** The service validates the reply. The browser checks the citations, excerpts and active conversation before showing the answer and its sources.

A `status` request checks readiness without generating an answer. Everyday chat uses a separate
[consent and screening path](documentation/architecture/data-boundaries.md#everyday-chat). It has no rights citation grade.
**`POST /answer-metrics`** carries numeric reports separately. **`GET /statistics/summary`** reads public totals.

<a name="reproduce-a-fact-checker-decision"></a>
<a name="decode-the-request-and-inspect-the-evidence"></a>

### What confidence means

Suppose a source says *“The room opens at 10:00 by appointment only.”* A reply that says *“The room opens at 10:00”* gets the time right but leaves out the condition that decides whether the trip is worth making. The [Java verifier](documentation/ENGINEERING.md#reproduce-a-fact-checker-decision) rejects that wording.

The chat heading **Source support** shows the **Fact Checker confidence** grade in the reviewed build. It cannot tell you the probability that a reply is true. [Compare the grades](documentation/ENGINEERING.md#what-confidence-means) or [trace a claim through the checks](documentation/ENGINEERING.md#from-a-topic-code-to-a-checked-answer).

<a name="3-work-in-a-gee-package"></a>

## Packages

The [repository index](#repository-index) lists **17 public repositories** and what each one does. The [package guide](documentation/PACKAGES.md#follow-the-code) shows where to make a change. Check the [build dependencies](documentation/PACKAGES.md#build-dependencies) to see which packages use it.

Anyone can run the [search tests](documentation/LOCAL_DEVELOPMENT.md#preview-the-source-finder). The full source finder build uses two public repositories, **GeeLargeLanguageModelPrompts** and **GeePrivacySafeguards**. It copies only their browser modules.

### Repository index

- **Repository** — [GeeAgentBusinessLogicImpl](https://github.com/Project-Gee-MH-Advocacy/GeeAgentBusinessLogicImpl)
  - **Type** — Java library
  - **What it owns** — Answer drafting and evidence checks
- **Repository** — [GeeAgentFactChecker](https://github.com/Project-Gee-MH-Advocacy/GeeAgentFactChecker)
  - **Type** — Java library
  - **What it owns** — Claims, evidence and verdicts
- **Repository** — [GeeAgentIntegrationTests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentIntegrationTests)
  - **Type** — Integration tests
  - **What it owns** — Offline checks of the answer router, gateway, drafting worker and fact-checking worker using fictional requests
- **Repository** — [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP)
  - **Type** — MCP tool
  - **What it owns** — Metadata for one public ID
- **Repository** — [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator)
  - **Type** — Java library
  - **What it owns** — Shared deadline and cancellation
- **Repository** — [GeeAgentPatientJourneyTests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentPatientJourneyTests)
  - **Type** — End-to-end test suite
  - **What it owns** — Fictional patient journeys through Chromium and the local Java gateway
- **Repository** — [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry)
  - **Type** — Java library
  - **What it owns** — Client and service counts
- **Repository** — [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK)
  - **Type** — Infrastructure
  - **What it owns** — TypeScript CDK for the private Java DEV function
- **Repository** — [GeeBackendService](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService)
  - **Type** — Backend service
  - **What it owns** — Website API and Java DEV packages
- **Repository** — [GeeDeveloperTools](https://github.com/Project-Gee-MH-Advocacy/GeeDeveloperTools)
  - **Type** — Developer portal
  - **What it owns** — Public repository search, recent open pull requests and service checks
- **Repository** — [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication)
  - **Type** — Web app
  - **What it owns** — Four-record source finder
- **Repository** — [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts)
  - **Type** — Prompts
  - **What it owns** — Browser routing, generation prompts and audit prompts
- **Repository** — [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards)
  - **Type** — Browser module
  - **What it owns** — Review tickets and counters
- **Repository** — [GeeRemoteProcedureCallContracts](https://github.com/Project-Gee-MH-Advocacy/GeeRemoteProcedureCallContracts)
  - **Type** — RPC contracts
  - **What it owns** — Reserved for request and reply formats
- **Repository** — [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation)
  - **Type** — Documentation
  - **What it owns** — Architecture and standards
- **Repository** — [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform)
  - **Type** — Test suite
  - **What it owns** — 13 contributor suites and source finder integration
- **Repository** — [ProjectGeeKiroCrew](https://github.com/Project-Gee-MH-Advocacy/ProjectGeeKiroCrew)
  - **Type** — HTML dashboards
  - **What it owns** — Summaries of engineering checks, test results and release evidence

<a name="inside-the-private-backend"></a>

### Inside GeeBackendService

The DEV build reads the RPC package from `GeeBackendService/agent/`. The [dependency lock](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/sources.lock) selects the business logic revision. Access to deployed DEV services requires separate AWS permissions.

- [GeeAgentBusinessLogicImpl](https://github.com/Project-Gee-MH-Advocacy/GeeAgentBusinessLogicImpl) connects prompts, model callbacks and evidence checks.
- [GeeRpcFormat](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/GeeRpcFormat/README.md) validates versioned messages and asset schemas.

The [public contracts](documentation/architecture/service-contract.md) describe the interfaces. Maintainers can [move an existing backend checkout](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService#move-an-existing-checkout). For older builds, see [repository history](documentation/PACKAGES.md#repository-history).

<a name="design"></a>
<a name="target-architecture"></a>
<a name="java-integration-design"></a>
<a name="java-development-stack"></a>
<a name="private-java-packages"></a>

<a name="java-and-bash-migration"></a>

## Java 21 migration

**Source code.** The 11 repositories in the [review](documentation/architecture/verification.md) had no Python source files or Python dependency manifests. Use Java 21 for services, deployment logic and their tests. Keep shell scripts small. The browser uses JavaScript, CDK uses TypeScript and the web test harness uses Node.js.

**1 January 2027 snapshot.** The [Lambda inventory](documentation/architecture/aws.md#lambda-runtime-inventory) found 11 Java 21 functions, 13 Python functions and two Node.js functions. Each remaining Python function needs a separate rollout and verification.

- **Component** — Answer routing
  - **Last inspection or local test** — A Python router selects a revision. Its Java 21 gateway calls separate Java workers for drafting and fact checking.
  - **Where to check the Java code** — [Java router](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/outputs/AWS/gee-com/ai/Router.java) and [release planner](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/tree/main/outputs/AWS/gee-com/deploy)
- **Component** — Website and metrics
  - **Last inspection or local test** — Python functions serve the page and accept numeric reports. Java 21 serves the public statistics summary.
  - **Where to check the Java code** — [Page, metrics and summary handlers](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/tree/main/outputs/AWS/prod/java)
- **Component** — DEV infrastructure
  - **Last inspection or local test** — A Java 21 operator verifies the package and checks nine synthetic requests. TypeScript defines the stack.
  - **Where to check the Java code** — [Run the operator tests](documentation/examples/GeeAwsInfrastructureCDK.md)
- **Component** — Offline checks
  - **Last inspection or local test** — JDK 21 runs 36 service contracts and five simulated exercises. The Java deployment tests cover routing, release and rollback.
  - **Where to check the Java code** — [Run the Java checks](documentation/LOCAL_DEVELOPMENT.md#test-a-package)

[Compare the two Java builds](documentation/ENGINEERING.md#java-integration-design) · [Trace the proposed nine-step request](documentation/ENGINEERING.md#request-flow) · [Review the deployed routes](documentation/architecture/aws.md#public-website)

<a name="4-engineering-standards"></a>
<a name="engineering-standards"></a>
<a name="outcomes-and-failure-paths"></a>
<a name="release-checks"></a>
<a name="check-the-documentation-locally"></a>

## Engineering deep dive

The [offline gateway tests](documentation/architecture/verification.md) exercised **432 catalogue entries, 176 guided and procedural plans
and 146 sources**. The workers accepted **701 simulated draft calls and 583 reviews** only on the intended handler.
To try a failure yourself, change the [request and reply](documentation/ENGINEERING.md#decode-the-request-and-inspect-the-evidence).

The [testing platform](documentation/PACKAGES.md#testing-infrastructure-and-documentation) checks **420 fictional conversations with 1,140 replies** and another **132 contract cases**. These fixtures let contributors repeat a failure locally. A production release needs separate verification.

- **Question** — Which words leave the tab?
  - **Start here** — [Routing](documentation/architecture/routing-logic.md) · [Privacy](documentation/architecture/data-boundaries.md) · [Website and API](documentation/ENGINEERING.md#website-and-api)
- **Question** — When can Gee show an answer?
  - **Start here** — [Request and reply](documentation/ENGINEERING.md#decode-the-request-and-inspect-the-evidence) · [Prompts and audit rows](documentation/ENGINEERING.md#generation-and-audit-contracts) · [Source selection](documentation/architecture/sources-and-search.md)
- **Question** — Can the server finish after a reader cancels?
  - **Start here** — [Shared deadline](documentation/ENGINEERING.md#one-deadline-across-three-stages) · [Failure paths and counting](documentation/ENGINEERING.md#outcomes-and-failure-paths)
- **Question** — What’s deployed, and how do I check a change?
  - **Start here** — [Stack inventory](documentation/architecture/aws.md#stack-inventory) · [Acceptance cases](documentation/quality/acceptance-cases.md) · [Engineering standards](documentation/standards/engineering.md) · [Release checks](documentation/ENGINEERING.md#release-checks)

GitHub Actions is paused in this documentation repository. The [DEV web](documentation/architecture/aws.md#github-actions-for-dev-web) and [DEV worker](documentation/architecture/aws.md#github-actions-for-dev-workers) jobs skip builds and deployments while GeeBackendService is public. Run documentation checks locally. Include the revision, commands and local results with your change. [Check the documentation](documentation/LOCAL_DEVELOPMENT.md#check-the-documentation) · [Back to the table of contents](#table-of-contents)
