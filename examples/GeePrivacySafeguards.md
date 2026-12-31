# GeePrivacySafeguards

**Proposed package README · Public contract example**

A reader should be able to type a question, inspect a suggested public topic and leave without sending the question.
GeePrivacySafeguards would define which information may leave the tab and how to test that boundary.

This proposal describes expected behaviour. It makes no claim about an implementation or a live service.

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

**Browser maintainers** own the preview and send action. Immediately before sending, compare the outgoing choices
with the visible review. Permit only approved codes for topics, question type, answer style and counting preference.
Exclude health data, identifiers, drafts, search terms and conversation history. A readiness check carries no question.

**Service maintainers** independently validate the complete request against the approved public catalogue.
Reject extra fields, unknown choices and inconsistent combinations before any lookup.
Never rely on a browser's claim that input passed validation. Restrict retrieval to approved public sources.

If either check is unavailable or inconclusive, stop the remote operation. Keep prepared guidance and support links
available. Never retry with the original text. Follow [Routing Logic](../architecture/routing-logic.md) for local help.

## 3. Count outcomes and clear state

Required operational metrics count completed answer outcomes. The separate optional tally counts deliberate switches
to alternate wording. Leave it off unless the reader opts in. Sending a question never enables the optional tally.
Neither count may contain topic selections or user text. A counting failure must leave the answer usable.
See [GeeAgentTelemetry](GeeAgentTelemetry.md) for counting rules.

Exclude private logs from public reports and test fixtures. Keep user text out of diagnostics, URLs, browser history
and persistent storage. On clearing or expiry, discard drafts, searches, answers and pending approvals.
Cancel outstanding work and ignore late replies. Explain that clearing cannot retract previous transmissions or
erase browser history.

## 4. Test with synthetic fixtures

Use an isolated browser and a simulated service. Record only pass or fail for each assertion.

1. Map “paper kite” to a public test topic. Type it and decline the preview. Expect zero remote answer requests.
2. Remove one of two synthetic topics. Confirm only the retained topic crosses with the reviewed choices.
3. Give the simulated service an unexpected field directly. Expect rejection and zero source lookups.
4. With the tally off, complete one request and switch wording. Expect one operational count and no optional count.
5. Hold a reply, clear the tab and release it. Press Back and Forward. Repeat with expiry.
   Neither the discarded draft nor the late reply may appear.
