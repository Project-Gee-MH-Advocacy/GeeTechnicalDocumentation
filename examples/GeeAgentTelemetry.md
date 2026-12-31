# GeeAgentTelemetry

**Proposed public contract · Version 1**

Every Ask Gee submission emits a start metric immediately, even when the answer never arrives.
The browser records how the attempt ends if it can observe the result.

## 1. Count each attempt

```mermaid
flowchart TD
    accTitle: Every submission counts
    accDescr: The browser counts a start before any work and one result only if it observes the ending.
    A["Submit a question or confirm Send"] --> B["Count started"]
    B --> C{"Ending observed?"}
    C -->|Yes| D["Count one result"]
    C -->|No| E["Keep the start only"]
```

Count a submitted question before local Routing Logic runs. If the reader later confirms **Send** for an optional
answer, count that distinct request too. A local answer followed by Send yields two starts. Typing, editing a
preview, checking availability and redisplaying an answer add none. A displayed clarification closes the local
attempt as `ready`. Choosing a clarification option that submits a new question starts a fresh attempt.

Use an in-memory guard per attempt. Ignore duplicate clicks and internal retries. The first terminal result wins.
Discard late replies. An explicit **Try again** opens a new attempt. Service success alone cannot establish that
the browser accepted a reply.

## 2. Emit only approved values

This example is an in-memory counter increment. Require exactly three fields, integer version `1` and a
case-sensitive pair from the table.

```json
{"version": 1, "kind": "operational", "outcome": "started"}
```

| Kind          | Outcome       | When to increment                                                          |
| ------------- | ------------- | -------------------------------------------------------------------------- |
| `operational` | `started`     | Immediately on submission, before validation or asynchronous work          |
| `operational` | `ready`       | The active view accepts a prepared answer, clarification or checked answer |
| `operational` | `unavailable` | Validation fails, evidence is insufficient or the service returns an error |
| `operational` | `cancelled`   | The reader cancels, clears or replaces pending work                        |
| `operational` | `timed_out`   | The answer deadline expires                                                |
| `operational` | `interrupted` | A connection loss or session expiry stops pending work                     |
| `optional`    | `rephrased`   | The reader opts in and deliberately switches wording                       |

Only the five rows from `ready` through `interrupted` are terminal. Showing prepared help after a failed
optional request leaves its failure intact. An unexpected process exit can prevent a terminal metric.
Never guess why an observation is missing.

Keep the optional tally off unless expressly enabled. Aggregate in memory. Local actions trigger no per-attempt
network call. Export only approved totals through a separate batch process. Exclude text, topic codes, timestamps,
identifiers and URLs. Drop invalid observations in full. A failed counter or lost batch must never block an answer,
repeat the request or cause a replay of an uncertain delivery.

## 3. Interpret the numbers

In a closed synthetic run, 12 starts yield seven ready, one unavailable, one cancelled, one timed out and
one interrupted. The remaining start has no observed ending.

- **Observed endings** cover 11 / 12 starts (91.7%).
- **Responses ready** account for 7 / 12 starts (58.3%). Optional rephrasing never enters either calculation.

Compare the same version and population. Show **No observations** for zero starts. In live time windows,
pending work, boundary crossings and lost batches can distort both ratios. Keep gaps visible. Without an
independent total, delivery coverage is unknown. A ready response can be a clarification. Counts cannot establish
unique visitors or answer accuracy.

## 4. Verify with synthetic inputs

1. Submit a question with a prepared answer. Dismiss its preview. Expect one start, one ready and no answer request.
2. Confirm Send, retry internally, clear, then release a late success. Expect one more start and one cancellation.
3. Race a deadline against a reply in both orders. Expect exactly one terminal result each time.
4. Disconnect during a request, then simulate an unobservable exit in a separate run. Expect two starts and
   one interruption at the point of emission. An abrupt exit may lose unexported counters.
5. Add an extra field or an unknown outcome. Expect no increment. Switch wording with consent off, then on.
   Expect exactly one optional increment. Fail the batch export and confirm the displayed answer stays usable.
