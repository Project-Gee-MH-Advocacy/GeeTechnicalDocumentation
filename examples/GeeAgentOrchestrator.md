# GeeAgentOrchestrator

**Draft package README · Target public contract**

GeeAgentOrchestrator would coordinate one optional answer from a reviewed selection through a final evidence check.
The repository starts empty. This design describes proposed responsibilities for Java code behind the application.
It makes no claim about deployed services.

## 1. Follow a validated request

```mermaid
sequenceDiagram
    accTitle: Checking a proposed answer before returning it
    accDescr: The coordinator checks a public source, requests a draft and withholds any answer that fails review.
    participant App as Private application
    participant Agent as GeeAgentOrchestrator
    participant MCP as GeeAgentMCP
    participant Model as Amazon Bedrock
    participant Check as GeeFactCheckerOracle
    App->>Agent: Provide validated choices
    Agent->>MCP: Look up an approved public ID
    MCP-->>Agent: Return catalogue metadata
    Agent->>Agent: Match the reviewed passage and edition
    Agent->>Model: Request a draft using approved material
    Model-->>Agent: Return a candidate
    Agent->>Check: Compare each claim with its passage
    alt Every claim supported
        Check-->>Agent: Confirm support and conditions
        Agent-->>App: Return answer and citations
    else A claim lacks support
        Check-->>Agent: Withhold the claim
        Agent-->>App: Return unavailable
    end
```

In the proposed flow, the coordinator uses catalogue metadata to locate a reviewed passage.
A matching title cannot establish a fact. The application receives a checked answer with citations or an unavailable
result. On failure, the frontend keeps a relevant prepared answer or offers independent support.

## 2. Keep the handoff narrow

[Routing Logic](../architecture/routing-logic.md) keeps original wording in the browser. Show the visitor the selected
public sources, destinations and purpose. Only an explicit send transfers approved intent, topics, answer style and
counting preference. The private Java application validates those choices and restricts access to approved public data.

Derive source IDs from the reviewed selection. Stop if that mapping has changed. Request one ID at a time through
[GeeAgentMCP](GeeAgentMCP.md). Keep counting preferences outside generation and evidence checks.

## 3. Trace a synthetic answer

Use fictional library hours and simulated dependencies with external traffic disabled.

1. Select an explanation of Saturday opening hours in plain language with optional counting off.
2. Resolve the approved selection to `DEMO-007`. The fictional guide’s May schedule says the Blue Room opens
   at 10:00 on Saturdays by appointment only.
3. Give [GeeFactCheckerOracle](GeeFactCheckerOracle.md) a draft promising walk-in access. Expect the entire draft
   to be withheld. Repeat with the appointment condition preserved and expect a citation to the schedule.
4. Remove the passage, supersede it or supply conflicting current hours. Each case should withhold the unsupported
   answer pending review.

## 4. Bound failure and counting

Apply one deadline across the entire request. Allow at most one retry of a transient local catalogue read within
the remaining time. Require fresh approval for another external request. Stop on a failed stage or timeout.
On cancellation, stop outstanding work where possible and discard late replies.

The orchestrator reports a result to its caller. It must not count a successful service response as a displayed
answer. Only the browser can check that the request is current and the answer is usable. It records the outcome
once under [GeeAgentTelemetry](GeeAgentTelemetry.md). A cancelled request produces no answer outcome.
Send no wording, subjects or source IDs with counts. A failed counter must leave the answer unchanged.
