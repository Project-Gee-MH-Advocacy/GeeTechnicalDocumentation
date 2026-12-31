# GeeAgentTelemetry

**Proposed package README · Public contract example**

How often was an answer available when requested? This package would define which observations count, how to
interpret missing observations and what information must stay out of a measurement.

The public repository starts empty. The schema, examples and checks below are proposals. They describe no live service.

## 1. Count an outcome

```mermaid
sequenceDiagram
    accTitle: Accepting or dropping a proposed count
    accDescr: Optional counts require permission. Only valid observations increment a counter.
    participant App as Browser
    participant Gate as Contract checks
    participant Totals as Aggregate counts
    App->>Gate: Propose one observation
    alt Observation is optional and permission is absent
        Gate-->>App: Drop optional observation
    else Invalid fields or values
        Gate-->>App: Drop entire observation
    else Eligible and valid
        Gate->>Totals: Increment the matching count
    end
```

Operational counts measure whether a requested answer became available. The separate optional tally measures use of
alternate wording. Leave it off by default. A missing or uncertain preference keeps it off. Changing that preference
does not change operational counting. A counting failure must never block an answer.

## 2. Proposed contract

This synthetic JSON object represents one observation. Require exactly three fields. Accept the integer `1` for
`version` and only the case-sensitive string pairs in the table. Each accepted observation contributes one count.

```json
{
  "version": 1,
  "kind": "operational",
  "outcome": "ready"
}
```

| Kind          | Outcome       | Counting unit                                      |
| ------------- | ------------- | -------------------------------------------------- |
| `operational` | `ready`       | One completed request with a displayable answer    |
| `operational` | `unavailable` | One completed request without a displayable answer |
| `optional`    | `rephrased`   | One deliberate switch to alternate wording         |

**The browser owns this count.** Start with an explicit request for an optional answer. Count it once when the
active view accepts the checked reply (`ready`) or reaches an error, validation failure or timeout (`unavailable`).
Showing prepared help after an error does not turn that error into a success. A service response alone cannot
establish that a reply passed the browser's final checks.

Exclude readiness probes, prepared-only interactions, internal retries and requests cancelled before completion.
A late result after cancellation, a retry inside one request or redisplaying the same answer adds no second event.
These totals cannot establish how many people received help or whether an answer was accurate.

## 3. Calculate availability

Use observations from the same version and reporting period. Divide ready outcomes by the sum of ready and unavailable
outcomes. Exclude the optional tally. If the denominator is zero, display **No observations**.

In a synthetic exercise, a test harness independently confirms 12 completed requests. The counters show nine ready,
one unavailable and three rephrased. Observed availability is 9 / 10 = **90%**. Coverage is 10 / 12 = **83.3%**.
The two missing outcomes put full-run availability between 9 / 12 and 11 / 12, or **75% to 91.7%**.
Without an independent total, mark coverage **unknown**.
Never interpret a missing observation as an unavailable answer.

## 4. Verify before adoption

Use synthetic inputs and inspect only the expected changes to counters.

- Submit the example once. Expect one ready count. Repeat the display without a new request. Expect no change.
- Try an extra field, an unsupported version and a mismatched pair. Drop each object in full without preserving its contents.
- Try the optional pair with counting off, then on. Expect exactly one increment across both attempts.
- Simulate an interrupted submission. Keep the answer usable. Avoid replaying an observation whose delivery is uncertain.

Exclude free text, topic selections, timestamps and identifiers. Keep small groups out of public reports.
Review a new outcome for sensitivity and denominator changes before extending the contract.

Use native JavaScript in the browser, Java for private services, TypeScript for AWS CDK and Bash for scripts.
Keep the public contract independent of each implementation.
