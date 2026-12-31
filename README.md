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
  <a href="https://projectgee.com/rights/how-it-works">How Gee works</a>
</p>

<p align="center">
  <a href="#run-the-example"><strong>Run the example</strong></a> &nbsp;·&nbsp;
  <a href="#amazon-bedrock-and-oracle">Bedrock &amp; Oracle</a> &nbsp;·&nbsp;
  <a href="#java-and-bash-migration">Java &amp; Bash</a> &nbsp;·&nbsp;
  <a href="#java-integration-design">Java integration</a> &nbsp;·&nbsp;
  <a href="#request-flow">Java request flow</a> &nbsp;·&nbsp;
  <a href="#repository-index">Package checks</a>
</p>

<a name="1-system-architecture"></a>
<a name="what-runs-where"></a>

## System architecture

**Privacy by default.** A reader asks **“How do I request an MHRB hearing?”** The browser can show the
Mental Health Review Board’s Form 7 even when AI is offline. It keeps the reader’s words in the tab.

**On ProjectGee.com**, pressing **Send** or tapping a suggested question can send public topic codes
immediately. The answer service on AWS Lambda asks Amazon Bedrock to draft an answer. Oracle asks the
same model to check the claims against the sources.
The browser checks the evidence and any [confidence grade](#what-confidence-means) before display.

**In private DEV**, [GeeRpcFormat and GeeAgentBusinessLogicImpl](#private-java-packages) validate a fictional request and prepare its evidence.
[GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md) coordinates a simulated model and
[GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md) checks each claim.
The [integration design](#java-integration-design) shows how these libraries could serve website requests.

<picture>
  <source media="(max-width: 479px)" srcset="assets/paths-mobile.svg?v=94d56a5ef627">
  <source media="(max-width: 959px)" srcset="assets/paths-compact.svg?v=7d6020ba507e">
  <img src="assets/paths-wide.svg?v=98d916360c0d" width="100%"
       alt="Hosted on AWS. The website answer service calls Amazon Bedrock to draft and audit. The browser checks proof and Oracle confidence. In private DEV, GeeRpcFormat checks messages, GeeAgentBusinessLogicImpl uses a simulated model and GeeFactCheckerOracle checks the evidence.">
</picture>

### Java and Bash migration

**Source status** · The website candidate at `f12b307` passed local checks for catalogue revision `475a23b4789059ff`.
Production deployment remains unverified.

| Component | Implementation | What the checks cover |
| --- | --- | --- |
| Website answers | A Java 21 gateway routes Bedrock drafting and review to separate Java functions | Tests cover 432 catalogue entries, 176 plans and 146 sources. Each of 972 synthetic requests passed only on its assigned worker. |
| Both websites | Bash starts the Java 21 builders | The patient page and answer package share a catalogue revision. The founder ZIP contains three public assets. |
| [Public test suite](examples/GeeTestingPlatform.md) | Bash and Java 21 for gateway, telemetry and alarm checks | 12 of 13 suites can run without Python. The service suite uses Python and Moto to simulate AWS. |
| [DEV agent](#java-development-stack) | Java 21 with a simulated model | Fictional requests exercise the orchestrator and deterministic verifier independently of the website. |

**Remaining Python** · At these revisions, 56 Python files remain in the private backend and 19 in the [test suite](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/a821c04bfbf0de546ef485b68061773819642f11/services).
They cover account and processing services, tests and release checks. The AWS page templates also embed Python handlers.

The [website promotion process](#release-checks) checks the existing answer revision. The Java gateway and its two workers
require separate, reviewed deployment packages. The [release checks](#release-checks) cover the Java and Bash entry points locally while Actions stays paused.

### Choose a starting point

| I want to… | Start here | What I can verify |
| --- | --- | --- |
| Run one example offline | [Browser test](#run-the-example) | A hearing answer, a rejected draft and a late reply after clearing. |
| Change a search result | [Source finder](examples/GeeFrontendWebApplication.md#2-run-the-source-finder) | A four-record page with local routing and review. |
| Investigate a missing answer | [Bedrock and Oracle](#amazon-bedrock-and-oracle) | Which checks can stop the reply and what the user keeps. |
| Work on a package | [Repository index](#repository-index) | Each package’s job, its first local check and when it needs a sibling checkout. |
| Review a change | [Local verification](#release-checks) · [Standards](#engineering-standards) | The checks to record while GitHub Actions is paused. |

## Run the example

Use **Git and Node.js 24** in a new directory. This [pinned browser test](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/cb03378c2b9bee8b29eb0c411263a1713ef428c9)
simulates the service in memory. After checkout it runs offline, without a browser, package install or AWS account.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform.git &&
cd GeeTestingPlatform &&
git checkout --detach cb03378c2b9bee8b29eb0c411263a1713ef428c9 &&
node web/run.cjs
```

**Expected result · 4 passed, 0 failed.** The groups cover routing, search, consent and evidence.
GitHub Actions is paused. [Record local results](#release-checks) when reviewing a change.

The test uses fictional links. The [Board publishes the actual form](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/).
Gee never submits it.

### Follow the test

The example turns on topic review. On the website, open **How Gee answers** and select
**Customize topics and answer style before sending** to review the selection first.

| Action | Expected result |
| --- | --- |
| [Open the guide with AI offline](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L42-L54) | The prepared reply still has the Form 7 link. |
| [Review the selection](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L115-L122) | Only `status` has been sent. It carries no question. |
| [Confirm the topic](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L123-L129) | The browser sends `ask/7/18/next/0`. The reply cites `A25` and links to section 25. |
| [Remove the proof or repeat a citation](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L175-L192) | The draft stays hidden. Form 7 and **Find an advocate** remain available. |
| [Let the request time out or clear the chat](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L222-L253) | The browser ignores a late reply. It never resends the question automatically. |

### Replay a failed answer

To see what changes on screen, put [this documentation checkout](#check-the-documentation-locally) beside
the pinned test checkout. Run the following command from `GeeTechnicalDocumentation`.

```bash
node scripts/trace-answer.mjs ../GeeTestingPlatform
```

The [trace](scripts/trace-answer.mjs) reads the JSON below and changes one thing per case. It checks the
outgoing request, the displayed answer and the links that remain after a failure.

```text
Offline fixture · POST /gee-answer · status then ask/7/18/next/0
README reply          shown
Missing proof         withheld
Repeated citation     withheld
Clear before reply    cleared
```

### Decode the request and inspect the evidence

Both calls use `POST /gee-answer`. The first body is `status`, which carries no question. After confirmation the fixture sends `ask/7/18/next/0`.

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

Read the proof row from left to right. Sentence **1** cites **A25**. The excerpt says what the panel
decides. A citation alone cannot replace that excerpt. This older fixture exercises browser handling
without a grade. Test [the current confidence rules](#what-confidence-means) separately.

### Two different ways an answer can fail

1. **A prepared answer loses its evidence.** The [evidence tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/evidence.cjs#L6-L26)
   run a passing control, then change a passage, number, identifier or sequence while keeping the question and
   prepared wording fixed. The browser withholds the affected answer, links and follow-up.
2. **A generated answer fails verification.** The [consent tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L175-L192)
   change the simulated reply. The browser rejects the draft. Its independently checked Form 7 link and advocacy
   option remain usable.

## Amazon Bedrock and Oracle

**Two private functions use Amazon Bedrock.** In the Java candidate, Find Answer drafts a reply. Fact Check asks the same
model to compare the draft with the selected passages. The gateway checks the operation and revision on both replies.
Only the gateway has a public route. Both calls can still make the same mistake.
Readers can [open the citations](https://projectgee.com/rights/how-it-works#checks) to check the wording themselves.

### From a topic code to a checked answer

| Step | What happens on the website | What can stop the reply |
| --- | --- | --- |
| **1 · Check availability** | The browser sends `status`. A scheduled probe checks the model and catalogue edition. | No ready profile. The prepared guide still works. |
| **2 · Select sources** | The answer service validates the codes and builds a general question from approved labels. It keeps the tally choice out of the prompt. | Invalid selection, outdated catalogue or insufficient budget. |
| **3 · Draft** | The active Bedrock model drafts from the selected passages. See [model profiles](#source-selection-prompts-and-model-profiles). | Missing evidence or invalid source references. |
| **4 · Audit** | A second call checks each claim against the original evidence and reviews the follow-up, relevance and safety. | Unsupported wording, changed numbers or lost conditions. |
| **5 · Display** | The browser checks the active selection, citations, excerpts and grade. | A stale reply, mismatched evidence or an inconsistent grade. |

The [answer service](architecture/system-design.md#12-how-the-reference-service-uses-amazon-bedrock) handles two kinds of selection.

- **General question.** The service can select up to seven sources. The answer cites one to three. Changing
  `next` to `written` in the [question template](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/prompts/ask-gee/question.json)
  changes the requested style while keeping the same subject.
- **Guided question.** One goal assigns passages to the sentences the model will write. The browser checks
  the ordered source references and a proof row for each sentence. It also checks that the answer, citations,
  proof and follow-up belong together. A changed follow-up alone can invalidate the reply.

**When the reader asks a follow-up.** Suppose the reader asks for simpler wording and then for a written
request. In website revision `0ba5823`, the browser can add `pw` to the request. The two letters describe
the choices, so the service can continue without receiving the earlier messages. Oracle checks the new draft
against the original passages. The [browser checks](architecture/data-boundaries.md#coded-follow-ups)
also reject a reply for a different sequence.

### What confidence means

Suppose the source says **“The room opens at 10:00 by appointment only.”** The **Oracle confidence**
meter describes the evidence behind the reply. A supported paraphrase can earn High.

| Reader sees | Example | Why |
| --- | --- | --- |
| **High** | “The room opens at 10:00. You need an appointment.” | The evidence covers both sentences, including the appointment condition. |
| **Moderate** | “The room opens at 10:00 by appointment only. Ask staff for help.” | The fact has support. The extra sentence is an allowed suggestion without its own passage. |
| **Not scored** | A reply with no factual claim, or a valid older response without a grade | There is no grade to show. |
| **Draft withheld** | “Walk in at 10:00.” | The claim drops the appointment requirement. The reader keeps access to the guide. |

If a factual claim lacks support, the draft stays hidden. The browser also rejects an inconsistent grade.
Fully supported prepared wording can also earn High. The separate **Answer checks** count covers
wording, topic, source and length. Neither measure estimates the probability that the answer is true.
[Check the grading cases](quality/acceptance-cases.md#15-oracle-confidence-and-evidence-coverage).

**The DEV verifier uses a separate measure.** [GeeFactCheckerOracle](#reproduce-an-oracle-decision) reports evidence
coverage across factual claims. One supported claim out of two gives 50% coverage and a withheld draft.
A neutral request adds nothing to that denominator. Use `accepted()` for the decision.

### Generation and audit contracts

The [public v2 examples](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md#2-pair-the-answer-and-checker)
describe three intermediate model outputs. The focused example in that revision uses a reviewed follow-up.
The [website’s guided path](#from-a-topic-code-to-a-checked-answer) has a separate contract. The browser
receives the checked answer and its evidence.

| Selected topics | Expected model fields | Check before review |
| --- | --- | --- |
| Single topic | `answer`, `source`, `ask` | A source of `-` signals insufficient support. |
| Focused topic | `answer`, `source` | Resolve the specified passage and use the reviewed follow-up from the focus entry. |
| Several topics | `answer`, `ask`, `cite` | An empty list signals insufficient support. Check each selected citation against the evidence. |

For the audit, keep the sentence order intact. Each row identifies the segment (`i`), decision (`d`)
and passage (`k`). A supported claim (`S`) requires the exact passage. A contradiction (`C`), unsupported
claim (`U`), missing qualification (`L`) or wrong number (`D`) blocks the answer. The suggested question
must be neutral (`X`). The draft must also pass relevance and safety checks.

### Source selection, prompts and model profiles

- **Search.** The [website catalogue](architecture/sources-and-search.md#1-know-what-each-count-measures)
  in snapshot `33826bf` has 250 entries across 222 distinct primary URLs. A search hit alone cannot support a claim.
- **Evidence.** The matching service has 256 general topics, 83 guided goals and 145 source keys.
  The [Java Model Context Protocol (MCP) library](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/aaf3420cdbd8cb9eb741739f379e5320ae0b3dca/README.md#2-inspect-the-contract)
  looks up metadata by approved ID. A successful `lookup_public_source` for fictional `DEMO-007` returns
  the ID, title, edition and URL. The orchestrator still needs the actual passage. Connecting the library
  to the website is part of the design.
- **Model.** The site names Amazon Nova 2 Lite. A conditional Claude Sonnet profile also appears in configuration.
  Check the served build and its readiness record before attributing a request to a model.
- **Instructions.** Keep the [Ask Gee prompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts#1-ask-gee)
  and [v2 audit](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md)
  together. The audit checks each claim and the suggested question separately. Engineering prompts stay outside the reader’s request.

## Website and API

**What leaves the browser?** On the website, **Send** and suggested questions can request AI immediately.
For a preview, open **How Gee answers** and turn on **Customize topics and answer style before sending**.
The request includes intent, topic codes, style and tally preference. A follow-up can add up to ten
[codes for earlier and current choices](architecture/data-boundaries.md#coded-follow-ups).
Search terms, typed messages and the transcript stay in the tab. A topic can still reveal a sensitive interest. Bedrock may process the general question and public sources
in Canada or the United States.

Follow the [reader’s walkthrough](https://projectgee.com/rights/how-it-works) or inspect the
[route and keyboard checks](architecture/web-experience.md#11-patient-site).
A question-free availability check can retry once. The browser never automatically replays an answer request.
After a catalogue version mismatch, it can refresh the public data and offer one user-initiated retry
with the tally off. Failed evidence checks do not offer that retry.

### Page delivery and API routes

| Route | Reference behaviour |
| --- | --- |
| `GET /rights` | Amazon API Gateway forwards the request. The renderer selects the page by host and path and verifies the Amazon S3 bundle on load. An unknown route returns 404 and an unusable bundle returns 503. |
| `POST /gee-answer` | A status check sends no question. An answer request carries the coded selection. EventBridge schedules a synthetic check every 30 minutes. DynamoDB holds the readiness result for the model and edition. |
| `POST /answer-metrics` | Numeric reports contribute to operational totals in CloudWatch. Page loads, optional question-type counts and style totals stay separate. |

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

**Knowledge Base** opens the [public catalogue](https://projectgee.com/rights/data-sources) from the main navigation.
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
The offline fixture tests one topic at a time.
The [four-record source finder](examples/GeeFrontendWebApplication.md) is a separate public application.
It uses the routing and privacy modules to filter local records without a model request.

### Reading Our Stats

[Our Stats](https://projectgee.com/rights/how-it-works?view=stats) uses the existing **How Gee works**
page. Its controlled tests and its entry-page counter measure different things.

| Question | Measure | How to interpret it |
| --- | --- | --- |
| Did the reply answer the question? | [Answer review](quality/acceptance-cases.md#answer-review) | Compare builds within one question set. Unanswered questions stay in the denominator. |
| How fast did the service respond? | [One-minute runs](quality/acceptance-cases.md#one-minute-on-aws) | Six simulated sessions exercise delivery. A quick reply can still miss the question. |
| Did the feedback buttons work? | Test ratings and reports | These are deliberate test submissions. They cannot measure reader satisfaction. |
| How often did an entry page load? | Shared page counter | Reloads can count again. An unavailable counter has no value to display. |

The five-minute health check reads the homepage, rights guide, answer readiness and the visitor counter
on both ProjectGee.com hostnames. It skips model generation and does not increment the count. A passing
probe shows that those reads worked. It cannot establish answer quality or successful visitor writes.

**Why check twice?** In the baseline review, all 100 replies had source support, but only **84** fully
answered the question. In build 311, Oracle accepted all 242 sentences. A separate review found two
answers that exceeded the evidence. [Compare the original five runs](https://projectgee.com/rights/how-it-works?view=stats#original).

The [harder questions](https://projectgee.com/rights/how-it-works?view=stats#answers) are a separate
set of 100 fictional scenarios. On 31 December 2026 the 16:50 UTC run passed 98, and the 17:01 UTC
retest passed all 100 under a separate AI review. The topic chart still describes the 16:50 run.
These figures apply only to those tests.

<a name="design"></a>
<a name="target-architecture"></a>

## Java integration design

The [proposed integration](architecture/system-design.md#11-what-changes-in-the-completed-design)
would require confirmation before each AI request. One Java service would enforce a shared deadline.
Today the [website](#website-and-api) offers that review as an option. The private Java example uses a simulated model.

<picture>
  <source media="(max-width: 559px)" srcset="assets/system-mobile.svg?v=783d5c4e56a6">
  <source media="(max-width: 879px)" srcset="assets/system-compact.svg?v=d0a5b256126f">
  <img src="assets/system-architecture.svg?v=8746a05a5c24" width="100%"
       alt="Java integration design. Hosted on AWS. The browser keeps the original question. API Gateway routes pages, answers and metrics separately. Only answer requests enter the private orchestration path. GeeRpcFormat validates internal messages and GeeAgentBusinessLogicImpl connects the prompts and evidence checks. If a check fails, the guide remains available.">
</picture>

<p align="center">
  <a href="assets/system-architecture.svg">Full-size diagram</a> &nbsp;·&nbsp;
  <a href="#component-handoffs">Text walkthrough</a> &nbsp;·&nbsp;
  <a href="#repository-index">Repository index</a>
</p>

### Component handoffs

The [hearing fixture](#decode-the-request-and-inspect-the-evidence) illustrates the selection. Here is
how the proposed service would handle it. The browser owns the wording, the service owns the deadline
and the catalogue supplies the evidence.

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
| [GeeRpcFormat](#private-java-packages) | Checks the internal messages passed between components. The public website keeps its own [wire format](architecture/service-contract.md). | An unknown version or unexpected field stops the handoff. |
| [GeeAgentBusinessLogicImpl](#private-java-packages) | Connects the selected evidence and pinned prompts to the draft and review operations. | Without matching evidence, return the outcome alone. |
| [GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md) | Takes the selection, deadline and cancellation signal. The time budget includes queueing, retrieval, generation and verification. | A cancelled or expired request returns no draft. |
| [GeeAgentMCP](#source-selection-prompts-and-model-profiles) and the catalogue | Resolve an approved source ID to its title, URL and edition. The catalogue supplies up to 128 passages from at most seven sources. | A title alone cannot support a claim. A changed edition needs a fresh review. |
| [Generation and audit prompts](#generation-and-audit-contracts) | Bedrock receives a general question and reviewed passages. A second call audits the ordered draft against those passages. | Missing or unknown citations block the draft before the audit. |
| [GeeFactCheckerOracle](examples/GeeFactCheckerOracle.md) | Compares each factual claim, the audit and the original evidence. Returns a verdict with supporting passage IDs. | A missing condition or unsupported number withholds the entire reply. |

**3. From a verdict back to the reader**

Only the Java result `READY` carries a draft and verdict. The service returns the excerpt behind each passage ID. The browser
checks that the selection is still active and the [proof matches each citation](#decode-the-request-and-inspect-the-evidence).
If the reader cleared the chat while the model was working, the reply stays off screen.

**Two routes work independently of the answer.** If the model times out, the reader can still open Form 7.

- `GET /rights` sends the [page renderer](#page-delivery-and-api-routes) to a cached or verified Amazon S3
  bundle. The renderer selects the page and returns a fresh content security policy.
- `POST /answer-metrics` accepts batches of counts. [GeeAgentTelemetry](examples/GeeAgentTelemetry.md)
  separates client attempts from service outcomes. CloudWatch receives totals. A missing count never
  triggers another model request.

**For release checks**, [GeeAwsInfrastructureCDK](examples/GeeAwsInfrastructureCDK.md) defines the infrastructure,
[GeeTestingPlatform](examples/GeeTestingPlatform.md) exercises failures with fictional inputs, and
[GeeTechnicalDocumentation](#release-checks) connects the interface contracts to the checks reviewers can run.

<a name="2-sample-request-flow"></a>

## Request flow

The **Java design** extends the [hearing example](#run-the-example) through the Java service contract.
Steps 1–3 take place in the tab. Steps 4–8 require a confirmed selection. Step 9 checks whether the reader
is still looking at the same question.

<picture>
  <source media="(max-width: 479px)" srcset="assets/request-mobile.svg?v=c755c2fd346f">
  <source media="(max-width: 1080px)" srcset="assets/request-compact.svg?v=28b684ce1428">
  <img src="assets/request-flow.svg?v=7692eba9c537" width="100%"
       alt="Java integration design. How do I request an MHRB hearing? The browser offers Form 7. After confirmation, the service matches passages, Amazon Bedrock drafts and audits, and GeeFactCheckerOracle checks claims. The browser discards stale replies.">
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
5. **Validate on the server.** Check the internal selection with GeeRpcFormat. Recheck access, intent, 1–8 distinct approved topics, style, tally choice,
   readiness and budget. If the selection changed meaning, require another review. Keep the tally out of model inputs.
6. **Retrieve the evidence.** Match passages from one catalogue edition under a shared deadline.
   Only a transient local read can be retried, once, within the time left.
7. **Draft and audit.** GeeAgentBusinessLogicImpl selects the prompt pair for the general question and reviewed passages. Require 1–3 distinct citations.
   Run generation and checking at most once each.
8. **Verify.** Oracle checks the draft, audit and original evidence. Withhold any unsupported draft.
   The orchestrator checks the verdict, proof references, cancellation and remaining time.
9. **Display only a current reply.** The browser checks the response and its supporting passages. The fixture
   links `A25` to section 25. A duplicate citation or missing proof blocks display. Clearing the chat discards late replies.

## Java development stack

The Java 21 agent in **GeePrivateBackend** runs fictional scenarios through a simulated model.
The handler counts a start before validating the input and schedules an aggregate export even when
validation fails. The [two private packages](#private-java-packages) build separately from the handler.

In the `map` case the reader gets a cited answer. In `unsupported` the agent withholds the draft.
In `cancel` it stops before returning an answer.

| What to verify | Where it runs | Expected result |
| --- | --- | --- |
| [Java consumer contract](#run-the-java-21-tests) | Local adapter | 17 requests, including recovery after failures |
| Versioned RPC | Private DEV build | 519 checks across 20 schemas, then 24 versioned handler cases |
| Asset fixtures | Private DEV build | Seven fictional processor outputs and eleven evidence records satisfy their contracts |
| [CDK operator tests](examples/GeeAwsInfrastructureCDK.md#1-review-a-change) | Simulated AWS commands | Nine invocations without cloud access |
| [DEV smoke check](examples/GeeAwsInfrastructureCDK.md) | Deployed private function | The runtime is `java21`, the digest matches and only `map` returns text across the same nine cases |

### Private Java packages

Both packages live under `agent/` in **GeePrivateBackend**. The source links below require repository access.
Anyone can run the [public adapter tests](#run-the-java-21-tests) with Bash and JDK 21.

| Package | Contract | Run from the backend root |
| --- | --- | --- |
| [GeeAgentBusinessLogicImpl](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend/blob/main/agent/GeeAgentBusinessLogicImpl/README.md) | Loads the reviewed prompt pair, coordinates drafting and verification, and withholds unsupported answers. | `bash agent/build.sh --logic-only` |
| [GeeRpcFormat](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend/blob/main/agent/GeeRpcFormat/README.md) | Version 1.0.0 bundles JSON Schema and Java checks for messages, typed assets, evidence and totals. | `bash agent/build.sh --rpc-only` |

**Try a version boundary.** A DEV caller sends `{"version":1,"scenario":"map"}`. The handler checks the
selection, loads the fictional passages and verifies the draft. Only a supported result carries answer text.
Change the version to `2` and the same caller receives `{"version":1,"outcome":"unavailable"}`.
An older caller can still send `{"scenario":"map"}` and receive the original unversioned response.
These messages exercise the private adapter. The [website example](#run-the-example) uses public topic codes.

**Check a release candidate.** Run `bash agent/scripts/test-build.sh` to rebuild all three archives,
exercise both request formats and check recovery after a corrupt input. Only `agent.jar` contains the
Lambda handler. Record its digest alongside the source revision. The two library JARs are build outputs.
Keep the website gateway and its Bedrock workers on their own release path.

### One deadline across three stages

The [orchestrator](examples/GeeAgentOrchestrator.md) receives [`Selection(intent, topics, style, edition)`](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/0713aa9af2ed55c3969d922ddd09c019a762fa0b/src/main/java/com/projectgee/orchestration/Contracts.java#L14-L69).
The caller keeps the original message out of the request and handles tally preferences separately.
[GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/0713aa9af2ed55c3969d922ddd09c019a762fa0b/src/main/java/com/projectgee/orchestration/AgentOrchestrator.java#L130-L192)
uses one monotonic time budget. Time spent waiting for a worker reduces the time available to every later stage.

| Stage | Contract | Stop condition |
| --- | --- | --- |
| `Catalogue.lookup` | Select up to 128 passages from at most seven sources in the requested edition. | Reject the wrong edition. Only a transient catalogue failure permits one retry, with a 5–15 ms delay if time remains. |
| `Generator.generate` | Draft once using the selected evidence. Cite one to three distinct source keys. | A missing or unknown citation prevents verification. |
| `Checker.verify` | Compare the ordered draft, audit and original evidence. | Reject an unsupported claim, unknown proof ID or a mismatch between the cited sources and the sources behind the proof IDs. |
| Return | Recheck cancellation and remaining time. | Only `READY` carries the draft and verdict. Other outcomes expose no partial answer. |

### Reproduce an Oracle decision

The [Java tests](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/9de66e64019b55f0242ba4758d945abeb89b0c93/src/test/java/com/projectgee/oracle/OracleTest.java#L13-L117)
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

Three labels describe different events. The fixture’s `answered` is a response on the wire.
Java’s `READY` allows the service to return a draft. Client telemetry records `ready` only when the
active view accepts a result. A late reply can succeed at the service and never reach the screen.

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
In the [source finder](examples/GeeFrontendWebApplication.md), try **Form 7 or Form 11?** and click twice.
The displayed clarification completes one attempt as `ready`. Closing the choices cannot turn it into a cancellation.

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

Start with the smallest test that can reproduce the behaviour. When a reply is missing from the website,
[replay the response](#replay-a-failed-answer) before investigating a [Java verdict](#reproduce-an-oracle-decision).
When a count is missing, compare [client and service attempts](#reconcile-a-batch-of-counts) separately.

### Repository index

**12 repositories** · 11 public and one private. The [private Java packages](#private-java-packages) share the backend repository.
Choose a repository for its source or a command for setup instructions. Run the command at that repository’s root.
Contributors without backend access can use the [public service contract](architecture/service-contract.md).

| Repository | What it owns | First local check |
| --- | --- | --- |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP) | [Metadata for one public ID](examples/GeeAgentMCP.md) | [`bash scripts/test.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/main/README.md#1-run-the-tests) |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator) | [Shared deadline and cancellation](examples/GeeAgentOrchestrator.md) | [`bash scripts/test.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/main/README.md#2-run-the-checks) |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry) | [Client and service counts](examples/GeeAgentTelemetry.md) | [`bash scripts/test.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/main/README.md#2-run-the-tests) |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK) | [Private DEV infrastructure](examples/GeeAwsInfrastructureCDK.md) | [Install dependencies, then `npm test`](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/main/README.md#2-verify-locally) |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle) | [Claims, evidence and verdicts](examples/GeeFactCheckerOracle.md) | [`bash scripts/test.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/main/README.md#1-run-the-tests) |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication) | [Four-record source finder](examples/GeeFrontendWebApplication.md) | [`bash scripts/build.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/README.md#1-run-locally) |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting) | [Local topic selection](examples/GeeHorizontalPromptAndRouting.md) | [`bash scripts/test.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/main/README.md#1-try-it-locally) |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts) | [Generation and audit prompts](#generation-and-audit-contracts) | [`bash scripts/verify.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/README.md#4-verify-a-change) |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards) | [Review tickets and counters](examples/GeePrivacySafeguards.md) | [`bash scripts/test.sh`](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/main/README.md#2-run-the-checks) |
| [GeePrivateBackend](https://github.com/Project-Gee-MH-Advocacy/GeePrivateBackend) **Private** | [Website API](architecture/service-contract.md) and [private DEV packages](#private-java-packages) | Maintainers only · `bash agent/scripts/test-lock.sh` |
| [GeeTechnicalDocumentation](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation) | [Architecture and standards](architecture/system-design.md) | [`node scripts/check-docs.mjs`](#check-the-documentation-locally) |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform) | [Offline website behaviour](examples/GeeTestingPlatform.md) | [`node web/run.cjs`](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/README.md#try-a-change) |

**Set up only what your check needs.** The four Java libraries use JDK 21 and Bash. Browser modules
use Node.js 24. CDK needs its locked npm dependencies. The prompt package also has manifest and recovery
tests. For the test platform, `npm test` covers 13 suites, including the Java consumer contract.
Run [the source finder integration](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/README.md)
separately with its four pinned siblings. A standalone frontend checkout can be newer than this test set.

### Test routing and consent independently

With Node.js 24 and Bash, run `bash scripts/test.sh` in each of the routing and privacy repositories.
Both use synthetic inputs and run without installation. Then [build the source finder](examples/GeeFrontendWebApplication.md#2-run-the-source-finder)
to exercise both packages in the same page.

| Module | Exercise | Expected result |
| --- | --- | --- |
| [Routing](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/d186d77c6314a2c6ad9071ae47c803b528e0ef3a/README.md#1-try-it-locally) | Call `route('Form 7 or Form 11?')`. | A `clarify` result with `hearing` and `opinion`. The reader chooses a purpose before any form opens. |
| [Follow-up context](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/d186d77c6314a2c6ad9071ae47c803b528e0ef3a/src/routing.mjs) | Call `route('For my hearing', { topic: 'interpreter' })`. | The primary topic stays `interpreter`. The result sets `forTopic` to `hearing`. |
| [Review gate](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/8fd0738d40212f6768c641a0e3c85fcb3f57c641/README.md#3-connect-a-review) | Review the selection and change a topic before confirmation. | The old ticket cannot release the edited selection. Review the new choices. |
| [Recipient validation](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/8fd0738d40212f6768c641a0e3c85fcb3f57c641/test/privacy.test.mjs) | Confirm unchanged choices once, then reuse the ticket or change the recipient’s catalogue. | A ticket is single-use. The recipient independently checks which codes it permits. |

<a name="run-the-java-17-tests"></a>

### Run the Java 21 tests

From the root of each Java repository, use Bash and the Java Development Kit (JDK) 21.

```bash
bash scripts/test.sh
```

The [MCP tests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/aaf3420cdbd8cb9eb741739f379e5320ae0b3dca/src/test/java/com/projectgee/mcp/LookupTest.java)
cover approved lookups, invalid arguments and delayed replies.
The [Oracle tests](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/9de66e64019b55f0242ba4758d945abeb89b0c93/src/test/java/com/projectgee/oracle/OracleTest.java)
check changed numbers, missing conditions and conflicting passages. The [orchestrator suite](examples/GeeAgentOrchestrator.md)
checks deadlines and cancellation. [Telemetry](examples/GeeAgentTelemetry.md) checks separate client and service counts.
Each suite prints its package name and `checks passed`, then removes temporary classes.

For the cross-language counter check, use Node.js 24 and put GeePrivacySafeguards beside
GeeAgentTelemetry. Run `bash scripts/check-contract.sh` from GeeAgentTelemetry. The fixture has
12 starts, 11 observed endings and one optional rephrase. The rephrase leaves the missing outcome open.

To test the [consumer contract](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/a821c04bfbf0de546ef485b68061773819642f11/agent/README.md),
run `bash agent/test.sh` in that revision of GeeTestingPlatform. The fictional map request succeeds,
an unsupported answer returns only an unavailable outcome, and the original request succeeds again.
These checks run without a live model.

The [contributor guide](examples/GeeTestingPlatform.md) separates the offline browser suite from the
17 synthetic requests in the agent contract. Run `node run.cjs --matrix` in GeeTestingPlatform to list
the available contributor suites before choosing a broader test run.

## Release checks

**Local verification only.** GitHub Actions is paused across all 12 Project Gee repositories.
Keep it disabled until the owner explicitly resumes it. Run the [local checks](standards/documentation.md#51-check-this-repository)
and [pinned browser example](#run-the-example). Record the commit, commands, results and skipped checks.
The stages below describe the pipeline when enabled. Documentation checks never deploy a website.

To exercise the [public gateway, telemetry and monitoring checks](examples/GeeTestingPlatform.md) with Bash and JDK 21,
run these commands from [GeeTestingPlatform at `a821c04`](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/a821c04bfbf0de546ef485b68061773819642f11).

```bash
bash tests/gateway.sh unit
bash telemetry/run.sh
bash beta/monitoring.sh
```

**Backend maintainers only.** Run `bash agent/scripts/test-lock.sh` before fetching dependencies.
Run `bash ci/check-release.sh` to check the pinned contributor suite, release commands, preview, monitor and gateway locally.
A GitHub branch records source history. Verify the deployed revision and artifact digests independently before declaring a cutover.

**Public checks.** Use the
[DEV operator checks](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/b2bfc4af54ef8cf46a182b6965a9c57f630a4e05/scripts/test-dev.sh) to simulate
nine invocations without accessing AWS. Only the map scenario can return answer text.

Maintainers with access to all 12 repositories can run [the read-only audit](scripts/check-actions-pause.sh)
with `bash scripts/check-actions-pause.sh` and an authenticated GitHub CLI. It checks both settings per repository.
Investigate any enabled setting, empty workflow list or access error before pushing. Keep the pause in place during troubleshooting.

| Website stage | What it checks |
| --- | --- |
| **Alpha** | Unit, Oracle, route and browser integration tests on the verified package. |
| **Gamma** | The browser harness and paced storage reads on the same package. |
| **Production** | A separate manual approval, matching package and public verification. |

For a change to answers and the catalogue, record the application revision, catalogue edition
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

With sibling checkouts, [check the package READMEs](standards/documentation.md#52-check-package-readmes)
for broken navigation and stale links. This check runs offline.

With the [test checkout](#run-the-example) beside this one, run
`node scripts/trace-answer.mjs ../GeeTestingPlatform` to check the displayed payload against the browser harness.

The two architecture headers share the [AWS mark loader](scripts/aws-mark.mjs).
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
