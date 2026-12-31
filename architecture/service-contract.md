# Public service contract

**Target design · GeePrivateBackend (private) · Java**

The public site needs a way to request an optional answer without giving a service the person's original words.
The private backend owns the decision to accept or reject a request. This guide describes behaviour a client can
rely on when implementing that boundary. The examples are proposed test fixtures. They are not wire formats,
operating instructions or a description of the deployed backend.

## 1. Separate the operations

| Operation               | Caller supplies                            | Permitted result                           |
| ----------------------- | ------------------------------------------ | ------------------------------------------ |
| Read public content     | Public destination                         | Approved page or recoverable page error    |
| Check availability      | No question or conversation                | Available or unavailable                   |
| Request optional answer | Confirmed public selection and preferences | Checked answer with citations or no answer |
| Report a problem        | One deliberately selected category         | Acknowledgement or clear delivery failure  |
| Use a protected feature | Separate authenticated and authorized flow | Only the authorized result or a denial     |

Public requests must never provide a route to another person's material. A local check improves the user experience.
It cannot establish permission. Keep the protected flow separate and deny it when current access cannot be confirmed.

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
[evidence example](../examples/GeeFactCheckerOracle.md). Ask for a plain explanation with the optional tally off.
No live calls are needed.

1. Return a supported statement with its appointment condition and matching reference. Expect an answer
   and a way to inspect the source.
2. Return the same text with an unrelated source. Expect the client to withhold it.
3. Change the catalogue edition between preview and send. If the mapping no longer holds, require a fresh preview.
4. Clear the exchange before the result. Verify the result never appears, including after navigation.
5. Simulate an unavailable counter. Confirm the answer request is not repeated.

Service tests belong with the Java implementation. Use typed outcomes, a controlled clock and synthetic clients.
Maintain a compatibility example for each supported client edition. Before rollout, test the prior client and the
candidate client against both service versions. Do not publish internal protocols, account configuration or raw traces.
