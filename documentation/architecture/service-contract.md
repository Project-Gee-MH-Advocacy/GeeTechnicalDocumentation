# Public service contract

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

**Proposed Java design** · [Deployment snapshot](aws.md#public-website) · [Website gateway and DEV agent](../ENGINEERING.md#java-integration-design)

The browser offers a local answer before asking the reader to share a selection. The backend decides
whether to accept it. The routes below describe the [system architecture](system-design.md#21-follow-the-three-public-routes).
The Java libraries define the in-process contracts. Verify the deployed service separately.

## 1. Separate the operations

| Operation | Caller supplies | Permitted result |
| --- | --- | --- |
| Open a guide page, e.g. `GET /rights` | Public destination | Approved page, missing route (404) or temporary error (503) |
| Check availability via `POST /gee-answer` | No question or conversation | Available or unavailable, with no answer attempt |
| Request an answer via `POST /gee-answer` | Confirmed public selection and preferences | Checked answer with citations or no answer |
| Export totals via `POST /answer-metrics` | Approved aggregate counts | Record totals or a delivery gap without repeating the question |
| Report a problem | One deliberately selected category | Acknowledgement or clear delivery failure |
| Use a protected feature | Separate authenticated and authorized flow | Only the authorized result or a denial |

Public requests must never provide a route to another person's material. A local check improves the user experience.
It cannot establish permission. Keep the protected flow separate and deny it when current access cannot be confirmed.

### 1.1 From consent to a checked reply

1. **Private caller.** Check consent, access, allowed codes, style and tally preference. Resolve the exact
   catalogue edition and require another review if the mapping changed. Recheck readiness and spending limits
   at Send. Keep the tally preference in the caller.
2. **[Orchestrator](../examples/GeeAgentOrchestrator.md).** Pass `Selection(intent, topics, style, edition)`,
   the remaining time and a cancellation signal to `run`. The shared deadline covers queueing, local lookup,
   drafting and verification. One transient local catalogue read may be retried if time permits. Generate and
   check at most once each.
3. **[Fact Checker](../examples/GeeAgentFactChecker.md).** The adapter supplies the original passages and
   an independent audit of the same ordered draft. Check every factual claim and the suggested question.
   A partially supported draft stays withheld even when some citations are valid.
4. **Return to the browser.** Only `READY` carries a draft and verdict. The service must map the verified
   passage IDs back to supporting material. The browser checks the reply against the active selection before
   displaying it. Keep prepared help available on every failure.

## 2. Handle a response safely

```mermaid
sequenceDiagram
    accTitle: A late response after a clear action
    accDescr: A reader clears the active exchange. A late reply is discarded instead of restoring the exchange.
    actor R as Reader
    participant C as Client
    participant S as Java service
    R->>C: Confirm a reviewed selection
    C->>S: Request a checked answer
    alt Reader clears the exchange
        R->>C: Clear
        C->>C: Cancel work and discard state
        S-->>C: Late result
        C->>C: Ignore obsolete response
    else Selection still current
        S-->>C: Checked result or unavailable
        C-->>R: Answer with sources or an alternative
    end
```

Treat a completed request and an active screen as separate conditions. A response may arrive after cancellation.
Render it only if it belongs to the current selection and passes the response checks.
A timeout must leave the local guide accessible. Do not automatically resend a question.

The browser counts the confirmed send immediately. Clearing pending work records `cancelled`. A deadline records
`timed_out`. Whichever happens first closes the attempt. A later service success cannot change the result.
Keep [attempt metrics](../examples/GeeAgentTelemetry.md) independent of the Java response and its delivery.

## 3. Contract exercise

Use a fictional public catalogue. Select a topic that maps to the Blue Room schedule in the
[evidence example](../examples/GeeAgentFactChecker.md). Ask for a plain explanation with the optional tally off.
No live calls are needed.

1. Return a supported statement with its appointment condition and matching reference. Expect an answer
   and a way to inspect the source.
2. Return the same text with an unrelated source. Expect the client to withhold it.
3. Change the catalogue edition between review and send. If the mapping no longer holds, require another review.
4. Clear the exchange before the result. Verify the result never appears, including after navigation.
5. Simulate an unavailable counter. Confirm the answer request is not repeated.

Service tests belong with the Java implementation. Use typed outcomes, a controlled clock and synthetic clients.
Maintain a compatibility example for each supported client edition. Before rollout, test the prior client and the
candidate client against both service versions. Do not publish internal protocols, account configuration or raw traces.

---

[← Request flow](../ENGINEERING.md#request-flow) &nbsp;·&nbsp; [Acceptance cases →](../quality/acceptance-cases.md)
