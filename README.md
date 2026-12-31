<h1 align="center"><img src="assets/project-gee.svg?v=3039f4a07082" width="100%" alt="Project Gee technical documentation"></h1>

<p align="center">
  <a href="https://projectgee.com/">ProjectGee.com</a> helps people held under B.C.’s <em>Mental Health Act</em>
  understand their rights and find an independent advocate.
</p>

<p align="center">
  <a href="#run-the-example"><strong>Run the example</strong></a> &nbsp;·&nbsp;
  <a href="#amazon-bedrock-and-oracle">Bedrock &amp; Oracle</a> &nbsp;·&nbsp;
  <a href="#request-flow">Request flow</a> &nbsp;·&nbsp;
  <a href="#packages">Packages</a> &nbsp;·&nbsp;
  <a href="#release-checks">Release checks</a> &nbsp;·&nbsp;
  <a href="#engineering-standards">Standards</a>
</p>

<a name="1-system-architecture"></a>
<a name="what-runs-where"></a>

## System architecture

**Privacy by default.** Ask Gee matches a question to public topics in the browser. The original wording stays
in the tab. For supported questions, the website can send topic codes to a Python service that calls
[**Amazon Bedrock**](#amazon-bedrock-and-oracle).

The separate [Java development stack](examples/GeeAwsInfrastructureCDK.md) runs
[GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md) and [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md)
with fictional questions and a simulated model.

<picture>
  <source media="(max-width: 479px)" srcset="assets/paths-mobile.svg?v=84dad16b09f3">
  <source media="(max-width: 959px)" srcset="assets/paths-compact.svg?v=e438847898b2">
  <img src="assets/paths-wide.svg?v=46dcd2cded5f" width="100%"
       alt="The website sends codes to Python on Lambda. Amazon Bedrock drafts and audits. The browser checks the proof and confidence grade. Separately, a private Java Lambda tests the orchestrator and Oracle with fictional data.">
</picture>

**What leaves the browser?** On ProjectGee.com, **Send** can request AI immediately for a supported topic.
The request includes intent, topic codes, style and tally preference. Search terms and conversation history stay
in the tab. A topic can still reveal a sensitive interest. Bedrock may process the general question and public sources
in Canada or the United States.

To preview a topic first, open **How Gee answers** and select **Customize topics and answer style before sending**.
[How Gee works](https://projectgee.com/rights/how-it-works) explains the choices for readers.

<details>
<summary>Follow the three routes through AWS</summary>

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

<a name="target-architecture"></a>

<details>
<summary><strong>Target architecture</strong> · How the Java libraries would connect to the website</summary>

The [proposed integration](architecture/system-design.md#11-what-changes-in-the-completed-design) adds a separate
confirmation before sending, runs the [Java service](architecture/service-contract.md) under one deadline and
exports browser counts in batches.

<picture>
  <source media="(max-width: 479px)" srcset="assets/system-mobile.svg?v=529782bf6948">
  <source media="(max-width: 1080px)" srcset="assets/system-compact.svg?v=c22a38be9705">
  <img src="assets/system-architecture.svg?v=77d643523541" width="100%"
       alt="Target design. Powered by AWS. API Gateway separates pages, answers and metrics. The orchestrator retrieves passages, Amazon Bedrock drafts and audits, and GeeFactCheckerOracle checks support before the browser displays an answer.">
</picture>

</details>

## Run the example

**“How do I request an MHRB hearing?”** The test checks that a link to Form 7 remains visible when AI is offline.
It uses fictional destinations. The [Mental Health Review Board (MHRB) publishes the actual form and instructions](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/).
Gee never submits the application.

With Git and **Node.js 24**, run this in a new directory. The test uses a simulated service and needs no package
installation, browser or AWS account.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform.git &&
cd GeeTestingPlatform &&
git checkout --detach cb03378c2b9bee8b29eb0c411263a1713ef428c9 &&
node web/run.cjs
```

**Expect 4 passed, 0 failed** for routing, search, consent and evidence. If you already have
[the tested revision](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/cb03378c2b9bee8b29eb0c411263a1713ef428c9),
run `node web/run.cjs` from its root.

### Follow the test

The test simulates the preview setting. Follow each action to its assertion in the test code.

| Action | Expected result |
| --- | --- |
| [Open the guide with AI offline](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L42-L54) | The prepared reply still has the Form 7 link. |
| [Open the preview](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L115-L122) | Only `status` has been sent. It carries no question. |
| [Confirm the topic](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L123-L129) | The browser sends `ask/7/18/next/0`. The reply cites `A25` and links to section 25. |
| [Remove the proof or repeat a citation](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L175-L192) | The draft stays hidden. Form 7 and **Find an advocate** remain available. |
| [Let the request time out or clear the chat](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L222-L253) | The browser ignores a late reply. It never resends the question automatically. |

<details>
<summary>Decode the request and inspect the evidence</summary>

The [hearing fixture](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs) uses the same `POST /gee-answer` route for the status check and the confirmed
request. The four fields after `ask` select the intent (`7`), topic (`18`), answer style (`next`) and optional
tally (`0` means off). These codes belong to this test revision.

The [simulated reply](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L7-L14) ties its first sentence to a specific passage.

```json
{
  "state": "answered",
  "answer": "A review panel decides whether detention should continue.",
  "ask": "How do I get help with a review hearing?",
  "cite": ["A25"],
  "proof": [[1, "A25", "whether the detention of the patient should continue"]]
}
```

The proof row gives the sentence number, source key and excerpt. A citation on its own cannot replace the
excerpt. This older fixture has no confidence field. Its success verifies browser behaviour only.

</details>

## Amazon Bedrock and Oracle

**On the website**, the [Python service](architecture/system-design.md#12-how-the-reference-service-uses-amazon-bedrock)
builds a general question from the selected topics. Bedrock either drafts a cited answer or picks a follow-up for
fixed, reviewed wording. A second call to the **same model** checks the claims against the original passages.
The service checks the response and citations. The browser checks the proof and any supplied grade.

### What confidence means

In the reviewed website code, **Oracle confidence** describes how closely a reply matches its supporting sources. Here is how the website code
handles a fictional passage that says “The room opens at 10:00 by appointment only.”

| Example | Result |
| --- | --- |
| “The room opens at 10:00 by appointment only.” | **High** · The generated sentence matches the passage. Fully supported prepared wording also qualifies. |
| “You need an appointment to enter when the room opens at 10:00.” | **Moderate** · The wording changed and the evidence check passed. |
| A reply with no factual claims, or a valid older reply without a grade | **Not scored** · No usable grade is available. |
| “Walk in at 10:00.” | **Withheld** · The appointment condition was lost. No rating can rescue an unsupported draft. |

An inconsistent grade also blocks the generated answer. The separate **Answer checks** count covers prepared
wording, topic, source and length. Neither measure gives a probability that a statement is true.
[See the confidence tests](quality/acceptance-cases.md#15-oracle-confidence-and-evidence-coverage).

**In Java**, [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md) checks each factual claim against the
original passage or an approved paraphrase. Changed numbers, missing conditions and unresolved conflicts can
override a favourable audit. One supported factual row out of two gives **50% evidence coverage** and a withheld
draft. Neutral requests do not count. Use `accepted()` for the decision.
[Trace the library example](examples/GeeFactCheckerOracle.md#2-work-through-a-fictional-schedule).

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
  and [v2 audit](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md)
  together. The audit checks each claim and the suggested question separately. Engineering prompts stay outside the reader’s request.

</details>

<a name="2-sample-request-flow"></a>

## Request flow

The **target design** extends the [hearing example](#run-the-example) through the proposed Java service.
Steps 1–3 take place in the tab. Steps 4–8 require a confirmed selection. Step 9 checks whether the reader
is still looking at the same question.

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
4. **Send this question to AI** starts a second attempt. The browser sends the confirmed selection
   to the answer service. The reader’s wording stays in the tab.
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

Start with the behaviour you want to change. Each guide links to an implementation or a worked design example.

| Task | Read first | Verify |
| --- | --- | --- |
| Change a route or search result | [Web application](examples/GeeFrontendWebApplication.md) · [Source catalogue](architecture/sources-and-search.md) | [Search cases](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/search.cjs) |
| Change what a reader shares | [Routing Logic](architecture/routing-logic.md) · [Privacy](architecture/data-boundaries.md) | [Consent cases](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs) |
| Diagnose a withheld answer | [Orchestrator](examples/GeeAgentOrchestrator.md) · [Oracle](examples/GeeFactCheckerOracle.md) | [Claim checks](examples/GeeFactCheckerOracle.md#21-expected-decisions) |
| Explain missing counts | [Telemetry](examples/GeeAgentTelemetry.md) | [Unfinished attempts](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts) |
| Change the development stack | [AWS infrastructure](examples/GeeAwsInfrastructureCDK.md) | [Testing platform](examples/GeeTestingPlatform.md) |

<details>
<summary>All 12 repositories, their responsibilities and implementation status</summary>

**Design** identifies a planned package with a guide here. Its responsibilities may already exist inside the application.

| Repository | Status | Where to start |
| --- | --- | --- |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP) | Design | [Public source metadata](examples/GeeAgentMCP.md) |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator) | Java 17 | [Deadlines and cancellation](examples/GeeAgentOrchestrator.md) |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry) | Java 17 | [Client and service counts](examples/GeeAgentTelemetry.md) |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK) | TypeScript | [AWS Cloud Development Kit (CDK) stack](examples/GeeAwsInfrastructureCDK.md) |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle) | Java 17 | [Claim verification and coverage](examples/GeeFactCheckerOracle.md) |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication) | Design | [Navigation, rendering and search](examples/GeeFrontendWebApplication.md) |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) | Design | [Routing Logic and follow-ups](examples/GeeHorizontalPromptAndRouting.md) |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) | Catalogue | [Generation and audit instructions](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee) |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards) | Design | [Sharing and clearing](examples/GeePrivacySafeguards.md) |
| [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) | Private | [Java agent](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend/tree/main/agent), [service boundary](architecture/service-contract.md) and simulator |
| [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation) | This guide | [Architecture](architecture/system-design.md) and [standards](#engineering-standards) |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform) | Test suites | [Browser, agent and release checks](examples/GeeTestingPlatform.md) |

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

The [private Java agent](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend/tree/main/agent) applies the same
17 synthetic requests to the packaged handler. The drafter and reviewer receive separate interfaces. The service
counts the start before validation and the first observed outcome, even when the request ends early.

</details>

## Release checks

A push updates GitHub. When Actions is disabled, tests, packaging, scheduled checks and promotion stay paused.
After re-enabling Actions, verify a fresh build of the intended revision before promoting it.

[Documentation checks](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/actions/workflows/documentation.yml)
verify the links inside this repository, the nine diagram layouts and the pinned browser example.
A passing documentation check does not deploy the website.

| Website stage | What it checks |
| --- | --- |
| **Alpha** | Unit, Oracle, route and browser integration tests on the verified package. |
| **Gamma** | The browser harness and paced storage reads on the same package. |
| **Production** | A separate manual approval, matching package and public verification. |

Rehearsals simulate storage and cannot authorise a release. Use the [review and release standard](standards/review-and-release.md)
to record which checks actually ran.

<details>
<summary>Local development and test scope</summary>

When enabled, the [documentation workflow](.github/workflows/documentation.yml) runs the browser example on pushes and pull requests.
The [contributor suite](examples/GeeTestingPlatform.md) also checks the Java contract. Live AWS behaviour and the
planned telemetry batches need separate verification.

Developers with private access can run the same fixed simulator locally, with the AWS Serverless Application Model
(SAM) or in a personal AWS account. These modes make no live model calls.
[Private setup guide](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend#local-development).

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

Edit the [implementation comparison](scripts/answer-paths.mjs), [target architecture](scripts/system-architecture.mjs)
or [request flow](scripts/request-flow.mjs). Run the corresponding generator with Node.js, then
`node scripts/check-docs.mjs --refresh-images` to refresh the image links. Repeat the checks above.
Preview the rendered README at desktop, compact and phone widths and check the text alternatives.
The architecture SVGs embed the [AWS mark](assets/hosted-on-aws.svg) so it remains visible in standalone views.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Preview diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.

</details>

---

[Report a documentation issue](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/issues/new) · Use synthetic examples only.
