<h1 align="center"><img src="assets/project-gee.svg?v=3039f4a07082" width="100%" alt="Project Gee technical documentation"></h1>

<!-- Project Gee navigation -->
<p align="center">
  <a href="#system-architecture"><strong>Overview</strong></a> &nbsp;·&nbsp;
  <a href="architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="#amazon-bedrock-and-oracle">Answer checks</a> &nbsp;·&nbsp;
  <a href="quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="#packages">Packages</a>
</p>

<p align="center">
  <a href="https://projectgee.com/">ProjectGee.com</a> helps people held under B.C.’s <em>Mental Health Act</em>
  understand their rights and find an independent advocate.
</p>

**Local verification** · GitHub Actions is disabled across all 12 Project Gee repositories.
Run `node scripts/check-docs.mjs` and `node scripts/request-flow.mjs --check`.
Include your revision, commands and results in the review. Keep Actions disabled until the owner explicitly resumes it.

<details>
<summary>All sections in this README</summary>

<p align="center">
  <a href="#system-architecture"><strong>Architecture</strong></a> &nbsp;·&nbsp;
  <a href="#website-and-api">Website &amp; API</a> &nbsp;·&nbsp;
  <a href="#run-the-example">Run the example</a> &nbsp;·&nbsp;
  <a href="#amazon-bedrock-and-oracle">Bedrock &amp; Oracle</a><br>
  <a href="#request-flow">Request flow</a> &nbsp;·&nbsp;
  <a href="#java-development-stack">Java development</a> &nbsp;·&nbsp;
  <a href="#outcomes-and-failure-paths">Failure paths</a> &nbsp;·&nbsp;
  <a href="#packages">Packages</a> &nbsp;·&nbsp;
  <a href="#release-checks">Release checks</a> &nbsp;·&nbsp;
  <a href="#engineering-standards">Standards</a>
</p>
</details>

<a name="1-system-architecture"></a>

## System architecture

