# Project Gee on AWS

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

[Full map](../assets/topology-wide.svg) · [Phone](../assets/topology-mobile.svg) · [Public website](#public-website) · [Lambda runtimes](#lambda-runtime-inventory) · [Delivery](#delivery-and-operations) · [Development](#development-systems) · [Stack inventory](#stack-inventory) · [Method](#how-to-repeat-the-audit)

**1 January 2027 · Pacific time.** Across 18 enabled regions, the review found **21 Project Gee CloudFormation stacks**
and **302 managed resources** in Canada Central (`ca-central-1`). The map groups resources by purpose.
A blue arrow with one open tip shows a read. An amber arrow with two tips shows a write or update.
Solid triangles show calls or general access. Dashed lines mark events and monitoring signals.

<picture>
  <source media="(max-width: 799px)" srcset="../assets/topology-mobile.svg?v=8ff415b56654">
  <img src="../assets/topology-wide.svg?v=78302b65e5c9" width="100%" alt="Project Gee. Region: Canada Central (ca-central-1). The patient reads our website and talks to our agent, Gee. They find the knowledge they need to regain their voice. The nurse uploads, amends, or cancels a document in the knowledge base. The nurse reviews and updates Gee’s real answers flagged as low-evidence. The engineer develops and tests the agent and adds website features. They handle end-to-end testing, deployments, and operations. The rights guide works without AI. The Developer &amp; Provider Platform shows public code and checks Production and Gamma. Gamma and Alpha each serve a separate site snapshot. Supporting systems use both regional and global services. One blue chevron means read. Two amber chevrons mean write or update.">
</picture>

**What changed since [31 December](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/blob/b5fc1fd3e6dc19b049b9b2be45bc21e04b2cf3bc/documentation/architecture/stack-counts.json).**
The first inventory had 19 stacks and 254 records. The answer stack grew by nine records, public statistics added five,
and the Preprod address for Gamma added 34. The [older diagrams](../assets/system-architecture.svg) below explain flows
and retain their original dates. Use the [inventory](#stack-inventory) for counts.

**Scope.** The review compared deployed templates, routes, function configurations and timers with the source.
It did not read user data, invoke a model, test a release or match the deployed binaries to a Git revision.
The [source and browser checks](verification.md) are separate evidence.

## Public website

<picture>
  <source media="(max-width: 499px)" srcset="../assets/site-mobile.svg?v=bc2a110e0596">
  <source media="(max-width: 899px)" srcset="../assets/site-compact.svg?v=7137f377d9bd">
  <img src="../assets/site-architecture.svg?v=16e5ca52c028" width="100%" alt="API Gateway separates page delivery, revision routing, numeric reports and public statistics. Rights requests use codes and two model steps. Consented chat uses text. Health checks run separately.">
</picture>

**A direct visit.** The apex and www domains map to the same regional HTTP API. AWS Certificate Manager provides TLS. The default route sends page requests to a Python 3.13 Lambda. The renderer can reuse a cached template or load the pinned Amazon S3 bundle. It uses DynamoDB for shared counts. `GET /rights` and `GET /visitor-count` reach the renderer through that default route.

- **API Gateway route** — `$default`
  - **Integration at inspection** — Page Lambda, 10-second timeout
  - **What to check first** — Domain mapping, route, bundle version, cache and response headers
- **API Gateway route** — `POST /gee-answer`
  - **Integration at inspection** — Python 3.13 router, 28-second timeout, then a Java 21 gateway with a 25-second timeout with separate draft and review workers
  - **What to check first** — Page and catalogue revision, availability, consent, request type and active selection
- **API Gateway route** — `POST /answer-metrics`
  - **Integration at inspection** — Regional metrics Lambda, Python 3.13, 6-second timeout
  - **What to check first** — Allowed numeric measurements and delivery to CloudWatch
- **API Gateway route** — `GET /statistics/summary`
  - **Integration at inspection** — Java 21 public summary, 12-second timeout
  - **What to check first** — Published aggregate values and freshness

These are function timeouts. The browser and the application can stop earlier. The metrics integration also appears on the regional API. An unreliable count is a reason to inspect the report path, never to replay a question.

The page renderer reads the site from S3 and updates DynamoDB counters. Public Stats reads totals
from DynamoDB and usage metrics from CloudWatch. The metrics handler writes to CloudWatch.

**Two answer revisions.** The deployed template groups seven Lambda functions behind one route.
One router selects a revision. Each revision has a Java gateway, a draft worker and a fact checker.
The two gateways share a DynamoDB table. The template gives the workers permission to invoke Bedrock.
The gateway role can check the inference profile and invoke its workers.

**Selecting a gateway.** The [Java router in source](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/ai/Router.java)
checks the origin, page revision and request type. It passes the minimum fields to one matching target.
It needs an enabled chat revision for approved messages and never replays failed calls.
The [migration plan](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/deploy/README.md) preserves both slots.
A successful rehearsal gives no evidence that the Python router has been replaced.

**Everyday chat.** The [gateway](service-contract.md#website-requests) screens the message and up to three exchanges.
The draft worker handles conversation without the rights audit. Check the reply before displaying it.

**A rights answer.** The gateway checks the catalogue edition and selects passages from its bundle. Before model input leaves the service it checks the profile, destinations and text logging settings. It calls `gee-find-answer` for a draft and `gee-fact-check` for review. Separate roles let each worker invoke Bedrock. The gateway can inspect profiles and invoke the workers. The template lists Nova 2 Lite and a conditional Sonnet profile. Configuration alone cannot identify the model that answered a particular request. The request may use an allowed cross-region profile. The Lambda region cannot guarantee where inference occurs.

The DynamoDB table in the answer stack supports readiness and counting. Page and visitor totals use separate regional tables. The public [Knowledge Base](https://projectgee.com/rights/data-sources) searches a catalogue in the browser. The vector knowledge base in [development](#development-systems) has a different purpose. The deployed answer template showed no Bedrock knowledge-base retrieval path.

**Earlier Java release.** The answer stack retained its API route, table and log group. Two workers and their roles brought the stack to 13 resources at that point. We checked all three deployed code digests against the build, then sent a fictional hearing question with counting off. The catalogue and gateway both reported edition `204e4eda1f894ba3`. The page renderer and the [development agent](../ENGINEERING.md#java-integration-design) ship separately.

### Lambda runtime inventory

On 1 January 2027 (Pacific time), Lambda listed **26 Project Gee functions** across 18 enabled regions, all in Canada Central. The [stack inventory](#stack-inventory) accounts for all 26. The route list uses API Gateway domain mappings, routes and integration targets.

- **Runtime** — Java 21
  - **Functions** — 11
  - **Responsibilities** — Two answer gateways, four drafting and review workers, four media and text processors, one statistics summary
- **Runtime** — Python 3.13
  - **Functions** — 11
  - **Responsibilities** — Page renderer, answer router, regional page, totals, metrics, two login functions, two previews, page switch and retired site notice
- **Runtime** — Python 3.12
  - **Functions** — 2
  - **Responsibilities** — Synthetic chat and model watcher
- **Runtime** — Node.js 24
  - **Functions** — 2
  - **Responsibilities** — DEV web application and site health check

The counts describe configured functions, including previews and retired endpoints. They do not measure traffic. Count each function once, regardless of its published versions. To repeat the check, list functions in each enabled region, inspect runtime and handler, then match the website’s API Gateway integrations to the functions that receive requests.

The [Java release planner](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/tree/main/outputs/AWS/gee-com/deploy) builds changes locally. Before switching traffic, check the packaged handler, immutable object version, role and active page revision. Rehearse rollback and verify the current page, an older tab and the new revision. Recheck the deployed runtime and code digest after each change.

## Developer & Provider Platform

The involuntary patient reads our website and talks to our agent, Gee. They find the knowledge they need to regain their voice. The registered nurse uploads, amends, or cancels a document in the knowledge base. The nurse reviews and updates Gee’s real answers flagged as low-evidence. The software engineer develops and tests the agent and adds website features. They handle end-to-end testing, deployments, and operations.

The [public portal](https://developer-platform.projectgee.com/) shows service checks and public development work. It has no patient records or answer review queue.

The browser reads public repositories and pull requests directly from GitHub. The [portal’s regional REST API](https://github.com/Project-Gee-MH-Advocacy/GeeDeveloperTools/blob/6f9a6d2aef0da6392bcfb43fba1f7e2f2784a7bc/infra/portal.ts) serves the page, checks Production and Gamma directly and reads public statistics. A page check only confirms that the page responded. The portal uses a separate read-only Lambda to identify the Production release. The dated [stack inventory](#stack-inventory) excludes the portal stack.

## Delivery and operations

**Site previews.** Gamma and Alpha each have an HTTP API, a read-only page Lambda and a separate S3 snapshot. Engineers can test one copy without changing the other or the live site.

<picture>
  <source media="(max-width: 499px)" srcset="../assets/operations-mobile.svg?v=9e210a9100ef">
  <source media="(max-width: 899px)" srcset="../assets/operations-compact.svg?v=4acf11637e32">
  <img src="../assets/operations-architecture.svg?v=080d4fe35283" width="100%" alt="Preview APIs use S3 snapshots. Release roles and the production switch are separate. Former hostnames serve a move notice. Cognito supports identity. The model probe and gateway timer are paused.">
</picture>

**Promotion.** Two additional stacks hold release buckets, role definitions and the GitHub OpenID Connect provider. The production switch is a versioned Lambda with separate permissions. Identity and Access Management (IAM), Security Token Service (STS) and Key Management Service (KMS) support access, temporary credentials and encryption. Provisioned roles do not establish that a release ran. [Release checks](../ENGINEERING.md#release-checks) describe the review process.

**Former site.** Both former domain aliases map to a retirement handler. The earlier regional API and resources remain provisioned. The metrics integration is still in use by the main site. The [companion routes](web-experience.md#12-companion-site) document the historical interface. Treat a retirement notice and deletion of underlying resources as separate changes.

**Separate identity systems.** DEV and production each have a Cognito pool, server client, login Lambda, encrypted session table and logs. An additional user pool belongs to synthetic delivery. Secrets Manager supports development configuration. The public rights guide requires no sign-in.

### What runs on a timer

- **Check** — Website health
  - **Observed state** — EventBridge Scheduler enabled, every five minutes starting at minute 01 UTC
  - **What it establishes** — A Node.js 24 Lambda checks the home page, rights guide, revision-aware `status` response and visitor total on both public hostnames. It generates no answer and adds no visit.
- **Check** — Answer model probe
  - **Observed state** — EventBridge rule disabled, configured for 30 minutes
  - **What it establishes** — The release used a one-time fictional question. The five-minute schedule checks readiness without generating an answer.
- **Check** — Gateway test
  - **Observed state** — EventBridge rule disabled, configured for six hours
  - **What it establishes** — The scheduled CodeBuild test is separate from the website health function.
- **Check** — DEV Sonnet check
  - **Observed state** — EventBridge rule enabled, every 30 minutes
  - **What it establishes** — A development watcher checks model availability. This result says nothing about a public answer.
- **Check** — Synthetic source change
  - **Observed state** — EventBridge rule disabled, event-driven
  - **What it establishes** — A source change alone does not start this delivery pipeline through that rule.

The health check is a Lambda scheduled by EventBridge. No CloudWatch Synthetics canary was listed. The health alarm was `OK` at inspection with no configured alarm action. That single observation does not establish delivery of an operator notification or a history of successful checks.

The health log group retains seven days, the answer log group 14 days and the site HTTP and page log groups 30 days. These are retention settings. The audit used configuration metadata and did not inspect log entries or conversations.

### GitHub Actions for DEV web

**GeeBackendService is public.** Both DEV builds require `github.event.repository.private == true`.
GitHub skips them in the public repository. Access to the AWS functions remains restricted.
The verified deployments below ran when the repository was private.

Web handler, workflow and build changes match the DEV web trigger. Changes to the shared identity check match both
workflows. Each build must pass before its deployment receives temporary AWS credentials. Revision
`c59a1749` triggered both automatically. The web job passed nine tests and verified the live digest,
signed HTTP 200 and anonymous HTTP 403. The build already matched AWS, so it skipped the stack write.

The deployment job uses a short-lived AWS identity scoped to the DEV stack. It checks the tested
source digest and current revision, updates only the inline web handler, and checks the running code.
A signed read must succeed and an anonymous read must be denied. If a post-update check fails, the
job attempts to restore the previous code unless a newer revision has replaced it.

On 31 December 2026 UTC, a push triggered a successful GitHub build and CloudFormation update.
The running code matched the tested source. The signed request returned HTTP 200 and the anonymous
request returned HTTP 403. The processing workers, Java agent, Alpha, Gamma and public sites have separate release paths.

### GitHub Actions for DEV workers

The worker build has the same private-repository requirement as DEV web. It watches worker inputs, tests, packaging and workflow changes on main.
The earlier private push passed eight processing tests, six deployment tests and all seven live fixture
checks. The deployed ZIP already matched the build, so CloudFormation needed no changes.

Processing and deployment
tests gate a single ZIP containing seven fictional samples. A separate job checks the revision and
SHA-256, uses short-lived AWS credentials and pins the encrypted object version. A busy queue or
unexpected deployed code blocks the change. Keep synthetic submissions paused during runtime changes.

CloudFormation updates the text, image, audio and video functions together. Each live code hash must
match the build. In-memory checks process two text, one image, two audio and two video samples without
creating records or starting transcription. An unchanged release repeats the checks. On a failed live
check, the job attempts to restore the previous template if no newer change has replaced it.

On 1 January 2027 UTC the push build of `ed62dbaf` passed eight processing and six deployment tests.
All four workers switched from Python to Java 21. Their deployed hashes matched the tested ZIP and all
seven live fixture checks passed. All four queue connections remained enabled. A repeat build verified
the same package and all seven fixtures without updating the stack. These checks cover the
worker code in memory. They do not exercise a full queued submission or start paid transcription.


### Manual AWS DEV verification

On 31 December 2026, a read-only review in Canada Central traced a manual synthetic build from
CodeCommit through CodePipeline to CodeBuild. GitHub Actions remained paused. The source change rule
was disabled and the pipeline did not poll for changes.

1. An operator recorded the reviewed change on the CodeCommit `dev` branch.
2. The operator started CodePipeline with the exact CodeCommit revision. GitHub and CodeCommit
   revisions are separate identifiers.
3. The Source action produced a snapshot. The Verify action ran CodeBuild against that snapshot
   and produced an encrypted artifact. Both actions succeeded.

The pipeline ends at Verify. A successful build establishes which source revision passed the build checks.
It does not establish that the DEV application, Alpha, Gamma or a public site changed. For a deployment
claim, check the target independently. Maintainers can find the execution and artifact checks in the
backend README under **Manual AWS DEV verification**.

### What reaches AWS DEV after CodeBuild

**The verified build stops at the artifact.** The 31 December 2026 review found no deployment stage,
matching completion rule on the default event bus or artifact bucket notification. The reviewed buildspec
contained no deployment step. GitHub Actions stayed paused.

- **Component** — Web application
  - **How it reached DEV on 30 December 2026 UTC** — CloudFormation created the stack at 22:12 with inline Node.js code for a Lambda behind an IAM-protected function URL. The stack still showed its original creation.
- **Component** — Synthetic workers
  - **How it reached DEV on 30 December 2026 UTC** — At 23:27 a separate CloudFormation update pointed four Python functions at a ZIP in S3. Their code hashes matched the digest in the object key. A later update changed permissions only.
- **Component** — Delivery pipeline
  - **How it reached DEV on 30 December 2026 UTC** — AWS created the pipeline at 23:43, after both deployments. It verifies a source revision and stores its output.

For a later deployment, match the reviewed application or worker package to the target stack and running
function code. Check application behaviour separately. A green build alone leaves deployment unconfirmed.
This review did not change AWS resources or send a request to the DEV application.

## Development systems

<picture>
  <source media="(max-width: 499px)" srcset="../assets/development-mobile.svg?v=4d5ca893e16b">
  <source media="(max-width: 899px)" srcset="../assets/development-compact.svg?v=a3a71dccb8b9">
  <img src="../assets/development-architecture.svg?v=27eb8543e36e" width="100%" alt="Synthetic processing, media queues, Transcribe, the DEV Bedrock knowledge base on S3 Vectors, the model watcher, backups and the synthetic build pipeline.">
</picture>

- **Fixture processing.** Text, image, audio and video each have an SQS queue, dead-letter queue, Lambda worker and event-source mapping. GuardDuty provides malware protection on the fixture store. Workers use versioned S3 objects and DynamoDB job state. Audio and video can start Amazon Transcribe jobs. EventBridge routes completion events back to the processors.
- **Reference search.** One active Bedrock knowledge base has one available S3 data source and S3 Vectors storage. The S3 Vectors inventory showed one vector bucket and one index. These service objects sit outside the 302 CloudFormation resources. The audit did not read the corpus or run a query.
- **Development app and model trials.** A separate Lambda URL, application store, file bucket and configuration support development. The Sonnet stack contains a chat function and a watcher. Its permissions include Amazon SES notification capability. A verified identity alone cannot demonstrate delivery.
- **Synthetic build.** CodeCommit, CodePipeline and CodeBuild have their own artifact bucket, encryption and roles. They are separate from GitHub Actions and from the website promotion functions.
- **Operations.** Log metric filters, alarms, an EventBridge notification rule and an SQS alert queue support the development dashboard. AWS Backup has a plan, selection and vault. Recovery requires a separate restore test.
- **Java infrastructure source.** [GeeAwsInfrastructureCDK](../examples/GeeAwsInfrastructureCDK.md) defines a private Java development function, execution role and log group. The public CDK project covers that small test environment. It cannot reproduce this whole account.

## Packages and cloud boundaries

<picture>
  <source media="(max-width: 499px)" srcset="../assets/packages-mobile.svg?v=617164e9344f">
  <source media="(max-width: 899px)" srcset="../assets/packages-compact.svg?v=8bc40903432f">
  <img src="../assets/packages-architecture.svg?v=c5168c7d53d6" width="100%" alt="Eleven public repositories and two Java packages inside GeeBackendService. GeeLargeLanguageModelPrompts supplies the browser router and model instructions.">
</picture>

The diagram above preserves the December build. The [current repository index](../../README.md#repository-index) and the [backend lockfile](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/main/agent/sources.lock) show where the code lives now.

- **Website.** GeeBackendService owns the renderer, public API, answer handlers, deployment templates and health monitor. GeeFrontendWebApplication builds the source finder with browser modules from GeeLargeLanguageModelPrompts and GeePrivacySafeguards.
- **DEV agent.** GeeRpcFormat still lives in the backend. GeeAgentBusinessLogicImpl now has its own repository. The DEV build pins it alongside GeeAgentOrchestrator, GeeAgentFactChecker, GeeAgentTelemetry, the prompts and test fixtures. The build packages the agent libraries into one JAR.
- **Infrastructure.** GeeAwsInfrastructureCDK defines a private Java DEV agent. The January inventory found the IAM-protected Node.js web function and four Java media workers in DEV. It did not find a separate CDK agent stack.
- **Outside the request path.** GeeAgentMCP performs local metadata lookups. GeeRemoteProcedureCallContracts is reserved. GeeTestingPlatform and GeeAgentPatientJourneyTests run checks. GeeAgentLlmExperimentation compares prompts on fictional inputs locally or through Bedrock. GeeTechnicalDocumentation publishes this guide. ProjectGeeKiroCrew contains dashboard files. GeeDeveloperTools provides the [public portal](#developer--provider-platform).

## Stack inventory

The entries below count CloudFormation resource records by function. Names are descriptive aliases. Each route, permission, policy, mapping and log group counts separately. The [machine-readable inventory](stack-counts.json) includes every resource type and count per stack, with the status observed for each stack.

- **Stack role** — Public domains
  - **Scope** — Public website
  - **Resources** — 2
- **Stack role** — Web delivery
  - **Scope** — Public website
  - **Resources** — 14
- **Stack role** — Answer service
  - **Scope** — Public website
  - **Resources** — 22
- **Stack role** — Public statistics
  - **Scope** — Public website
  - **Resources** — 5
- **Stack role** — Health check
  - **Scope** — Public website
  - **Resources** — 8
- **Stack role** — Regional site and shared metrics
  - **Scope** — Shared and former services
  - **Resources** — 42
- **Stack role** — Former site notice
  - **Scope** — Shared and former services
  - **Resources** — 8
- **Stack role** — Production identity
  - **Scope** — Shared and former services
  - **Resources** — 8
- **Stack role** — Alpha preview
  - **Scope** — Website delivery
  - **Resources** — 12
- **Stack role** — Gamma preview
  - **Scope** — Website delivery
  - **Resources** — 12
- **Stack role** — Preprod address for Gamma
  - **Scope** — Website delivery
  - **Resources** — 34
- **Stack role** — Alpha release storage
  - **Scope** — Website delivery
  - **Resources** — 4
- **Stack role** — Gamma release storage
  - **Scope** — Website delivery
  - **Resources** — 3
- **Stack role** — Production switch
  - **Scope** — Website delivery
  - **Resources** — 5
- **Stack role** — Gateway monitor
  - **Scope** — Website delivery
  - **Resources** — 5
- **Stack role** — Development app
  - **Scope** — Development
  - **Resources** — 11
- **Stack role** — Development identity
  - **Scope** — Development
  - **Resources** — 9
- **Stack role** — Synthetic delivery
  - **Scope** — Development
  - **Resources** — 13
- **Stack role** — Synthetic processing
  - **Scope** — Development
  - **Resources** — 49
- **Stack role** — Operations and backup
  - **Scope** — Development
  - **Resources** — 25
- **Stack role** — Model watch
  - **Scope** — Development
  - **Resources** — 11
- **Stack role** — **All 21 stacks**
  - **Scope** — **Canada Central**
  - **Resources** — **302**

**How to read the total.** The 302 records include 26 Lambda functions, five HTTP APIs, 22 route records, eight S3 buckets, eight DynamoDB tables, nine queues, 37 IAM roles, 23 log groups and 17 alarms. The main website accounts for four HTTP routes, the regional API for 15, and the two previews and retired API for one each. The Preprod REST API has 20 methods counted separately from HTTP routes.

## Account context

<picture>
  <source media="(max-width: 499px)" srcset="../assets/context-mobile.svg?v=787f4d683ad6">
  <source media="(max-width: 899px)" srcset="../assets/context-compact.svg?v=f9b6d4d1cd7a">
  <img src="../assets/context-architecture.svg?v=03cd9de98a20" width="100%" alt="The AWS inventory also includes default network, Athena, MemoryDB and X-Ray resources outside the reader request.">
</picture>

Service listings also found shared or independently created resources. Counts below overlap the stacks. Do not add them to 302.

- **Account-level observation** — 11 standard S3 buckets, nine with versioning enabled
  - **How it relates to the platform** — Eight stack buckets plus storage associated with audit logs, templates and the development collection. S3 Vectors has a separate API.
- **Account-level observation** — 20 KMS keys
  - **How it relates to the platform** — 16 customer-managed and four AWS-managed. The stacks declare 11 keys.
- **Account-level observation** — Four issued Gee ACM certificates in use in Canada Central. One additional certificate in US East (N. Virginia) showed no use.
  - **How it relates to the platform** — HTTPS for custom domains. Both current public hostnames route directly to API Gateway. The account returned zero CloudFront distributions and zero Route 53 hosted zones. External DNS ownership was outside this audit.
- **Account-level observation** — Five CloudWatch dashboards, two defined by these stacks
  - **How it relates to the platform** — Public activity, gateway, answer and development views. The dashboard count differs from the alarm count.
- **Account-level observation** — One logging multi-region CloudTrail trail and one Resource Explorer index with a view
  - **How it relates to the platform** — Account audit and discovery. The search index has a different set of supported types from CloudFormation.
- **Account-level observation** — Default VPC, resolver rule, Athena primary workgroup, default X-Ray group and sampling rule, MemoryDB defaults with zero clusters
  - **How it relates to the platform** — Inventory context only. None establishes an application dependency.
- **Account-level observation** — No regional WAF web ACL, SNS topic, Bedrock agent or Bedrock guardrail returned by the checks
  - **How it relates to the platform** — The Fact Checker runs in the application. The infrastructure inventory alone cannot establish application safeguards.

## How to repeat the audit

1. Record the date, account scope and default-branch revisions. Compare [the package map](../PACKAGES.md) with the organization’s software repositories. Exclude unrelated personal archives.
2. Discover enabled regions with EC2 `DescribeRegions`. Check CloudFormation stacks, Lambda functions, API Gateway v2 APIs, tagged resources and Resource Explorer indexes in each. This pass covered 18 enabled regions. All Project Gee stacks, functions and HTTP APIs appeared in Canada Central.
3. List every stack’s resources, including pagination, and group by type. Compare the result with the [count file](stack-counts.json). Inspect templates and deployed function configurations independently of source. Review domains, mappings, stages, integrations, runtimes, schedules, rules and targets.
4. Reconcile the regional Resource Explorer view with service APIs. The Canada Central search returned 320 entries across the account, including resources outside Gee. Recheck storage, databases, queues, backups, model resources, build tools, identities, certificates, logs and alarms. Inspect global services separately. Check REST methods and base paths as well as HTTP API routes.
5. Publish only functional roles, states and counts. Keep identifiers, credentials, customer data and operational payloads out of public documentation. Update the [topology generator](../scripts/topology.mjs), [icon provenance](../assets/ICONS.md) and [documentation checks](../LOCAL_DEVELOPMENT.md#check-the-documentation) together.

This is a dated, read-only configuration review. It establishes what was visible through the checked APIs. It does not certify a particular release digest, the contents of stored data, all effective permissions, model accuracy or an end-to-end production run.
