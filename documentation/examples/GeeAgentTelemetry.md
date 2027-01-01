# GeeAgentTelemetry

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

**Java 21 library** · [AttemptMetrics](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/6288f6f0106fd8d54dc7dabb25b3bce8b5fdf4cc/src/main/java/com/projectgee/telemetry/AttemptMetrics.java) · [Tests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/6288f6f0106fd8d54dc7dabb25b3bce8b5fdf4cc/src/test/java/com/projectgee/telemetry/AttemptMetricsTest.java)

Count every start, even when no answer arrives. A handle accepts only the first observed ending.
Use separate collectors for `CLIENT` and `SERVICE`. One local answer followed by a confirmed send
can produce two client starts and one service start. Adding the populations would count the send twice.

Run `bash scripts/test.sh` from the [package root](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/6288f6f0106fd8d54dc7dabb25b3bce8b5fdf4cc/README.md) with Bash and JDK 21.
Expect `GeeAgentTelemetry checks passed`. The Java tests need no cloud account.

With Node.js 24 and a sibling GeePrivacySafeguards checkout, run [`bash scripts/check-contract.sh`](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/6288f6f0106fd8d54dc7dabb25b3bce8b5fdf4cc/scripts/check-contract.sh) in
GeeAgentTelemetry. The shared fixture checks the seven browser and Java labels. It records 12 starts,
11 endings and one rephrase. See the [counter contract](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/main/README.md#21-check-browser-and-java-compatibility).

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
selection, checking availability and redisplaying an answer add none. A displayed clarification closes the local
attempt as `ready`. Choosing a clarification option that submits a new question starts a fresh attempt.

Use an in-memory guard per attempt. Ignore duplicate clicks and internal retries. The first terminal result wins.
Discard late replies. An explicit **Try again** opens a new attempt. Service success alone cannot establish that
the browser accepted a reply.

## 2. Emit only approved values

Call `start()` once before validation. Share the handle across callbacks. After the handle accepts
`Outcome.TIMED_OUT`, a late `finish(Outcome.READY)` returns false. Only a client collector accepts `recordRephrase(true)`.

[Observation.parse](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/6288f6f0106fd8d54dc7dabb25b3bce8b5fdf4cc/src/main/java/com/projectgee/telemetry/Observation.java) checks
the label without incrementing a counter. Require exactly three fields, integer version `1` and a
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

Call `exportTo(sink)` from a separate worker. The sink runs synchronously and needs its own deadline.
A failed delivery returns `DROPPED`. New increments remain pending for the next batch. The library keeps
no persistent history. The browser route `POST /answer-metrics` and CloudWatch delivery in the
[site design](../ENGINEERING.md#java-integration-design) are separate integration work.

### DEV service export

The [DEV worker](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/agent/README.md) writes a second log record identified by
`metricSet=GeeAgentDevServiceV1`. It can contain up to 30 fixed numeric service measurements.
This is separate from website reports and public statistics. The worker creates no custom CloudWatch metrics.
Check `SCHEDULE_REJECTED` for queue pressure and `DROPPED_OBSERVATIONS` for uncertain delivery.
Hold the export queue or fail its sink in a synthetic test. The reply must still finish once.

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

Use these cases for browser integration. The Java tests exercise the collector in isolation.

1. Submit a question with a prepared answer. Dismiss its review panel. Expect one start, one ready and no answer request.
2. Confirm Send, retry a transient local catalogue read, then clear the chat. A late reply must leave one additional client start and one cancellation.
3. Race a deadline against a reply in both orders. Expect exactly one terminal result each time.
4. Disconnect during a request, then simulate an unobservable exit in a separate run. Expect two starts and
   one interruption at the point of emission. An abrupt exit may lose unexported counters.
5. Add an extra field or an unknown outcome. Expect no increment. Switch wording with consent off, then on.
   Expect exactly one optional increment. Fail the batch export and confirm the displayed answer stays usable.

---

[← Packages](../../README.md#packages) &nbsp;·&nbsp; [Failure paths →](../ENGINEERING.md#outcomes-and-failure-paths)
