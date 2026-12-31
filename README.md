<h1 align="center"><img src="assets/project-gee.svg" width="100%" alt="Project Gee"></h1>

<p align="center">
  <strong>Understand your rights. Find&nbsp;an&nbsp;independent&nbsp;advocate.</strong><br>
  <a href="https://projectgee.com/">ProjectGee.com</a> helps people held under B.C.’s <em>Mental Health Act</em>.
</p>

<p align="center">
  <a href="#system-architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#amazon-bedrock-and-oracle">Bedrock &amp; Oracle</a> &nbsp;·&nbsp;
  <a href="#request-flow">Request flow</a> &nbsp;·&nbsp;
  <a href="#run-the-example">Run the example</a> &nbsp;·&nbsp;
  <a href="#packages">Packages</a> &nbsp;·&nbsp;
  <a href="#engineering-standards">Standards</a>
</p>

<a name="1-system-architecture"></a>

## System architecture

**Privacy by default.** Ask Gee matches a question to public topics in the browser. [**Amazon Bedrock**](#amazon-bedrock-and-oracle) can draft a reply from reviewed
passages. In the **target design**, [GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md) coordinates that work
and [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md) checks the evidence. One unsupported claim stops the
whole draft. The reader can still open the guide, inspect sources or find an advocate.

<picture>
  <source media="(max-width: 479px)" srcset="assets/system-mobile.svg?v=529782bf6948">
  <source media="(max-width: 1080px)" srcset="assets/system-compact.svg?v=c22a38be9705">
  <img src="assets/system-architecture.svg?v=77d643523541" width="100%"
       alt="Target design. Powered by AWS. API Gateway separates pages, answers and metrics. The orchestrator retrieves passages, Amazon Bedrock drafts and audits, and GeeFactCheckerOracle checks support before the browser displays an answer.">
</picture>

### What runs where

| Implementation | What happens when someone asks a question |
| --- | --- |
| [Public website](https://projectgee.com/rights/how-it-works) | **Send** can request AI immediately for supported topics. A second call to the same model checks the draft. |
| [Java 17 development stack](examples/GeeAwsInfrastructureCDK.md) | An isolated AWS Lambda runs the orchestrator, Oracle and telemetry with fictional data and a simulated model. It has no public route or Bedrock access. |
| [Target website](architecture/system-design.md#11-what-changes-in-the-completed-design) | The reader confirms a preview before the Java service runs. The browser batches attempt counts. |

**What leaves the tab?** The browser keeps the original wording, search terms and conversation locally.
The answer request carries an intent, topic codes, response style and tally choice. A topic can reveal a sensitive
interest. Bedrock may process the general question and public evidence in Canada or the United States.
Choose **Customize topics and answer style before sending** to review the selection first.

<details>
<summary>Follow the three routes through AWS</summary>

The [reference implementation](architecture/system-design.md#12-how-the-reference-service-uses-amazon-bedrock) uses Python on AWS Lambda.
The [Java service contract](architecture/service-contract.md) describes the planned integration.

| Route | Reference behaviour |
| --- | --- |
| `GET /rights` | Amazon API Gateway forwards the request. The renderer selects the page by host and path and verifies the Amazon S3 bundle on load. An unknown route returns 404 and an unusable bundle returns 503. |
| `POST /gee-answer` | A status check sends no question. An answer request carries the coded selection. EventBridge schedules a synthetic check every 30 minutes. DynamoDB holds the readiness result for the model and edition. |
| `POST /answer-metrics` | A separate function validates numeric reports and records totals in CloudWatch. Page counts and optional topic tallies stay separate. |

The [companion site](architecture/web-experience.md#12-companion-site) has its own sign-in and access checks.
For example, `/get-help` opens advocacy options on ProjectGee.com and sign-in on the companion site.
Private records stay outside public search, examples and model inputs.

[Web experience](architecture/web-experience.md) · [Routing Logic](architecture/routing-logic.md) ·
[Data boundaries and clearing](architecture/data-boundaries.md) · [API contract](architecture/service-contract.md)

</details>

## Amazon Bedrock and Oracle

**Bedrock supplies model responses.** The reference service builds a general question from approved codes.
For a general topic, the model drafts an answer with citations. For a topic with a fixed answer plan, it chooses
a follow-up question or declines. A separate call to the same model checks claims against the original passages.
The service also checks the response structure and citations. The browser checks the evidence again before display.

**Oracle checks the audit.** The [Java library](examples/GeeFactCheckerOracle.md) compares each factual claim with the exact passage or an approved
paraphrase in the selected edition. It can reject a favourable model verdict if a number changed, a condition
disappeared or two sources conflict. The [v2 prompt contract](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md)
requires a verdict for each claim and a separate check of the suggested question.

> **Example** · A fictional library room opens at 10:00 **by appointment only**. A draft that promises walk-in access
> at 10:00 loses the condition. Oracle withholds it even though the hour and citation match.
> [Trace the decision](examples/GeeFactCheckerOracle.md#2-work-through-a-fictional-schedule)

### What confidence means

| Signal | How to read it |
| --- | --- |
| **Oracle confidence** · website code | **High** for supported prepared wording or exact matches to cited passages. **Moderate** for supported rewording. **Not scored** when there is no factual claim or usable rating. |
| **Evidence coverage** · Java Oracle | One supported factual row out of two gives 50% coverage and a withheld draft. Exclude neutral requests. Use `accepted()` for the decision. |
| **Browser checks** · prepared answer | The count shows how many checks passed for wording, topic, source and length. |

The meter describes the reviewed website code. Check the served version before assuming it is live.
These signals describe source support or checks performed. None estimates the probability that an answer is true.
The [confidence test cases](quality/acceptance-cases.md#15-oracle-confidence-and-evidence-coverage) cover missing
scores, mismatched grades and unsupported answers.

<details>
<summary>Where do the sources, prompts and model come from?</summary>

- **Search.** The [browser catalogue](architecture/sources-and-search.md#1-know-what-each-count-measures) has 229 entries across 201 primary URLs
  in the reviewed snapshot. Search runs locally. A search hit alone cannot support an answer.
- **Evidence.** The service snapshot has 102 source keys. A general request draws on up to seven sources.
  The proposed [Model Context Protocol (MCP) adapter](examples/GeeAgentMCP.md) looks up metadata by approved ID.
  The orchestrator still needs the actual passage and edition.
- **Model.** The reference configuration includes Amazon Nova 2 Lite and a conditional Claude Sonnet profile.
  Readiness checks determine which profile can serve a request. A configured model name cannot identify the live model.
- **Instructions.** Keep the [Ask Gee prompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee)
  and audit edition together. Engineering prompts stay outside the reader’s request.

</details>

<a name="2-sample-request-flow"></a>

## Request flow

**“How do I request an MHRB hearing?”** Ask Gee links to the Mental Health Review Board (MHRB)
[hearing instructions and Form 7](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/).
The guide shows the link even when AI is unavailable. Gee never submits the application.

The diagram follows the **target design**. The [offline example](#run-the-example) reproduces the browser steps
with a simulated service. On the website, turn on **Customize** to review the topic before sending it.

<picture>
  <source media="(max-width: 479px)" srcset="assets/request-mobile.svg?v=be41fa81b17b">
  <source media="(max-width: 1080px)" srcset="assets/request-compact.svg?v=75fc049547f8">
  <img src="assets/request-flow.svg?v=5f10552546ea" width="100%"
       alt="How do I request an MHRB hearing? The browser offers Form 7. After confirmation, the service matches passages, Amazon Bedrock drafts and audits, and GeeFactCheckerOracle checks claims. The browser discards stale replies.">
</picture>

<details>
<summary>Trace all nine steps, including the two uses of <code>POST /gee-answer</code></summary>

A startup `status` request checks availability without sending a question. It starts no answer attempt.

1. **Route locally.** Count `started` before [Routing Logic](architecture/routing-logic.md) runs.
   Match the hearing topic or ask for clarification.
2. **Show the prepared answer.** Check the wording and source links. Show Form 7 and section 25.
   Close the local attempt as `ready`. When AI is offline, the prepared guidance remains available.
3. **Review the selection.** The preview reads “How can someone ask for review hearings in B.C.?”
   Editing updates the preview. Dismissing it sends no answer request.
4. **Confirm.** In the [test fixture](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs),
   **Send this question to AI** produces `ask/7/18/next/0`. The fields select the intent, hearing topic,
   **Answer and next step** style and tally off. This starts a second attempt.
5. **Validate on the server.** Recheck access, intent, 1–8 distinct approved topics, style, tally choice,
   readiness and budget. If the selection changed meaning, require a new preview. Keep the tally out of model inputs.
6. **Retrieve the evidence.** Match passages from one catalogue edition under a shared deadline.
   Only a transient local read can be retried, once, within the time left.
7. **Draft and audit.** Use the general question and reviewed passages. Require 1–3 distinct citations.
   Run generation and checking at most once each.
8. **Verify.** Oracle checks the draft, audit and original evidence. Withhold any unsupported draft.
   The orchestrator checks the verdict, proof references, cancellation and remaining time.
9. **Display only a current reply.** The browser checks the response and its supporting passages. The fixture
   links `A25` to section 25. A duplicate citation or missing proof blocks display. Clearing the chat discards late replies.

</details>

### Run the example

Use **Node.js 24** in the root of [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/cb03378c2b9bee8b29eb0c411263a1713ef428c9).
The browser tests run offline with a simulated service. They need no package installation or AWS credentials.

```bash
node web/run.cjs
```

**Expected result** &nbsp;·&nbsp; 4 passed, 0 failed. The [MHRB test](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs)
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
<summary>Test Oracle, the orchestrator and telemetry with Java 17</summary>

From the root of each Java repository, use Bash and the Java Development Kit (JDK) 17.

```bash
bash scripts/test.sh
```

The [Oracle tests](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/bc4658084dc8d519b85220b38d8c6205ffb1e76b/src/test/java/com/projectgee/oracle/OracleTest.java)
check changed numbers, missing conditions and conflicting passages. The [orchestrator suite](examples/GeeAgentOrchestrator.md)
checks deadlines and cancellation. [Telemetry](examples/GeeAgentTelemetry.md) checks separate client and service counts.
Each suite prints its package name and `checks passed`, then removes temporary classes.

To test the [consumer contract](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/aec5ab964ad500842cf7a9be639632b3099afb71/agent/README.md),
run `bash agent/test.sh` in that revision of GeeTestingPlatform. The fictional map request succeeds,
an unsupported answer returns only an unavailable outcome, and the original request succeeds again.
These checks run without a live model.

</details>

<details>
<summary>What does GitHub Actions verify?</summary>

The [documentation workflow](.github/workflows/documentation.yml) checks local links, headings and all six diagrams.
It runs the same browser tests on pushes and pull requests. The [full contributor suite](examples/GeeTestingPlatform.md)
also checks the Java contract. A live AWS deployment and the proposed telemetry transport need separate verification.

Developers with private access can run the same fixed simulator locally, with the AWS Serverless Application Model
(SAM) or in a personal AWS account. These modes make no live model calls. See the [private setup guide](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend#local-development).

The website release workflow uses **Alpha** for unit, Oracle, route and integration checks.
**Gamma** runs the browser harness and paced storage reads. Both stages use the same verified package.
Rehearsals simulate storage and cannot authorise a release. Production requires a separate manual approval. See the [review and release standard](standards/review-and-release.md).

[View test runs](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/actions/workflows/documentation.yml)

</details>

### Outcomes and failure paths

In the **target telemetry design**, one question can start two attempts. If Form 7 appears and the optional
request times out, the browser counts two starts, one `ready` and one `timed_out`. A late reply changes neither.

<details>
<summary>Diagnose a missing reply or a gap in CloudWatch</summary>

| Outcome | First check | What the reader sees |
| --- | --- | --- |
| `ready` | Does the reply belong to the active selection? | Prepared help, a clarification or a checked answer with sources. |
| `unavailable` | Check readiness, catalogue edition, proof and citations. | Prepared guidance and **Find an advocate**. |
| `timed_out` | Check the shared deadline. | Local help remains. The browser never replays the question automatically. |
| `cancelled` | Check whether the chat was cleared. | The cleared view stays empty. |
| `interrupted` | Check connection loss or expiry. | The old request stops. |
| Unknown | Check for an abrupt exit or lost batch. | The last observed event may be a start alone. |

The [telemetry collector](examples/GeeAgentTelemetry.md) separates `CLIENT` and `SERVICE` observations.
A service success cannot prove the reader saw the result. Count the first observed outcome only.
Status checks, edits, duplicate clicks and internal retries do not start attempts.

The planned `POST /answer-metrics` batches exclude text, topic codes, source IDs, URLs, timestamps and visitor IDs.
A lost batch must never delay an answer or cause a resend. Compare operational totals with latency and errors
separately from page views, synthetic probes and optional usage totals.

[Malformed replies](quality/acceptance-cases.md#5-unavailable-ai-and-malformed-replies) ·
[Unfinished attempts](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts)

</details>

<a name="3-work-in-a-gee-package"></a>

## Packages

The twelve repositories below cover the website, services and developer tools. **Design** identifies a planned
package with a guide here. Its responsibilities may already exist inside the application.

| Repository | Status | Where to start |
| --- | --- | --- |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication) | Design | [Navigation, rendering and search](examples/GeeFrontendWebApplication.md) |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) | Design | [Routing Logic and follow-ups](examples/GeeHorizontalPromptAndRouting.md) |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards) | Design | [Sharing and clearing](examples/GeePrivacySafeguards.md) |
| [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) | Private | [Service boundary](architecture/service-contract.md), website and simulator |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator) | Java 17 | [Deadlines and cancellation](examples/GeeAgentOrchestrator.md) |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP) | Design | [Public source metadata](examples/GeeAgentMCP.md) |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) | Catalogue | [Generation and audit instructions](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee) |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle) | Java 17 | [Claim verification and coverage](examples/GeeFactCheckerOracle.md) |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry) | Java 17 | [Client and service counts](examples/GeeAgentTelemetry.md) |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK) | TypeScript | [AWS Cloud Development Kit (CDK) stack](examples/GeeAwsInfrastructureCDK.md) |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform) | Test suites | [Browser, agent and release checks](examples/GeeTestingPlatform.md) |
| [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation) | This guide | [Architecture](architecture/system-design.md) and [standards](#engineering-standards) |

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

The checks validate local references, headings, the pinned test revision and all six generated diagrams.
To change a diagram, edit the [architecture generator](scripts/system-architecture.mjs) or
[request generator](scripts/request-flow.mjs). Regenerate the layouts with `node scripts/system-architecture.mjs`
or `node scripts/request-flow.mjs`. Run `node scripts/check-docs.mjs --refresh-images` to update the image links
when the artwork changes, then repeat the checks.
Preview the rendered README at desktop, compact and phone widths and check the text alternatives.
The architecture SVGs embed the [AWS mark](assets/hosted-on-aws.svg) so it remains visible in standalone views.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.

</details>

---

[Report a documentation issue](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/issues/new) · Use synthetic examples only.
