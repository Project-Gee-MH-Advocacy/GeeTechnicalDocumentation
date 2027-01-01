# Technology choices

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

Edition 1.0 · These choices govern new Project Gee implementation work. They are a target for migration.
A package description alone provides no evidence that a language migration has shipped.

| Area               | Required direction                              | Evidence at review                                    |
| ------------------ | ----------------------------------------------- | ----------------------------------------------------- |
| Browser            | HTML, CSS, native JavaScript, minimal libraries | Transferred bytes, request count and interaction cost |
| Backend services   | Java 21                                            | Typed contracts, compatibility and failure tests      |
| AWS infrastructure | AWS CDK in TypeScript                           | Synthesized template assertions and a reviewed diff   |
| Automation         | Java 21 for logic and tests, shell for small scripts | Safe rerun, failure propagation and rollback tests |

Do not introduce Python into application code, infrastructure, build steps, tests or scripts.
Use JDK 21 for service and operator tests. Keep browser and CDK assertions with their respective toolchains.

**Documentation tooling.** Write guides in Markdown. Use Mermaid for most diagrams and editable SVGs
where the layout changes with screen width. This repository uses Node.js 24 to check links, generate
the request flow and run a pinned browser simulation. It uses `xmllint` for SVG syntax.
See the [documentation checks](documentation.md#51-check-this-repository).

## 1. Frontend performance

**STACK-01.** Deliver the useful content first. The guide and advocacy links should be readable before optional
code starts. Prefer native links, forms, buttons, disclosure controls, CSS and the browser's own loading features.
Start with zero third-party runtime dependencies. Load optional features only when needed.
Do not put a framework, model request, tracker or third-party font on the critical path by default.

**Before adding a dependency**, explain the missing browser capability. Compare the native implementation
and the smallest suitable library using the same page, fixture and device. Record compressed transfer size,
execution time, extra requests, accessibility trade-offs, licence and maintenance cost. Show how to remove it.
An unmeasured dependency change is incomplete.

### 1.1 Performance review recipe

1. Measure the current build and the candidate with the same device profile, viewport, network, CPU settings
   and catalogue. Use five cold navigations per build. Keep warm visits separate.
2. Record the median Largest Contentful Paint, total transferred bytes, initial JavaScript bytes and request count.
   Identify the resource responsible for any change. Separate image cost from script cost.
3. Type the same synthetic query ten times. Measure input to painted results and report the median and worst run.
   Once the catalogue is loaded, a filter change should require zero network requests.
4. Repeat with optional scripts disabled, then with the answer service unavailable. Confirm the guide and advocacy
   actions remain usable. Check keyboard focus and 200% text alongside speed.
5. Compare with the last accepted baseline. Investigate regressions and document any approved trade-off.
   With no baseline, publish a reproducible first measurement and label estimates separately from measured results.
   A local median cannot establish production performance.

## 2. Java services

**STACK-02.** Use JDK 21 for Java libraries, services and tests. Pin the build wrapper for each service
and use the Java 21 runtime for Java Lambda functions. Keep request parsing, application rules,
adapters and persistence separate. Model a validated input differently from an untrusted request.
Use immutable values where practical. Prefer explicit typed results for expected outcomes and preserve error causes
inside the service without returning implementation detail to a caller.

- Use domain names such as `SourceId` and `EvidenceDecision`. Make time units explicit with duration types.
- Give a remote call a total deadline. Bound queues and concurrent work. Cancellation must prevent stale publication.
- Check access for the specific operation and resource. Authentication alone cannot grant access to every record.
- Test contracts against synthetic clients, including old versions and invalid data. Test races with controlled
  executors and clocks instead of relying on a sleep.
- Keep private service implementation and operational configuration outside public repositories.

## 3. AWS CDK in TypeScript

**STACK-03.** Enable strict TypeScript checking. Pin the CDK and dependency versions. Use typed construct properties
and explicit environment inputs. Separate reusable constructs from stacks with distinct ownership and lifecycles.
Keep stateful resource identities stable. Test representative templates without live customer data.

Review the synthesized change for replacements, new public reachability, privilege expansion, data retention,
encryption, logging, cost and dependencies between stacks. Use focused assertions for required and prohibited
properties. A snapshot alone does not explain why a change is safe. Rehearse recovery from failed updates.
Keep account-specific values, generated deployment artifacts and secret material outside public examples.

Read the [CDK guidance](https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html) and
[CDK testing guide](https://docs.aws.amazon.com/cdk/v2/guide/testing.html).

<a name="4-bash-automation"></a>

## 4. Automation and small shell scripts

**STACK-04.** Keep parsing, validation, deployment decisions and recovery logic in Java 21. A small shell script can locate a checkout, prepare temporary files, compile classes and invoke the tool. Declare the shell explicitly. Use POSIX `sh` for portable launchers and Bash where an existing script needs its features.

Check required tools and arguments before writes. Quote expansions and forward arguments with `"$@"`. Never evaluate user-supplied shell text. Use strict error handling where compatible,
check expected nonzero statuses deliberately and preserve the failing exit code. Avoid tracing sensitive values.
Make destructive operations explicit and separate verification from publication.

A script should identify its target, describe intended changes in a read-only mode, fail on unexpected drift,
use a unique temporary directory and clean up only its own files. Run `sh -n` or `bash -n` with the declared interpreter and use ShellCheck where available.
Exercise success, missing input, a path containing spaces, failure halfway through and a second identical run.

Give each `.sh`, `.bash` or shell launcher its own Java 21 test under `test/scripts/`. Capitalize each part
of the full path and append `Test.java`. For example, [scripts/check-actions-pause.sh](../scripts/check-actions-pause.sh)
pairs with [ScriptsCheckActionsPauseShTest.java](../test/scripts/ScriptsCheckActionsPauseShTest.java).
Exercise the real launcher against local doubles. The [script runner](../LOCAL_DEVELOPMENT.md#verify-shell-scripts-and-java-coverage)
rejects missing tests, orphan tests and name collisions.

## 5. Migration

Distinguish the current implementation from the [system architecture](../ENGINEERING.md#java-integration-design).
Identify which revision and environment support each claim. A successful simulation establishes the behaviour
of the tested code with its fixtures. Verify deployed integrations separately.

Start by recording existing behaviour with synthetic fixtures. Migrate one boundary at a time. Compare the old
and new outputs, data exposure, failure responses and performance. Keep the previous compatible release recoverable
until the replacement is verified. Track remaining legacy behaviour explicitly.

---

[← Standards](../ENGINEERING.md#engineering-standards) &nbsp;·&nbsp; [Coding standards →](engineering.md)
