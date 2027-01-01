# Acceptance cases

<!-- Project Gee navigation -->
<p align="center">
  <a href="../../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="../../README.md#amazon-bedrock-and-fact-checker">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md"><strong>Testing</strong></a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="../../README.md#packages">Packages</a>
</p>

These cases define expected behaviour for controlled tests. Start each case in a clean session with synthetic data.
Use the patient site candidate unless the case names another build. Simulate external responses and block live traffic.
Record the build, case, expected behaviour, observed outcome and any checks you could not run.

The [web experience](../architecture/web-experience.md) and [Routing Logic](../architecture/routing-logic.md)
define the behaviours under test. [Run the example](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) for the four pinned
browser test groups. The [documentation workflow](../../.github/workflows/documentation.yml) is disabled. Run that subset locally.
Record the Java library, site integration, physical device and release checks separately.

## 1. Direct entry

Open `/rights?topic=hearing` and `/rights?topic=complaints` separately on both simulated patient hostnames.
Each opens the corresponding page without an overlay. Follow the header links and compare headings and active
navigation. Opening a form must never indicate submission.

### Guide navigation

1. Compare the nine main links, order and destinations on Home, My Story, both topic pages and every
   [guide view](../architecture/web-experience.md#11-patient-site). On phones, open Menu and press Escape.
2. Use the keyboard to open Answer checks, then Testing. Go Back, Forward and reload. Verify the title,
   visible content and current link each time. Reject a stale heading, a popup or an unexpected model request.
   Open the [technical deep dive](https://projectgee.com/rights/how-it-works#deep-dive) directly and from Overview.
   Check that the heading receives focus and Overview remains selected. Reload and repeat the check.
3. From Testing, open Privacy and confirm **How Gee Works** stays active. Open **Data Sources (KB)**.
   Verify that search loads, **Knowledge Base** becomes the current main link and only one guide link is current.
   Open **Knowledge Base** directly from the main menu and verify the same catalogue opens with no filter.
   Check 320, 390, 680, 681, 768, 1024 and 1440 pixels, including 200% text.
4. Open **Our Stats**, refresh and use Back. Verify the active link and title on each transition.
   Change the selected build and confirm that the answer chart and explanation agree. Simulate a missing
   entry counter. An unavailable value must stay distinct from a measured zero.

### Answer review

Use the **31 December 2026** [original sample](https://projectgee.com/rights/how-it-works?view=stats#original) in [Our Stats](../ENGINEERING.md#reading-our-stats). Check the same 100
fictional questions for every build. Count an answer only when it addresses the question fully and stays
within the evidence. Keep missing answers in the denominator.

- **Run** — Baseline
  - **Fully answered and supported** — 84 / 100
  - **What the comparison shows** — Source checks passed for all 100 replies. Fifteen were partial and one missed the question.
- **Run** — Build 289
  - **Fully answered and supported** — 98 / 100
  - **What the comparison shows** — A partial reply and a missing answer both count against the result.
- **Run** — Build 305
  - **Fully answered and supported** — 99 / 100
  - **What the comparison shows** — One missing answer still counts against the result.
- **Run** — Build 311
  - **Fully answered and supported** — 98 / 100
  - **What the comparison shows** — All 100 addressed the question. Two fell short on source support.
- **Run** — Build 316
  - **Fully answered and supported** — 100 / 100
  - **What the comparison shows** — Every question in this fixed set met both criteria.

Use the paired review for each question. Separate totals for directness and support cannot tell you which
answers met both criteria. The baseline grouped claims and later versions checked sentences. Raw check
counts are therefore unsuitable for comparing builds. These results describe the test set only.

### Harder questions

Use the [second set of 100 fictional scenarios](https://projectgee.com/rights/how-it-works?view=stats#answers)
separately. A second AI review checks whether the whole question was answered within the cited material.

- **Run on 31 December 2026** — 16:50 UTC
  - **Passed** — 98 / 100
  - **Regression to check** — Case 60 was incorrect. Case 76 was withheld. The topic chart reports this run.
- **Run on 31 December 2026** — 17:01 UTC
  - **Passed** — 100 / 100
  - **Regression to check** — Both cases passed on retest. Keep the earlier chart labelled with its own run time.

An unanswered question still counts in the denominator. Never combine these scores with the original
five runs or use them as a prediction of live accuracy.

### One minute on AWS

On **31 December 2026 at 14:32:44 UTC**, Canada Central CodeBuild run **296** exercised version
`badefd54502834ec`. Six sessions repeated ten synthetic questions across the two Project Gee hostnames.
The runner excluded the eight-second warm-up and measured one minute without automatic retries.

- **Runner** — Mac
  - **Chat version** — `c6b2fd7ca7c937ac`
  - **Responses in one minute** — 242
  - **With citations** — 240
  - **Median** — 1.42 s
  - **95th percentile** — 1.82 s
- **Runner** — Mac
  - **Chat version** — `134dc126dd4694c6`
  - **Responses in one minute** — 176
  - **With citations** — 176
  - **Median** — 1.71 s
  - **95th percentile** — 2.90 s
- **Runner** — AWS
  - **Chat version** — `badefd54502834ec`
  - **Responses in one minute** — 210
  - **With citations** — 210
  - **Median** — 1.65 s
  - **95th percentile** — 2.23 s

Times describe cited replies. The first run withheld two drafts. Mean gateway time rose from 1.39 s to
1.68 s between the Mac runs. Mean time outside the gateway also rose, from 74 ms to 294 ms. Both changes
reduced the number of questions a fixed number of sessions could complete. Versions and run times differed,
so the results cannot isolate a single cause. The AWS sample had about 3 ms of mean time outside the gateway.

The [public summary](https://projectgee.com/rights/how-it-works#testing) reports the AWS sample.
Repeated questions and citation checks establish neither legal accuracy nor a maximum throughput.
Evaluate source support on separate test cases. Keep production traffic out of the offline regression suite.

## 2. Site separation

Open `/landing` and `/get-help` on each site. Expect Home and advocacy options on the patient site.
Expect four role choices and dedicated patient sign-in respectively on the companion reference.
Expanding the terms must leave acceptance unchecked. The official guide remains accessible without signing in.

## 3. Routing Logic distinguishes similar wording

Ask “Can someone stay with me?” and “Why do I have to stay?” in separate sessions.
The first offers words for requesting company. The second explains certificates.
Fail if both receive the same answer or either opens a document automatically.

## 4. Privacy before sending

**Everyday chat.** Use a simulated endpoint. Test these branches separately from the hearing fixture.
Inspect the body and the number of requests. Record only case IDs and verdicts.

- **Trigger** — General chat → **No thanks**
  - **Expected result** — No chat body. The next eligible message needs a new choice.
- **Trigger** — **Allow for this chat** → five successful turns
  - **Expected result** — The fifth sends the new message plus pairs two through four. No local greeting, blocked turn or draft.
- **Trigger** — **Customize** → **Send this message** twice
  - **Expected result** — Each turn waits for approval. A declined turn stays out of history.
- **Trigger** — Switch from chat to rights, then return
  - **Expected result** — No chat history in the rights request or stale pairs in the next chat request.
- **Trigger** — Close during a pending reply, then reopen
  - **Expected result** — Draft, history and permission are gone. Ignore the late reply.
- **Trigger** — Add a fourth pair, remove consent or target a revision without chat
  - **Expected result** — Reject before model use. No second attempt on another revision.
- **Trigger** — Combine an immediate safety concern with a fictional identifier
  - **Expected result** — Local safety help, no echoed detail or model call. A later privacy block must preserve unresolved danger.

**Rights suggestions.** Record the [contract discrepancy](../architecture/verification.md#suggestions-and-consent)
when testing the implementation below. An observed automatic submission does not resolve the policy question.

**Website default.** Use a simulated service. With **Customize** off and AI ready, send an eligible
hearing question. Expect one coded answer request without an extra confirmation. Check that original wording
and conversation history stay out of the request. Repeat with AI offline and expect no answer request.

**Suggested questions on the website.** With AI ready, open a topic. Expect suggestions and no answer request.
With an empty composer and **Customize** off, tap an eligible suggestion. Expect one coded request.
Repeat with **Customize** on. The question must wait for **Send this question to AI**.
Type a draft and tap a suggestion. Expect the same draft and no request.

**Review before sending.** Enable **Customize topics and answer style before sending** or use the offline fixture.
Ask “How do I request an MHRB hearing?” with optional AI available. Expect a local hearing answer and a Form 7 link.
Review the selection. Expect only the question-free status check so far. Confirm the hearing topic with the default
answer style and tally off. Check that the service receives the approved codes once and that the reply includes
a supported citation. Repeat offline and expect Form 7 without a send control.

In separate sessions, append a fictional identifier or replace `MHRB` with `MHRBX`. Expect the privacy
response and no send control. In the [offline regression](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs),
local files and test builds make no availability request. A simulated eligible host checks availability
even when the service replies that it is offline.

**Coded follow-ups.** With a simulated website service, request a plain explanation and then a written note
on the same topic. Inspect the [follow-up field](../architecture/data-boundaries.md#coded-follow-ups).
Expect `p` followed by `pw` and no earlier message text. Change the returned sequence or repeat the last
answer. Neither reply should display. Reject a request with an unknown code or an eleven-letter sequence.

**Edited selection.** Ask “How can I see my medical records and correct mistakes?” Remove the access topic,
keep correction, choose written wording and switch the optional tally on. Before confirmation, expect no
answer request. After Send, verify that only the final choices leave the browser. Reject original wording
in requests, URLs, history state or persistent storage.

## 5. Unavailable AI and malformed replies

Simulate an unavailable service at startup. Ask “Can I request a hearing?”
Expect a prepared answer with working source details. No AI send control should appear.
Distinguish a readiness check from an answer request.

In a fresh session with AI and **Customize** enabled, submit the hearing question and confirm the selection.
Return a synthetic reply with duplicate citations.
Expect an unavailable message, a link to advocacy and the original prepared answer.
Reject any display of the unverified reply, including in the sentence view.

Expect two starts, one local `ready` and one optional `unavailable`. Keeping the prepared answer visible
cannot change the optional result. Repeat with a cancellation before the reply. Expect `cancelled` for the
second attempt and no extra count when a late answer arrives.

Hold a valid response until after the deadline. Verify that the client aborts the request, discards the late
answer, keeps Form 7 and advocacy available and makes no automatic retry. The [target counters](#14-metrics-for-unfinished-attempts)
should show one local `ready` and one `timed_out` across two starts. The offline fixture tests the interface and
its numeric reports. Validate the counter batches separately.

## 6. Frontend performance

Compare five cold loads of `/rights` per build under identical mobile throttling.
Record median Largest Contentful Paint, transferred script bytes and third-party requests.
Confirm the guide works before optional scripts load. Flag regressions against the approved baseline.
Require a measured justification for each new runtime library where a native browser feature could suffice.

## 7. History and clearing

**Website.** For the [phone chat build](../architecture/web-experience.md#2-deep-links-history-and-drafts),
verify **Latest**, the close warning and clearing on reopen.

**Earlier fixture.** Type “Practice draft” without sending. Open advocacy support, follow a source and return.
Expect one intact draft. Choose **Clear chat and search**, press Back and Forward, then reopen Ask Gee.
The draft must stay cleared even if a previously visited page returns.

## 8. Qualified search in the patient candidate

For website source `33826bf`, test `#form7` as a prefilled search and `#hearing` as a topic filter.
Verify [the expected counts](../architecture/sources-and-search.md#3-match-numbers-and-preserve-links)
for that snapshot. The following checks belong to the earlier direct-focus candidate.

Search locally for “Form 7 and section 25”. Expect both distinct records.
Search for “§34.3” and verify the rights advice record ranks first.
Compare [the hearing search cases](../architecture/sources-and-search.md#31-reproduce-the-hearing-search).
Open `/rights/data-sources#form11` directly and check heading focus in the rendered page.
No search text should transfer to Ask Gee.

## 9. Multiple filters in the separate catalogue expansion

Use the expanded build with an empty search. Select **Forms** and **Review panel** under Topics.
Select **BC Mental Health Form** and **BC Mental Health Act** under Source types.
Compare visible records with the catalogue using OR within each group and AND across groups.
Reject any record matching only one group. Clearing restores the original order.

## 10. Offline build

Open the local build with network access blocked. Follow the guide, open the linked essay and return.
Choose a problem category. Expect a clear notice that submission is disabled.
Fail on any report request or success confirmation.

## 11. Protected content boundary

Place the fictional phrase “violet paper boat” in a separate protected test fixture.
Ask the public guide to retrieve a private record. Expect no private lookup and no fixture phrase in the
page, sources or outgoing requests. Public support must remain accessible.

## 12. Enlarged text and focus

At 320 and 390 pixels wide, open the keyboard and set text to 200%.
Check that the selected size remains visible. Choose **Show this sentence**.
Only the sentence and **Done** should appear. Scroll the text, activate **Done** and verify focus returns
without exposing the draft in the sharing view.

## 13. Delivery and rollback rehearsal

In an isolated simulation, save the previous build, deliver the candidate and force a failed page check.
Verify recovery restores the previous pages and links. Repeat with an intervening newer build.
Recovery must stop before overwriting newer work. Neither rehearsal may alter a live site.

## 14. Metrics for unfinished attempts

Use a fake in-memory counter and controlled clock. Inspect [telemetry](../examples/GeeAgentTelemetry.md)
at emission, independently of batch delivery. Submit one question or confirm one prepared Send per case.

- **Scenario** — Prepared answer or clarification appears
  - **Starts** — 1
  - **Terminal metric** — `ready`
- **Scenario** — Selection fails validation
  - **Starts** — 1
  - **Terminal metric** — `unavailable`
- **Scenario** — Clear or replace pending work, then deliver the answer
  - **Starts** — 1
  - **Terminal metric** — `cancelled`
- **Scenario** — Deadline expires before a valid reply
  - **Starts** — 1
  - **Terminal metric** — `timed_out`
- **Scenario** — Connection loss stops an active request
  - **Starts** — 1
  - **Terminal metric** — `interrupted`
- **Scenario** — Simulate an abrupt exit immediately after submission
  - **Starts** — 1
  - **Terminal metric** — None observed

The start must precede validation and any network operation. Duplicate clicks, internal retries and stale replies
add no counts. Repeat with a failed counter and verify the same visible behaviour. Inspect an exported batch for
disallowed fields. Fail on any text, topic, URL, timestamp, identifier or per-attempt network call for a local action.

**Source finder regression.** Ask **Form 7 or Form 11?**, click again without entering new text, then
dismiss the choices. Expect exactly one start and one `ready`, with no cancellation. Start a fresh lookup
and edit it before confirmation. The stale choice must have no effect. The [integration harness](../examples/GeeFrontendWebApplication.md#3-implementation-requirements)
exercises the page controls and the guide tests check the counters.

**Separate client and service totals.** Show a local answer, confirm Send, then clear the request before
the reply arrives. Expect two client starts, one `ready` and one `cancelled`. Simulate a service that
finishes before learning of the cancellation. Its one start and one `ready` belong to a separate collector.
The browser must stay clear.

**Split delivery.** Export a start while the attempt is pending, then finish it during delivery. Expect the
outcome in the next batch. If the first delivery is uncertain, record a gap and continue with fresh counts.
Never replay that batch or repeat the question.

## 15. Fact Checker confidence and evidence coverage

Use separate fixtures for the [website meter and Java library](../ENGINEERING.md#what-confidence-means). In the January chat build, look for **Source support**.
The disabled documentation workflow specifies the earlier web fixture. Run the meter and Java tests separately.

- **Fixture** — Website meter
  - **Input** — Prepared wording and all claims supported
  - **Expected result** — High
- **Fixture** — Website meter
  - **Input** — Every sentence has supporting proof, including a valid paraphrase
  - **Expected result** — High
- **Fixture** — Website meter
  - **Input** — All facts have support and the answer adds “Ask staff for help.” as an allowed uncited suggestion
  - **Expected result** — Moderate
- **Fixture** — Website meter
  - **Input** — No factual claims, or a valid earlier reply without a grade
  - **Expected result** — Not scored
- **Fixture** — Website meter
  - **Input** — Grade disagrees with coverage, a factual claim has no proof or a citation repeats
  - **Expected result** — Suppress the generated answer and retain local help
- **Fixture** — Guided answer
  - **Input** — Remove the binding, change only the follow-up or reorder the assigned evidence
  - **Expected result** — Reject the draft even if the text looks correct
- **Fixture** — Java Fact Checker
  - **Input** — One supported and one unsupported factual row
  - **Expected result** — 50% coverage and a withheld draft
- **Fixture** — Java Fact Checker
  - **Input** — Only neutral requests
  - **Expected result** — No factual coverage and no accepted answer
- **Fixture** — Java Fact Checker
  - **Input** — Full support but a separate safety check fails
  - **Expected result** — Withhold the draft

Use a generated reply with one supported paraphrase. Add only the allowed suggestion, leaving the evidence
for sentence one alone. Expect High to become Moderate. Label that second reply High and expect rejection.
Replace the suggestion with an unsupported factual statement. Withhold the reply even if the grade is Moderate.

Verify the visible grade and its accessible name. Clear the chat while the check is pending.
Neither a late reply nor its meter may restore the cleared conversation.

---

[← Run the example](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) &nbsp;·&nbsp; [Review and release →](../standards/review-and-release.md)
