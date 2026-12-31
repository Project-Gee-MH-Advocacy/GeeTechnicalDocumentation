# GeeTestingPlatform

[GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform)
runs Project Gee's public tests on GitHub Actions. Fork the repository and run `node web/run.cjs`
with Node.js 24 to check routing, consent, citations and search. The web checks need no package installation.

For the full suite, use Python 3.12, Node.js 24 and OpenSSL from the root of your fork.
The contract and beta jobs require loopback connections on your machine.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r services/requirements.txt
npm ci --ignore-scripts
npx playwright install chromium
npm test
```

[GitHub Actions](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/actions/workflows/tests.yml)
runs all contributor suites on branch pushes, pull requests and merge queues. The first job reads
`node run.cjs --matrix` to give each suite in `npm test` its own job. On your fork select
**Actions → Project Gee tests → Run workflow**. The [workflow examples](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/main/release)
show how to trigger tests from another repository and how to check a private release.
Browser checks cover 132 chat cases, 420 guided conversations, encrypted plan expiry, beta sessions
and dashboard reports. The beta suite also starts a temporary local HTTPS responder.
These suites use synthetic examples. Contributors need no cloud credentials or private application checkout.

Read the [contribution guide](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/CONTRIBUTING.md)
to add a regression test. The proposed evidence format and Bash example below illustrate the broader
[acceptance cases](../quality/acceptance-cases.md). A passing fixture run covers only the version tested.

## 1. Ownership

Platform maintainers own isolation, repeatable fixtures, result codes and report compatibility.
Package maintainers own expected behaviour and regression tests. Reviewers assess coverage.
A passing test never authorises deployment.

The public suite uses Node.js, Playwright Chromium and Python with Moto for simulated cloud services.
Keep test dependencies out of the visitor's download.

## 2. Proposed runner contract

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

| Grade     | Evidence                                      | Limits                                  |
| --------- | --------------------------------------------- | --------------------------------------- |
| Simulated | Controlled observations or test doubles       | Cannot establish browser behaviour      |
| Browser   | Isolated browser exercising a candidate build | Cannot confirm physical keyboard layout |
| Device    | Named device class and interaction observed   | Covers only the tested configuration    |

The proposed runner exits `1` for any failure, otherwise `2` for missing, blocked or incomplete evidence,
otherwise `0`. Require browser evidence for case 7. A simulation alone leaves that requirement open.

If a case blocks, restore its prerequisite and rerun the same build and fixture. Preserve both outcomes.
For a regression, reproduce the failure before changing the application and repeat the check against the fix.
