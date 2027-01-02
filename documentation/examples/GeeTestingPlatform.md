# GeeTestingPlatform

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

**[Public test suite](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/README.md)** · [Contributor guide](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/CONTRIBUTING.md) · [Paused workflows](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/README.md#paused-github-workflows)

Choose the smallest check that exercises your change. Run these commands from the test repository root.

- **Change** — Browser guidance
  - **Command** — `node web/run.cjs`
  - **What to expect** — Four groups covering routing, search, consent and evidence
- **Change** — [Source finder](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/README.md)
  - **Command** — `bash modules/check.sh`
  - **What to expect** — Exercise the assembled page in a simulated DOM with five public checkouts, including the [prompts](GeeLargeLanguageModelPrompts.md) and [privacy](GeePrivacySafeguards.md) repositories
- **Change** — Java integration
  - **Command** — `bash agent/test.sh`
  - **What to expect** — Accept the conforming stub and reject faulty adapters
- **Change** — [Service contracts](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/services/README.md)
  - **Command** — `java services/Run.java`
  - **What to expect** — Run 36 service contracts and five operational exercises against in-memory fixtures
- **Change** — Gateway reports
  - **Command** — `bash tests/gateway.sh unit`
  - **What to expect** — Validate the fixed conversation set and reject incomplete reports
- **Change** — Dashboard data
  - **Command** — `bash telemetry/run.sh`
  - **What to expect** — Check synthetic counts, report boundaries and dashboard output
- **Change** — Beta alarms
  - **Command** — `bash beta/monitoring.sh`
  - **What to expect** — Validate the offline alarm and notification fixtures
- **Change** — Suite inventory
  - **Command** — `node run.cjs --list`
  - **What to expect** — Required tools for each suite. Use `--matrix` for JSON with suite names and Chromium flags.
- **Change** — [Check the local setup](../LOCAL_DEVELOPMENT.md#choose-a-test-run)
  - **Command** — `node run.cjs --doctor` for all suites, or `node run.cjs --doctor web access` for two Node.js suites
  - **What to expect** — A command for the suites you can run and help with any missing tools. No tests run.
- **Change** — [Checks without a browser](../LOCAL_DEVELOPMENT.md#choose-a-test-run)
  - **Command** — `node run.cjs --no-browser`
  - **What to expect** — Six suites with Node.js 24, Bash and JDK 21. No npm install is needed.
- **Change** — Browser setup
  - **Command** — After [installing dependencies](../LOCAL_DEVELOPMENT.md#run-the-full-suite), run `node run.cjs forms` with Chromium or `GEE_USE_CHROME=1 node run.cjs forms` with installed Chrome.
  - **What to expect** — Four simulated form flows in one browser suite
- **Change** — All contributor tests
  - **Command** — `npm test` with Chromium or `GEE_USE_CHROME=1 npm test` with installed Chrome
  - **What to expect** — Every selected suite passes after setup
- **Change** — Shell entry points
  - **Command** — `java test/ScriptTests.java ../GeeTechnicalDocumentation`
  - **What to expect** — Run each script's paired Java test in the named checkout
- **Change** — Java coverage
  - **Command** — `java test/JavaCoverage.java "$JACOCO_LIB" GeeTestingPlatform`
  - **What to expect** — Measure application and tool classes for one repository

The [README example](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) pins just the offline web checks. Those require only
Node.js 24. The [agent contract](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/e15ea9c77ba3d787704e52b2221a8fc14e3703ee/agent/README.md) runs 17 synthetic requests against
a development adapter. Its standalone tests use Bash and JDK 21 and exercise the verifier itself.
The [private DEV suite](../ENGINEERING.md#private-java-packages) adds 24 cases for v1 requests and replies.
Record those results separately from the 17 original requests and the nine CDK smoke checks.

**Set up the full suite**

Use Node.js 24 with npm, Bash, a full JDK 21 and OpenSSL. Installation requires network access.
Allow loopback connections for the contract and beta checks. For Playwright Chromium, run the following commands.

```bash
npm ci --ignore-scripts
npx playwright install chromium
npm test
```

If you already have Chrome, run `npm ci --ignore-scripts` and `GEE_USE_CHROME=1 npm test` instead.
GitHub Actions is disabled. If a local run fails, fix the cause and copy the printed `Rerun` command to retry the affected suites.
Run the [source finder integration](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/README.md)
separately with the documented sibling revisions. Include the command, result counts and tested revision in the review. Keep raw reports local.

Browser checks cover 132 chat cases, 420 guided conversations, encrypted plan expiry, beta sessions
and dashboard reports. The beta suite also starts a temporary local HTTPS responder.
These suites use synthetic examples. Contributors need no cloud credentials or private application checkout.

The [current runner](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/run.cjs) defines the suite list and prints the time for each suite in ms.
Run [shell pairing and coverage](../LOCAL_DEVELOPMENT.md#verify-shell-scripts-and-java-coverage) separately.
The [integration suite](../LOCAL_DEVELOPMENT.md#check-several-repositories-together) also has separate inputs.
The evidence format and Bash example below illustrate the broader
[acceptance cases](../quality/acceptance-cases.md). A passing fixture run covers only the version tested.

## 1. Ownership

Platform maintainers own isolation, repeatable fixtures, result codes and report compatibility.
Package maintainers own expected behaviour and regression tests. Reviewers assess coverage.
A passing test never authorises deployment.

The public suite uses Java 21 for service simulations, Node.js for the runner and Playwright with Chromium or Chrome for browser checks.
Keep test dependencies out of the visitor's download.

## 2. Runner contract

Supply a candidate build label, a nonempty list of required cases, a fixture version and a target environment.
Start each case in a fresh session, block live traffic and discard temporary state after the case.

```mermaid
sequenceDiagram
    accTitle: Checking a synthetic draft after clearing
    accDescr: The runner checks whether navigation restores a cleared draft. A missing browser blocks the check.
    actor Maintainer
    participant Runner as Test runner
    participant Browser as Isolated browser
    Maintainer->>Runner: Select the history and clearing case
    Runner->>Browser: Start a clean session
    alt Browser available
        Runner->>Browser: Enter a draft, clear it and navigate back
        Browser-->>Runner: Return whether the draft is visible
        Runner-->>Maintainer: Pass if absent or fail if restored
    else Browser unavailable
        Runner-->>Maintainer: Report blocked and explain why
    end
```

For case 7, first verify a synthetic draft survives a trip to a source and back. Clear it, navigate Back and Forward,
then reopen Ask Gee. Expect zero restored drafts. If the browser cannot start, record **BLOCKED**.
An empty response cannot establish that clearing worked.

## 3. Try the report rule

This offline Bash example checks draft counts before clearing and after reopening.

```bash
(
  check_draft() {
    case "$1/$2" in
      1/0) printf '%s\n' '7 PASS' ;;
      1/1) printf '%s\n' '7 FAIL' && return 1 ;;
      *)   printf '%s\n' '7 BLOCKED' && return 2 ;;
    esac
  }
  check_draft 1 0 || exit 1
  status=0
  check_draft 1 1 || status=$?
  [[ $status == 1 ]] || exit 1
  check_draft unknown unknown || status=$?
  [[ $status == 2 ]] || exit 1
)
```

Expect three lines in order, `7 PASS`, `7 FAIL` and `7 BLOCKED`. The exercise itself should exit successfully.

## 4. Report and grade evidence

Emit one row per required case with the build, fixture version, environment, case number, evidence grade,
expected observation, actual observation, outcome and reason. Keep observations to counts or safe categories.

- **Grade** — Simulated
  - **Evidence** — Controlled observations or test doubles
  - **Limits** — Cannot establish browser behaviour
- **Grade** — Browser
  - **Evidence** — Isolated browser exercising a candidate build
  - **Limits** — Cannot confirm physical keyboard layout
- **Grade** — Device
  - **Evidence** — Named device class and interaction observed
  - **Limits** — Covers only the tested configuration

The contributor runner exits `1` if any check fails, `2` if a suite cannot finish and none fail,
or `0` if every selected suite passes. Require browser evidence for case 7. A simulation alone leaves that requirement open.

If a case blocks, restore its prerequisite and rerun the same build and fixture. Preserve both outcomes.
For a regression, reproduce the failure before changing the application and repeat the check against the fix.

---

[← Packages](../../README.md#packages) &nbsp;·&nbsp; [Acceptance cases →](../quality/acceptance-cases.md)
