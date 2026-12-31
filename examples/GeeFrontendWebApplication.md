# GeeFrontendWebApplication

<!-- Project Gee navigation -->
<p align="center">
  <a href="../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="../README.md#amazon-bedrock-and-oracle">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="../README.md#packages">Packages</a>
</p>

**Browser design** · [Search contract](../architecture/sources-and-search.md) · [Run the fixture](../README.md#run-the-example)

The patient website helps people in British Columbia find a public source, understand their rights and reach an advocate.
This walkthrough follows one search that should return two different kinds of record.

The [search fixture](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/search.cjs#L67) tests the reference
frontend independently of the planned application package. Running it verifies the fixture only.

## 1. Follow a search

```mermaid
sequenceDiagram
    accTitle: Finding a form and a section together
    accDescr: The browser matches both records locally. Changing the filter hides or restores one result.
    actor Reader
    participant Page as Forms and sources
    participant Index as Local catalogue
    Reader->>Page: Search for Form 7 and section 25
    Page->>Index: Match each number with its record type
    Index-->>Page: Return the form and the section
    Page-->>Reader: Show both results
    alt Reader chooses Forms
        Page-->>Reader: Show only the form
    else Reader chooses All
        Page-->>Reader: Show both records
    end
```

On `/rights/data-sources`, a reader can narrow two matches to the form, then restore both with **All**.
The text stays in the search field. Changing the filter affects visibility without changing what matched.

## 2. Quick start without a build

Run `node web/run.cjs` with Node.js 24 in the linked test checkout. For `Form 7 and section 25`,
the fixture expects `form7` followed by `review`. The smaller Bash exercise below checks membership
only and works without a checkout, credentials or network access.

```bash
(
  check_pair() {
    [[ $# -eq 2 ]] || return 1
    [[ ($1 == 'Form 7' && $2 == 'Section 25') ||
       ($1 == 'Section 25' && $2 == 'Form 7') ]]
  }

  check_pair 'Form 7' 'Section 25' || exit 1
  check_pair 'Section 25' 'Form 7' || exit 1
  if check_pair 'Section 25' || check_pair 'Form 7' 'Form 7'; then
    exit 1
  fi
  printf '%s\n' 'PASS - both orders accepted, missing and duplicate results rejected'
)
```

Expect one **PASS** line and exit status zero. The check deliberately ignores order. A count of two alone would let a
duplicate pass. This checks the example’s acceptance condition only. Browser tests must obtain the labels from the page.

## 3. Implementation requirements

Start with semantic HTML, CSS and native JavaScript. Render readable source links in HTML before enhancing the page
with filters. Keep the initial download small and avoid a framework for interactions the browser already supports.
For any proposed dependency, explain the missing capability and measure its effect on load and interaction time.

Use Java for backend work, AWS CDK in TypeScript for infrastructure and Bash for scripts. Keep these responsibilities
outside browser code. Local filtering needs no service request. Opening Ask Gee starts a separate interaction governed
by [Routing Logic](../architecture/routing-logic.md). Never transfer the search field into that interaction.

### 3.1 Observable contract

Use a synthetic catalogue containing only **Form 7** and **Section 25**. Reset to **All** before each independent case.

| Action                                | Expected browser behaviour                       |
| ------------------------------------- | ------------------------------------------------ |
| Search for `Form 7.`                  | Show the form despite the trailing punctuation.  |
| Search for `Form 7 and section 25`    | Show both distinct records.                      |
| Choose **Forms** after that search    | Show only the form. Keep both matches under All. |
| Search for `Section 25` with Forms on | Explain that All can reveal a match.             |
| Search for `orchard`                  | Offer help without copying the query.            |
| Choose **Clear all**                  | Restore both records and focus the empty field.  |

A missing catalogue is a loading failure. Explain the failure and offer a retry or
[Find an advocate](https://projectgee.com/get-help).
Reserve the empty-results message for a successful search with no matches.

## 4. Verify speed and access

**Proposed performance budget.** After the catalogue loads, each filter change should make zero network requests.
For a candidate build, record compressed script bytes and the median time from input to painted results over ten identical searches. Use the same browser, device, catalogue
and cache state for both builds. Target no increase over the measured baseline. Investigate regressions before acceptance.

Repeat the table by keyboard and with a screen reader. Check the announced count, selected filter and focus after clearing.
Inspect network requests and browser history for the synthetic query. Neither should contain it.

## 5. Change and troubleshoot

To support another spelling of a record type, add a failing example first. Adjust how the browser recognises the label.
Repeat the combined search and a single-record search. Keep the public source titles unchanged.

- **One record disappears.** Start with All. Check each number separately, then inspect how the combined query pairs them.
- **The count looks right but a record is missing.** Compare distinct visible labels against the fixture.
- **The candidate regresses.** Hold the change, restore the last working behaviour and retain the failing case as a test.

---

[← Packages](../README.md#packages) &nbsp;·&nbsp; [Routing Logic →](GeeHorizontalPromptAndRouting.md)
