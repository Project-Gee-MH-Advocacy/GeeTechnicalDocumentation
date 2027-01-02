# Make your first change to Gee

[Overview](../README.md) · [Where to contribute](PACKAGES.md) · [Preview the source finder](#preview-the-source-finder) · [Test a package](#test-a-package) · [Test the developer portal](#test-the-developer-portal) · [Run the full suite](#run-the-full-suite) · [Check the documentation](#check-the-documentation)

**“Can a lawyer help with my hearing?”** should bring up legal support before a hearing application. You can test that distinction with Git and Node.js 24. The example runs in memory with fictional data. It needs no AWS account, API keys or browser installation.

**Pick the right checkout.** The first example exercises a simulated browser.
To [choose tests by the tools you have](#choose-a-test-run), start in GeeTestingPlatform. For the actual website,
[test both rights readers](#test-both-rights-readers). For a change to a shell script or Java code,
[check the owning repository](#verify-shell-scripts-and-java-coverage). Before review,
[preview the merge checks](#preview-the-merge-checks) for your package. The [verification report](architecture/verification.md)
records the revisions and results separately.

## Add one search case

Use a Bash terminal. Start in a directory where you keep projects. If you already have a [fork of GeeTestingPlatform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/fork), clone your fork in place of the URL below.

```bash
node --version
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform.git
cd GeeTestingPlatform
git switch -c test/hearing-support
node web/run.cjs
```

Expect **four passing groups** covering routing, search, consent and evidence. The runner uses a simulated page and service. No dependency install is needed.

Open [`web/search.cjs`](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/web/search.cjs). In the `cases` array, add this row if it is still missing.

```js
['Can a lawyer help with my hearing?', 'clas'],
```

The second value is the expected first search result. The fixture uses `clas` for “Who can represent me at a review hearing?” and `form7` for a hearing application. Change the expectation to `form7` once and run `node web/run.cjs`. The search test should fail on the exact phrase. Restore `clas` and run the checks again.

```bash
node web/run.cjs
git diff --check
git diff -- web/search.cjs
```

Look for one additional search case and the same four passing groups. This exercises the [test catalogue](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/web/fixtures/sources.json). The public source finder below has a smaller, separate catalogue.

**Ready to contribute?** Pick a missing phrasing, a confusing result or a way to recover after clearing a question. Use invented examples. Follow the [contribution guide](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/CONTRIBUTING.md) and open a pull request from your fork against the relevant repository’s `main`. Include the user-visible difference, the revision you tested (`git rev-parse HEAD`), commands, results and anything you could not run. GitHub Actions is paused. Keep private stories, patient records, credentials and raw reports out of the pull request.

## Preview the source finder

Anyone can run the three [frontend](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication) search tests with Git and Node.js 24. Start in your projects directory.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication.git
cd GeeFrontendWebApplication
node --test test/*.test.mjs
```

**Full preview.** The build uses Bash, a SHA-256 utility and Git to fetch pinned modules from `GeeLargeLanguageModelPrompts` and `GeePrivacySafeguards`. If you already have both module checkouts, use the [offline build](#check-several-repositories-together) instead.

```bash
bash scripts/build.sh
node scripts/serve.mjs
```

The build checks the routing and privacy modules against the revisions and digests in [`modules.lock`](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/modules.lock), runs the tests and replaces its generated `dist/` directory. The build copies `src/routing.mjs` and `src/privacy.mjs` from the two public repositories. Wait for `Ready in dist/`, then open the printed `http://127.0.0.1` address, including its port.

1. Search for **Form 7 and Section 25**. You should see two records.
2. Choose **Forms** to isolate the application. Select **All** to restore both.
3. Choose **Clear all** and check that focus returns to the search field.

The server keeps built files in memory. Stop it with **Ctrl+C**, rebuild and restart after edits. Opening an external source leaves the local preview.

### Check several repositories together

The assembled page check uses five public repositories, including the `GeeLargeLanguageModelPrompts` and `GeePrivacySafeguards` checkouts. Start in the **parent directory** of the frontend and test checkouts above. Use the [integration guide](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/README.md) for exact revisions when reproducing a run.

```bash
for repo in GeeLargeLanguageModelPrompts GeePrivacySafeguards GeeAgentTelemetry
do
  git clone "https://github.com/Project-Gee-MH-Advocacy/$repo.git" || exit 1
done
cd GeeTestingPlatform
bash modules/check.sh
```

This separate check runs the routing and privacy tests, compares the browser counters with the Java declarations, rebuilds the frontend using the local modules and exercises the assembled page. It reads the Java source as text, so Node.js 24 and the frontend tools are sufficient. It runs independently of `npm test`.

For an offline frontend build, run `GEE_SOURCES="$(cd .. && pwd)" bash scripts/build.sh` in `GeeFrontendWebApplication` with both module checkouts present. On a digest mismatch, compare the local files with the pinned revisions in `modules.lock`. Use clean checkouts at those revisions to reproduce the build. Review an intentional dependency change together with its new digest.

## Test a package

Clone the repository you want to change, then run the commands in its root. Each example works independently unless it names a sibling checkout.

- **Repository** — [GeeTestingPlatform](examples/GeeTestingPlatform.md)
  - **What you can check** — Search, consent, evidence and access rules with fictional inputs
  - **Local command** — `node run.cjs web access` · Node.js 24. [Choose a test run](#choose-a-test-run) for more coverage.
- **Repository** — [GeeDeveloperTools](https://github.com/Project-Gee-MH-Advocacy/GeeDeveloperTools)
  - **What you can check** — The portal in a browser and its generated AWS template, with simulated replies
  - **Local command** — Run `npm ci --ignore-scripts` and `npm run test:stack` with Node.js 24.
    [Test the developer portal](#test-the-developer-portal) for browser setup and the full run.
- **Repository** — [GeeFrontendWebApplication](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication)
  - **What you can check** — Search, filtering and record matching
  - **Local command** — `node --test test/*.test.mjs` · Node.js 24
- **Repository** — [GeeLargeLanguageModelPrompts](examples/GeeLargeLanguageModelPrompts.md)
  - **What you can check** — Topic selection and clarification, plus all 11 rendered instructions
  - **Local command** — `bash scripts/test.sh` for routing with Node.js 24 and `bash scripts/verify.sh` for prompts with jq and a SHA-256 utility
- **Repository** — [GeePrivacySafeguards](https://github.com/Project-Gee-MH-Advocacy/GeePrivacySafeguards)
  - **What you can check** — Whether an edit or reset invalidates consent
  - **Local command** — `bash scripts/test.sh` · Node.js 24
- **Repository** — [GeeAgentMCP](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP)
  - **What you can check** — Look up public source metadata by ID
  - **Local command** — `bash scripts/test.sh` · JDK 21
- **Repository** — [GeeAgentOrchestrator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator)
  - **What you can check** — Exercise shared deadlines and cancellation
  - **Local command** — `bash scripts/test.sh` · JDK 21
- **Repository** — [GeeAgentFactChecker](https://github.com/Project-Gee-MH-Advocacy/GeeAgentFactChecker)
  - **What you can check** — Check which claims have enough supporting evidence
  - **Local command** — `bash scripts/test.sh` · JDK 21
- **Repository** — [GeeAgentTelemetry](https://github.com/Project-Gee-MH-Advocacy/GeeAgentTelemetry)
  - **What you can check** — Count attempts, including incomplete ones
  - **Local command** — `bash scripts/test.sh` · JDK 21. For browser compatibility, run `bash scripts/check-contract.sh` with Node.js 24 and a sibling `GeePrivacySafeguards`.
- **Repository** — [GeeAwsInfrastructureCDK](https://github.com/Project-Gee-MH-Advocacy/GeeAwsInfrastructureCDK)
  - **What you can check** — Inspect the generated DEV template and test operator safeguards with simulated tools
  - **Local command** — `npm ci --ignore-scripts --no-audit --no-fund`, then `npm test` and `sh scripts/test-dev.sh` · JDK 21, Node.js 24, npm and jq

For Java, check both `java -version` and `javac -version`. The four libraries require **JDK 21**, including the compiler. Their scripts compile into temporary directories and remove the classes on exit. The following focused checks also run in `GeeTestingPlatform` without a browser.

```bash
bash agent/test.sh
java services/Run.java
bash tests/gateway.sh unit
bash telemetry/run.sh
bash beta/monitoring.sh
```

The service runner needs a full JDK 21, including the compiler and release files. It runs [36 service contracts and five operational exercises](examples/GeeTestingPlatform.md) against in-memory fixtures. The public agent check uses a simulated adapter. Maintainers with access to [GeeBackendService](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService) can run `bash gee check` for offline checks or `bash gee local --smoke` for a disposable loopback preview with Node.js 24. Leave `GEE_SOURCE` and `GEE_TESTING_PLATFORM` unset to use default fixture discovery. Private builds and cloud deployment are separate maintainer tasks.

### Test the developer portal

Start in `GeeDeveloperTools` with Node.js 24 and npm. These tests use local files and simulated replies.
You need no AWS account or GitHub token. Nothing deploys.

```bash
npm ci --ignore-scripts
npm run test:stack
```

This builds the infrastructure code and tests the generated template and portal assets without a browser.
For a change to the portal pages, choose one browser in the same checkout.
Leave `GEE_WEBKIT` unset for both options.

- **Chrome already installed** — Run `GEE_USE_CHROME=1 npm run doctor`, then `GEE_USE_CHROME=1 npm run test:browser`.
- **Playwright Chromium** — Leave `GEE_USE_CHROME` unset. Run `npx playwright install chromium`, then `npm run doctor` and `npm run test:browser`.

The setup check prints your Node.js version and selected browser. If it fails, follow the printed fix and repeat it.

**Try a change in the offline preview.** From the same checkout, run `npm run preview` for Chromium.
For Chrome, prefix each preview command with `GEE_USE_CHROME=1`. Look for **Offline Preview** in the header.
Resize the window until **Menu** appears. Edit the local styles and reload to see your change.
Close the preview tab to exit.

Run `npm run preview -- --alerts` and open **System Alerts**. Expect two sample failures.
The home page returns HTTP 503 and GitHub rate limits the task list. Both are simulated.
Use `npm run preview -- --smoke --alerts` to check this example without a visible window.
It should pass with those two failures. Run `npm run preview -- --smoke` for the healthy example.
Neither example checks live services.

The browser tests check the local portal, including keyboard access and recovery when requests fail.
For a full run, use `GEE_USE_CHROME=1 npm test` with Chrome or `npm test` with Chromium.
See the [portal contributor guide](https://github.com/Project-Gee-MH-Advocacy/GeeDeveloperTools/blob/main/CONTRIBUTING.md)
for WebKit and individual tests.

### Check answer routing and rollback

Run from the [backend checkout](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService) with JDK 21, Node.js 24 and Bash.

```sh
bash outputs/AWS/gee-com/build.sh test
```

The build tests the packaged Java router with fictional requests and exercises both deployment slots. It checks consent, request filtering, single delivery, version mismatches and rollback. The [offline planner](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/tree/main/outputs/AWS/gee-com/deploy) produces local files. The build and the planner both run offline.

### Test both rights readers

Use a clean `GeeBackendService` checkout, JDK 21, Bash and Node.js 24. Start from the repository root.
Choose two new paths. The [assembler](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/rights21/README.md)
refuses to overwrite a file or extend a page twice.

```bash
bash outputs/AWS/gee-com/build.sh patient ../base.html
sh outputs/AWS/gee-com/rights21/assemble.sh ../base.html ../with-guide.html
node outputs/AWS/gee-com/fact-checker-test.cjs ../base.html
node outputs/AWS/gee-com/fact-checker-test.cjs ../with-guide.html
```

Both builds should pass the simulated consent, privacy, cancellation and proof cases. The base page contains
the classic reader. The extended page also contains V22. Check a plain `/rights` visit, a topic link,
a fragment and `/rights?view=classic` separately. A failed guide integrity check must leave the classic reader usable.
When packaging, take the digest **after** assembly and keep the previous page with its matching gateway revision.

For the [classic search and chat checks](architecture/sources-and-search.md#find-a-question), install the
[testing platform dependencies](#run-the-full-suite) in a sibling checkout first. This command uses those
modules and bundled Chromium. Its browser requests are intercepted locally.

```bash
CI=1 NODE_PATH="$PWD/../GeeTestingPlatform/node_modules" node outputs/AWS/gee-com/check.cjs ../base.html
```

Expect five passing widths. If Chromium is missing, install the browser for the same Playwright version.
Keep both generated HTML files outside Git and remove them after comparison.

### Preview the merge checks

Start in a trusted `GeeTestingPlatform` checkout with Node.js 24. Preview the steps for a change to this guide.
You can do this before installing dependencies or cloning the guide.

```bash
node test/merge.mjs --list
node test/merge.mjs --plan GeeTechnicalDocumentation
```

Expect four steps. Shell tests and Java coverage come first, then the local guide and request diagram checks.
The name in brackets shows where each step runs.
Try `node test/merge.mjs --plan GeeDeveloperTools` to see the extra portal tests.
Use a name from `--list` exactly as printed. A plan runs no tests and posts no GitHub status.

To run the guide checks, put the reviewed `GeeTechnicalDocumentation` checkout beside `GeeTestingPlatform`.
Follow the [tool setup](#verify-shell-scripts-and-java-coverage) below. Review scripts and dependencies before running them.
From `GeeTestingPlatform`, run the following command.

```bash
node test/merge.mjs "$JACOCO_LIB" GeeTechnicalDocumentation
```

Look for both revisions, two passing shell tests and `N/A` for Java coverage. The guide has no production Java.
The final steps check local links, headings and generated diagrams without rewriting them.
Run the [documentation checks](#check-the-documentation) separately for XML syntax and diagram tool tests.
If setup stops with exit code 2, check the repository name, sibling directory and JaCoCo files.
See [how maintainers verify the reviewed commit](standards/review-and-release.md#22-check-the-pull-request-revision).

### Verify shell scripts and Java coverage

Run from `GeeTestingPlatform` with sibling checkouts named after their repositories. The first check needs
JDK 21 and the tools used by the scripts. It runs [a separate Java test for each shell entry point](standards/technology.md#4-bash-automation).
The coverage runner additionally needs Node.js 24, Git, Bash, jq and JaCoCo 0.8.16.
Set `JACOCO_LIB` to the directory containing `jacocoagent.jar` and `jacococli.jar`.

```bash
java test/ScriptTests.java ../GeeTechnicalDocumentation
java test/JavaCoverage.java "$JACOCO_LIB" GeeTestingPlatform
```

Expect two shell tests in this guide. The second command measures the testing platform's Java code.
Replace the final repository argument with `--all` on either command to check every repository in that runner's list.
Use `java test/ScriptTests.java --list` and `java test/JavaCoverage.java --list` to check the names before cloning.
Both lists need only JDK 21. The shell runner takes a checkout path. The coverage runner takes a repository name.
Keep the prompts and privacy packages and the backend's pinned dependency commits locally. The coverage runner does no fetching.
[Apply the thresholds per repository](standards/review-and-release.md#2-match-tests-to-risk).
A missing dependency blocks that check. A successful shell test alone says nothing about branch coverage.

## Choose a test run

Start in `GeeTestingPlatform`. Run `node run.cjs --list` to see each suite's tools without installing packages or starting tests.
Use `node run.cjs --matrix` for the same suite names and Chromium flags as JSON.

**Find out what works on this computer.** Run `node run.cjs --doctor` to check the tools for all 13 suites.
To check just the tools you need, add suite names or `--no-browser`.

```bash
node run.cjs --doctor web access
node run.cjs --doctor --no-browser
```

The first command needs only Node.js. The second also checks Bash and JDK 21.
Copy the **Ready to run** command to start the suites with available tools.
Exit code 2 means some tools are missing or the selection is invalid.
The setup check installs nothing, runs no tests and leaves earlier reports intact.

- **Node.js 24 alone** — Run `node run.cjs web access` for two suites with simulated inputs.
- **With Bash and JDK 21** — Run `node run.cjs --no-browser` for all six browser-free suites, including the first two.
- **With npm, OpenSSL and a browser too** — Use [installed Chrome or Playwright Chromium](#run-the-full-suite) for all 13 suites.

If a suite fails or is blocked, fix the first reported problem. Copy the final `Rerun` command to check just those suites.
For example, `node run.cjs contract guidance` retries both report checks. Run the full set again before reporting a full pass.
The [source finder](#check-several-repositories-together) and [Java coverage](#verify-shell-scripts-and-java-coverage) have separate checks.

## Run the full suite

Use the [testing platform](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform) for changes that span several layers.
The 13 contributor suites use Node.js 24, npm, Bash, JDK 21 and OpenSSL. Seven suites also use Playwright.
Installation requires network access. Some tests bind temporary loopback ports.

Start in `GeeTestingPlatform`. Choose one setup below. Both install the locked dependencies.

**With installed Chrome**, skip the browser download.

```bash
npm ci --ignore-scripts
GEE_USE_CHROME=1 node run.cjs --doctor
GEE_USE_CHROME=1 npm test
```

**With Playwright Chromium**, leave `GEE_USE_CHROME` unset.

```bash
npm ci --ignore-scripts
npx playwright install chromium
node run.cjs --doctor
npm test
```

On Linux, use `npx playwright install --with-deps chromium` if system libraries are missing.
The setup check opens and closes the selected browser without loading a page.
To try one browser suite, run `GEE_USE_CHROME=1 node run.cjs forms` with Chrome or `node run.cjs forms` with Chromium.
Expect four simulated form flows and one passing suite. The printed retry command keeps Chrome selected when needed.
If you change browsers, change that flag on the retry too.
For a focused run without a browser, try `node run.cjs web agent unit` or `node run.cjs services` for the service fixtures alone.

The runner reports `0` for success, `1` for a failed check and `2` for a blocked run or an invalid selection.
Failures take precedence. Contract and guidance runs replace their JSON files in `reports/`. Keep these files local.
Share the commit, command and counts of passed, failed and blocked suites.

## Check the documentation

From your projects directory, clone this guide and run the checks with Node.js 24 and `xmllint` (available in `libxml2-utils` on Debian and Ubuntu).

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTechnicalDocumentation.git
cd GeeTechnicalDocumentation
node documentation/scripts/check-docs.mjs
node documentation/scripts/request-flow.mjs --check
node --test documentation/test/diagrams.test.mjs
xmllint --nonet --noout documentation/assets/*.svg
```

The checks cover internal links, headings, generated diagrams and XML syntax. If you have every public package checked out alongside the guide, run `node documentation/scripts/check-readmes.mjs` to check navigation across repositories.

**Check one diagram family.** Add `--check` to compare files without writing. Use `--help` for usage.

| What changed | Read-only check |
| --- | --- |
| [Service map and banner](scripts/topology.mjs) | `node documentation/scripts/topology.mjs --check` |
| [Architecture and package views](scripts/system-architecture.mjs) | `node documentation/scripts/system-architecture.mjs --check` |
| [Answer paths](scripts/answer-paths.mjs) | `node documentation/scripts/answer-paths.mjs --check` |
| [Hearing request](scripts/request-flow.mjs) | `node documentation/scripts/request-flow.mjs --check` |

Exit code 1 flags a check failure. A missing or stale diagram is listed by name.
Exit code 2 means the arguments were invalid. No files change in either check case.

**Regenerate after an edit.** Run the matching command without `--check` to write its SVGs.
Run `node documentation/scripts/check-docs.mjs --refresh-images` to update the image versions in Markdown.
Inspect the diff and repeat the checks above. For an [AWS architecture](architecture/aws.md) change,
also compare the deployed resources with the [stack counts](architecture/stack-counts.json).

### Replay the evidence example

Use a separate copy of the [pinned test revision](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/tree/cb03378c2b9bee8b29eb0c411263a1713ef428c9) so you keep your working branch intact. Start in `GeeTechnicalDocumentation`.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform.git ../GeeTestingPlatform-regression
(
  cd ../GeeTestingPlatform-regression &&
  git checkout --detach cb03378c2b9bee8b29eb0c411263a1713ef428c9 &&
  node web/run.cjs
)
node documentation/scripts/trace-answer.mjs ../GeeTestingPlatform-regression
```

Compare the trace with the [worked example](ENGINEERING.md#replay-a-failed-answer) and the [consent tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/consent.cjs). One reply appears, two are withheld for missing or repeated evidence, and a late reply cannot repopulate a cleared chat. The simulated service makes this repeatable without calling a model.
