# GeeFrontendWebApplication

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

**[Local source finder](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication)** · [Search contract](../architecture/sources-and-search.md) · [Browser fixture](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example)

The public package ships four links in HTML. JavaScript adds search, filters and an optional guide to
choosing a source. **Show sources** applies the confirmed choice locally. It opens no document and makes
no model request. A reader can still follow the original links with JavaScript disabled.

Three catalogues appear in this guide. Use the four records below for the package, the
[eight-record fixture](../architecture/sources-and-search.md#31-reproduce-the-hearing-search) for browser
regression tests and the [website catalogue](../architecture/sources-and-search.md#1-know-what-each-count-measures)
for the expanded search. Their result counts differ.

Maintainers can use the [integration runner](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/README.md) to check the assembled modules, matching records, stale clicks,
clearing and first outcomes. These tests simulate page controls. Review keyboard access and layout in an actual browser.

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

Choose **Forms** to narrow the pair to Form 7, then **All** to restore both. **Clear all** resets the
search, the guide and the filter. All four records return and focus moves back to the search field.

<a name="2-quick-start-without-a-build"></a>

## 2. Run the source finder

Run the three public search tests with Node.js 24 and Git in a new directory.

```bash
git clone https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication.git &&
cd GeeFrontendWebApplication &&
node --test test/*.test.mjs
```

For a full preview, use Bash, `sha256sum` or `shasum`, and Git to fetch the
[prompts](GeeLargeLanguageModelPrompts.md) and [privacy](GeePrivacySafeguards.md) repositories. Continue in the frontend directory.

```bash
bash scripts/build.sh &&
node scripts/serve.mjs
```

The build checks the routing and privacy modules against
[modules.lock](https://github.com/Project-Gee-MH-Advocacy/GeeFrontendWebApplication/blob/main/modules.lock).
With matching `GeeLargeLanguageModelPrompts` and `GeePrivacySafeguards` checkouts in the same parent directory, run
`GEE_SOURCES="$(cd .. && pwd)" bash scripts/build.sh` instead of the network build.

Expect three search tests, five baseline guide attempts, the guide regression checks and `Ready in dist/`. Open the loopback address printed by
the server. Press Ctrl+C to stop it. Restart it after rebuilding. Only the generated `dist/` is needed to serve the page.

Try **Form 7 or Form 11?** in the guide. Choose a topic, then edit it before confirmation. The old choice
must stop working. [The integration tests](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/main/modules/source-finder.test.mjs)
also check late events and confirm the interaction makes no fetch calls.

## 3. Implementation requirements

Keep the four links readable before the scripts load. The source finder imports the guide only after
search is available. If that import fails, explain that topic suggestions are unavailable and keep search usable.
Editing either field cancels a pending choice. The page clears local state on exit and after 15 minutes of inactivity.

### 3.1 Observable contract

Start with **All** for each independent case. Use the four records shipped in the HTML.

- **Action** — Search for `Form 7 and section 25`
  - **Expected browser behaviour** — Show both distinct records.
- **Action** — Choose **Forms** after that search
  - **Expected browser behaviour** — Show only the form. Keep both matches under All.
- **Action** — Search for `Form 25`
  - **Expected browser behaviour** — Never match Section 25 as a form.
- **Action** — Click twice after asking **Form 7 or Form 11?**
  - **Expected browser behaviour** — Keep the same choices and count a single completed clarification.
- **Action** — Ask **Interpreter for hearing or rights advice meeting?**
  - **Expected browser behaviour** — Choose the meeting, then type **simpler**. Keep the meeting context.
- **Action** — Enter wording that has no match
  - **Expected browser behaviour** — Keep urgent support and the advocacy link visible alongside the fallback.
- **Action** — Edit the topic after making a choice
  - **Expected browser behaviour** — Ignore a late click on the prior confirmation.
- **Action** — Choose **Clear all**
  - **Expected browser behaviour** — Restore all four records and focus the empty search field.

## 4. Verify speed and access

**Example performance budget.** After the catalogue loads, each filter change should make zero network requests.
For a candidate build, record compressed script bytes and the median time from input to painted results over ten identical searches. Use the same browser, device, catalogue
and cache state for both builds. Target no increase over the measured baseline. Investigate regressions before acceptance.

Repeat each check by keyboard and with a screen reader. Check the announced count, selected filter and focus after clearing.
Inspect network requests and browser history for the synthetic query. Neither should contain it.

## 5. Change and troubleshoot

To support another spelling of a record type, add a failing example first. Adjust how the browser recognises the label.
Repeat the combined search and a single-record search. Keep the public source titles unchanged.

- **One record disappears.** Start with All. Check each number separately, then inspect how the combined query pairs them.
- **The count looks right but a record is missing.** Compare distinct visible labels against the fixture.
- **The candidate regresses.** Hold the change, restore the last working behaviour and retain the failing case as a test.

---

[← Packages](../../README.md#packages) &nbsp;·&nbsp; [Routing Logic →](GeeLargeLanguageModelPrompts.md)
