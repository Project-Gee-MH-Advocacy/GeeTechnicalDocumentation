# GeeAgentOrchestrator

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

**Java 21 library** · [Reviewed implementation](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/0713aa9af2ed55c3969d922ddd09c019a762fa0b/src/main/java/com/projectgee/orchestration/AgentOrchestrator.java) · [Contract tests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/0713aa9af2ed55c3969d922ddd09c019a762fa0b/src/test/java/com/projectgee/orchestration/OrchestrationTest.java)

One confirmed request gets one deadline. The coordinator returns a draft only when the checker accepts
every factual claim and the supporting passages match the citations. The application supplies the catalogue,
generator, checker and counters.

Run `bash scripts/test.sh` in the [package checkout](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/main/README.md) with Bash and JDK 21.
Expect `GeeAgentOrchestrator checks passed`. The tests use simulated dependencies and a controlled clock.

## 1. Follow a validated request

```mermaid
flowchart TD
    accTitle: One confirmed request under a shared deadline
    accDescr: The coordinator reads approved passages, checks a single draft and returns it only while active.
    A["Count service start"] --> B{"Valid selection and time left?"}
    B -->|Yes| C["Read local catalogue"]
    C -->|First transient failure| R["Wait within budget"]
    R --> C
    C -->|Current passages| D["Draft once"]
    D -->|Valid citations| E["Check original passages"]
    E -->|All claims supported| F{"Still active?"}
    F -->|Yes| G["Return draft and proof"]
    B -->|No| H["Withhold draft"]
    C -->|Stale or failed| H
    D -->|Invalid or failed| H
    E -->|Rejected or failed| H
    F -->|No| H
```

The private caller checks consent, access, catalogue mapping, readiness and spending limits before calling
`run(selection, budget, cancelled)`. The coordinator checks the selection shape and shares the remaining time
across queueing, lookup, generation and verification. The caller owns the bounded worker pool and cancellation signal.

## 2. Keep the handoff narrow

[Routing Logic](../architecture/routing-logic.md) keeps the original rights wording in the browser. The caller builds a
`Selection` from intent, one to eight distinct approved topic codes, style and catalogue edition. Keep the tally
preference out of this object. Require another review if the mapping changes.

The local catalogue supplies up to 128 reviewed passages from up to seven sources. A draft may cite one to
three distinct source keys. The checker must return evidence for every citation. In the
[site integration design](../ENGINEERING.md#request-flow), [GeeAgentMCP](GeeAgentMCP.md) would look up metadata
one public ID at a time and Amazon Bedrock would generate the draft. The Java library ships neither client.

## 3. Trace a synthetic answer

Use fictional library hours and simulated dependencies with external traffic disabled.

1. Select an explanation of Saturday opening hours in plain language with optional counting off.
2. Resolve the approved selection to `DEMO-007`. The fictional guide’s May schedule says the Blue Room opens
   at 10:00 on Saturdays by appointment only.
3. Give [GeeAgentFactChecker](GeeAgentFactChecker.md) a draft promising walk-in access. Expect the entire draft
   to be withheld. Repeat with the appointment condition preserved and expect a citation to the schedule.
4. Remove the passage, supersede it or supply conflicting current hours. Each case should withhold the unsupported
   answer pending review.

## 4. Bound failure and counting

`TransientCatalogueException` permits one local read retry after 5–15 ms of jitter if time remains.
Generation and checking each run at most once. Another paid request requires fresh reader confirmation.
If a worker fails while the caller is waiting, the caller rechecks interruption, cancellation and expiry in
that order before reporting an ordinary adapter failure. The tests change each signal during the same poll.

- **Service result** — `READY`
  - **Caller action** — Check that the browser request is still current before displaying the answer and proof.
- **Service result** — `UNAVAILABLE`
  - **Caller action** — Keep prepared guidance. Check capacity, catalogue edition and evidence.
- **Service result** — `TIMED_OUT`
  - **Caller action** — Discard late results.
- **Service result** — `CANCELLED`
  - **Caller action** — Leave the cleared request closed.
- **Service result** — `INTERRUPTED`
  - **Caller action** — Stop work and preserve caller interruption.

The coordinator emits `STARTED` before validation and one terminal event for a returned result.
Keep service counts separate from [browser attempts](GeeAgentTelemetry.md). A service can succeed
after the reader clears a request. Never include wording, topics or source IDs in counters.

---

[← Packages](../../README.md#packages) &nbsp;·&nbsp; [Fact Checker →](GeeAgentFactChecker.md)
