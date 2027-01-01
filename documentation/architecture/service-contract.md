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

[Website source review](verification.md) · [AWS inventory](aws.md) · [Website gateway and DEV agent](../ENGINEERING.md#java-integration-design)

### Website requests

The following list describes the [browser bridge](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/ai/bridge.js), [revision router](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/ai/Router.java)
and [gateway](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/ai/Answer.java) in the reviewed website source. Deployment requires a separate check.

- **Operation** — Check readiness
  - **Request** — `POST /gee-answer` with `status` and no question
  - **Failure to test** — An offline response leaves the guide readable. No draft or audit runs.
- **Operation** — Ask about rights
  - **Request** — Same route with `ask/`, intent, one to eight topic codes, style, count flag and optional follow-up codes
  - **Failure to test** — Reject unsupported codes. Withhold failed evidence. Never send free text.
- **Operation** — Chat after permission
  - **Request** — Same route with `chat/` followed by JSON containing exactly `consent: true`, `message` and `history`
  - **Failure to test** — Decline locally. Reject malformed input or a disabled chat revision. Withhold unsafe text.
- **Operation** — Submit a report
  - **Request** — `POST /answer-metrics` with numeric fields
  - **Failure to test** — A failed report cannot cause another answer request.
- **Operation** — Read public statistics
  - **Request** — `GET /statistics/summary`
  - **Failure to test** — Distinguish an unavailable summary from a zero count.

**Version selection.** The router validates the origin and matches `X-Gee-Answer` to a configured revision.
It forwards a valid request once. An old tab must never cause an automatic replay against the other revision.
A matching revision alone does not authorize chat.

**Chat bounds.** The whole body including the prefix must fit in 16,384 UTF-8 bytes.
Allow at most 480 Unicode code points for the message and each prior user turn, 720 for each assistant reply
and three ordered `user` and `assistant` pairs. No extra fields. The gateway checks every turn before model use.
A malformed body can return HTTP 400. A well-formed but disallowed message can return HTTP 200 with state
`withheld`. Check the state before displaying anything. Only a current, screened `chat` response carries chat text.

**Scope of the remaining sections.** The [proposed Java integration](system-design.md) uses reviewed rights
selections and aggregate batches. Its in-process library types and counters describe that design.

## 1. Separate the operations

- **Operation** — Open a guide page, e.g. `GET /rights`
  - **Caller supplies** — Public destination
  - **Permitted result** — Approved page, missing route (404) or temporary error (503)
- **Operation** — Check availability via `POST /gee-answer`
  - **Caller supplies** — No question or conversation
  - **Permitted result** — Available or unavailable, with no answer attempt
- **Operation** — Request an answer via `POST /gee-answer`
  - **Caller supplies** — Confirmed public selection and preferences
  - **Permitted result** — Checked answer with citations or no answer
- **Operation** — Export totals via `POST /answer-metrics`
  - **Caller supplies** — Approved aggregate counts
  - **Permitted result** — Record totals or a delivery gap without repeating the question
- **Operation** — Report a problem
  - **Caller supplies** — One deliberately selected category
  - **Permitted result** — Acknowledgement or clear delivery failure
- **Operation** — Use a protected feature
  - **Caller supplies** — Separate authenticated and authorized flow
  - **Permitted result** — Only the authorized result or a denial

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
