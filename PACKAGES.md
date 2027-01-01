# Where to contribute

[Platform overview](README.md) · [Local development](LOCAL_DEVELOPMENT.md) · [Deployed API](architecture/aws.md#public-website)

**“Can someone stay with me?”** and **“Why do I have to stay?”** share a word and need very different responses. The [routing tests](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/bcc7d96ca6fbac2993d0a705935206ffceb1d8cb/test/routing.test.mjs) put them side by side. If you know a third way someone might ask, you can add a local test.

## Pick a change

| Your interest | Try this first | What to show in your pull request |
| --- | --- | --- |
| Language and accessibility | Add two fictional questions that use the same phrase for different needs. Start with [routing](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/bcc7d96ca6fbac2993d0a705935206ffceb1d8cb/test/routing.test.mjs). | Both reach the intended topic. An ambiguous version asks the reader to choose. |
| Search and design | Try full-width digits in a mixed query such as “Form ７ and Section 25” in the [source finder](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/fc54539085090084cbae33c30d3daae369de1312/test/search.test.mjs). | The pair appears once, in catalogue order. The Forms filter hides the section while preserving the total. |
| Evidence review | In the [Oracle tests](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/57490d9a901e210dc69f46f84db93d4fbe523b47/src/test/java/com/projectgee/oracle/OracleTest.java), change a number in a fictional draft and leave its favourable audit intact. | The original passes. The altered draft gets `NUMBER_MISMATCH` even with the same citation. |
| Reliability | Extend the [browser simulation](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/web/consent.cjs) with a delayed reply that arrives after the reader changes topics. | The old answer stays out of the new conversation. Show which controls remain usable. |

Use invented examples and public sources. Keep patient histories, screenshots of real conversations and identifying details out of issues and pull requests. [The test contribution guide](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/CONTRIBUTING.md) explains how to report the result and any checks you skipped.

## Follow the code

GitHub file links pin the code reviewed on 31 December 2026. Start a contribution from the repository’s current default branch. See the [overview](README.md) for deployment status.

### In the browser

The [source finder build](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/fc54539085090084cbae33c30d3daae369de1312/scripts/build.sh) checks two modules against [pinned revisions and SHA-256 digests](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/fc54539085090084cbae33c30d3daae369de1312/modules.lock). Its four records make a small local example. The [website catalogue](https://projectgee.com/rights/data-sources) has a separate build.

| Package | Where the behaviour lives |
| --- | --- |
| [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/fc54539085090084cbae33c30d3daae369de1312/src/guide.mjs) | Connects topic selection and confirmation to [local search](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/fc54539085090084cbae33c30d3daae369de1312/src/search.mjs). Its “Show sources” button filters the page without calling the answer service. |
| [GeeHorizontalPromptAndRouting](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/bcc7d96ca6fbac2993d0a705935206ffceb1d8cb/src/routing.mjs) | Maps wording to a topic, a clarification or a fallback. Keeps an interpreter request tied to the chosen setting across follow-ups. |
| [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards/blob/8e9980f2d4a4657ac3d79203dd5b253e08f28ff5/src/privacy.mjs) | Checks intent, topic codes, style and counting preference. A confirmation ticket works once. The host clears pending approval when the reader edits the selection. |

### Drafting and verification

The [Java website candidate](ENGINEERING.md#java-integration-design) separates the Bedrock workers `gee-find-answer` and `gee-fact-check`. [AWS showed a single Python answer function](architecture/aws.md#public-website). The separate Java 21 development build uses fictional inputs and a simulated model. Its private host, **GeePrivateBackend**, combines **GeeRpcFormat** (versioned messages and asset schemas) with **GeeAgentBusinessLogicImpl** (drafting and verification). You can test the following public packages independently.

| Package | Where the behaviour lives |
| --- | --- |
| [GeeLargeLanguageModelPrompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/aa7c6005d394f6b7ad81e77b291b9bf1eb07cd44/prompts/ask-gee/v2.json) | Pairs draft instructions with a claim-by-claim audit. The [consumer guide](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/aa7c6005d394f6b7ad81e77b291b9bf1eb07cd44/README.md) distinguishes the DEV build from the website release. |
| [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/6dc7b6e6d72df95ed63e9644db5e58695d002d25/src/main/java/com/projectgee/orchestration/AgentOrchestrator.java) | Shares one deadline across queueing, lookup, generation and review. Only a transient catalogue read gets a retry. Only `READY` carries a draft. |
| [GeeFactCheckerOracle](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/57490d9a901e210dc69f46f84db93d4fbe523b47/src/main/java/com/projectgee/oracle/EvidenceRules.java) | Checks wording, numbers and required qualifications against the selected edition. [Audit review](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/57490d9a901e210dc69f46f84db93d4fbe523b47/src/main/java/com/projectgee/oracle/AuditReview.java) checks every segment and tracks conflicts. DEV evidence coverage and website confidence use different calculations. |
| [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/67747dd7a217c8dc8bb35d973b2542f0cf0a750d/src/main/java/com/projectgee/telemetry/AttemptMetrics.java) | Counts starts and the first observed ending. A service success and a client cancellation belong to separate counts, even for the same request. |
| [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/8903e56f41d3edf13bd43638ae788321819abd27/src/main/java/com/projectgee/mcp/SourceLookupClient.java) | This independent local Model Context Protocol tool looks up approved source metadata by ID. The client rechecks the title, edition and URL. The verifier needs the actual passage from its caller. |

### Testing, infrastructure and documentation

| Package | Where the behaviour lives |
| --- | --- |
| [GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/run.cjs) | Runs 13 suites, including [36 Java service contracts and five operational exercises](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/services/README.md). The [contract suite](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/tests/contract.cjs) requires 132 distinct cases. The [guidance suite](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/tests/guidance.cjs) checks 420 conversations containing 1,140 replies. The [source finder integration](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/modules/check.sh) runs separately. |
| [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/32181995c99129b32afbc8c7b661a9cde1374411/lib/dev-stack.ts) | Defines one private Java 21 DEV Lambda with a 15-second timeout, a logging role and seven-day log retention. [Template tests](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK/blob/32181995c99129b32afbc8c7b661a9cde1374411/test/dev.test.ts) check that the function has no public endpoint or inference permissions. |
| [GeeTechnicalDocumentation](README.md) | Connects the diagrams, [service contract](architecture/service-contract.md) and [executable walkthrough](scripts/trace-answer.mjs). Keep the example and its assertions in sync. |

### When a change crosses repositories

A routing fix can pass its own tests while the source finder still uses the earlier version. After the module change lands, update the finder’s lock file and run the [assembled page tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/modules/source-finder.test.mjs). For a counter change, also check the [browser and Java vocabulary](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry/blob/67747dd7a217c8dc8bb35d973b2542f0cf0a750d/scripts/check-contract.mjs). For a prompt change, include both the draft and the audit in review. The website has its own release process.
