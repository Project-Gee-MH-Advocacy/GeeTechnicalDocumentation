# GeePrivacySafeguards

<!-- Project Gee navigation -->
<p align="center">
  <a href="../../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="../../README.md#amazon-bedrock-and-fact-checker">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="../../README.md#packages">Packages</a>
</p>

**[Browser module](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/5d2ac4cdecb5fb431d025cd15d557d0d9a766b3c/README.md)** · [Data boundaries](../architecture/data-boundaries.md) · [Run the fixture](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example)

The [JavaScript module](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards) issues a single-use ticket and counts attempts
in memory. Run `bash scripts/test.sh` in the package root with Node.js 24 and Bash. Expect nine checks.
The [source finder](GeeFrontendWebApplication.md) uses `createReviewGate` to confirm local choices.
**Show sources** filters the current page without sending anything.

The example below simulates a rights question. On the website, **Customize** adds a review step for rights
codes. [Everyday chat](../architecture/data-boundaries.md#everyday-chat) has a separate consent decision
and can send screened text. A single-use rights ticket grants no permission for that exchange.

The [MHRB fixture](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L115-L124)
records only `status` while the reader reviews the question. After confirmation it records
`ask/7/18/next/0`. These are request bodies captured by a simulated service. They illustrate how
the original text stays local and do not define a production wire format.

## 1. Review before sending

```mermaid
sequenceDiagram
    accTitle: Two independent checks for a public lookup
    accDescr: A reader reviews the selection. Both the browser and the service can stop the lookup.
    actor Reader
    participant Tab as Browser tab
    participant Service as Public answer service
    Reader->>Tab: Type a question
    Tab-->>Reader: Show local help and editable public choices
    alt No consent or invalid selection
        Tab-->>Reader: Keep local help available
    else Reader confirms a valid selection
        Tab->>Service: Send reviewed codes only
        Service->>Service: Check eligibility independently
        alt Approved public request
            Service-->>Tab: Return a result with public sources
        else Unknown or disallowed request
            Service-->>Tab: Decline without echoing input
        end
    end
```

The browser keeps original wording in tab memory. It builds a fresh selection from approved public choices.
Explain the destination, purpose and selected topics in plain language. Even a general topic can reveal a sensitive
interest. Let the reader remove topics, change the answer style or decline. Require explicit confirmation of the
current selection. Editing it invalidates earlier consent.

## 2. Enforce both boundaries

**Browser maintainers** own the review panel and send action. Immediately before sending, compare the outgoing choices
with the visible review. Permit only approved codes for topics, question type, answer style and counting preference.
Exclude health data, identifiers, drafts, search terms and conversation history. A readiness check carries no question.

**Service maintainers** independently validate the complete request against the approved public catalogue.
Reject extra fields, unknown choices and inconsistent combinations before any lookup.
Never rely on a browser's claim that input passed validation. Restrict retrieval to approved public sources.

If either check is unavailable or inconclusive, stop the remote operation. Keep prepared guidance and support links
available. Never retry with the original text. Follow [Routing Logic](../architecture/routing-logic.md) for local help.

## 3. Count outcomes and clear state

Count every submission in memory immediately, including local questions. Capture the first observed result,
even when work is cancelled, times out or is interrupted. A missing ending stays unknown. Only export approved
totals in a separate batch. Local attempts must never trigger individual network calls.
Exclude text, topics, timestamps, URLs and identifiers. Keep optional rephrasing counts off unless the reader
opts in. A failed counter must leave the answer usable. See [GeeAgentTelemetry](GeeAgentTelemetry.md).

Exclude private logs from public reports and test fixtures. Keep user text out of diagnostics, URLs, browser history
and persistent storage. On clearing or expiry, discard drafts, searches, answers and pending approvals.
Cancel outstanding work and ignore late replies. Explain that clearing cannot retract previous transmissions or
erase browser history.

## 4. Test with synthetic fixtures

The [timeout and clearing checks](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs#L222-L253)
hold a valid reply in flight and release it after the deadline or a clear action. Both cases keep the late
reply off screen. For the broader integration cases below, use an isolated browser and a simulated service.
Record only pass or fail for each assertion.

1. Map “paper kite” to a public test topic. Type it and dismiss the selection without sending. Expect zero remote answer requests.
2. Remove one of two synthetic topics. Confirm only the retained topic crosses with the reviewed choices.
3. Give the simulated service an unexpected field directly. Expect rejection and zero source lookups.
4. With the tally off, submit one local question and switch wording. Expect one start, one ready and no optional count.
5. Hold a reply, clear the tab and release it. Press Back and Forward. Repeat with expiry.
   Expect a start for each send, then one cancellation for clearing and one interruption for expiry.
   Neither the discarded draft nor the late reply may appear. No late result may change the counters.

---

[← Packages](../../README.md#packages) &nbsp;·&nbsp; [Service contract →](../architecture/service-contract.md)
