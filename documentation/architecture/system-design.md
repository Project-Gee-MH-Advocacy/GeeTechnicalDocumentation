# Project Gee system design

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

## System Architecture

<picture>
  <source media="(max-width: 799px)" srcset="../assets/topology-mobile.svg?v=57b98c2c3390">
  <img src="../assets/topology-wide.svg?v=190416e22922" width="100%" alt="Project Gee in Canada Central. AWS Region: ca-central-1. The involuntary patient reads our website and talks to our agent, Gee. They find the knowledge they need to regain their voice. The registered nurse uploads, amends, or cancels documents for the knowledge base. The nurse reviews and updates Gee’s real answers flagged as low-evidence. The software engineer develops and tests the agent and adds website features. They handle end-to-end testing, deployments, and operations. The rights guide works without AI. The Developer &amp; Provider Platform shows public code and checks Production and Gamma. Gamma and Alpha each serve a separate site snapshot. Supporting systems use both regional and global services. One blue chevron means read. Two amber chevrons mean write or update.">
</picture>

[Full size](../assets/topology-wide.svg) · [Phone](../assets/topology-mobile.svg) · [Text description and inventory](aws.md) · [Request flows](../../README.md#request-flows)

The [AWS inventory](aws.md) records the deployed routes and the retirement of the former companion site. The patient site provides information and support without an
account. The companion site reference preserves earlier entry choices and access rules. The design keeps shared public content
consistent while preventing the public experience from depending on protected records.

The **reference** describes the reviewed site and fixtures. The **design** shows how the packages
fit together. The [orchestrator](../examples/GeeAgentOrchestrator.md), [Fact Checker](../examples/GeeAgentFactChecker.md)
and [telemetry collector](../examples/GeeAgentTelemetry.md) have Java 21 implementations. Their library tests
do not establish which versions the website uses.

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

At the January inspection the [renderer](aws.md#lambda-runtime-inventory) ran on Python 3.13. The repository includes a Java 21 replacement. Amazon S3 holds the approved site artifact. Amazon DynamoDB supports
aggregate counters. The template may already be cached. A page response includes a per-response content security
policy and does not require a patient account. A missing path and a temporary service failure need different
responses. Neither should echo raw request data or an implementation exception.

The page counter above describes the reference delivery path. The Ask Gee counters in section 3
measure separate user actions. A single page can serve many attempts. For the target renderer, also record
a page start before reading the bundle and a separate success, missing page or delivery error when known.
Keep these counters independent of Ask Gee and never label them with a raw path or query.

The browser uses an in-memory view and history model for transitions inside a loaded document.
A direct URL must still identify the right page when a person opens it in a new tab.
See the [route inventory](web-experience.md) for the separate site contracts.

### 1.1 What changes in the completed design

The [architecture diagram](../ENGINEERING.md#java-integration-design) and [hearing request](../ENGINEERING.md#request-flow)
show the proposed Java integration for the website. The older companion design had separate entry and protected operations.

- **Boundary** — Web delivery
  - **Website reference** — A page function verifies a pinned HTML bundle from S3, serves a view and records traffic.
  - **Proposed integration** — Keep the public routes and page checks behind API Gateway. Use Java for the functions.
- **Boundary** — Rights handling
  - **Website reference** — The answer function builds a general question from public concepts and bundled sources.
  - **Proposed integration** — The private caller validates the selection. The orchestrator coordinates local lookup, generation and checking under one deadline.
- **Boundary** — Verification
  - **Website reference** — The answer path checks citation IDs and numbers, then audits the draft against the cited evidence.
  - **Proposed integration** — The Fact Checker owns claim support, qualifications and conflicts. The browser checks the current view and supporting passages.
- **Boundary** — Metrics
  - **Website reference** — Numeric answer signals can miss aborted work. Page measurements and optional usage tallies are separate.
  - **Proposed integration** — Start every attempt before routing or validation. Batch counts separately from answer requests.
- **Boundary** — Delivery tools
  - **Website reference** — The reference deployment uses AWS stack definitions and a versioned bundle.
  - **Proposed integration** — The current CDK package covers a private DEV Lambda. A small shell launcher starts the Java 21 operator. The testing platform exercises failure and rollback.

The reference evidence includes the patient site and regional stack definitions, the answer handler and browser
bridge, and the patient release candidate. Do not infer which version is live from a diagram, version string or
repository name. The [web experience](web-experience.md) identifies the candidate under discussion.

### 1.2 How the reference service uses Amazon Bedrock

The [public explanation](https://projectgee.com/rights/how-it-works) describes the same-model check.
The website implementation at `33826bf` used a Python answer handler. The [Java 21 gateway](../../README.md#java-and-bash-migration)
packages the reviewed catalogue with its own Lambda handler. It sends drafting and review to separate private Java functions.
Each worker can call Bedrock with an approved model profile. Neither worker can invoke the other. The DEV agent uses a simulated model.
A separate router selects the gateway revision. See the [deployment inventory](aws.md#lambda-runtime-inventory) for the router and renderer runtimes.

**Everyday chat** requires [permission to send text](data-boundaries.md#everyday-chat). The gateway screens the
message and recent pairs, asks the draft worker for a conversational reply and checks the output. This path
has no source grade. **Rights answers** follow the evidence path below.

1. The browser resolves an eligible rights question to public codes. By default **Send** can use AI immediately.
   **Customize** lets the reader inspect or change those codes first. A status check carries no question.
2. The service validates the selection and checks the readiness record for the current model and edition.
   The [30-minute EventBridge probe](aws.md#what-runs-on-a-timer) was disabled at inspection. The service checks model availability,
   permitted destinations and logging settings. When no profile is ready, the prepared guide remains usable.
3. The selected model drafts the answer using the selected passages. A general request draws from up to seven sources
   and cites one to three. A guided request selects one goal and assigns specific passages to each sentence.
   The model writes the sentences and a neutral follow-up. The service checks structure and references before review.
4. A separate call to the same model checks claims against the original evidence and evaluates safety and relevance.
   The service withholds a failed draft and explains the failure without silently substituting a guide.
   The browser checks the citations, supporting passages, confidence grade and active question. For a guided
   answer it checks the source order and the evidence for each sentence against the local catalogue.
   It also verifies that the answer, citations, proof and follow-up match the same response.
   A model can repeat its own mistake, so readers still need access to the original material.

Only a question-free availability check may automatically retry once. An outdated catalogue can trigger a
refresh and one reader-initiated retry with the optional tally switched off. A failed evidence check does
not permit this retry. Keep the prepared guide independently available.

The [Java Fact Checker](../examples/GeeAgentFactChecker.md) is a separate, deterministic verifier.
The private development stack runs the libraries with a simulated model. The
[confidence meter](../ENGINEERING.md#what-confidence-means) in the reviewed website code grades source support
separately from Java evidence coverage. None of these checks establishes which build a visitor received.

## 2. Design by responsibility

Public repositories expose source code. Access to deployed services is controlled separately.
Keep calls in process where a separate network hop would add cost or latency without improving isolation.

- **Package** — GeeAgentFactChecker
  - **Owns** — Claim support, qualifications and uncertainty
  - **Does not own** — Individualized clinical or legal decisions
- **Package** — GeeAgentMCP
  - **Owns** — Bounded lookup of an approved public source by ID
  - **Does not own** — Arbitrary browsing or access to a private record
- **Package** — GeeAgentOrchestrator
  - **Owns** — Request lifetime, ordering, cancellation and fallback
  - **Does not own** — Authoritative publication of a source
- **Package** — GeeAgentTelemetry
  - **Owns** — Approved aggregates and comparable definitions
  - **Does not own** — A transcript or proof that an answer is correct
- **Package** — GeeAwsInfrastructureCDK
  - **Owns** — CDK definition for a private DEV Java function
  - **Does not own** — Application decisions or prompts
- **Package** — GeeBackendService
  - **Owns** — Protected operations, independent validation and API access
  - **Does not own** — Access to deployment credentials or data
- **Package** — GeeFrontendWebApplication
  - **Owns** — Rendering, keyboard focus, transient state and local search
  - **Does not own** — Permission decisions for protected resources
- **Package** — GeeLargeLanguageModelPrompts
  - **Owns** — Local topic selection, clarification, follow-ups, Ask Gee prompts and engineering prompts
  - **Does not own** — Sending requests, approving answers or deploying changes
- **Package** — GeePrivacySafeguards
  - **Owns** — Allowed data, consent rules, clearing and negative tests
  - **Does not own** — A guarantee that every recipient stores nothing
- **Package** — GeeTechnicalDocumentation
  - **Owns** — Architecture, contracts, standards and examples
  - **Does not own** — Application deployment or live service status
- **Package** — GeeTestingPlatform
  - **Owns** — Isolated fixtures and reproducible verification
  - **Does not own** — Authority to release

The list covers the repositories in the 31 December build. See [packages and cloud boundaries](aws.md#packages-and-cloud-boundaries) for the January review and the [build guide](../PACKAGES.md#build-dependencies) for the revisions each consumer uses.
Keep engineering prompts outside the patient request path. Review patient-facing guidance separately.

### Private DEV package boundaries

The [Java DEV packages](../ENGINEERING.md#java-dev-packages) build inside GeeBackendService.
GeeRpcFormat validates the request and reply. GeeAgentBusinessLogicImpl uses the shared orchestrator, prompts and Fact Checker inside the handler. The backend pins the business logic revision separately. The browser build only needs the topic selector from the prompts repository.

```mermaid
flowchart TD
    accTitle: Follow one private DEV request
    accDescr: The handler counts the start, validates the request and calls the business package. Failed checks still produce an outcome.
    A["Legacy or v1 request"] --> B["Count the start"]
    B --> C{"GeeRpcFormat accepts input?"}
    C -->|Yes| D["GeeAgentBusinessLogicImpl"]
    D --> E["GeeAgentOrchestrator"]
    E --> F["Fictional draft and review"]
    F --> G{"GeeAgentFactChecker accepts?"}
    G -->|Yes| H["Answer with evidence"]
    C -->|No| I["Outcome without a draft"]
    G -->|No| I
    H --> J["Record first outcome"]
    I --> J
    J --> K["Validate response and return"]
    J -.-> L["Schedule aggregate export"]
```

A valid message can still carry an unsupported claim. The format library checks fields and consistency.
The business package supplies the prompt pair, the orchestrator enforces one deadline and the Fact Checker compares
the review with the original passages. Record an export failure without replaying a reply or a report.
Keep model calls and private records outside the synthetic handler.

<a name="21-follow-the-three-public-routes"></a>

### 2.1 Follow the four public integrations

**Page delivery.** Both public hostnames reach the same HTTP API. A page request such as `GET /rights` selects the
page function. It validates the route, reads a cached or pinned bundle, verifies the digest on load, selects a
view and returns a response with a fresh content security policy nonce. A missing path returns 404.
A bundle the function cannot verify returns 503 with a recovery action. Keep visitor totals separate from
question attempts. Never allow the guide to depend on a successful counter write.

**Answers.** The [router](service-contract.md#website-requests) selects one gateway from the browser revision.
`POST /gee-answer` accepts a readiness check, a rights selection or approved chat. A status check carries no
question. DynamoDB holds model readiness. The scheduled probe and the separate health check have
[different purposes](aws.md#what-runs-on-a-timer).

**Public summary.** `GET /statistics/summary` serves aggregates separately from the metrics receiver.
Check the reporting window before comparing these totals with offline examples.

**Proposed rights integration.** On Send, the private caller checks consent, access, intent, one to eight distinct public topics, style and
tally choice. It confirms the catalogue mapping and rechecks readiness and budget before calling the
orchestrator. The caller keeps the tally choice. The [service contract](service-contract.md#1-separate-the-operations)
defines the handoff.

The orchestrator reads reviewed passages from up to seven sources in one local catalogue edition.
The [Model Context Protocol (MCP) adapter](../examples/GeeAgentMCP.md) identifies approved sources by ID. Metadata alone cannot support a claim.
The generator supplies Amazon Bedrock with the general question and reviewed passages. The draft needs one to
three distinct, relevant citations. [GeeAgentFactChecker](../examples/GeeAgentFactChecker.md) compares a separate audit with the draft and evidence.
Unsupported numbers, omitted qualifications and unresolved conflicts block the reply. The browser still checks
that the selection is current and the required supporting passages are present.

**Measurement.** The design uses `POST /answer-metrics` for validated aggregate batches.
The delivery interface must distinguish the batch schema from earlier numeric signals. Roll out a compatible
receiver before switching clients. Keep the optional usage tally, synthetic checks, traffic totals and browser
attempts separate. CloudWatch receives operational totals. A background counter failure must neither delay
an answer nor cause the browser to send a question again. See the [metric definitions](../examples/GeeAgentTelemetry.md).

## 3. Trace an optional answer

[Run the MHRB example](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) to test the browser. To test the Java handoff separately,
use a fictional catalogue and ask when the Blue Room opens. The appointment condition makes it easy to check
whether the draft preserves the meaning of a source.

**Metrics start before the work.** The browser emits `started` when the reader submits a question and again if
they explicitly send a reviewed request for an optional answer. These are separate attempts. Page loads and
availability checks are separate operations. Neither increments the Ask Gee attempt count.

1. **Recognize locally.** [Routing Logic](routing-logic.md) selects a public intent. Ambiguity prompts a choice.
   Where a prepared response is sufficient, the interaction can end here.
2. **Review.** The browser shows the general selection, purpose and destination. Removing a topic updates the
   review. A changed or cancelled selection cannot use an earlier approval.
3. **Validate independently.** The private service checks the reviewed choices against the approved edition.
   An unknown choice ends the external path. If the mapping changes, request another review.
4. **Retrieve.** The [orchestrator](../examples/GeeAgentOrchestrator.md) calls a local catalogue reader.
   Resolve approved [source metadata](../examples/GeeAgentMCP.md) to the exact passage and edition.
   A title or link alone is insufficient.
5. **Generate and check.** The orchestrator supplies Amazon Bedrock with a general question and reviewed material.
   [GeeAgentFactChecker](../examples/GeeAgentFactChecker.md) compares the draft and audit with the passage.
   If the source says “by appointment”, a draft promising unrestricted entry must be withheld.
6. **Display.** Accept only a current response with recognized source references. Present its qualifications
   alongside the claim. Keep the selected sentence separate from the rest of the screen.
7. **Close the attempt.** Record the first observed result, including cancellation, timeout or interruption.
   A sudden exit can leave only the start. Ignore late replies and never repeat a request to repair a counter.
   See [GeeAgentTelemetry](../examples/GeeAgentTelemetry.md) for the complete list of outcomes.

## 4. Design for a dependency failure

- **Failure** — Search index unavailable
  - **What the visitor should see** — A recovery action and advocacy link
  - **How to prove the boundary held** — No false zero-result message
- **Failure** — Answer service unavailable
  - **What the visitor should see** — Prepared help when available
  - **How to prove the boundary held** — No background resubmission of the question
- **Failure** — Mismatched source edition
  - **What the visitor should see** — No unsupported answer
  - **How to prove the boundary held** — Verify a stale fixture never appears in the result
- **Failure** — Counter write fails
  - **What the visitor should see** — The original answer remains usable
  - **How to prove the boundary held** — No duplicate request or blocking error
- **Failure** — Protected permission is removed
  - **What the visitor should see** — Denial of the protected operation
  - **How to prove the boundary held** — No protected content arrives after access is revoked
- **Failure** — Page artifact is incompatible
  - **What the visitor should see** — Known-good page or explicit temporary error
  - **How to prove the boundary held** — Exercise the prior page with the current service

Failures involving private data need private incident handling. File a public regression only with a synthetic
reproduction. A degraded mode must preserve privacy and leave an independent support path.

## 5. Build, release and change ownership

**Target stack.** Use native web technologies, TypeScript for AWS CDK and Java 21 for services, operators and tests. Limit shell to small scripts.
Test each package independently, then verify the assembled application. The
[documentation workflow](../../.github/workflows/documentation.yml), currently disabled, defines checks for the guides and a pinned browser fixture.
It does not deploy either site.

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

---

[← System Architecture](../../README.md#system-architecture) &nbsp;·&nbsp; [Web experience →](web-experience.md)
