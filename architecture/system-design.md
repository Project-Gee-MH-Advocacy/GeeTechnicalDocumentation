# Project Gee system design

Project Gee has two different entry experiences. The patient site provides information and support without an
account. The companion site has its own entry choices and access rules. The design keeps shared public content
consistent while preventing the public experience from depending on protected records.

This guide separates **reference behaviour** observed in project materials from **target architecture** for the
new Gee packages. A package boundary describes who owns a change. It does not imply a separate deployed service.

## 1. Delivery architecture

The reviewed reference uses a lightweight browser application served through an AWS HTTP interface.
The renderer selects the requested view from a versioned page bundle and returns HTML, styles and scripts.
The diagram follows a direct visit rather than an in-page navigation.

```mermaid
sequenceDiagram
    accTitle: Opening a public guide page
    accDescr: The page handler serves an approved bundle or returns a recovery page if it cannot load one.
    actor V as Visitor
    participant G as API Gateway
    participant P as Page renderer
    participant S as S3 bundle store
    participant C as Aggregate counts
    V->>G: Open a public route
    G->>P: Resolve host and path
    P->>S: Read the pinned bundle if needed
    alt Approved bundle available
        S-->>P: Page template and assets
        P->>C: Record a page outcome
        P-->>G: Render the selected entry
        G-->>V: Page and local interactions
    else Bundle unavailable
        P-->>G: Temporary failure page
        G-->>V: Retry, home and independent help
    end
```

The reference renderer runs on AWS Lambda. Amazon S3 holds the approved site artifact. Amazon DynamoDB supports
aggregate counters. The template may already be cached. A page response includes a per-response content security
policy and does not require a patient account. A missing path and a temporary service failure need different
responses. Neither should echo raw request data or an implementation exception.

The page counter above describes the reference delivery path. The proposed Ask Gee counters in section 3
measure separate user actions. A single page can serve many attempts. For the target renderer, also record
a page start before reading the bundle and a separate success, missing page or delivery error when known.
Keep these counters independent of Ask Gee and never label them with a raw path or query.

The browser uses an in-memory view and history model for transitions inside a loaded document.
A direct URL must still identify the right page when a person opens it in a new tab.
See the [route inventory](web-experience.md) for the separate site contracts.

## 2. Target architecture by responsibility

The public package boundaries allow a user-facing change to be reviewed without distributing private service code.
Keep calls in process where a separate network hop would add cost or latency without improving isolation.

| Package                       | Owns                                                        | Does not own                                     |
| ----------------------------- | ----------------------------------------------------------- | ------------------------------------------------ |
| GeeAgentMCP                   | Bounded lookup of an approved public source by ID           | Arbitrary browsing or access to a private record |
| GeeAgentOrchestrator          | Request lifetime, ordering, cancellation and fallback       | Authoritative publication of a source            |
| GeeAgentTelemetry             | Approved aggregates and comparable definitions              | A transcript or proof that an answer is correct  |
| GeeAwsInfrastructureCDK       | Environment-specific resources and recovery boundaries      | Application decisions or prompts                 |
| GeeFactCheckerOracle          | Claim support, qualifications and uncertainty               | Individualized clinical or legal decisions       |
| GeeFrontendWebApplication     | Rendering, keyboard focus, transient state and local search | Permission decisions for protected resources     |
| GeeHorizontalPromptAndRouting | Clarification, local intent and follow-up behaviour         | Network requests and final evidence decisions    |
| GeePrivacySafeguards          | Allowed data, consent rules, clearing and negative tests    | A guarantee that every recipient stores nothing  |
| GeePrivateBackend (private)   | Protected operations, independent validation and API access | Public exposure of private source or data        |
| GeeTestingPlatform            | Isolated fixtures and reproducible verification             | Authority to release                             |

