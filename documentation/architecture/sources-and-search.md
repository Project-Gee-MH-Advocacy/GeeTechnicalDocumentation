# Sources and search

<!-- Project Gee navigation -->
<p align="center">
  <a href="../../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md">Website</a> &nbsp;·&nbsp;
  <a href="../../README.md#amazon-bedrock-and-fact-checker">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md"><strong>Sources</strong></a> &nbsp;·&nbsp;
  <a href="../../README.md#packages">Packages</a>
</p>

A citation should open the exact record. A topic search should narrow the list.
The reviewed builds of **Forms and sources** handle those tasks differently. The numbers below describe
snapshots. Identify the build and catalogue edition before comparing results with a live site.

Open the public [Knowledge Base](https://projectgee.com/rights/data-sources).
It shares the [guide navigation](web-experience.md#11-patient-site). Verify that a record link still opens
the selected source after navigating away and back. Keep “Forms and sources” for fixtures that use that label.

### Find a question

In the [classic guide](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/site.js), **Find a question** searches six main questions,
18 related questions and links to 17 source guides. These groups overlap in subject. A result count includes matching links.
The [Knowledge Base](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/app.js) searches the underlying records.
**Browse by question** has 17 guides plus the default option. Clearing the filters restores 250 records in this build.

- **Try in the base page** — Find a question → `interpreter` → Enter
  - **Expect** — Focus moves to the open answer, proof visible. The field clears.
  - **Regression to catch** — Query leaks into the URL or focus stays behind.
- **Try in the base page** — `talk to a lawyer` then `see my chart`
  - **Expect** — Legal help, then medical records
  - **Regression to catch** — Hearing paperwork outranks representation.
- **Try in the base page** — `fix my record`
  - **Expect** — A source link to `/rights/data-sources#guide-correction`
  - **Regression to catch** — Access and correction collapse into one result.
- **Try in the base page** — `zzzzzzz`
  - **Expect** — No-match message and all six starting choices
  - **Regression to catch** — Empty screen with no recovery.
- **Try in the base page** — Knowledge Base → `wrong information`
  - **Expect** — First source key `HIMFIX`
  - **Regression to catch** — The correction source is missing.
- **Try in the base page** — Choose “What should I bring to my hearing?”
  - **Expect** — 13 matching records
  - **Regression to catch** — Filtering silently resets the selected question.

[Run the browser checks](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/check.cjs) against the [base page](../LOCAL_DEVELOPMENT.md#test-both-rights-readers).
Check the separately packaged V22 view on its own. A pass in the four-link source finder or eight-entry fixture
cannot establish the behaviour of either reader.

## 1. Know what each count measures

- **Local material** — Classic reader at `b0a62de`
  - **Scope** — 24 questions and 17 source guides
  - **What to verify** — Keyboard focus, result links and no-match recovery
- **Local material** — Knowledge Base at `b0a62de`
  - **Scope** — 250 records
  - **What to verify** — Source IDs, question filters and Back
- **Local material** — Java gateway at `b0a62de`
  - **Scope** — 432 catalogue entries, 176 plans, 146 sources
  - **What to verify** — Evidence selection and proof, independently of search order
- **Local material** — [Local source finder](../examples/GeeFrontendWebApplication.md)
  - **Scope** — 4 links in HTML
  - **What to verify** — Two forms and two sections, with local topic choices
- **Local material** — Offline browser fixture
  - **Scope** — 8 reviewed entries
  - **What to verify** — Direct citations and one topic filter at a time
- **Local material** — Earlier catalogue expansion
  - **Scope** — 181 entries across 171 primary URLs
  - **What to verify** — 12 topics and 21 source types
- **Local material** — Earlier answer input
  - **Scope** — 234 concepts and 87 references
  - **What to verify** — Which public material can support an answer
- **Local material** — Shared browser catalogue
  - **Scope** — 250 entries across 222 primary URLs
  - **What to verify** — 93 distinct populated asset IDs, 15 topic labels and 22 source types
- **Local material** — Matching service snapshot
  - **Scope** — 256 general topics and 83 guided goals
  - **What to verify** — 87 general source keys plus 58 additional keys
- **Local material** — Java candidate at `e50b9a6`
  - **Scope** — 256 base terms and 83 guided goals before expansion
  - **What to verify** — 87 general and 59 guided source keys, 146 distinct keys in all

The shared browser catalogue and matching service rows describe the application snapshot `33826bf` reviewed on 31 December 2026, separate from the web fixture.
Count catalogue rows, distinct primary URLs and the union of source keys separately. The earlier 145 keys and current 146 keys identify
answer evidence in their respective builds. They do not measure the number of records a visitor can search.

Counting distinct URLs misses entries that share a destination.
A concept in the optional answer input can draw on several references. Neither count measures catalogue coverage.

## 2. Read an expansion entry

The expansion embeds public catalogue rows in the page. The browser builds the search index locally.
Keep original search text out of links, analytics and Ask Gee. Use synthetic queries in tests.

- **Fields** — `title`, `caption`, `url`
  - **Meaning and checks** — Display title, optional descriptive text and primary HTTPS destination.
- **Fields** — `id`, `seq`, `parts`, `ref`
  - **Meaning and checks** — Asset and sequence when available, passage references and public reference.
- **Fields** — `topics`, `tags`
  - **Meaning and checks** — Arrays of topic keys and source type labels. Keep values unique per array.
- **Fields** — `keywords`, `related`
  - **Meaning and checks** — Curated search terms and an array of related label and HTTPS URL pairs.

The earlier 181-entry snapshot contains 154 entries with an asset and sequence. Of these, 60 also have a public reference.
The other 27 entries rely on a public reference alone. Preserve sequence zero as a valid value.
A shared asset can cover several sections. Check the passage and destination before merging similar titles.

For an optional answer, resolve the source key to a reviewed passage in the selected edition.
The [Fact Checker](../examples/GeeAgentFactChecker.md) needs the original wording, applicable conditions
and any known conflicts. A search hit or a matching URL alone cannot establish support.

## 3. Match numbers and preserve links

The browser fixture associates each number with its qualifier. Searching for `Form 7 and section 25` should
return both records. A trailing period in `Form 7.` should have no effect. The decimal in `§34.3` matters.

The expansion matches all retained terms within a row. It normalises `Form #7` and `Form7` alike and treats
`s. 22(5)` as a search for section 22. Prefer explicit qualifiers when testing. Numeric tokens require exact
matches. Title matches generally outrank keyword matches, with catalogue order breaking ties.

On the reviewed website, `/rights/data-sources#form7` fills in a search with **Form 7**.
This snapshot returns six of 250 entries and puts the application first. The `#hearing` filter selects 56
entries. The Forms topic selects 39. Test them separately after clearing all filters.
The earlier `#form11` link has no preset in this version. A missing preset does not establish that a record
is absent. Search by its full name and inspect the destination.

### 3.1 Reproduce the hearing search

[Run the browser tests](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) to exercise the eight-entry
[search fixture](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/search.cjs).
The fixture checks the following record keys in order.

- **Input** — Direct link ending in `#form7`
  - **Visible records** — `form7`
- **Input** — Topic link ending in `#hearing`
  - **Visible records** — `form7`, `review`, `clas`
- **Input** — Search for `Form 7 and section 25`
  - **Visible records** — `form7`, `review`
- **Input** — Search for `Form 25`
  - **Visible records** — No matches

Check heading focus and the destination in a rendered browser. Test the expanded filters separately.

## 4. Predict filter counts

In the expansion, selections use **OR within a group** and **AND across groups**. An empty group imposes no limit.
Topic counts respect the search and selected source types. Type counts respect the search and selected topics.
Each count ignores selections in its own group. **All** counts text matches before either group applies.

Use three synthetic rows and leave search blank.

- **Title** — Sample form
  - **Topic** — Forms
  - **Source type** — BC Mental Health Form
- **Title** — Sample notice
  - **Topic** — Review panel
  - **Source type** — BC Mental Health Form
- **Title** — Sample rule
  - **Topic** — Review panel
  - **Source type** — BC Mental Health Act

Select **Forms** and **BC Mental Health Form**. Only Sample form appears. Review panel shows one match.
Add **Review panel** and expect both forms. The Act count becomes one. **All** clears tag selections while
retaining text. **Clear all** also resets search and restores focus. **Find a tag** narrows the buttons only.

## 5. Review a catalogue change

1. Confirm the publisher, edition, precise passage, conditions and verification date. Withhold unsupported wording.
2. Update the entry and its related links. Preserve public references and check destinations independently.
3. Repeat the [acceptance cases](../quality/acceptance-cases.md) for the affected build. Check direct links,
   keyboard order, announced counts, no matches and clearing. Explain any count changes in the review.

---

[← Request flow](../ENGINEERING.md#request-flow) &nbsp;·&nbsp; [Data boundaries →](data-boundaries.md)
