# What the Project Gee checks establish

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

**1 January 2027 · Engineering review** · [Reproduce locally](../LOCAL_DEVELOPMENT.md) · [Package owners](../PACKAGES.md)

The website has two different ways to use AI. Rights questions send public codes. Approved everyday chat can send
text. The guide now describes both. The public pages sampled during this review differed from the local build.
A release decision still needs a direct check of the deployed page, router and workers.

## 1. Source, public pages and AWS

- **Evidence** — [Backend source at `b0a62de`](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/tree/b0a62deb8177194aab3cbde8a0a0ad68575bbfea)
  - **Observation** — The classic and V22 packages both contained catalogue `112c83a748f5bedc`.
  - **What remains open** — Packaging alone cannot establish which revision handled a request.
- **Evidence** — Public HTML on 1 January
  - **Observation** — All six GETs returned HTTP 200 and catalogue `2afd2ca0f89c3b85`.
  - **What remains open** — A page response cannot confirm worker readiness, the active model or a successful answer.
- **Evidence** — [AWS configuration on 1 January](aws.md#stack-inventory)
  - **Observation** — 21 Gee stacks, 302 managed resources and 26 Lambda functions in Canada Central. Four integrations serve the main website. A separate REST API connects Preprod to Gamma.
  - **What remains open** — Configuration checks do not establish which binaries ran, whether a scheduled check succeeded or whether the model answered a request.

The public sample covered [Home](https://projectgee.com/), [Know your rights](https://projectgee.com/rights),
[Knowledge Base](https://projectgee.com/rights/data-sources), [Privacy](https://projectgee.com/rights/privacy),
[How Gee works](https://projectgee.com/rights/how-it-works) and [Get help](https://projectgee.com/get-help).
Each returned HTML without the `guide-matches` and `keepSafety` markers present in the local builds.
These strings identify the reviewed search and safety implementations. Their absence does not prove how every
served client behaves. No personal input or model request was needed for this comparison.

**Repeat the comparison.** Use a fresh GET for each page. Record the date, final route, status and catalogue version
in the embedded `const catalog` object. Compare the same markers in the two [generated pages](../LOCAL_DEVELOPMENT.md#test-both-rights-readers).
If they differ, keep the observations separate. Before switching traffic, match the final page digest, router
mapping and worker versions. Exercise the old tab and the candidate, then repeat after rollback.
A branch name or a matching catalogue alone cannot identify a deployed page.

## 2. User-visible differences

- **Area** — Rights and chat
  - **What to check** — The hearing fixture uses a reviewed selection. Default rights requests can send immediately. Chat requires a separate choice and has bounded history.
  - **Source or test** — [Consent matrix](data-boundaries.md) · [Browser bridge](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/ai/bridge.js)
- **Area** — Safety and privacy
  - **What to check** — A safety concern mixed with a fictional identifier keeps local help visible. An intervening privacy block must preserve the unresolved safety state.
  - **Source or test** — [Routing](routing-logic.md) · [Regression cases](../quality/acceptance-cases.md#4-privacy-before-sending)
- **Area** — Navigation
  - **What to check** — The classic guide searches 24 questions and links to 17 source guides. The Knowledge Base has 250 records. V22 is a separate packaging step.
  - **Source or test** — [Search cases](sources-and-search.md#find-a-question) · [Assembler](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/rights21/README.md)
- **Area** — Phone chat
  - **What to check** — **Latest** returns to the reply. Closing clears the draft. **Source support** labels the evidence grade.
  - **Source or test** — [Phone checks](web-experience.md#2-deep-links-history-and-drafts) · [Browser tests](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/check.cjs)
- **Area** — Service boundaries
  - **What to check** — Match a revision once. Check status, rights and chat independently. Keep numeric reports separate from the public summary and DEV logs.
  - **Source or test** — [Request limits](service-contract.md#website-requests) · [DEV export](../examples/GeeAgentTelemetry.md#dev-service-export)

### Suggestions and consent

[Contract v1.28 §4.1](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/blob/c29acb3a71ab4aa116cac01fc592649984540622/contract/Gee-Operating-Contract.md#41-turn-taking-and-suggested-prompts) says a suggestion
normally fills the composer. It allows clearly labelled immediate replies in a designated local preset interface.
The [website code](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/ask.js) calls the submission path on a tap when the composer is empty.
With AI ready and **Customize** off, an eligible rights suggestion can therefore send codes.
A draft blocks the tap. **Customize** adds review before the coded request.

This difference matters even when no wording leaves the tab. A topic can reveal a sensitive interest.
Before accepting that flow as compliant, verify whether the local preset exception applies to this networked path.
Otherwise align the browser with the fill-first rule or obtain a reviewed change to the controlling contract.
The [backend contract](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/Gee-Operating-Contract.md) and the [published copy at the time](https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation/blob/c29acb3a71ab4aa116cac01fc592649984540622/contract/Gee-Operating-Contract.md)
matched byte for byte. Change the upstream source through review and regenerate the copy.

## 3. Reproduction record

Local environment on macOS with Node.js 24, JDK 21, Bash, Chrome and Playwright. The checks used synthetic
requests, browser interception and local service doubles. Each result below belongs to its own checkout.

- **Checkout** — Documentation base `93499d1` with these edits
  - **Check** — [Guide checks](../LOCAL_DEVELOPMENT.md#check-the-documentation), XML, rendering and two Java script tests
  - **Observed result** — All 24 diagrams checked. Text fit the phone, compact and desktop layouts. Both scripts passed.
- **Checkout** — [Hearing fixture `cb03378c`](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/cb03378c2b9bee8b29eb0c411263a1713ef428c9)
  - **Check** — [Four web groups and replay](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example)
  - **Observed result** — Supported answer shown. Missing proof and duplicate citation withheld. Late answer discarded after Clear.
- **Checkout** — [Testing platform `4ea383a`](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/4ea383acd238441d0759637bb0483b59f10e2d36)
  - **Check** — `node run.cjs` and separately `bash modules/check.sh`
  - **Observed result** — All 13 suites and the assembled source finder passed. The suites include 132 contract cases and 420 conversations with 1,140 replies, including 60 ungraded replies.
- **Checkout** — Backend `b0a62de`
  - **Check** — [Build both readers](../LOCAL_DEVELOPMENT.md#test-both-rights-readers), then run the classic browser checks
  - **Observed result** — Search, focus, Back and chat checks passed at 320, 390, 768, 1024 and 1440 CSS pixels on the base page. Both packages passed the offline chat tests.
- **Checkout** — Backend `b0a62de`
  - **Check** — `bash outputs/AWS/gee-com/build.sh test` and `bash outputs/tests/services.sh all`
  - **Observed result** — Both passed. The gateway checked 432 catalogue entries, 176 plans and 146 sources. Worker replay covered 701 drafts and 583 reviews.
- **Checkout** — Backend `b0a62de`
  - **Check** — `bash ci/check-release.sh`
  - **Observed result** — 909 offline release checks passed. The workflow references [`ded99b72`](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/ded99b721e5ae5454efcc6d34b0dbd4743d4619a). The contributor suite above used a different checkout.
- **Checkout** — Backend agent `84d0b12`
  - **Check** — `bash agent/build.sh --rpc-only`
  - **Observed result** — 538 checks across 20 schemas. The agent tree was unchanged through `b0a62de`. This verifies message formats separately from handler scenarios.

The public package review also covered GeeAgentFactChecker `154d345`, GeeAgentMCP `a822d66`,
GeeAgentOrchestrator `020e3c7`, GeeAgentTelemetry `15c2947`, GeeAwsInfrastructureCDK `fdcf981`
and GeeFrontendWebApplication `524e5e9`. The integration check included both browser dependencies.
Use the [consumer locks](../PACKAGES.md#build-dependencies) to reproduce each build.
A README check does not exercise an entire package.

## 4. When to revisit this review

- **A request changes.** Compare the allowed fields, refusal and cancellation paths against the contract.
  Check both a current tab and an earlier revision. Keep fabricated test data out of real services.
- **A catalogue or reader changes.** Repeat the [search and source cases](sources-and-search.md), assemble both
  readers and record the final digest. Keep the hearing fixture pinned until its own review changes.
- **An operational claim changes.** Repeat the [AWS audit](aws.md#how-to-repeat-the-audit) with appropriate read access.
  Record observed values and dates separately from intended configuration. Keep account identifiers and raw traces private.