The [package directory](../README.md#3-work-in-a-gee-package) links each responsibility
to a draft README or a maintained repository.
The engineering prompt library supports contributor work. Patient-facing guidance requires a separate content review.

## 3. Trace an optional answer

A fictional reader asks when a library room opens. The input is intentionally outside the medical domain so
engineers can test the mechanics without creating a factual claim about patient rights.

**Metrics start before the work.** The browser emits `started` when the reader submits a question and again if
they explicitly send a reviewed request for an optional answer. These are separate attempts. Page loads and
availability checks are separate operations. Neither increments the Ask Gee attempt count.

1. **Recognize locally.** [Routing Logic](routing-logic.md) selects a public intent. Ambiguity prompts a choice.
   Where a prepared response is sufficient, the interaction can end here.
2. **Review.** The browser shows the general selection, purpose and destination. Removing a topic updates the
   preview. A changed or cancelled selection cannot use an earlier approval.
3. **Validate independently.** The private service checks the intent, selected topics, response style and counting
   choice. The selection is resolved against an approved edition. An unknown choice ends the external path.
4. **Retrieve.** The [orchestrator](../examples/GeeAgentOrchestrator.md) asks the
   [Model Context Protocol adapter](../examples/GeeAgentMCP.md) for the approved source metadata.
   Use that metadata to locate the exact passage. A title or link alone is insufficient.
5. **Generate and check.** The orchestrator supplies Amazon Bedrock with a general question and reviewed material.
   The [evidence check](../examples/GeeFactCheckerOracle.md) compares the candidate with the passage.
   If the source says “by appointment”, a draft promising unrestricted entry must be withheld.
6. **Display.** Accept only a current response with recognized source references. Present its qualifications
   alongside the claim. Keep the selected sentence separate from the rest of the screen.
7. **Close the attempt.** Record the first observed result, including cancellation, timeout or interruption.
   A sudden exit can leave only the start. Ignore late replies and never repeat a request to repair a counter.
   See [GeeAgentTelemetry](../examples/GeeAgentTelemetry.md) for the complete outcome table.

## 4. Design for a dependency failure

| Failure                         | What the visitor should see                 | How to prove the boundary held                       |
| ------------------------------- | ------------------------------------------- | ---------------------------------------------------- |
| Search index unavailable        | A recovery action and advocacy link         | No false zero-result message                         |
| Answer service unavailable      | Prepared help when available                | No background resubmission of the question           |
| Mismatched source edition       | No unsupported answer                       | Verify a stale fixture never appears in the result   |
| Counter write fails             | The original answer remains usable          | No duplicate request or blocking error               |
| Protected permission is removed | Denial of the protected operation           | No protected content arrives after access is revoked |
| Page artifact is incompatible   | Known-good page or explicit temporary error | Exercise the prior page with the current service     |

Failures involving private data need private incident handling. File a public regression only with a synthetic
reproduction. A degraded mode must preserve privacy and leave an independent support path.

## 5. Build, release and change ownership

**Target stack.** Use native web technologies, Java backend services, TypeScript AWS CDK and Bash automation.
The code repositories began as empty package boundaries. Migration means preserving user-visible contracts and
proving compatibility. Repository creation does not move a workload or replace the existing delivery pipeline.

- **Application release.** Assemble reviewed public assets, verify the rendered bundle and record its immutable
  revision. Test the two patient hostnames and compare direct URLs with in-page navigation.
- **Service release.** Maintain compatibility with the supported browser edition. Exercise the prior client with
  the new service and the new client with the previous service. Fail safely on an unknown edition.
- **Content release.** Preserve source identity, publisher, edition and qualifications. Review
  [catalogue and answer inputs](sources-and-search.md) separately. Roll related content back as a compatible set.
- **Infrastructure change.** Review the TypeScript CDK diff and replacement impact separately from application
  assertions. Use the [infrastructure example](../examples/GeeAwsInfrastructureCDK.md) to practise recovery.

Before release, connect each changed guarantee to an [acceptance case](../quality/acceptance-cases.md).
The [review standard](../standards/review-and-release.md) defines what evidence is sufficient and when to stop.

## 6. Shared design without coupling the sites

Prefer one reviewed public content edition, consistent controls, shared accessibility expectations and a common
test vocabulary. Preserve distinct navigation, host configuration, public versus signed-in state and release ownership.
Compare a shared feature on both sites with the same synthetic fixture. Record intentional differences explicitly.

A new catalogue can support both sites without changing either entry flow. First verify public-only inputs,
stable citations and search precision. Then exercise each host's page assembly and browser integration.
Finally promote each compatible site independently and verify its release. This migration remains a proposal
until both sites pass the same checks.