**Privacy by default.** A reader asks, “How do I request an MHRB hearing?” Chat with Gee can show the Form 7
link for the Mental Health Review Board even when the model is offline. The browser matches the question
to public topics and keeps the reader’s wording in the tab. For an eligible request, the
[website](#website-and-api) can send the selected codes to a Python service that calls
[Amazon Bedrock](#amazon-bedrock-and-oracle).

### Design

The [Java integration design](architecture/system-design.md#11-what-changes-in-the-completed-design) adds
a confirmation step before sending. Follow `POST /gee-answer` from the browser to the evidence checks and
back. Page delivery and reporting can both continue when the model is unavailable.

<picture>
  <source media="(max-width: 559px)" srcset="assets/system-mobile.svg?v=28a01bc882ec">
  <source media="(max-width: 879px)" srcset="assets/system-compact.svg?v=68bdfdfa865d">
  <img src="assets/system-architecture.svg?v=27f7196ca661" width="100%"
       alt="Design. Powered by AWS. The browser keeps the original question. API Gateway routes pages, answers and metrics separately. Only answer requests reach the orchestrator, Bedrock and Oracle. If a check fails, the guide remains available.">
</picture>

<p align="center">
  <a href="assets/system-architecture.svg">Full-size diagram</a> &nbsp;·&nbsp;
  <a href="#component-handoffs">Text walkthrough</a> &nbsp;·&nbsp;
  <a href="#repository-index">Repository index</a>
</p>

### Component handoffs

In the [hearing example](#decode-the-request-and-inspect-the-evidence), the reader’s question becomes
`ask/7/18/next/0`. Those codes identify a request for a practical next step about review hearings, with
the optional tally turned off. Even a topic code can reveal a sensitive interest.

**1. From a question to a selection**

The [web application](examples/GeeFrontendWebApplication.md) searches the local catalogue and keeps the active
conversation in memory. [Routing](architecture/routing-logic.md) distinguishes a request to arrange a hearing
from a follow-up about an interpreter. If the choice is unclear, the browser asks the reader.
[Privacy safeguards](architecture/data-boundaries.md) let the reader inspect the selection, change
it or cancel. Editing a topic invalidates the previous confirmation.

**2. From a selection to a checked answer**

Amazon API Gateway routes `POST /gee-answer` to a dedicated AWS Lambda function. The
[answer service](architecture/service-contract.md) validates access, consent, topic codes, style and the
catalogue edition. It keeps the tally preference out of the model input. An availability check carries no
question. A scheduled EventBridge probe records readiness in DynamoDB, and the service checks the budget
again when the reader sends.

| Component | Input and result | When processing stops |
| --- | --- | --- |
| [GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md) | Takes the selection, deadline and cancellation signal. The time budget includes queueing, retrieval, generation and verification. | A cancelled or expired request returns no draft. |
| [GeeAgentMCP](#source-selection-prompts-and-model-profiles) and the catalogue | Resolve an approved source ID to its title, URL and edition. The catalogue supplies up to 128 passages from at most seven sources. | A title alone cannot support a claim. A changed edition needs a fresh review. |
| [Generation and audit prompts](#generation-and-audit-contracts) | Bedrock receives a general question and reviewed passages. A second call audits the ordered draft against those passages. | Missing or unknown citations block the draft before the audit. |
| [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md) | Compares each factual claim, the audit and the original evidence. Returns a verdict with supporting passage IDs. | A missing condition or unsupported number withholds the entire reply. |

**3. From a verdict back to the reader**

Only `READY` carries a draft and verdict. The service returns the excerpt behind each passage ID. The browser
checks that the selection is still active and the [proof matches each citation](#decode-the-request-and-inspect-the-evidence).
If the reader cleared the chat while the model was working, the reply stays off screen.

**Two routes work independently of the answer.** If the model times out, the reader can still open Form 7.

- `GET /rights` sends the [page renderer](#page-delivery-and-api-routes) to a cached or verified Amazon S3
  bundle. The renderer selects the page and returns a fresh content security policy.
- `POST /answer-metrics` accepts batches of counts. [GeeAgentTelemetry](examples/GeeAgentTelemetry.md)
  separates client attempts from service outcomes. CloudWatch receives totals. A missing count never
  triggers another model request.

**For each release**, [GeeAwsInfrastructureCDK](examples/GeeAwsInfrastructureCDK.md) defines the infrastructure,
[GeeTestingPlatform](examples/GeeTestingPlatform.md) exercises failures with fictional inputs, and
[GeeTechnicalDocumentation](#release-checks) connects the interface contracts to the checks reviewers can run.

### What runs where

| Path | How an answer is produced | How to verify it |
| --- | --- | --- |
| [Live website](#website-and-api) | Browser routing and prepared answers. For eligible requests, Python on AWS Lambda selects passages, calls Bedrock to draft and audit, then returns evidence for the browser to check. | [Run the browser example](#run-the-example) for routing and response handling. Verify the deployed version against the served build. |
| [Java development stack](#java-development-stack) | The Java example runs **GeeAgentOrchestrator** and **GeeFactCheckerOracle** with fictional inputs and a simulated model. | [Run the Java 17 tests](#run-the-java-17-tests) to reproduce claim decisions, timeouts and cancellation. |
| [Java integration design](#request-flow) | The browser asks for confirmation. A Java service retrieves evidence, drafts and verifies under one deadline. The browser exports counts in batches. | Trace the [service contract](architecture/service-contract.md) and [acceptance cases](quality/acceptance-cases.md) before connecting the components. |

The comparison below follows the [live website](architecture/system-design.md#12-how-the-reference-service-uses-amazon-bedrock)
and the [Java development example](examples/GeeAwsInfrastructureCDK.md). It shows which path calls Bedrock
and which uses synthetic responses.

<picture>
  <source media="(max-width: 479px)" srcset="assets/paths-mobile.svg?v=84dad16b09f3">
  <source media="(max-width: 959px)" srcset="assets/paths-compact.svg?v=e438847898b2">
  <img src="assets/paths-wide.svg?v=46dcd2cded5f" width="100%"
       alt="In the website reference the browser sends codes to Python on Lambda. Amazon Bedrock drafts and audits. The browser checks the proof and confidence grade. Separately, the Java example tests the orchestrator and Oracle with fictional data.">
</picture>

## Website and API

**What leaves the browser?** On ProjectGee.com, **Send** can request AI immediately for a supported topic.
The request includes intent, topic codes, style and tally preference. Search terms and conversation history stay
in the tab. A topic can still reveal a sensitive interest. Bedrock may process the general question and public sources
in Canada or the United States.

To review a topic first, open **How Gee answers** and select **Customize topics and answer style before sending**.
Follow the [reader’s walkthrough](https://projectgee.com/rights/how-it-works) or inspect the
[route and keyboard checks](architecture/web-experience.md#11-patient-site).
The [timing sample](quality/acceptance-cases.md#one-minute-on-aws) reports response delivery separately from answer quality.

### Page delivery and API routes

| Route | Reference behaviour |
| --- | --- |
| `GET /rights` | Amazon API Gateway forwards the request. The renderer selects the page by host and path and verifies the Amazon S3 bundle on load. An unknown route returns 404 and an unusable bundle returns 503. |
| `POST /gee-answer` | A status check sends no question. An answer request carries the coded selection. EventBridge schedules a synthetic check every 30 minutes. DynamoDB holds the readiness result for the model and edition. |
| `POST /answer-metrics` | Numeric reports contribute to operational totals in CloudWatch. Page counts and optional topic tallies stay separate. |

A direct visit to `/rights?topic=hearing` exercises more than the navigation menu. The renderer resolves the
host and route, reuses a cached template when available or loads the pinned bundle, and returns the chosen
view with a per-response content security policy. Within an open document the browser can change views
through in-memory history. Test a fresh tab, reload and Back independently. A route can work through the menu
and still fail on reload.

| What failed? | Expected behaviour | First place to look |
| --- | --- | --- |
| Unknown destination | HTTP 404 for the requested page | Host and route mapping |
| Missing or invalid bundle | HTTP 503 with recovery options | Approved artifact, pinned version and renderer cache |
| No ready model profile | The guide and prepared replies remain available | Synthetic check result for the selected profile and catalogue edition |
| Numeric report rejected | The answer stays on screen | Report shape and the metrics handler, independently of the answer handler |

The [companion site](architecture/web-experience.md#12-companion-site) has its own sign-in and access checks.
For example, `/get-help` opens advocacy options on ProjectGee.com and sign-in on the companion site.
Private records stay outside public search, examples and model inputs.

[Web experience](architecture/web-experience.md) · [Routing Logic](architecture/routing-logic.md) ·
[Data boundaries and clearing](architecture/data-boundaries.md) · [API contract](architecture/service-contract.md)

### Routing and source search

The local router uses both the current question and the active conversation. “Can someone stay with me?”
asks for company. “Why do I have to stay?” asks about detention. A test that looks only for the word
`stay` would send one of those readers to the wrong answer. Follow-ups also depend on state. After a form
is filled out, the next step differs from the guidance after someone says they sent it.

For an eligible hearing request, routing can show Form 7 immediately. Add a fictional identifier and the
[privacy case](quality/acceptance-cases.md#4-privacy-before-sending) stays local. Urgent support remains
visible even when sharing is blocked. Clearing the chat must also prevent a late reply from restoring it.

The browser searches titles, public references and curated keywords locally. Try these inputs against the
[eight-record search fixture](architecture/sources-and-search.md#31-reproduce-the-hearing-search).

| Input | Expected keys in order | What this catches |
| --- | --- | --- |
| Direct link ending in `#form7` | `form7` | A precise link opening a whole topic |
| Topic link ending in `#hearing` | `form7`, `review`, `clas` | Missing related records or unstable order |
| `Form 7 and section 25` | `form7`, `review` | Losing the qualifier attached to each number |
| `Form 25` | No matches | Treating section 25 as a form number |

In the [expanded catalogue](architecture/sources-and-search.md#4-predict-filter-counts), selected topics combine
with **OR**, as do selected source types. The two groups combine with **AND**. Counts for one group respect
the query and the other group’s selections. This lets a reader see which other choices still have matching records.
The small offline fixture tests one topic at a time.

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

The test simulates the topic review setting. Follow each action to its assertion in the test code.

| Action | Expected result |
| --- | --- |
| [Open the guide with AI offline](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L42-L54) | The prepared reply still has the Form 7 link. |
| [Review the selection](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L115-L122) | Only `status` has been sent. It carries no question. |
| [Confirm the topic](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L123-L129) | The browser sends `ask/7/18/next/0`. The reply cites `A25` and links to section 25. |
| [Remove the proof or repeat a citation](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L175-L192) | The draft stays hidden. Form 7 and **Find an advocate** remain available. |
| [Let the request time out or clear the chat](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L222-L253) | The browser ignores a late reply. It never resends the question automatically. |

### Decode the request and inspect the evidence

The [hearing fixture](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs) uses the same `POST /gee-answer` route for the status check and the confirmed
request. In this revision the body is `ask/7/18/next/0`.

| Field | Value | Meaning in the fixture |
| --- | --- | --- |
| Operation | `ask` | Request an answer after review |
| Intent | `7` | “How can someone ask for” |
| Topic | `18` | “review hearings” |
| Style | `next` | Explain the answer and a practical next step |
| Optional tally | `0` | Off |

The selection reconstructs “How can someone ask for review hearings in B.C.?” A developer can reproduce
the input using those codes without recording the reader’s message. Check the catalogue revision before
reusing a numeric code.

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

### Two different ways an answer can fail

1. **A prepared answer loses its evidence.** The [evidence tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/evidence.cjs#L6-L26)
   run a passing control, then change a passage, number, identifier or sequence while keeping the question and
   prepared wording fixed. The browser withholds the affected answer, links and follow-up.
2. **A generated answer fails verification.** The [consent tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L175-L192)
   change the simulated reply. The browser rejects the draft. Its independently checked Form 7 link and advocacy
   option remain usable.

## Amazon Bedrock and Oracle

There are three separate decisions. **Readiness** determines whether the service can try a model.
**Verification** determines whether the draft has adequate support. **Display** depends on the browser
still showing the same question and independently accepting the reply.

### From a topic code to a checked answer

The [live website](architecture/system-design.md#12-how-the-reference-service-uses-amazon-bedrock)
describes a two-call Bedrock flow. The [versioned prompt contracts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md)
let you review the expected inputs, outputs and audit decisions independently of any deployed build.

1. **Check readiness.** A question-free `status` request checks availability. A successful synthetic check
   can establish readiness for a model and catalogue edition. It cannot establish support for a new question.
2. **Build the question.** Read the zero-based intent and style in the
   [question template](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/prompts/ask-gee/question.json).
   Insert the approved topic labels. Changing `next` to `written` changes the requested style while keeping
   the same subject. Keep the tally choice and conversation history out of the prompt.
3. **Supply the evidence.** Resolve each approved source to a passage in the selected edition. If the
   edition changes, check the passage again. A focus hint guides the wording. Only the underlying material
   can support the claim.
4. **Generate the answer.** For an eligible public AI request, Amazon Nova 2 Lite writes the substantive
   reply from the selected passages. The service checks its format and citation keys before review.
   Some older fixtures ask the model to choose a follow-up for fixed wording. Keep those fixtures separate
   from the [public answer path](https://projectgee.com/rights/how-it-works#checks).
5. **Audit the draft.** A second call to the **same model** checks the numbered segments against original
   evidence and evaluates the suggested question separately. A model can repeat its own mistake. Give
   readers access to the original passages so they can check the answer themselves.
6. **Check the active view.** The browser checks the selection, citations, excerpts and any supplied
   confidence grade. Clearing the chat or replacing the question invalidates a late response.

### Generation and audit contracts

The [public v2 examples](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md#2-pair-the-answer-and-checker)
describe three model outputs. These are intermediate results. The [browser fixture](#decode-the-request-and-inspect-the-evidence)
receives the checked reply and its proof separately from the model interaction.

| Selected topics | Expected model fields | Check before review |
| --- | --- | --- |
| Single topic | `answer`, `source`, `ask` | A source of `-` signals insufficient support. |
| Focused topic | `answer`, `source` | Resolve the specified passage and use the reviewed follow-up from the focus entry. |
| Several topics | `answer`, `ask`, `cite` | An empty list signals insufficient support. Check each selected citation against the evidence. |

For the audit, keep the sentence order intact. Each row identifies the segment (`i`), decision (`d`)
and passage (`k`). A supported claim (`S`) requires the exact passage. A contradiction (`C`), unsupported
claim (`U`), missing qualification (`L`) or wrong number (`D`) blocks the answer. The suggested question
must be neutral (`X`). The draft must also pass relevance and safety checks.

**Try a failure case.** In the [simulated reply tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L164-L192),
changing the prepared source link stops the send. In a separate case the request completes, but the
response repeats `A25`. That draft stays hidden and the independently verified guide remains available.
Checking the request count tells you which side of the exchange caught the problem.

[Response handling and cancellation](architecture/service-contract.md#2-handle-a-response-safely) ·
[Malformed reply cases](quality/acceptance-cases.md#5-unavailable-ai-and-malformed-replies)

### What confidence means

**Oracle confidence** describes how closely a reply matches its supporting sources. Consider the fictional passage “The room opens at 10:00 by appointment only.”

| Example | Result |
| --- | --- |
| “The room opens at 10:00 by appointment only.” | **High** · Every generated sentence matches a complete supporting span after whitespace is normalised. Fully supported prepared wording also qualifies. |
| “You need an appointment to enter when the room opens at 10:00.” | **Moderate** · The wording changed and the evidence check passed. |
| A reply with no factual claims, or a valid older reply without a grade | **Not scored** · No usable grade is available. |
| “Walk in at 10:00.” | **Withheld** · The appointment condition was lost. No rating can rescue an unsupported draft. |

An inconsistent grade blocks the generated answer. The separate **Answer checks** count covers prepared
wording, topic, source and length. Neither measure gives a probability that a statement is true.
[See the confidence tests](quality/acceptance-cases.md#15-oracle-confidence-and-evidence-coverage).

**In Java**, [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md) checks each factual claim against the
original passage or an approved paraphrase. Changed numbers, missing conditions and unresolved conflicts can
override a favourable audit. One supported factual row out of two gives **50% evidence coverage** and a withheld
draft. Neutral requests do not count. See the [worked Java decision](#reproduce-an-oracle-decision).
[Trace the library example](examples/GeeFactCheckerOracle.md#2-work-through-a-fictional-schedule).

### Source selection, prompts and model profiles

- **Search.** The [browser catalogue](architecture/sources-and-search.md#1-know-what-each-count-measures) in snapshot `1917a48` has 229 entries across 201 primary URLs, 12 topics and 22 source types. Search runs locally. A search hit alone cannot support an answer.
- **Evidence.** The matching service snapshot has 256 general topics, 81 focused goals and 102 source keys. Multiple catalogue entries can point to one URL, and one topic can require several evidence keys.
  The [Java Model Context Protocol (MCP) library](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/41ffb756e408f4df4910ffe1912facaac57a5841/README.md#2-inspect-the-contract)
  looks up metadata by approved ID. A successful `lookup_public_source` for fictional `DEMO-007` returns
  the ID, title, edition and URL. The orchestrator still needs the actual passage. Connecting the library
  to the website is part of the design.
- **Model.** The reference configuration includes Amazon Nova 2 Lite and a conditional Claude Sonnet profile.
  Readiness checks determine which profile can serve a request. A configured model name cannot identify the live model.
- **Instructions.** Keep the [Ask Gee prompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee)
  and [v2 audit](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md)
  together. The audit checks each claim and the suggested question separately. Engineering prompts stay outside the reader’s request.

<a name="2-sample-request-flow"></a>

## Request flow

The **Java design** extends the [hearing example](#run-the-example) through the Java service contract.
Steps 1–3 take place in the tab. Steps 4–8 require a confirmed selection. Step 9 checks whether the reader
is still looking at the same question.

<picture>
  <source media="(max-width: 479px)" srcset="assets/request-mobile.svg?v=836dce671771">
  <source media="(max-width: 1080px)" srcset="assets/request-compact.svg?v=abbe9c12edef">
  <img src="assets/request-flow.svg?v=80b39ddf6159" width="100%"
       alt="How do I request an MHRB hearing? The browser offers Form 7. After confirmation, the service matches passages, Amazon Bedrock drafts and audits, and GeeFactCheckerOracle checks claims. The browser discards stale replies.">
</picture>

### The nine steps of a confirmed request

A startup `status` request checks availability without sending a question. It starts no answer attempt.

1. **Route locally.** Count `started` before [Routing Logic](architecture/routing-logic.md) runs.
   Match the hearing topic or ask for clarification.
2. **Show the prepared answer.** Check the wording and source links. Show Form 7 and section 25.
   Close the local attempt as `ready`. When AI is offline, the prepared guidance remains available.
3. **Review the selection.** The question reads “How can someone ask for review hearings in B.C.?”
   Editing updates the question. Dismissing it sends no answer request.
4. **Send this question to AI** starts a second attempt. The browser sends the confirmed selection
   to the answer service. The reader’s wording stays in the tab.
5. **Validate on the server.** Recheck access, intent, 1–8 distinct approved topics, style, tally choice,
   readiness and budget. If the selection changed meaning, require another review. Keep the tally out of model inputs.
6. **Retrieve the evidence.** Match passages from one catalogue edition under a shared deadline.
   Only a transient local read can be retried, once, within the time left.
7. **Draft and audit.** Use the general question and reviewed passages. Require 1–3 distinct citations.
   Run generation and checking at most once each.
8. **Verify.** Oracle checks the draft, audit and original evidence. Withhold any unsupported draft.
   The orchestrator checks the verdict, proof references, cancellation and remaining time.
9. **Display only a current reply.** The browser checks the response and its supporting passages. The fixture
   links `A25` to section 25. A duplicate citation or missing proof blocks display. Clearing the chat discards late replies.

## Java development stack

The [public CDK example](examples/GeeAwsInfrastructureCDK.md) exercises the Java 17 libraries with
fictional records and a simulated model. The scenarios `map`, `unsupported` and `cancel` exercise a cited
answer, an unavailable result and a cancelled request respectively. The tests below can run locally.

### One deadline across three stages

The [orchestrator](examples/GeeAgentOrchestrator.md) receives [`Selection(intent, topics, style, edition)`](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/6330144384d0372fa0153eef0227dc1720c54dbf/src/main/java/com/projectgee/orchestration/Contracts.java#L14-L69).
The caller keeps the original message out of the request and handles tally preferences separately.
[GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/6330144384d0372fa0153eef0227dc1720c54dbf/src/main/java/com/projectgee/orchestration/AgentOrchestrator.java#L130-L192)
uses one monotonic time budget. Time spent waiting for a worker reduces the time available to every later stage.

| Stage | Contract | Stop condition |
| --- | --- | --- |
| `Catalogue.lookup` | Select up to 128 passages from at most seven sources in the requested edition. | Reject the wrong edition. Only a transient catalogue failure permits one retry, with a 5–15 ms delay if time remains. |
| `Generator.generate` | Draft once using the selected evidence. Cite one to three distinct source keys. | A missing or unknown citation prevents verification. |
| `Checker.verify` | Compare the ordered draft, audit and original evidence. | Reject an unsupported claim, unknown proof ID or a mismatch between the cited sources and the sources behind the proof IDs. |
| Return | Recheck cancellation and remaining time. | Only `READY` carries the draft and verdict. Other outcomes expose no partial answer. |

### Reproduce an Oracle decision

The [Java tests](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/bc4658084dc8d519b85220b38d8c6205ffb1e76b/src/test/java/com/projectgee/oracle/OracleTest.java#L13-L99)
use fictional edition `may-2030`. Start with two sentences and cite `hours` and `guide` in that order.

> The room opens at 10:00 by appointment only. Printed maps are available at the welcome desk.

The first sentence matches passage `hours:1` and the second matches `guide:2`. The checker receives
these passages and an audit of the same draft. Each row identifies a sentence, a decision and a passage. Here `S` means supported, `U` means unsupported
and `X` denotes a neutral request. Change one input at a time.

| Test input | Result | Why |
| --- | --- | --- |
| `Claim(1, "S", "hours:1")` and `Claim(2, "S", "guide:2")` | `VERIFIED` · 2/2 | Both cited sources resolve to supporting passages. |
| Change the second row to `Claim(2, "U", "-")` | `UNSUPPORTED` · 1/2 | The first sentence still has proof. The entire draft is withheld. |
| Omit the second row while keeping both sentences | `INCOMPLETE` | The checker cannot account for the second sentence. |
| Replace sentence two with “Ask staff for help.”, use `X` and cite only `hours` | 1/1 factual claim | A neutral request adds no factual claim to the denominator. |
| Use “The room opens at 10:00.” for the hours claim | `MISSING_QUALIFICATION` | The time matches, but “by appointment only” was dropped. |

Use [`accepted()`](examples/GeeFactCheckerOracle.md#21-expected-decisions) to decide whether the answer can proceed.
A safety failure can block even a fully supported draft. With zero factual claims there is no coverage to report.

## Outcomes and failure paths

In the **telemetry design**, one question can start two attempts. If Form 7 appears and the optional
request times out, the browser counts two starts, one `ready` and one `timed_out`. A late reply changes neither.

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

### Reconcile a batch of counts

In a [closed synthetic run](examples/GeeAgentTelemetry.md#3-interpret-the-numbers), 12 client starts yield
seven ready, one unavailable, one cancelled, one timed out and one interrupted. That accounts for 11 endings.

| Measure | Calculation | Interpretation |
| --- | --- | --- |
| Observed completion | 11 ÷ 12 = 91.7% | The client observed an outcome for 11 attempts, including failed ones. |
| Ready per start | 7 ÷ 12 = 58.3% | Seven attempts produced a result the active view accepted. |
| Unexplained gap | 12 − 11 = 1 | One ending is unknown. The data cannot tell us whether the tab closed or a report was lost. |

Compare the same population and time window. A local answer followed by a confirmed request can yield
two client starts and one service start. Adding them would double-count the confirmed request.
In a live dashboard an attempt may also cross a reporting interval. Check pending work before interpreting a gap.

In this design, `POST /answer-metrics` batches exclude text, topic codes, source IDs, URLs, timestamps and visitor IDs.
A lost batch must never delay an answer or cause a resend. Compare operational totals with latency and errors
separately from page views, synthetic probes and optional usage totals.

[Malformed replies](quality/acceptance-cases.md#5-unavailable-ai-and-malformed-replies) ·
[Unfinished attempts](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts)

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

### Repository index

The index links to 11 public repositories and the published service contract. Package status describes
the code available for review. A working library alone cannot establish that the website uses it.

| Component | Status | Where to start |
| --- | --- | --- |
| Answer service | Contract | [Public request and response examples](architecture/service-contract.md) |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP) | Java 17 | [Public source metadata](examples/GeeAgentMCP.md) |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator) | Java 17 | [Deadlines and cancellation](examples/GeeAgentOrchestrator.md) |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry) | Java 17 | [Client and service counts](examples/GeeAgentTelemetry.md) |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK) | TypeScript | [AWS Cloud Development Kit (CDK) stack](examples/GeeAwsInfrastructureCDK.md) |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle) | Java 17 | [Claim verification and coverage](examples/GeeFactCheckerOracle.md) |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication) | Design guide | [Navigation, rendering and search](examples/GeeFrontendWebApplication.md) |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) | JavaScript | [Routing Logic and follow-ups](examples/GeeHorizontalPromptAndRouting.md) |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) | Catalogue | [Generation and audit instructions](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee) |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards) | JavaScript | [Sharing and clearing](examples/GeePrivacySafeguards.md) |
| [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation) | This guide | [Architecture](architecture/system-design.md) and [standards](#engineering-standards) |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform) | Test suites | [Browser, agent and release checks](examples/GeeTestingPlatform.md) |

### Test routing and consent independently

With Node.js 24 and Bash, run `bash scripts/test.sh` from the root of each JavaScript package. Both use
synthetic inputs and run without installation. These examples isolate decisions that are difficult to
diagnose from a final answer alone.

| Module | Exercise | Expected result |
| --- | --- | --- |
| [Routing](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/9a007399cb711281e7afc2cf555cac8387f5834a/README.md#1-try-it-locally) | Call `route('Form 7 or Form 11?')`. | A `clarify` result with `hearing` and `opinion`. The reader chooses a purpose before any form opens. |
| [Follow-up context](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/9a007399cb711281e7afc2cf555cac8387f5834a/src/routing.mjs) | Call `route('For my hearing', { topic: 'interpreter' })`. | The primary topic stays `interpreter`. The result sets `forTopic` to `hearing`. |
| [Review gate](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/8fd0738d40212f6768c641a0e3c85fcb3f57c641/README.md#3-connect-a-review) | Review the selection and change a topic before confirmation. | The old ticket cannot release the edited selection. Review the new choices. |
| [Recipient validation](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/8fd0738d40212f6768c641a0e3c85fcb3f57c641/test/privacy.test.mjs) | Confirm unchanged choices once, then reuse the ticket or change the recipient’s catalogue. | A ticket is single-use. The recipient independently checks which codes it permits. |

### Run the Java 17 tests

From the root of each Java repository, use Bash and the Java Development Kit (JDK) 17.

```bash
bash scripts/test.sh
```

The [MCP tests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/41ffb756e408f4df4910ffe1912facaac57a5841/src/test/java/com/projectgee/mcp/LookupTest.java)
cover approved lookups, invalid arguments and delayed replies.
The [Oracle tests](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/bc4658084dc8d519b85220b38d8c6205ffb1e76b/src/test/java/com/projectgee/oracle/OracleTest.java)
check changed numbers, missing conditions and conflicting passages. The [orchestrator suite](examples/GeeAgentOrchestrator.md)
checks deadlines and cancellation. [Telemetry](examples/GeeAgentTelemetry.md) checks separate client and service counts.
Each suite prints its package name and `checks passed`, then removes temporary classes.

To test the [consumer contract](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/aec5ab964ad500842cf7a9be639632b3099afb71/agent/README.md),
run `bash agent/test.sh` in that revision of GeeTestingPlatform. The fictional map request succeeds,
an unsupported answer returns only an unavailable outcome, and the original request succeeds again.
These checks run without a live model.

The [contributor guide](examples/GeeTestingPlatform.md) separates the offline browser suite from the
17 synthetic requests in the agent contract. Run `node run.cjs --matrix` in GeeTestingPlatform to list
the available contributor suites before choosing a broader test run.

## Release checks

GitHub Actions and each existing workflow are disabled. No push, pull request, schedule or manual dispatch
provides fresh evidence during the pause. Use the [local checks](standards/documentation.md#51-check-this-repository)
and [pinned browser example](#run-the-example). Record the commit and results, including skipped checks.
These checks do not deploy a website. The stages below describe the configured pipeline when enabled.

Maintainers with access to all 12 repositories can run [the read-only audit](scripts/check-actions-pause.sh)
with `bash scripts/check-actions-pause.sh` and an authenticated GitHub CLI. It checks both settings per repository.
Investigate any enabled setting, empty workflow list or access error before pushing. Keep the pause in place during troubleshooting.

| Website stage | What it checks |
| --- | --- |
| **Alpha** | Unit, Oracle, route and browser integration tests on the verified package. |
| **Gamma** | The browser harness and paced storage reads on the same package. |
| **Production** | A separate manual approval, matching package and public verification. |

For a change that touches answers and the catalogue, record the application revision, catalogue edition
and package digest together. Exercise a direct link, a prepared answer with AI offline, a verified reply
and a mismatched passage that must stay hidden. Clear the chat during a pending request. Confirm that
the earlier page still works with the current service before relying on it for rollback.

Rehearsals simulate storage and cannot authorise a release. Use the [review and release standard](standards/review-and-release.md)
to record which checks actually ran.

### Local development and test scope

When enabled, the [documentation workflow](.github/workflows/documentation.yml) runs the browser example on pushes and pull requests.
The [contributor suite](examples/GeeTestingPlatform.md) also checks the Java contract. Live AWS behaviour and the
telemetry batch format need separate verification.

For a CDK change, use the [local template and operator checks](examples/GeeAwsInfrastructureCDK.md).
The template tests inspect the generated resources. The operator tests use simulated commands so failures
can be reproduced without deploying to AWS.

<a name="4-engineering-standards"></a>

## Engineering standards

- [Technology](standards/technology.md) — Use native browser features, Java services, TypeScript for AWS CDK and Bash for automation.
- [Code](standards/engineering.md) — Define the contract, handle failures explicitly and test the boundaries.
- [Documentation](standards/documentation.md) — Include a diagram, a worked example and a way to verify it.
- [Review and release](standards/review-and-release.md) — Record [test evidence](quality/acceptance-cases.md) and explain how to recover if the change fails.

### Start a package or review a change

Use `Gee` followed by a descriptive name in PascalCase. Review every file and its history before publication.

Start with the [README template](templates/package-readme.md) and
[frontend example](examples/GeeFrontendWebApplication.md). Use a [decision record](templates/decision-record.md)
for a design choice, a [runbook](templates/runbook.md) for recovery and the
[review template](.github/pull_request_template.md) for evidence.

Pair the [package engineer prompt](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/package-engineer.md)
with the [frontend search work order](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/work-orders/frontend-source-search.txt).
Replace the package, task and write scope to match your change. Supply only the relevant, reviewed package files.

### Check the documentation locally

Read the guides on GitHub or use a Markdown viewer with Mermaid support. To work locally, clone the repository
with Git. Use Node.js 24 for the checks and `xmllint` for SVG syntax.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation.git
cd GeeTechnicalDocumentation
node scripts/check-docs.mjs
node scripts/request-flow.mjs --check
xmllint --nonet --noout assets/*.svg
```

Edit the [implementation comparison](scripts/answer-paths.mjs), [system architecture](scripts/system-architecture.mjs)
or [request flow](scripts/request-flow.mjs). Run the corresponding generator with Node.js, then
`node scripts/check-docs.mjs --refresh-images` to refresh the image links. Repeat the checks above.
Inspect the rendered README at desktop, compact and phone widths and check the text alternatives.
The architecture SVGs embed the [AWS mark](assets/hosted-on-aws.svg) so it remains visible in standalone views.

When a boundary changes, update the relevant chapter, this overview and the affected acceptance cases together.
Check diagrams, follow links and reproduce examples against the named source. If guidance proves inaccurate,
correct or revert the affected documentation and recheck its consumers. Documentation changes do not deploy software.

---

[Report a documentation issue](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/issues/new) · Use synthetic examples only.
