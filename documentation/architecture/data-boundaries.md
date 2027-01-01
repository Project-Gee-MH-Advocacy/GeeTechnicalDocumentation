# Data boundaries and consent

<!-- Project Gee navigation -->
<p align="center">
  <a href="../../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="../../README.md#amazon-bedrock-and-fact-checker">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md"><strong>Privacy</strong></a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="../../README.md#packages">Packages</a>
</p>

Opening the guide, asking a local question and requesting an AI answer are different actions.
The [website](https://projectgee.com/rights/how-it-works) can send public codes immediately when a reader
presses **Send** or taps a suggested question for a supported topic while AI is ready. **Customize topics and answer style before sending**
adds a review step. The [offline example](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) and [design](service-contract.md)
use the review step. The [privacy guide](../examples/GeePrivacySafeguards.md) describes the checks.

## 1. What leaves the browser

| Action                     | Information sent by the feature                   | Information excluded                           |
| -------------------------- | ------------------------------------------------- | ---------------------------------------------- |
| Load a page                | Public route and ordinary web request metadata    | Unsent questions and private records           |
| Search the loaded index    | No search request                                 | Query, keystrokes and chosen text              |
| Start Ask Gee on an eligible host | A question-free availability check           | Draft, prior conversation and topic choices    |
| Get a prepared reply with AI offline | No request for an AI answer                       | Original wording and draft                     |
| Review topics with **Customize** | No answer request until explicit confirmation     | Rejected topics and original wording           |
| Press Send or tap an eligible suggestion, with or without review | Intent, selected topic codes, style, count choice | Original question, draft, transcript and files |
| Continue a supported topic | The same fields plus up to ten codes for follow-up choices | Earlier questions, replies and free text |
| Report a problem           | A category selected by the visitor                | Message contents and a transcript              |
| Open an external source    | A new request to the chosen destination           | No automatic transfer of the draft             |

In the [offline browser tests](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example), a local file or test build skips the availability
check. A simulated eligible host checks once at startup. An unavailable service leaves the Form 7 link visible
without a Send control. No availability check counts as an attempt.

The table describes feature payloads. Ordinary network requests can reveal a destination and connection metadata.
A public topic may reveal a sensitive interest. A topic code is therefore not an anonymity guarantee.
The reference notice explains that Amazon Bedrock may process the general question and public material in Canada
or the United States. Verify the actual destinations against the current service configuration before any release.

### Reading the public notice

The [Privacy page](https://projectgee.com/rights/privacy) describes the public website.
The [answer check](https://projectgee.com/rights/how-it-works#checks) uses a second call to the same model.
The reader can open the guide without asking AI. Choosing a topic shows suggestions without submitting a question.
With an empty composer, tapping a suggestion submits it. With a draft present, the draft stays in place and nothing is sent.
Select **Customize topics and answer style before sending** to review the general question first.

| Data | Scope and lifetime described to readers |
| --- | --- |
| Conversation and draft | In the tab. Clear chat, closing chat or the 15-minute inactivity limit removes them from the page. |
| Automatic reply counts | The owner sees ten-second totals. Older figures are grouped and expire within 15 months. |
| Optional reports and counts | Ratings and bug categories are deliberate actions. Optional question-type and style totals have no dates or individual records. |
| Visits | Both sites share the entry-page total. Daily counts expire after 30 days. The combined total remains. |
| Technical logs | Request references, times, routes and outcomes are kept for 30 days. |

When optional counting is on, the service adds separate totals for question type and answer style
after accepting an answer. It does not count a pair of choices or keep a list of topic IDs in those totals.
The [entry counter](../ENGINEERING.md#reading-our-stats) is independent of this preference.

Clearing the chat cannot withdraw a request or subtract a reader from totals. Treat the reference tests
and target batch transport below as separate evidence.

### Coded follow-ups

In website revision `0ba5823`, a supported follow-up can append a sixth field to the request.
For example, `p` requests plain language and `w` requests a written note. The sequence `pw` asks
for a note after a plain-language explanation. The browser keeps the most recent ten choices.
The service accepts one to ten letters from the approved set. An unknown code or longer field fails validation.

The service drafts from selected sources and reviews the new text against the original passages.
The browser checks that the returned sequence, answer, citations, evidence and grades belong together.
It rejects repeated replies. The sequence can reveal what help someone wants, even without their words.
The [offline hearing example](../ENGINEERING.md#decode-the-request-and-inspect-the-evidence) illustrates an initial
request and has no sixth field.

## 2. One decision to send

This sequence follows the review step. A reader can open the rights guide without sending any question.

```mermaid
sequenceDiagram
    accTitle: Editing a selection invalidates its earlier approval
    accDescr: Changes require a fresh review. A person can cancel or send only the current selection.
    actor V as Visitor
    participant B as Browser
    participant S as Service
    V->>B: Type a question
    B-->>V: Show public choices
    V->>B: Remove a topic
    B-->>V: Refresh the review panel
    alt Cancel or close
        B->>B: Stop pending work
    else Send current choices
        B->>S: Reviewed codes and preference
        S->>S: Validate independently
        alt Invalid or obsolete selection
            S-->>B: Unavailable
        else Accepted selection
            S-->>B: Checked result or fallback
        end
    end
```

Bind approval to the selection the visitor actually saw. A changed topic invalidates the earlier approval.
A stale screen must never authorize a different request. The service checks the received values independently.
Where the public catalogue and service editions differ, keep the local path usable and require a fresh review.

## 3. Local state and the limits of clearing

The reference browser keeps an active conversation in memory. Switching to a source can preserve a draft.
The sentence view exposes only selected wording and a return control. It must hide the draft, question and citations
without destroying the original answer. Closing the view restores reading position and focus.

The reviewed candidate warns after 14 minutes of inactivity and clears after one more minute unless the reader
continues. A suspended tab must recheck time when visible. Source searches clear when leaving the source view or
on expiry. Clearing must invalidate resumable history entries and discard late replies, even after pressing Forward.
It cannot undo a previous transmission, erase browser navigation history or withdraw counts already received.

## 4. Counts, reports and private access

Operational counts, optional usage measurements and visitor-initiated reports have distinct purposes.
Explain these separately. Keep the optional choice off initially. A report requires a deliberate submission.
A failed report should be visible to its sender. A failed background counter must leave the answer usable.

**Target metrics.** Every explicit question and each confirmed optional Send increments a local start counter
before validation. A separate count captures the first observed result, including cancellation, timeout or
interruption. An abrupt exit can leave the outcome unknown. Emit no request for an individual local observation.
The reference `POST /answer-metrics` route accepts numeric reports. The design sends aggregate batches instead.
Exclude text, topics, identifiers, timestamps and URLs. Keep monitoring private and separate by site.

The [Java telemetry collector](../examples/GeeAgentTelemetry.md) keeps client and service observations separate.
Only a client with explicit opt-in can count a deliberate rephrase. The offline browser fixture uses numeric
reports and cannot verify the batch transport design.

Protected access belongs to a separate service boundary. Never populate public catalogues, model prompts,
documentation, traces or test fixtures with record contents. A client-side role choice grants no access.
Validate the current permission for each resource on each protected operation. Denial must return no record content.

## 5. Verify the boundary

Create a unique fictional marker. Type it into search and chat. Exercise Back, Forward, cancel, expiry and optional
submission in a controlled fixture. Inspect request bodies, headers, storage, diagnostic output and error paths
for the marker. Compare the complete outbound field set to the approved schema. Check that no duplicate request
follows a double click. Keep only the verdict and synthetic case reference in public evidence.

If a check fails, stop promotion, isolate the relevant data path and investigate privately.
Retest the same case after correction, including the delayed completion of an earlier request.

---

[← System architecture](../../README.md#system-architecture) &nbsp;·&nbsp; [Service contract →](service-contract.md)
