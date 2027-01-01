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

Start with the action, then inspect the request. **Rights questions use codes. Everyday chat can send text.**
Both paths share `POST /gee-answer` and a question-free readiness check. [Contract §9.2](../contract/Gee-Operating-Contract.md#92-what-may-leave-the-device)
defines the permitted content. The [source review](verification.md) identifies the tested build.
The [offline hearing example](../ENGINEERING.md#run-the-example) exercises reviewed rights requests only.

## 1. What leaves the browser

| Action                     | Information sent by the feature                   | Information excluded                           |
| -------------------------- | ------------------------------------------------- | ---------------------------------------------- |
| Load a page                | Public route and ordinary web request metadata    | Unsent questions and private records           |
| Search the loaded index    | No search request                                 | Query, keystrokes and chosen text              |
| Start Ask Gee on an eligible host | A question-free availability check           | Draft, prior conversation and topic choices    |
| Get a prepared reply with AI offline | No request for an AI answer                       | Original wording and draft                     |
| Review topics with **Customize** | No answer request until explicit confirmation     | Rejected topics and original wording           |
| Ask a rights question, with or without review | Intent, selected topic codes, style, count choice | Original question, draft, transcript and files |
| Continue a supported rights topic | Same fields plus up to ten follow-up codes | Earlier questions, replies and free text |
| Decline chat or use a prepared greeting | No chat request | Message and prior exchanges |
| Approve everyday chat | Consent, screened message and up to three recent successful chat pairs | Drafts, blocked turns, rights questions and local replies |
| Trigger a safety or privacy block | Local response, no model input | Entire submission, including any valid topic mixed in |
| Report a problem           | A category selected by the visitor                | Message contents and a transcript              |
| Open an external source    | A new request to the chosen destination           | No automatic transfer of the draft             |

In the [offline browser tests](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example), a local file or test build skips the availability
check. A simulated eligible host checks once at startup. An unavailable service leaves the Form 7 link visible
without a Send control. No availability check counts as an attempt.

The table describes feature payloads. Ordinary network requests can reveal a destination and connection metadata.
A public topic may reveal a sensitive interest. A topic code is therefore not an anonymity guarantee.
The consent notice names Canada and the United States. A service region alone cannot establish where a model ran.
Check destinations, permissions and logging settings independently before release.

### Everyday chat

The [conversation code](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/conversation.js)
offers **Allow for this chat** or **No thanks**. With **Customize** selected, **Send this message** approves one
message plus the disclosed context. A later eligible message needs a fresh decision. Refusal clears the choice and history.
Changing the topic can empty history without ending session permission. Clear or close cancels pending work and forgets both.

Only a successful, screened exchange can enter the next request. The browser keeps at most three pairs.
Switching to rights or safety drops that context. The service screens the new text and every pair independently.
Never log the payload. Keep a failed reply out of future context and never retry the text automatically.
See [wire limits and failures](service-contract.md#website-requests).

### Reading the public notice

The [Privacy page](https://projectgee.com/rights/privacy) describes the public website.
For rights answers, a second call to the same model checks the draft. Choosing a topic reveals suggestions.
In the reviewed website build, tapping a suggestion with an empty composer submits it. A draft blocks the tap.
With **Customize topics and answer style before sending**, an eligible selection waits for **Send this question to AI**.
[Compare the contract and browser behaviour](verification.md#suggestions-and-consent) before treating that default as approved.

| Data | Scope and lifetime described to readers |
| --- | --- |
| Conversation and draft | Held in the tab until reset, close or 15 minutes of inactivity. Approved chat text can already have left the device. |
| Automatic reply counts | The owner sees ten-second totals. Older figures are grouped and expire within 15 months. |
| Optional reports and counts | Ratings and bug categories are deliberate actions. Optional question-type and style totals have no dates or individual records. |
| Visits | Both sites share the entry-page total. Daily counts expire after 30 days. The combined total remains. |
| Technical logs | The notice describes 30 days. The [December inspection](aws.md#what-runs-on-a-timer) found different retention periods for HTTP, answer and health logs. |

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

Use a fictional marker and a simulated transport. Confirm it stays out of search traffic and coded rights requests.
For eligible chat, decline once, then approve in a fresh session. Only the approved message and allowed context may travel.
Exercise Back, Forward, duplicate taps, expiry and cancellation. Check headers, storage, diagnostics and errors for leaks.
Keep only the verdict and case reference in public evidence. [Run the boundary cases](../quality/acceptance-cases.md#4-privacy-before-sending).

If a check fails, stop promotion, isolate the relevant data path and investigate privately.
Retest the same case after correction, including the delayed completion of an earlier request.

---

[← System architecture](../../README.md#system-architecture) &nbsp;·&nbsp; [Service contract →](service-contract.md)
