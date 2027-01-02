# Where to contribute

[Platform overview](../README.md) · [Local development](LOCAL_DEVELOPMENT.md) · [Deployed API](architecture/aws.md#public-website)

**“Can someone stay with me?”** and **“Why do I have to stay?”** share a word and need very different responses. The [routing examples](architecture/routing-logic.md#2-decisions-in-context) put them side by side. You can propose a third phrasing in the [public browser tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/web/routing.cjs).

## Pick a change

- **Your interest** — Language and accessibility
  - **Try this first** — Add two fictional questions that use the same phrase for different needs. Start with the [public browser tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/web/routing.cjs).
  - **What to show in your pull request** — Both reach the intended topic. An ambiguous version asks the reader to choose.
- **Your interest** — Search and design
  - **Try this first** — Try full-width digits in a mixed query such as “Form ７ and Section 25” in the [source finder](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/test/search.test.mjs).
  - **What to show in your pull request** — The pair appears once, in catalogue order. The Forms filter hides the section while preserving the total.
- **Your interest** — Evidence review
  - **Try this first** — In the [Fact Checker tests](https://github.com/Project-Gee-MH-Advocacy/GeeAgentFactChecker/blob/48a43432f0c2630821d3ac391e4f9d61467434e6/src/test/java/com/projectgee/factchecker/FactCheckerTest.java), change a number in a fictional draft and leave its favourable audit intact.
  - **What to show in your pull request** — The original passes. The altered draft gets `NUMBER_MISMATCH` even with the same citation.
- **Your interest** — Reliability
  - **Try this first** — Extend the [browser simulation](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/web/consent.cjs) with a delayed reply that arrives after the reader changes topics.
  - **What to show in your pull request** — The old answer stays out of the new conversation. Show which controls remain usable.

Use invented examples and public sources. Keep patient histories, screenshots of real conversations and identifying details out of issues and pull requests. [The test contribution guide](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/CONTRIBUTING.md) explains how to report the result and any checks you skipped.

## Build dependencies

**Which search changed?** The [classic rights guide and Knowledge Base](architecture/sources-and-search.md#find-a-question)
live in GeeBackendService. Its optional V22 reader is a separate assembly step. GeeFrontendWebApplication owns the
four-link source finder. GeeTestingPlatform owns the simulated browser. Use the [verification report](architecture/verification.md)
to match each example to a checkout.

A checkout of the latest code can differ from the version a build selects. Start with the file that chooses the revision.

- **Build or check** — Source finder
  - **Where the build reads its inputs** — [Frontend module lock](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/modules.lock)
  - **What to verify** — The build checks the SHA-256 digests of the browser modules from both repositories. It copies just those two files from the dependencies.
- **Build or check** — Assembled page tests
  - **Where the build reads its inputs** — [Integration setup](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/README.md)
  - **What to verify** — Match the frontend, prompts, privacy and telemetry checkouts to the reviewed test revision. Run `bash modules/check.sh` from the testing platform.
- **Build or check** — Java DEV agent
  - **Where the build reads its inputs** — [Agent dependency lock](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/sources.lock)
  - **What to verify** — The build pins the business logic, orchestrator, Fact Checker, telemetry, prompts and testing platform. The prompts pin selects model instructions independently of the frontend router. The test adapter runs during verification.
- **Build or check** — Website release
  - **Where the build reads its inputs** — [Backend release checks](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService#release-verification)
  - **What to verify** — Check the tested website package and the release’s own test revision. A passing DEV agent test covers a simulated model.
- **Build or check** — Documentation
  - **Where the build reads its inputs** — [Evidence walkthrough](LOCAL_DEVELOPMENT.md#replay-the-evidence-example)
  - **What to verify** — Replay the pinned browser fixture. Its revision can differ from the release tests.

[GeeAgentMCP](examples/GeeAgentMCP.md) looks up public source metadata independently. The [CDK package](examples/GeeAwsInfrastructureCDK.md) defines the private DEV function. The [deployed website](architecture/aws.md#public-website) has its own gateway and workers.

## Follow the code

Links with commit IDs show the code reviewed on 31 December 2026. Start a contribution from the repository’s current default branch. See the [overview](../README.md) for deployment status.

### In the browser

Anyone can run the [source finder search tests](LOCAL_DEVELOPMENT.md#preview-the-source-finder) from a single checkout. The [full build](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/scripts/build.sh) checks the routing and privacy modules against [pinned revisions and SHA-256 digests](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/modules.lock). The [website catalogue](https://projectgee.com/rights/data-sources) has a separate build.

- **Package** — [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/src/guide.mjs)
  - **Where the behaviour lives** — Connects topic selection and confirmation to [local search](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/src/search.mjs). Its “Show sources” button filters the page without calling the answer service.
- **Package** — [GeeLargeLanguageModelPrompts](examples/GeeLargeLanguageModelPrompts.md)
  - **Where the behaviour lives** — The browser module selects a topic or asks for clarification. Separate [generation and audit prompts](ENGINEERING.md#generation-and-audit-contracts) pair each draft with a claim-by-claim check. Only the browser module enters the source finder build.
- **Package** — [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/8e9980f2d4a4657ac3d79203dd5b253e08f28ff5/src/privacy.mjs)
  - **Where the behaviour lives** — Checks intent, topic codes, style and counting preference. A confirmation ticket works once. The host clears pending approval when the reader edits the selection.

<a name="private-backend"></a>

### Public backend source

The [DEV build](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/build.sh) uses a pinned revision of the [business logic](https://github.com/Project-Gee-MH-Advocacy/GeeAgentBusinessLogicImpl). It still reads GeeRpcFormat from the backend checkout. The separate [RPC contracts repository](https://github.com/Project-Gee-MH-Advocacy/GeeRemoteProcedureCallContracts) is reserved for request and reply formats.

- **Component** — [GeeBackendService](architecture/aws.md#public-website) **Public**
  - **Responsibility** — Owns both rights readers, search, chat, revision routing, the Java answer gateway and separate DEV entry points.
- **Component** — [GeeAgentBusinessLogicImpl](ENGINEERING.md#java-dev-packages) **Public**
  - **Responsibility** — Binds the DEV model callbacks to the reviewed catalogue and checks evidence before returning a reply.
- **Component** — [GeeRpcFormat](architecture/service-contract.md) **Internal**
  - **Responsibility** — Validates request and reply envelopes and versioned asset formats.

### Drafting and verification

The [Java 21 answer gateway](ENGINEERING.md#java-integration-design) calls two [private Lambda workers](architecture/aws.md#public-website). `gee-find-answer` drafts a reply and `gee-fact-check` reviews it. The separate [Java 21 development build](../README.md#inside-geebackendservice) uses fictional inputs and a simulated model. You can test the following public packages independently.

- **Package** — [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/6dc7b6e6d72df95ed63e9644db5e58695d002d25/src/main/java/com/projectgee/orchestration/AgentOrchestrator.java)
  - **Where the behaviour lives** — Shares one deadline across queueing, lookup, generation and review. Only a transient catalogue read gets a retry. Only `READY` carries a draft.
- **Package** — [GeeAgentFactChecker](https://github.com/Project-Gee-MH-Advocacy/GeeAgentFactChecker/blob/48a43432f0c2630821d3ac391e4f9d61467434e6/src/main/java/com/projectgee/factchecker/EvidenceRules.java)
  - **Where the behaviour lives** — Checks wording, numbers and required qualifications against the selected edition. [Audit review](https://github.com/Project-Gee-MH-Advocacy/GeeAgentFactChecker/blob/48a43432f0c2630821d3ac391e4f9d61467434e6/src/main/java/com/projectgee/factchecker/AuditReview.java) checks every segment and tracks conflicts. DEV evidence coverage and website confidence use different calculations.
- **Package** — [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/67747dd7a217c8dc8bb35d973b2542f0cf0a750d/src/main/java/com/projectgee/telemetry/AttemptMetrics.java)
  - **Where the behaviour lives** — [DEV service measurements](examples/GeeAgentTelemetry.md#dev-service-export) complement the browser contract. Counts starts and the first observed ending. A service success and a client cancellation belong to separate counts, even for the same request.
- **Package** — [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/8903e56f41d3edf13bd43638ae788321819abd27/src/main/java/com/projectgee/mcp/SourceLookupClient.java)
  - **Where the behaviour lives** — This independent local Model Context Protocol tool looks up approved source metadata by ID. The client rechecks the title, edition and URL. The verifier needs the actual passage from its caller.

### Testing, infrastructure and documentation

- **Package** — [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/run.cjs)
  - **Where the behaviour lives** — Runs 13 suites, including [36 Java service contracts and five operational exercises](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/services/README.md). The [contract suite](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/tests/contract.cjs) requires 132 distinct cases. The [guidance suite](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/tests/guidance.cjs) checks 420 conversations containing 1,140 replies. The [source finder integration](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/check.sh) runs separately with the prompts and privacy repositories.
- **Package** — [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/32181995c99129b32afbc8c7b661a9cde1374411/lib/dev-stack.ts)
  - **Where the behaviour lives** — Defines one private Java 21 DEV Lambda with a 15-second timeout, a logging role and seven-day log retention. [Template tests](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/32181995c99129b32afbc8c7b661a9cde1374411/test/dev.test.ts) check that the function has no public endpoint or inference permissions.
- **Package** — [GeeTechnicalDocumentation](../README.md)
  - **Where the behaviour lives** — Connects the diagrams, [service contract](architecture/service-contract.md) and [executable walkthrough](scripts/trace-answer.mjs). Keep the example and its assertions in sync.

### When a change crosses repositories

A routing fix can pass its own tests while the source finder still uses the earlier version. After the module change lands, update the finder’s lock file and run the [assembled page tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/source-finder.test.mjs). For a counter change, also check the [browser and Java vocabulary](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/67747dd7a217c8dc8bb35d973b2542f0cf0a750d/scripts/check-contract.mjs). For a prompt change, include both the draft and the audit in review. The website has its own release process.

## Repository history

`GeeAgentFactCheckerArchive` was deleted on 31 December 2026. Use [GeeAgentFactChecker](examples/GeeAgentFactChecker.md) for evidence checks. To reproduce the backend build, use the revision in [agent/sources.lock](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/sources.lock).

Browser routing now lives in the [prompts repository](examples/GeeLargeLanguageModelPrompts.md). Older frontend revisions that fetch the removed repository need a matching local snapshot or a move to the [current lock](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/modules.lock). The backend now lives in [GeeBackendService](../README.md#inside-geebackendservice).
