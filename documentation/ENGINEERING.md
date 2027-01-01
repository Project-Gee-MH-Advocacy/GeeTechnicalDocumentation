# How Gee checks an answer

[Overview](../README.md) · [Run the example](LOCAL_DEVELOPMENT.md#replay-the-evidence-example) · [AWS inventory](architecture/aws.md) · [Package guide](PACKAGES.md)

The same hearing question lets us test three things independently. Can the reader find the form? Does each sentence have evidence? If a reply arrives late, does it still belong on this screen?

- **Follow** — [Hearing example](#run-the-example)
  - **What it describes** — A public, pinned browser simulation with a deliberately simplified reply
- **Follow** — [Bedrock and Fact Checker](#amazon-bedrock-and-fact-checker)
  - **What it describes** — Generation, evidence and the limits of a second model call
- **Follow** — [Website and API](#website-and-api)
  - **What it describes** — Codes, routes, source search and the difference between a successful check and a useful answer
- **Follow** — [Two Java builds](#java-integration-design)
  - **What it describes** — The website answer gateway, the simulated development agent and a proposed integration
- **Follow** — [Outcomes](#outcomes-and-failure-paths)
  - **What it describes** — Why a server success and a cleared conversation can both be correct
- **Follow** — [Release checks](#release-checks)
  - **What it describes** — Test scope, version boundaries and rollback

## Run the example

**“How do I request an MHRB hearing?”** is the input to this Mental Health Review Board example.
[Run it locally](LOCAL_DEVELOPMENT.md#replay-the-evidence-example) or follow the test below.
The simulated page uses fictional links. The [Board publishes the actual form](https://www.bcmhrb.ca/i-am-a-patient/apply-for-a-hearing/).
Gee never submits it.

### Follow the test

The example turns on topic review. On the website, open **How Gee answers** and select
**Customize topics and answer style before sending** to review the selection first.

- **Action** — [Open the guide with AI offline](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L42-L54)
  - **Expected result** — The prepared reply still has the Form 7 link.
- **Action** — [Review the selection](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L115-L122)
  - **Expected result** — Only `status` has been sent. It carries no question.
- **Action** — [Confirm the topic](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L123-L129)
  - **Expected result** — The browser sends `ask/7/18/next/0`. The reply cites `A25` and links to section 25.
- **Action** — [Remove the proof or repeat a citation](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L175-L192)
  - **Expected result** — The draft stays hidden. Form 7 and **Find an advocate** remain available.
- **Action** — [Let the request time out or clear the chat](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L222-L253)
  - **Expected result** — The browser ignores a late reply. It never resends the question automatically.

### Replay a failed answer

The [trace](scripts/trace-answer.mjs) reads the JSON below and changes one thing per case. It checks the
outgoing request, the displayed answer and the links that remain after a failure.

```text
Offline fixture · POST /gee-answer · status then ask/7/18/next/0
Supported reply       shown
Missing proof         withheld
Repeated citation     withheld
Clear before reply    cleared
```

### Decode the request and inspect the evidence

Both calls use `POST /gee-answer`. The first body is `status`, which carries no question. After confirmation the fixture sends `ask/7/18/next/0`.

- **Field** — Operation
  - **Value** — `ask`
  - **Meaning in the fixture** — Request an answer after review
- **Field** — Intent
  - **Value** — `7`
  - **Meaning in the fixture** — “How can someone ask for”
- **Field** — Topic
  - **Value** — `18`
  - **Meaning in the fixture** — “review hearings”
- **Field** — Style
  - **Value** — `next`
  - **Meaning in the fixture** — Explain the answer and a practical next step
- **Field** — Optional tally
  - **Value** — `0`
  - **Meaning in the fixture** — Off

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

## Amazon Bedrock and Fact Checker

**Two private workers share one model for rights answers.** Find Answer drafts a reply. Fact Check asks the same
model to compare it with the selected passages. The router selects the gateway revision that matches the browser.
The gateway checks the operation and revision on both replies. Both model calls can make the same mistake.
Readers can [open the citations](https://projectgee.com/rights/how-it-works#checks) to check the wording themselves.

### From a topic code to a checked answer

- **Step** — **1 · Check availability**
  - **What happens on the website** — The browser sends `status`. The service checks readiness for the model and edition.
  - **What can stop the reply** — No ready profile. The prepared guide still works.
- **Step** — **2 · Select sources**
  - **What happens on the website** — The answer service validates the codes and builds a general question from approved labels. It keeps the tally choice out of the prompt.
  - **What can stop the reply** — Invalid selection, outdated catalogue or insufficient budget.
- **Step** — **3 · Draft**
  - **What happens on the website** — The active Bedrock model drafts from the selected passages. See [model profiles](#source-selection-prompts-and-model-profiles).
  - **What can stop the reply** — Missing evidence or invalid source references.
- **Step** — **4 · Audit**
  - **What happens on the website** — A second call checks each claim against the original evidence and reviews the follow-up, relevance and safety.
  - **What can stop the reply** — Unsupported wording, changed numbers or lost conditions.
- **Step** — **5 · Display**
  - **What happens on the website** — The browser checks the active selection, citations, excerpts and grade.
  - **What can stop the reply** — A stale reply, mismatched evidence or an inconsistent grade.

The [answer service](architecture/system-design.md#12-how-the-reference-service-uses-amazon-bedrock) handles two kinds of selection.

- **General question.** The service can select up to seven sources. The answer cites one to three. Changing
  `next` to `written` in the [question template](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/ask-gee/question.json)
  changes the requested style while keeping the same subject.
- **Guided question.** One goal assigns passages to the sentences the model will write. The browser checks
  the ordered source references and a proof row for each sentence. It also checks that the answer, citations,
  proof and follow-up belong together. A changed follow-up alone can invalidate the reply.

**When the reader asks a follow-up.** Suppose the reader asks for simpler wording and then for a written
request. In website revision `0ba5823`, the browser can add `pw` to the request. The two letters describe
the choices, so the service can continue without receiving the earlier messages. The Fact Checker compares the new draft
against the original passages. The [browser checks](architecture/data-boundaries.md#coded-follow-ups)
also reject a reply for a different sequence.

### What confidence means

Suppose the source says **“The room opens at 10:00 by appointment only.”** The **Source support** label in chat
shows the Fact Checker confidence grade. A supported paraphrase can earn High.

- **Reader sees** — **High**
  - **Example** — “The room opens at 10:00. You need an appointment.”
  - **Why** — The evidence covers both sentences, including the appointment condition.
- **Reader sees** — **Moderate**
  - **Example** — “The room opens at 10:00 by appointment only. Ask staff for help.”
  - **Why** — The fact has support. The extra sentence is an allowed suggestion without its own passage.
- **Reader sees** — **Not scored**
  - **Example** — A reply with no factual claim, or a valid older response without a grade
  - **Why** — There is no grade to show.
- **Reader sees** — **Draft withheld**
  - **Example** — “Walk in at 10:00.”
  - **Why** — The claim drops the appointment requirement. The reader keeps access to the guide.

If a factual claim lacks support, the draft stays hidden. The browser also rejects an inconsistent grade.
Fully supported prepared wording can also earn High. The separate **Answer checks** count covers
wording, topic, source and length. Neither measure estimates the probability that the answer is true.
[Check the grading cases](quality/acceptance-cases.md#15-fact-checker-confidence-and-evidence-coverage).

**The DEV verifier uses a separate measure.** [GeeAgentFactChecker](#reproduce-a-fact-checker-decision) reports evidence
coverage across factual claims. One supported claim out of two gives 50% coverage and a withheld draft.
A neutral request adds nothing to that denominator. Use `accepted()` for the decision.

### Generation and audit contracts

The [v2 examples](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/evaluations/ask-gee.md#2-pair-the-answer-and-checker)
describe three intermediate model outputs. The focused example uses a reviewed follow-up.
The [website’s guided path](#from-a-topic-code-to-a-checked-answer) has a separate contract. The browser
receives the checked answer and its evidence.

- **Selected topics** — Single topic
  - **Expected model fields** — `answer`, `source`, `ask`
  - **Check before review** — A source of `-` signals insufficient support.
- **Selected topics** — Focused topic
  - **Expected model fields** — `answer`, `source`
  - **Check before review** — Resolve the specified passage and use the reviewed follow-up from the focus entry.
- **Selected topics** — Several topics
  - **Expected model fields** — `answer`, `ask`, `cite`
  - **Check before review** — An empty list signals insufficient support. Check each selected citation against the evidence.

For the audit, keep the sentence order intact. Each row identifies the segment (`i`), decision (`d`)
and passage (`k`). A supported claim (`S`) requires the exact passage. A contradiction (`C`), unsupported
claim (`U`), missing qualification (`L`) or wrong number (`D`) blocks the answer. The suggested question
must be neutral (`X`). The draft must also pass relevance and safety checks.

### Source selection, prompts and model profiles

- **Search.** The [website catalogue](architecture/sources-and-search.md#1-know-what-each-count-measures)
  in snapshot `33826bf` has 250 entries across 222 distinct primary URLs. A search hit alone cannot support a claim.
- **Evidence.** The website snapshot at `e50b9a6` contains 256 base terms, 83 guided goals and 146 distinct source keys (87 general and 59 guided).
  The [Java Model Context Protocol (MCP) library](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/aaf3420cdbd8cb9eb741739f379e5320ae0b3dca/README.md#2-inspect-the-contract)
  looks up metadata by approved ID. A successful `lookup_public_source` for fictional `DEMO-007` returns
  the ID, title, edition and URL. The orchestrator still needs the actual passage. Connecting the library
  to the website is part of the design.
- **Model.** The site names Amazon Nova 2 Lite. A conditional Claude Sonnet profile also appears in configuration.
  Check the served build and its readiness record before attributing a request to a model.
- **Instructions.** Keep each generation prompt with its matching [audit](#generation-and-audit-contracts) in the
  [prompts package](examples/GeeLargeLanguageModelPrompts.md). The audit checks each claim and the suggested question separately. Engineering prompts stay outside the reader’s request.

## Website and API

**Inspect the request before interpreting a test.** The hearing example covers the first item below.
A single endpoint accepts several request types. [Compare their fields and limits](architecture/service-contract.md#website-requests).

- **Mode** — Reviewed rights question
  - **Decision in the browser** — Enable **Customize topics and answer style before sending**, review and confirm
  - **What crosses the boundary** — Intent, topics, style, count choice and up to ten [follow-up codes](architecture/data-boundaries.md#coded-follow-ups)
- **Mode** — Default rights question
  - **Decision in the browser** — With AI ready, **Send** or an eligible suggestion in an empty composer can submit immediately
  - **What crosses the boundary** — Same codes. No wording or transcript. [Check the suggestion rule](architecture/verification.md#suggestions-and-consent).
- **Mode** — Open-ended chat
  - **Decision in the browser** — Allow chat or approve a single message. Decline to keep it local.
  - **What crosses the boundary** — Screened text and up to three recent successful pairs. Bedrock may process them in Canada or the United States.
- **Mode** — Search, basic greeting, safety or privacy block
  - **Decision in the browser** — Handle locally
  - **What crosses the boundary** — No model request for that input

The [chat handler](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/ai/Answer.java) checks the message and context, calls the draft worker
with `chat_reply` and screens the result. It never uses the rights evidence grade for conversation.
Keep chat history out of rights requests, metrics, persistent storage and logs.

Follow the [reader’s walkthrough](https://projectgee.com/rights/how-it-works) or inspect the
[route and keyboard checks](architecture/web-experience.md#11-patient-site).
A question-free availability check can retry once. The browser never automatically replays an answer request.
After a catalogue version mismatch, it can refresh the public data and offer one user-initiated retry
with the tally off. Failed evidence checks do not offer that retry.

### Page delivery and API routes

- **Route** — `GET /rights`
  - **Reference behaviour** — Amazon API Gateway forwards the request. The renderer selects the page by host and path and verifies the Amazon S3 bundle on load. An unknown route returns 404 and an unusable bundle returns 503.
- **Route** — `POST /gee-answer`
  - **Reference behaviour** — The router matches the page revision. `status` checks readiness. `ask/` carries codes. `chat/` requires consent and a chat-enabled revision.
- **Route** — `POST /answer-metrics`
  - **Reference behaviour** — Numeric reports contribute to operational totals in CloudWatch. Page loads, optional question-type counts and style totals stay separate.
- **Route** — `GET /statistics/summary`
  - **Reference behaviour** — A separate handler returns public aggregates. Check freshness independently of page delivery and report submission.

The [last AWS inspection](architecture/aws.md#public-website) found a disabled 30-minute model rule.
The presence of a schedule in source cannot establish readiness.

A direct visit to `/rights?topic=hearing` exercises more than the navigation menu. The renderer resolves the
host and route, reuses a cached template when available or loads the pinned bundle, and returns the chosen
view with a per-response content security policy. Within an open document the browser can change views
through in-memory history. Test a fresh tab, reload and Back independently. A route can work through the menu
and still fail on reload.

- **What failed?** — Unknown destination
  - **Expected behaviour** — HTTP 404 for the requested page
  - **First place to look** — Host and route mapping
- **What failed?** — Missing or invalid bundle
  - **Expected behaviour** — HTTP 503 with recovery options
  - **First place to look** — Approved artifact, pinned version and renderer cache
- **What failed?** — No ready model profile
  - **Expected behaviour** — The guide and prepared replies remain available
  - **First place to look** — Synthetic check result for the selected profile and catalogue edition
- **What failed?** — Numeric report rejected
  - **Expected behaviour** — The answer stays on screen
  - **First place to look** — Report shape and the metrics handler, independently of the answer handler

The [former companion site](architecture/web-experience.md#12-companion-site) had its own sign-in and access checks.
Its old hostnames now map to the retirement handler. ProjectGee.com serves advocacy options at `/get-help`.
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

The [classic guide search](architecture/sources-and-search.md#find-a-question) covers six main questions and 18 related ones.
It links to 17 source guides. Test it in the base page before packaging the optional V22 reader.

**Knowledge Base** opens the [public catalogue](https://projectgee.com/rights/data-sources) from the main navigation.
The browser searches titles, public references and curated keywords locally. Try these inputs against the
[eight-record search fixture](architecture/sources-and-search.md#31-reproduce-the-hearing-search).

- **Input** — Direct link ending in `#form7`
  - **Expected keys in order** — `form7`
  - **What this catches** — A precise link opening a whole topic
- **Input** — Topic link ending in `#hearing`
  - **Expected keys in order** — `form7`, `review`, `clas`
  - **What this catches** — Missing related records or unstable order
- **Input** — `Form 7 and section 25`
  - **Expected keys in order** — `form7`, `review`
  - **What this catches** — Losing the qualifier attached to each number
- **Input** — `Form 25`
  - **Expected keys in order** — No matches
  - **What this catches** — Treating section 25 as a form number

In the [expanded catalogue](architecture/sources-and-search.md#4-predict-filter-counts), selected topics combine
with **OR**, as do selected source types. The two groups combine with **AND**. Counts for one group respect
the query and the other group’s selections. This lets a reader see which other choices still have matching records.
The offline fixture tests one topic at a time.
The [four-record source finder](examples/GeeFrontendWebApplication.md) has public search tests.
The full build imports the browser module from the [prompts package](examples/GeeLargeLanguageModelPrompts.md)
and the browser module from [GeePrivacySafeguards](examples/GeePrivacySafeguards.md) to filter local records without a model request.

### Reading Our Stats

[Our Stats](https://projectgee.com/rights/how-it-works?view=stats) uses the existing **How Gee works**
page. Its controlled tests and its entry-page counter measure different things.

- **Question** — Did the reply answer the question?
  - **Measure** — [Answer review](quality/acceptance-cases.md#answer-review)
  - **How to interpret it** — Compare builds within one question set. Unanswered questions stay in the denominator.
- **Question** — How fast did the service respond?
  - **Measure** — [One-minute runs](quality/acceptance-cases.md#one-minute-on-aws)
  - **How to interpret it** — Six simulated sessions exercise delivery. A quick reply can still miss the question.
- **Question** — Did the feedback buttons work?
  - **Measure** — Test ratings and reports
  - **How to interpret it** — These are deliberate test submissions. They cannot measure reader satisfaction.
- **Question** — How often did an entry page load?
  - **Measure** — Shared page counter
  - **How to interpret it** — Reloads can count again. An unavailable counter has no value to display.

The five-minute health check reads the homepage, rights guide, answer readiness and the visitor counter
on both ProjectGee.com hostnames. It skips model generation and does not increment the count. A passing
probe shows that those reads worked. It cannot establish answer quality or successful visitor writes.

**Why check twice?** In the baseline review, all 100 replies had source support, but only **84** fully
answered the question. In build 311, the Fact Checker accepted all 242 sentences. A separate review found two
answers that exceeded the evidence. [Compare the original five runs](https://projectgee.com/rights/how-it-works?view=stats#original).

The [harder questions](https://projectgee.com/rights/how-it-works?view=stats#answers) are a separate
set of 100 fictional scenarios. On 31 December 2026 the 16:50 UTC run passed 98, and the 17:01 UTC
retest passed all 100 under a separate AI review. The topic chart still describes the 16:50 run.
These figures apply only to those tests.

## Java integration design

**Two builds, two purposes.** The website gateway selects evidence for rights questions and calls two Bedrock workers.
DEV exercises a separate set of libraries with a simulated model. The [AWS inventory](architecture/aws.md) records
a dated runtime inspection. The nine-step diagram below describes a proposed integration with the development libraries.

<picture>
  <source media="(max-width: 479px)" srcset="assets/paths-mobile.svg?v=bcb4e6285c5e">
  <source media="(max-width: 959px)" srcset="assets/paths-compact.svg?v=9a0dba5e2b2f">
  <img src="assets/paths-wide.svg?v=4c92042eb30a" width="100%"
       alt="Java builds. For rights questions, the website gateway calls Amazon Bedrock to draft and audit. The browser checks proof and shows Source support. In private DEV, GeeRpcFormat checks messages, GeeAgentBusinessLogicImpl uses a simulated model and GeeAgentFactChecker checks the evidence.">
</picture>

The [proposed integration](architecture/system-design.md#11-what-changes-in-the-completed-design)
would require confirmation before each AI request and share one deadline. The website offers topic review as an option.
The next section follows that proposed design. See the [package map](PACKAGES.md) for the dependencies actually imported.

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

- **Component** — [GeeRpcFormat](#java-dev-packages)
  - **Input and result** — Checks the internal messages passed between components. The public website keeps its own [wire format](architecture/service-contract.md).
  - **When processing stops** — An unknown version or unexpected field stops the handoff.
- **Component** — [GeeAgentBusinessLogicImpl](#java-dev-packages)
  - **Input and result** — Connects the selected evidence and pinned prompts to the draft and review operations.
  - **When processing stops** — Without matching evidence, return the outcome alone.
- **Component** — [GeeAgentOrchestrator](examples/GeeAgentOrchestrator.md)
  - **Input and result** — Takes the selection, deadline and cancellation signal. The time budget includes queueing, retrieval, generation and verification.
  - **When processing stops** — A cancelled or expired request returns no draft.
- **Component** — [GeeAgentMCP](#source-selection-prompts-and-model-profiles) and the catalogue
  - **Input and result** — Resolve an approved source ID to its title, URL and edition. The catalogue supplies up to 128 passages from at most seven sources.
  - **When processing stops** — A title alone cannot support a claim. A changed edition needs a fresh review.
- **Component** — [Generation and audit prompts](#generation-and-audit-contracts)
  - **Input and result** — Bedrock receives a general question and reviewed passages. A second call audits the ordered draft against those passages.
  - **When processing stops** — Missing or unknown citations block the draft before the audit.
- **Component** — [GeeAgentFactChecker](examples/GeeAgentFactChecker.md)
  - **Input and result** — Compares each factual claim, the audit and the original evidence. Returns a verdict with supporting passage IDs.
  - **When processing stops** — A missing condition or unsupported number withholds the entire reply.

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

**For release checks**, [GeeAwsInfrastructureCDK](examples/GeeAwsInfrastructureCDK.md) defines the private DEV function,
[GeeTestingPlatform](examples/GeeTestingPlatform.md) exercises failures with fictional inputs, and
[GeeTechnicalDocumentation](#release-checks) connects the interface contracts to the checks reviewers can run.

<a name="2-sample-request-flow"></a>

## Request flow

The **Java design** extends the [hearing example](#run-the-example) through the Java service contract.
Steps 1–3 take place in the tab. Steps 4–8 require a confirmed selection. Step 9 checks whether the reader
is still looking at the same question.

<picture>
  <source media="(max-width: 479px)" srcset="assets/request-mobile.svg?v=ec4954d65295">
  <source media="(max-width: 1080px)" srcset="assets/request-compact.svg?v=c8079ec7f1db">
  <img src="assets/request-flow.svg?v=4540d01e0d77" width="100%"
       alt="Java integration design. How do I request an MHRB hearing? The browser offers Form 7. After confirmation, the service matches passages, Amazon Bedrock drafts and audits, and GeeAgentFactChecker checks claims. The browser discards stale replies.">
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
8. **Verify.** The Fact Checker compares the draft and audit with the original evidence. Withhold any unsupported draft.
   The orchestrator checks the verdict, proof references, cancellation and remaining time.
9. **Display only a current reply.** The browser checks the response and its supporting passages. The fixture
   links `A25` to section 25. A duplicate citation or missing proof blocks display. Clearing the chat discards late replies.

## Java development stack

The Java 21 agent in **GeeBackendService** runs fictional scenarios through a simulated model.
The handler counts a start before validating the input and schedules an aggregate export even when
validation fails. The [two internal packages](#java-dev-packages) build separately from the handler.

In the `map` case the reader gets a cited answer. In `unsupported` the agent withholds the draft.
In `cancel` it stops before returning an answer.

- **What to verify** — [Java consumer contract](LOCAL_DEVELOPMENT.md#test-a-package)
  - **Where it runs** — Local adapter
  - **Expected result** — 17 requests, including recovery after failures
- **What to verify** — Versioned RPC
  - **Where it runs** — Private DEV build
  - **Expected result** — 538 checks across 20 schemas, then 24 versioned handler cases
- **What to verify** — Asset fixtures
  - **Where it runs** — Private DEV build
  - **Expected result** — Seven fictional processor outputs and eleven evidence records satisfy their contracts
- **What to verify** — [CDK operator tests](examples/GeeAwsInfrastructureCDK.md#1-review-a-change)
  - **Where it runs** — Simulated AWS commands
  - **Expected result** — Nine invocations without cloud access
- **What to verify** — [DEV smoke check](examples/GeeAwsInfrastructureCDK.md)
  - **Where it runs** — After a private DEV deployment
  - **Expected result** — Check that the runtime is `java21`, the digest matches and only `map` returns text across the same nine cases

<a name="private-java-packages"></a>

### Java DEV packages

Both packages are public under `agent/` in **GeeBackendService**. The RPC build works offline. The business logic build also uses **GeeLargeLanguageModelPrompts**.
Anyone can run the [public adapter tests](LOCAL_DEVELOPMENT.md#test-a-package) with Bash and JDK 21.

- **Package** — [GeeAgentBusinessLogicImpl](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/GeeAgentBusinessLogicImpl/README.md)
  - **Contract** — Loads the reviewed prompt pair, coordinates drafting and verification, and withholds unsupported answers.
  - **Run from the backend root** — `bash agent/build.sh --logic-only`
- **Package** — [GeeRpcFormat](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/GeeRpcFormat/README.md)
  - **Contract** — Version 1.0.0 bundles JSON Schema and Java checks for messages, typed assets, evidence and totals.
  - **Run from the backend root** — `bash agent/build.sh --rpc-only`

**Try a version boundary.** A DEV caller sends `{"version":1,"scenario":"map"}`. The handler checks the
selection, loads the fictional passages and verifies the draft. Only a supported result carries answer text.
Change the version to `2` and the same caller receives `{"version":1,"outcome":"unavailable"}`.
An older caller can still send `{"scenario":"map"}` and receive the original unversioned response.
These messages exercise the private adapter. The [website example](#run-the-example) uses public topic codes.

Check the [DEV telemetry example](examples/GeeAgentTelemetry.md#dev-service-export) separately.
A successful response can coexist with a failed export. Do not retry an answer to recover a missing count.

**Check a release candidate.** Run `bash agent/scripts/test-build.sh` to rebuild all three archives,
exercise both request formats and check recovery after a corrupt input. Only `agent.jar` contains the
Lambda handler. Record its digest alongside the source revision. The two library JARs are build outputs.
Keep the website gateway and its Bedrock workers on their own release path.

### One deadline across three stages

The [orchestrator](examples/GeeAgentOrchestrator.md) receives [`Selection(intent, topics, style, edition)`](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/0713aa9af2ed55c3969d922ddd09c019a762fa0b/src/main/java/com/projectgee/orchestration/Contracts.java#L14-L69).
The caller keeps the original message out of the request and handles tally preferences separately.
[GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/0713aa9af2ed55c3969d922ddd09c019a762fa0b/src/main/java/com/projectgee/orchestration/AgentOrchestrator.java#L130-L192)
uses one monotonic time budget. Time spent waiting for a worker reduces the time available to every later stage.

- **Stage** — `Catalogue.lookup`
  - **Contract** — Select up to 128 passages from at most seven sources in the requested edition.
  - **Stop condition** — Reject the wrong edition. Only a transient catalogue failure permits one retry, with a 5–15 ms delay if time remains.
- **Stage** — `Generator.generate`
  - **Contract** — Draft once using the selected evidence. Cite one to three distinct source keys.
  - **Stop condition** — A missing or unknown citation prevents verification.
- **Stage** — `Checker.verify`
  - **Contract** — Compare the ordered draft, audit and original evidence.
  - **Stop condition** — Reject an unsupported claim, unknown proof ID or a mismatch between the cited sources and the sources behind the proof IDs.
- **Stage** — Return
  - **Contract** — Recheck cancellation and remaining time.
  - **Stop condition** — Only `READY` carries the draft and verdict. Other outcomes expose no partial answer.

### Reproduce a Fact Checker decision

The [Java tests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentFactChecker/blob/48a43432f0c2630821d3ac391e4f9d61467434e6/src/test/java/com/projectgee/factchecker/FactCheckerTest.java#L13-L117)
use fictional edition `may-2030`. Start with two sentences and cite `hours` and `guide` in that order.

> The room opens at 10:00 by appointment only. Printed maps are available at the welcome desk.

The first sentence matches passage `hours:1` and the second matches `guide:2`. The checker receives
these passages and an audit of the same draft. Each row identifies a sentence, a decision and a passage. Here `S` means supported, `U` means unsupported
and `X` denotes a neutral request. Change one input at a time.

- **Test input** — `Claim(1, "S", "hours:1")` and `Claim(2, "S", "guide:2")`
  - **Result** — `VERIFIED` · 2/2
  - **Why** — Both cited sources resolve to supporting passages.
- **Test input** — Change the second row to `Claim(2, "U", "-")`
  - **Result** — `UNSUPPORTED` · 1/2
  - **Why** — The first sentence still has proof. The entire draft is withheld.
- **Test input** — Omit the second row while keeping both sentences
  - **Result** — `INCOMPLETE`
  - **Why** — The checker cannot account for the second sentence.
- **Test input** — Replace sentence two with “Ask staff for help.”, use `X` and cite only `hours`
  - **Result** — 1/1 factual claim
  - **Why** — A neutral request adds no factual claim to the denominator.
- **Test input** — Use “The room opens at 10:00.” for the hours claim
  - **Result** — `MISSING_QUALIFICATION`
  - **Why** — The time matches, but “by appointment only” was dropped.

Use [`accepted()`](examples/GeeAgentFactChecker.md#21-expected-decisions) to decide whether the answer can proceed.
A safety failure can block even a fully supported draft. With zero factual claims there is no coverage to report.

## Outcomes and failure paths

Three labels describe different events. The fixture’s `answered` is a response on the wire.
Java’s `READY` allows the service to return a draft. Client telemetry records `ready` only when the
active view accepts a result. A late reply can succeed at the service and never reach the screen.

In the **telemetry design**, one question can start two attempts. If Form 7 appears and the optional
request times out, the browser counts two starts, one `ready` and one `timed_out`. A late reply changes neither.

- **Outcome** — `ready`
  - **First check** — Does the reply belong to the active selection?
  - **What the reader sees** — Prepared help, a clarification or a checked answer with sources.
- **Outcome** — `unavailable`
  - **First check** — Check readiness, catalogue edition, proof and citations.
  - **What the reader sees** — Prepared guidance and **Find an advocate**.
- **Outcome** — `timed_out`
  - **First check** — Check the shared deadline.
  - **What the reader sees** — Local help remains. The browser never replays the question automatically.
- **Outcome** — `cancelled`
  - **First check** — Check whether the chat was cleared.
  - **What the reader sees** — The cleared view stays empty.
- **Outcome** — `interrupted`
  - **First check** — Check connection loss or expiry.
  - **What the reader sees** — The old request stops.
- **Outcome** — Unknown
  - **First check** — Check for an abrupt exit or lost batch.
  - **What the reader sees** — The last observed event may be a start alone.

The [telemetry collector](examples/GeeAgentTelemetry.md) separates `CLIENT` and `SERVICE` observations.
A service success cannot prove the reader saw the result. Count the first observed outcome only.
Status checks, edits, duplicate clicks and internal retries do not start attempts.
In the [source finder](examples/GeeFrontendWebApplication.md), try **Form 7 or Form 11?** and click twice.
The displayed clarification completes one attempt as `ready`. Closing the choices cannot turn it into a cancellation.

### Reconcile a batch of counts

In a [closed synthetic run](examples/GeeAgentTelemetry.md#3-interpret-the-numbers), 12 client starts yield
seven ready, one unavailable, one cancelled, one timed out and one interrupted. That accounts for 11 endings.

- **Measure** — Observed completion
  - **Calculation** — 11 ÷ 12 = 91.7%
  - **Interpretation** — The client observed an outcome for 11 attempts, including failed ones.
- **Measure** — Ready per start
  - **Calculation** — 7 ÷ 12 = 58.3%
  - **Interpretation** — Seven attempts produced a result the active view accepted.
- **Measure** — Unexplained gap
  - **Calculation** — 12 − 11 = 1
  - **Interpretation** — One ending is unknown. The data cannot tell us whether the tab closed or a report was lost.

Compare the same population and time window. A local answer followed by a confirmed request can yield
two client starts and one service start. Adding them would double-count the confirmed request.
In a live dashboard an attempt may also cross a reporting interval. Check pending work before interpreting a gap.

In this design, `POST /answer-metrics` batches exclude text, topic codes, source IDs, URLs, timestamps and visitor IDs.
A lost batch must never delay an answer or cause a resend. Compare operational totals with latency and errors
separately from page views, synthetic probes and optional usage totals.

[Malformed replies](quality/acceptance-cases.md#5-unavailable-ai-and-malformed-replies) ·
[Unfinished attempts](quality/acceptance-cases.md#14-metrics-for-unfinished-attempts)

## Testing the public contracts

The [local development guide](LOCAL_DEVELOPMENT.md#test-a-package) lists the Bash and JDK 21 checks.
The public Java adapter accepts fictional cases. It does not need the deployed service, cloud credentials or a model endpoint.

## Release checks

**DEV deployments** · GeeBackendService defines workflows for [DEV web](architecture/aws.md#github-actions-for-dev-web)
and [four synthetic workers](architecture/aws.md#github-actions-for-dev-workers). Both require a private repository.
GitHub skips these jobs while the source is public. Each workflow has its own AWS role and live checks.

**Public AI contract** · Push corrections to the [source Markdown](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/outputs/Gee-Operating-Contract.md)
on the backend’s main branch. [Contract publication](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/actions/workflows/public-contract.yml)
updates [this copy](../GEE-OPERATING-CONTRACT.md) automatically. It compares the full text and
checks hourly for missed changes. Direct edits to the copy will be replaced. Actions stays off in this repository.

Test the audit offline with `bash documentation/scripts/test-actions-pause.sh`. The thirteen cases cover repository visibility,
repository shutdown with both DEV jobs active, missing or additional jobs and unavailable repositories.
The audit skips the deleted archive and fails if it cannot read GeeAgentFactChecker. Its empty workflow list passes
only when GitHub confirms that Actions is disabled. Check both repository and workflow settings after any move.

**Other checks** · Use the [local checks](standards/documentation.md#51-check-this-repository) and
[pinned browser example](#run-the-example). Record the revision, commands and skipped checks.
The [manual AWS build](architecture/aws.md#manual-aws-dev-verification) is historical. CodeBuild
has no role in the GitHub DEV workflows. The website promotion stages below remain paused.

**Backend maintainers only.** Run `bash agent/scripts/test-lock.sh` before fetching dependencies.
Run `bash ci/check-release.sh` to check the pinned contributor suite, release commands, preview, monitor and gateway locally.
A GitHub branch records source history. Verify the deployed revision and artifact digests independently before declaring a cutover.

**Public checks.** Use the
[DEV operator checks](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/d63f5ab8fdc1152dec00f9d3902dc7655d68e1b4/test/DevTest.java) to simulate
nine invocations without accessing AWS. Only the map scenario can return answer text.

Maintainers can run [the read-only audit](scripts/check-actions-pause.sh) with `bash documentation/scripts/check-actions-pause.sh`
and an authenticated GitHub CLI. It checks every public repository in the [repository index](../README.md#repository-index).
It checks visibility, the default branch and the expected workflow states. Missing access, an unexpected
workflow or a change to the backend’s action allowlist or pinning policy fails the check. It never changes permissions.

- **Website stage** — **Alpha**
  - **What it checks** — Unit, Fact Checker, route and browser integration tests on the verified package.
- **Website stage** — **Gamma**
  - **What it checks** — The browser harness and paced storage reads on the same package.
- **Website stage** — **Production**
  - **What it checks** — A separate manual approval, matching package and public verification.

For a change to answers and the catalogue, record the application revision, catalogue edition
and package digest together. Exercise a direct link, a prepared answer with AI offline, a verified reply
and a mismatched passage that must stay hidden. Clear the chat during a pending request. Confirm that
the earlier page still works with the current service before relying on it for rollback.

Rehearsals simulate storage and cannot authorise a release. Use the [review and release standard](standards/review-and-release.md)
to record which checks actually ran.

<a name="4-engineering-standards"></a>

## Engineering standards

- [Technology](standards/technology.md) — Use native browser features, TypeScript for AWS CDK, Java 21 for services and automation, and shell for small scripts.
- [Code](standards/engineering.md) — Define the contract, handle failures explicitly and test the boundaries.
- [Documentation](standards/documentation.md) — Include a diagram, a worked example and a way to verify it.
- [Review and release](standards/review-and-release.md) — Record [test evidence](quality/acceptance-cases.md) and explain how to recover if the change fails.

### Start a package or review a change

Use `Gee` followed by a descriptive name in PascalCase. Review every file and its history before publication.

Start with the [README template](templates/package-readme.md) and
[frontend example](examples/GeeFrontendWebApplication.md). Use a [decision record](templates/decision-record.md)
for a design choice, a [runbook](templates/runbook.md) for recovery and the
[review template](../.github/pull_request_template.md) for evidence.

Contributors can pair the [package engineer prompt](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/prompts/package-engineer.md)
with the [frontend search work order](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/main/work-orders/frontend-source-search.md).
Replace the package, task and write scope to match your change. Supply only the relevant, reviewed package files.
