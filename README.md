<h1 align="center"><img src="assets/project-gee.svg?v=538134e47bd2" width="100%" alt="Project Gee · Patient rights in British Columbia"></h1>

**Project Gee helps people held under B.C.’s *Mental Health Act* understand their rights, find the right form and reach an independent advocate.** You can use the [rights guide](https://projectgee.com/rights) without an account.

> **“How do I get someone to review why I’m being held?”**

You shouldn’t need to know the words *review panel* to find the [Mental Health Review Board’s Form 7](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/). And you shouldn’t lose the form because a language model got something wrong.

Try removing the supporting passage from a generated reply in our [browser simulation](LOCAL_DEVELOPMENT.md#replay-the-evidence-example). **Gee withholds the reply. The form and the link to an advocate stay.**

[**Try Gee**](https://projectgee.com/) &nbsp; · &nbsp; [**Make your first change**](LOCAL_DEVELOPMENT.md) &nbsp; · &nbsp; [**Explore the full system map**](assets/system-architecture.svg)

## Help us get the next question right

“Can someone stay with me?” and “Why do I have to stay?” share a word. One person is asking for company. The other wants to understand why they’re being held. [Both questions are in the routing tests](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/main/test/routing.test.mjs).

**What would someone say instead?** Bring a phrase we missed, a confusing explanation or a case where a correct citation could still lead someone astray. You can contribute without sharing a personal story.

| If you like working on… | A useful first contribution |
| --- | --- |
| Plain language or advocacy | [Suggest a fictional question](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/issues/new) and the official page you’d want someone to find. Explain which words are hard to understand. |
| Design and accessibility | [Try the source finder](LOCAL_DEVELOPMENT.md#preview-the-source-finder) with a keyboard. After clearing the filters, can you start another search without reaching for a mouse? |
| Search and testing | [Add one search case](LOCAL_DEVELOPMENT.md#add-one-search-case). Make “Can a lawyer help with my hearing?” lead to representation before paperwork. Git and Node.js 24 are enough. |
| AI and verification | [Give Oracle a misleading draft](PACKAGES.md#pick-a-change). Keep the citation and a favourable audit, change one number and show that the verifier catches it. |

Use invented examples and public links only. [Find the right repository](PACKAGES.md) and [see what to include in a pull request](CONTRIBUTING.md). These first contributions need no AWS account or access to the private application.

<a name="run-the-example"></a>
<a name="replay-a-failed-answer"></a>

## One question, four outcomes

Our [browser test](scripts/trace-answer.mjs) asks **“How do I request an MHRB hearing?”** The prepared guide can show Form 7 before the answer service responds. The test changes one thing at a time.

| What the test sends back | What the reader sees |
| --- | --- |
| An answer with a matching passage | The explanation and a link to the source |
| The same answer with its proof removed | The prepared guide, Form 7 and **Find an advocate** |
| The answer with a repeated citation | The same fallback, with the draft withheld |
| A valid answer after the reader clears the chat | An empty conversation |

[Replay all four cases locally](LOCAL_DEVELOPMENT.md#replay-the-evidence-example) or [inspect the request and reply](ENGINEERING.md#decode-the-request-and-inspect-the-evidence). If the prepared guide’s **own** evidence fails, Gee withholds the affected guidance too.

The [public test platform](PACKAGES.md#testing-infrastructure-and-documentation) goes further. Its guidance suite checks **420 fictional conversations with 1,140 replies**. Another suite checks 132 contract cases. Those numbers describe test coverage. The hardest question is still whether a reply helps someone do what they came to do.

<a name="reading-our-stats"></a>

In our [first review](quality/acceptance-cases.md#answer-review), all 100 replies had source support, yet only **84** fully answered the question. By build 316, **all 100** met both checks on that same set. A new way of asking can expose a gap those tests miss. That’s where you can help.

<a name="1-system-architecture"></a>
<a name="what-runs-where"></a>

## System architecture

The browser matches the question to public topics. The site can send those codes when someone presses **Send** or picks a suggestion. The person’s wording stays in the tab. A topic can still be sensitive. [See what crosses the boundary](architecture/data-boundaries.md).

**Hosted on AWS.** Amazon API Gateway routes the page, the answer and the numeric report to three different Lambda functions. A failed report leaves the answer on screen. A model failure leaves the independently checked guide available.

<picture>
  <source media="(max-width: 499px)" srcset="assets/site-mobile.svg?v=6620ed85cb27">
  <source media="(max-width: 899px)" srcset="assets/site-compact.svg?v=a306caa33c34">
  <img src="assets/site-architecture.svg?v=89a319adea5a" width="100%" alt="A browser reaches the page, answer or metrics Lambda through API Gateway. S3 supplies the site. DynamoDB stores counts and readiness. Bedrock drafts and reviews answers. A five-minute health check runs separately.">
</picture>

[**Full system diagram**](assets/system-architecture.svg) · [Compact](assets/system-compact.svg) · [Phone](assets/system-mobile.svg) · [Text and resource inventory](architecture/aws.md) · [AWS icon credits](assets/ICONS.md)

The [31 December 2026 audit](architecture/aws.md) covers **12 repositories, 19 CloudFormation stacks and 250 stack resources**. The stacks span production, previews, development and retired infrastructure. Open a layer below to follow it without zooming out.

<details>
<summary><strong>Delivery, monitoring, identity and the retired site</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="assets/operations-mobile.svg?v=9e210a9100ef">
  <source media="(max-width: 899px)" srcset="assets/operations-compact.svg?v=4acf11637e32">
  <img src="assets/operations-architecture.svg?v=080d4fe35283" width="100%" alt="Preview APIs use S3 snapshots. Release roles and the production switch are separate. Former hostnames serve a move notice. Cognito supports identity. The model probe and gateway timer are paused.">
</picture>

[Follow the release and monitoring paths](architecture/aws.md#delivery-and-operations)

</details>

<details>
<summary><strong>Development, media processing, backups and the vector knowledge base</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="assets/development-mobile.svg?v=75081f110c29">
  <source media="(max-width: 899px)" srcset="assets/development-compact.svg?v=1342a00750ad">
  <img src="assets/development-architecture.svg?v=19c7c493277a" width="100%" alt="Synthetic processing, media queues, Transcribe, the DEV Bedrock knowledge base on S3 Vectors, the model watcher, backups and the synthetic build pipeline.">
</picture>

[See which resources belong to development](architecture/aws.md#development-systems)

</details>

<details>
<summary><strong>Every package, including the two private Java libraries</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="assets/packages-mobile.svg?v=9f9385f7c61e">
  <source media="(max-width: 899px)" srcset="assets/packages-compact.svg?v=c50303141502">
  <img src="assets/packages-architecture.svg?v=2112e5cac21b" width="100%" alt="Twelve code repositories plus the private business logic and RPC packages grouped by how they connect to the source finder, Java gateway and development agent.">
</picture>

[Go from a component to its source](PACKAGES.md#follow-the-code)

</details>

<details>
<summary><strong>Other resources found in the AWS account</strong></summary>

<picture>
  <source media="(max-width: 499px)" srcset="assets/context-mobile.svg?v=787f4d683ad6">
  <source media="(max-width: 899px)" srcset="assets/context-compact.svg?v=f9b6d4d1cd7a">
  <img src="assets/context-architecture.svg?v=03cd9de98a20" width="100%" alt="The AWS inventory also includes default network, Athena, MemoryDB and X-Ray resources outside the reader request.">
</picture>

[Read the audit boundaries](architecture/aws.md#account-context)

</details>

<a name="2-sample-request-flow"></a>
<a name="request-flow"></a>
<a name="website-and-api"></a>
<a name="page-delivery-and-api-routes"></a>

## Amazon Bedrock and Oracle

On an eligible **`POST /gee-answer`** request, the answer service builds a general question from the selected codes and supplies passages from the catalogue. Amazon Bedrock drafts the reply. **Oracle** asks the same model to check the draft against those passages. The service checks the result, then the browser checks the citations, excerpts and active conversation before display.

The two calls can make the same mistake. Readers can follow the citations themselves. A `status` check generates no answer. **`POST /answer-metrics`** carries numeric reports separately.

<a name="reproduce-an-oracle-decision"></a>
<a name="decode-the-request-and-inspect-the-evidence"></a>

### What confidence means

Imagine a source says *“The room opens at 10:00 by appointment only.”* An answer that says *“The room opens at 10:00”* gets the time right and drops the condition that decides whether a visit is worth making. The [Java verifier](ENGINEERING.md#reproduce-an-oracle-decision) rejects that wording.

The website’s **Oracle confidence** describes how much of a reply has supporting evidence. It cannot tell you the probability that a reply is true. [Compare the grades](ENGINEERING.md#what-confidence-means) and [follow a claim through the checks](ENGINEERING.md#from-a-topic-code-to-a-checked-answer).

<a name="design"></a>
<a name="target-architecture"></a>
<a name="java-integration-design"></a>
<a name="java-development-stack"></a>
<a name="private-java-packages"></a>

### Java and Bash migration

| Which system? | What runs there? |
| --- | --- |
| **Deployed website** | The AWS audit found a single Python 3.13 answer Lambda behind `POST /gee-answer`. A Node.js 24 health function checks the site every five minutes. |
| **Website candidate in Git** | Bash builds a Java 21 gateway. It calls `gee-find-answer` to draft and `gee-fact-check` to review. Neither worker appeared in the deployed function inventory. |
| **Java development build** | GeeAgentOrchestrator shares a deadline across lookup, generation and verification. GeeFactCheckerOracle checks claims against fictional evidence. This build uses a simulated model. |

[Compare the two Java builds](ENGINEERING.md#java-integration-design) · [Trace the proposed nine-step request](ENGINEERING.md#request-flow) · [Review the deployed routes](architecture/aws.md#public-website)

<a name="3-work-in-a-gee-package"></a>

## Packages

The [package guide](PACKAGES.md) takes you to the exact source files reviewed. The public frontend is a small, runnable source finder. The website itself lives in the private backend. You can work on routing, verification, prompts, accessibility and tests in public.

<details>
<summary><strong>Repository index · 11 public repositories and one private application</strong></summary>

### Repository index

| Repository | What it owns |
| --- | --- |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP) | [Metadata for one public ID](examples/GeeAgentMCP.md) |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator) | [Shared deadline and cancellation](examples/GeeAgentOrchestrator.md) |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry) | [Client and service counts](examples/GeeAgentTelemetry.md) |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK) | [Private DEV infrastructure](examples/GeeAwsInfrastructureCDK.md) |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle) | [Claims, evidence and verdicts](examples/GeeFactCheckerOracle.md) |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication) | [Four-record source finder](examples/GeeFrontendWebApplication.md) |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) | [Local topic selection](examples/GeeHorizontalPromptAndRouting.md) |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) | [Generation and audit prompts](ENGINEERING.md#generation-and-audit-contracts) |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards) | [Review tickets and counters](examples/GeePrivacySafeguards.md) |
| [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) **Private** | [Website API](architecture/aws.md#public-website) and [private DEV packages](ENGINEERING.md#private-java-packages) |
| [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation) | [Architecture and standards](architecture/system-design.md) |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform) | [Offline website behaviour](examples/GeeTestingPlatform.md) |

The private backend contains two more packages. [GeeRpcFormat](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend/blob/main/agent/GeeRpcFormat/README.md) validates versioned messages and assets. [GeeAgentBusinessLogicImpl](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend/blob/main/agent/GeeAgentBusinessLogicImpl/README.md) connects prompts, evidence and verification. Both source links require maintainer access. The [public contracts](architecture/service-contract.md) are available to everyone.

</details>

<a name="4-engineering-standards"></a>
<a name="engineering-standards"></a>
<a name="outcomes-and-failure-paths"></a>
<a name="release-checks"></a>
<a name="check-the-documentation-locally"></a>

## Engineering deep dive

| Question | Start here |
| --- | --- |
| Which words leave the tab? | [Routing](architecture/routing-logic.md) · [Privacy](architecture/data-boundaries.md) · [Website and API](ENGINEERING.md#website-and-api) |
| When can Gee show an answer? | [Request and reply](ENGINEERING.md#decode-the-request-and-inspect-the-evidence) · [Prompts and audit rows](ENGINEERING.md#generation-and-audit-contracts) · [Source selection](architecture/sources-and-search.md) |
| Can the server finish after a reader cancels? | [Shared deadline](ENGINEERING.md#one-deadline-across-three-stages) · [Failure paths and counting](ENGINEERING.md#outcomes-and-failure-paths) |
| What’s deployed, and how do I check a change? | [Stack inventory](architecture/aws.md#stack-inventory) · [Acceptance cases](quality/acceptance-cases.md) · [Engineering standards](standards/engineering.md) · [Release checks](ENGINEERING.md#release-checks) |

GitHub Actions is paused for public repositories. The [private DEV web workflow](architecture/aws.md#github-actions-for-dev-web) is the only exception. Include local results with your change. **[Start with one fictional question →](LOCAL_DEVELOPMENT.md)**
