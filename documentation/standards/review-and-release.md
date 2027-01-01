# Review and release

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

Review the outcome a user will observe, including the case where a dependency is slow, a check denies access
or an old client meets a new service. Record a decision that another engineer can reproduce.

**Scope.** These are Project Gee requirements. They draw on published Amazon engineering practices.
They do not represent internal Amazon policy or certification. Apply operational checks to software releases.
For a documentation correction, verify affected statements, examples, diagrams and links.
Use the [review template](../../.github/pull_request_template.md) to record the evidence.

## 1. Review the change

**REV-01 · Start with the diff.** Identify the base revision, candidate, user outcome and unchanged guarantees.
Review the actual changes and tests. Follow one input from entry to output and inspect each side effect.
Test the most damaging plausible failure before cosmetic edge cases. Keep unrelated edits out of the review.

**REV-02 · Ask for evidence.** Phrase a finding as a reproducible trigger, consequence, location, smallest fix and
regression check. For example, resolve an answer after a person clears the conversation. If the discarded text
returns, withhold the release and require a test that resolves the pending promise after clearing.

| Finding | Examples                                                           | Decision                             |
| ------- | ------------------------------------------------------------------ | ------------------------------------ |
| Blocker | Disclosure, unsafe guidance, access bypass, destructive data loss  | Stop. Contain exposure and retest.   |
| Major   | Wrong result, broken quickstart, lost fallback, misleading diagram | Resolve before accepting the change. |
| Minor   | Local clarity or maintenance issue with a specific cost            | Fix or record a bounded follow-up.   |

An unverified critical assumption is a reason to withhold approval even when no defect was demonstrated.
An independent review must identify its scope and evidence. An assistant's verdict cannot authorize a release.

## 2. Match tests to risk

**REV-03.** Link each changed requirement to a test that would detect a regression.
For a fix, reproduce the failure on the baseline when possible. Keep the failing input as a synthetic fixture.
Assert the user-visible outcome and forbidden side effects. Prefer controlled clocks and fake dependencies for
deterministic failure tests. Add integration checks for the boundaries those doubles cannot prove.

**Java coverage.** Each repository must cover 100% of branches and at least 90% of executable lines.
Compare exact counts before rounding. Never average repositories together. Record test-only repositories as
`N/A` when there is no production Java to measure. Keep [shell tests and Java coverage](../LOCAL_DEVELOPMENT.md#verify-shell-scripts-and-java-coverage)
separate from the 13 contributor suites. The [coverage runner](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/4ea383acd238441d0759637bb0483b59f10e2d36/test/JavaCoverage.java)
includes unexecuted application classes. It excludes tests, helpers and code owned by other repositories.

| Change              | Minimum meaningful check                                                         |
| ------------------- | -------------------------------------------------------------------------------- |
| Local interaction   | Keyboard path, empty state, focus recovery, repeated input and mobile layout     |
| Service contract    | Current and previous consumers, malformed data, denial, expiry and timeout       |
| Side-effecting work | Duplicate request, uncertain outcome, interrupted operation and reconciliation   |
| Evidence or prompt  | Unsupported claim, missing qualification, conflict, stale edition and fallback   |
| Infrastructure      | Template assertions, intended diff, denied access, recovery and replacement risk |
| Documentation       | Clean walkthrough, rendered diagrams, valid links and reproducible examples      |

Capture the revision, environment, fixture, exact check and observed outcome.
Record **Passed**, **Failed**, **Blocked** or **Not run** with a reason. Never count a skipped required check
as green. A unit test, a simulated integration, a browser run and a live observation answer different questions.
See the [acceptance cases](../quality/acceptance-cases.md) and [test contract](../examples/GeeTestingPlatform.md).

### 2.1 Review a documentation change

GitHub Actions is disabled. Record the candidate revision and the results of the
[local checks](documentation.md#51-check-this-repository) and the
[pinned hearing example](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) against a simulated service.

Record manual observations separately. For example, follow a saved section link, inspect the affected
diagram on GitHub at each layout and confirm the order still matches the text. A successful run leaves
external destinations, visual quality and live AWS behaviour unverified.

## 3. Prepare an operational change

**REL-01 · Establish readiness.** Identify the owner, release artifact, configuration and environment.
Review privacy, permissions, independent security assessment, capacity, cost, alarms and recovery evidence.
Define which customer signal would stop rollout, the comparison baseline, the observation window and who can act.
If any required evidence is missing, keep the candidate out of production.

**REL-02 · Promote the tested artifact.** Recheck that the source and intended target still match the reviewed
revisions. Reconcile concurrent changes, rebuild and rerun affected checks after drift. Use the same immutable
artifact across stages. Release each site independently unless a version contract requires coordination.
Confirm explicit owner approval for production. Merging this repository publishes documentation on GitHub.
The workflow has no deployment step for either website.

**REL-03 · Limit impact.** Start with the smallest representative exposure the platform supports.
Watch user-visible errors, latency, fallback rate, evidence rejections and resource usage.
A sudden absence of telemetry is an unknown result. Stop expansion when a threshold is crossed or the
observation window cannot be evaluated. Check both public hostnames when changing shared page delivery.

## 4. Recover and learn

Identify the last known-good artifact and its compatible configuration before rollout. Rehearse rollback with
new data and an old reader. Roll back only when the prior state is identifiable, compatible and authorized.
Otherwise contain impact and use the reviewed recovery procedure. A code rollback cannot recover deleted data.

Verify representative user journeys after recovery, including a denied request and a failed dependency.
Compare the same signals over the agreed observation window. Keep the incident timeline, cause, detection gap,
corrective owner and regression test. Publish only sanitized lessons.

## 5. Public engineering references

- [Amazon Builders’ Library · Safe deployments](https://aws.amazon.com/builders-library/automating-safe-hands-off-deployments/)
- [Amazon Builders’ Library · Rollback safety](https://aws.amazon.com/builders-library/ensuring-rollback-safety-during-deployments/)
- [Amazon Builders’ Library · Timeouts, retries and jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
- [AWS Prescriptive Guidance · Decision records](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html)

---

[← Standards](../ENGINEERING.md#engineering-standards) &nbsp;·&nbsp; [Review template →](../../.github/pull_request_template.md)
