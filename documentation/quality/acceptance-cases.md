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

1. Compare the nine patient links and the external **Dev Platform** link on Home, My Story, both topic pages
   and every [guide view](../architecture/web-experience.md#11-patient-site). Check order and destinations.
   Verify the external link uses `noreferrer`. At 680, 681 and 960 pixels, open Menu and press Escape.
   Check focus and the remaining shortcuts. At 961 pixels, expect all ten links without opening Menu.
2. Use the keyboard to open Answer checks, then Testing. Go Back, Forward and reload. Verify the title,
   visible content and current link each time. Reject a stale heading, a popup or an unexpected model request.
   Open the [technical deep dive](https://projectgee.com/rights/how-it-works#deep-dive) directly and from Overview.
   Check that the heading receives focus and Overview remains selected. Reload and repeat the check.
3. From Testing, open Privacy and confirm **How it Works** stays active. Open **Data Sources (KB)**.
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
The runner excluded the 8,000 ms warm-up and measured one minute without automatic retries.

- **Runner** — Mac
  - **Chat version** — `c6b2fd7ca7c937ac`
  - **Responses in one minute** — 242
  - **With citations** — 240
  - **Median** — 1,420 ms
  - **95th percentile** — 1,820 ms
- **Runner** — Mac
  - **Chat version** — `134dc126dd4694c6`
  - **Responses in one minute** — 176
  - **With citations** — 176
  - **Median** — 1,710 ms
  - **95th percentile** — 2,900 ms
- **Runner** — AWS
  - **Chat version** — `badefd54502834ec`
  - **Responses in one minute** — 210
  - **With citations** — 210
  - **Median** — 1,650 ms
  - **95th percentile** — 2,230 ms

Times describe cited replies. The first run withheld two drafts. Mean gateway time rose from 1,390 ms to
1,680 ms between the Mac runs. Mean time outside the gateway also rose, from 74 ms to 294 ms. Both changes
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

**Public site candidate.** On 2 January 2027 we replayed [GeeBackendService `1628f201`](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/index.html#L234-L267)
in Chrome at 390 and 1280 CSS pixels with all requests intercepted. These observations apply to the local build.
Simulate both public hostnames over HTTPS. Inspect requests in memory. Record only case IDs, counts and verdicts.

### 4.1 Opening chat and sending a question

- Open **Chat with Gee AI**. Expect “AI can make mistakes, check all facts.” directly below the heading.
  Check that `aria-describedby` on **Ask Gee** points to `ask-hint` and the accessible description includes the warning.
  Fail if the warning is missing, duplicated or disconnected. The separate welcome notice says nobody monitors
  the chat and Gee cannot contact anyone. Check it when the service is ready.
- Inspect [requests to the answer service](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ai/bridge.js#L47-L124).
  Opening chat sends `status` by POST to `/gee-answer` with the catalogue revision in `X-Gee-Answer`.
  Readiness checks can repeat. They must contain no question. Count `ask/`, `chat/` and reports to `/answer-metrics`
  separately. Reject cookies or a referrer on answer requests and any message text in reports.
- Test the [keyboard controls](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ask.js#L577-L601).
  Enter adds a line. Above 900 CSS pixels with a fine pointer, check for `send-keys ask-hint` in `aria-describedby`.
  Ctrl+Enter and Command+Enter each submit once. Check both in `aria-keyshortcuts`.
  Key repeat, composition, Shift or Alt must prevent shortcut submission. At 900 pixels or below, or with a
  coarse pointer, expect `ask-hint` alone, no advertised shortcut and no submission by either shortcut. Use **Send**.
- With AI ready, send “How do I request a review hearing?” once. Expect one [coded request](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ai/bridge.js#L488-L514)
  without a review step. This build sent `ask/0/294/next/0`. Check the intent, topic, style and disabled optional tally.
  Reject any original wording or chat history in a rights request.
- After a checked answer, ask for a plain explanation and then a written note on the same topic.
  Expect the [follow-up field](../architecture/data-boundaries.md#coded-follow-ups) to progress from `p` to `pw`.
  Withhold a mismatched sequence or repeated answer. Reject unknown codes and sequences over ten letters.

**Open consent question.** Displaying suggestions sends no question. With an empty composer, choosing
**Why can’t I leave?** [submits immediately](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ask.js#L146-L152)
and can send topic codes. With a draft, expect unchanged text, focus back in the composer and no send.
A topic can reveal a sensitive interest. [Contract §4.1](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/Gee-Operating-Contract.md?plain=1#L162-L171)
defaults to filling the composer. Whether its local preset exception covers a network request remains unresolved.

### 4.2 General chat and local privacy checks

Ask “Why are leaves green?” in a fresh chat. The [consent prompt](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/conversation.js#L169-L246)
must explain Amazon Bedrock processing in Canada or the United States, future messages and up to three prior exchanges.
Expect no `chat/` request while the choice is pending. Test each branch separately.

- **No thanks** — Expect a local acknowledgement and no send. Ask another eligible question.
  Require a fresh choice and exclude the refused text from every later request.
- **Allow for this chat** — Expect one [`chat/` request](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ai/bridge.js#L133-L152)
  with JSON fields `consent` set to `true`, `message` containing the screened message and `history` initially empty.
  Continue without another prompt. The fifth successful request carries the new message and only
  `user` and `assistant` pairs two through four, oldest first.
  Exclude local acknowledgements, drafts, blocked turns and rights questions.
- **Change topic** — Switch to rights, then back to general chat. Expect empty general history on return.
  A fresh greeting, privacy block or safety response also drops general history. Clear or close revokes permission.
- **Invalid request** — Remove consent, add a fourth pair or target a revision without chat.
  Check the [router](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ai/Router.java#L76-L99)
  and [service screening](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ai/Answer.java#L221-L239)
  separately with simulated workers. Require zero model calls and no attempt on another revision.

**Open coverage gap.** The reviewed site offers no **Customize** or per-message approval control.
[Contract §9.2](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/Gee-Operating-Contract.md?plain=1#L738-L754)
requires a choice for each message in review-before-send mode. An edit invalidates approval.
Leave that mode unverified here.

**What stays private.** Check each [patient turn](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ask.js#L227-L261)
for **Patient**, the original local send time and **Message redacted for privacy**. For an eligible starter,
use **(show)** and **(hide)** to reveal the exact message locally and hide it again. Never show a rewrite.
Reject message text in URLs, history state, persistent storage, logs or metrics.

Append a fictional health number to the hearing question. Require a local privacy response, no reveal control,
no consent prompt and no answer request. Check the markup and accessible names for the marker.
Combine the marker with “I feel threatened.” in both orders. Expect a local safety question. Follow with a blocked
detail and then “What now?” Expect an urgent alert. Immediate danger with the marker must bring up local help
at once. [Keep unresolved danger](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ask.js#L416-L434)
through a privacy block. Require zero searches, content writes and model calls for blocked turns.

### 4.3 Earlier hearing fixture

Run the [pinned simulation](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example)
at [GeeTestingPlatform `cb03378c`](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L113-L132).
Ask “How do I request an MHRB hearing?” Expect the prepared answer and Form 7. On the simulated ready host,
only `status` leaves before **Send this question to AI**. Confirm once with the default style and tally off.
Expect `ask/7/18/next/0` and a supported citation. Local files and test builds skip readiness.
An offline service returns only the status result and leaves Form 7 available.

- **Edited selection** — In the [fixture editor](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L149-L165),
  ask “How can I see my medical records and correct mistakes?” Remove access, choose written wording and enable the tally.
  Only confirmation sends the final selection, `ask/1/42/written/1`.
- **Open difference** — The [fixture blocks](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L72-L76)
  a fictional identifier or the substitution `MHRBX` for `MHRB`. In the public site replay, both spellings sent
  `ask/0/294/next/0` without the original words. Review the unexpected match separately from identifier blocking.

## 5. Unavailable AI and malformed replies

**Public site.** Keep readiness offline and send “How do I request a review hearing?”
Expect only readiness checks, a prepared guide with Form 7 and **Retry AI connection**.
Restore readiness and select that control. The [connection check](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ai/bridge.js#L105-L124)
can send the pending codes once. Clear first and repeat. Only `status` should leave on reconnect.

In a fresh ready session, ask the same question and return a supported reply. Repeat with a duplicate citation.
Expect a [verification failure](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/ai/bridge.js#L638-L668),
**Find an advocate**, no retry button and no unverified answer in any view. The prepared guide reopened
for the review hearing question. The MHRB wording in §4.3 produced no prepared guide on rejection in the site replay.
Repeat with “How do I request a hearing?”, “How do I request an MHRB hearing?” and the same
question with `MHRBX`. Intercept the response and simulate a withheld draft. Check the selected topic
and the presence of an open guide independently. An advocate link alone does not establish that the guide
was available. Keep this fallback gap open. Never silently replay a submitted question.

**Earlier fixture.** [Repeat a citation](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L175-L192)
after confirmation. Withhold the reply and retain the prepared hearing answer.
[Hold a valid reply](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L222-L249)
past the deadline. Expect cancellation, Form 7 and advocacy access, no late answer and no automatic retry.
Repeat with Clear before the reply. Test the [target counters](#14-metrics-for-unfinished-attempts)
separately. Across two starts expect one local `ready` and one optional `unavailable`, `cancelled` or `timed_out`
for rejection, clearing or timeout respectively. A late answer adds no count.

## 6. Frontend performance

Compare five cold loads of `/rights` per build under identical mobile throttling.
Record median Largest Contentful Paint, transferred script bytes and third-party requests.
Confirm the guide works before optional scripts load. Flag regressions against the approved baseline.
Require a measured justification for each new runtime library where a native browser feature could suffice.

## 7. History and clearing

**Public site.** Verify **Latest** returns to the reply. Hold a response and type a new draft.
Use **Chat options** → **Clear chat**. Expect focus back on **Chat options**. Repeat with
[**Close** and reopen](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/1628f201399d55efa6b8ff14da4eef562f02e74a/outputs/AWS/gee-com/site.js#L197-L216).
In both cases, release the delayed reply. Require an empty transcript and composer, no restored safety flag,
no late answer and a fresh choice before the next general chat request. Check Back and Forward too.
Clearing cannot recall a request already sent.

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
at emission, independently of batch delivery. Submit one question per case. Use confirmation only in the earlier fixture.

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
