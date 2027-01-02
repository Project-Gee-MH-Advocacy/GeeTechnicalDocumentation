# Web experience

<!-- Project Gee navigation -->
<p align="center">
  <a href="../../README.md#system-architecture">Overview</a> &nbsp;·&nbsp;
  <a href="../architecture/web-experience.md"><strong>Website</strong></a> &nbsp;·&nbsp;
  <a href="../../README.md#amazon-bedrock-and-fact-checker">Answer checks</a> &nbsp;·&nbsp;
  <a href="../quality/acceptance-cases.md">Testing</a> &nbsp;·&nbsp;
  <a href="../architecture/data-boundaries.md">Privacy</a> &nbsp;·&nbsp;
  <a href="../architecture/sources-and-search.md">Sources</a> &nbsp;·&nbsp;
  <a href="../../README.md#packages">Packages</a>
</p>

**Scope · Patient site candidate and companion site reference**

A visitor to the patient site can open the rights guide, look up a source or
find an advocate without signing in. The former companion hostnames now map to a [retirement notice](aws.md#delivery-and-operations). The older routes below are historical test cases.

The patient candidate covers `projectgee.com` and `www.projectgee.com`. These are the routes to verify on
each host. The companion reference is a separate build. Record the served revision before reporting live behaviour.

## 1. Public navigation contract

### 1.1 Patient site

Home and Landing share a page. On every public patient page, including My Story, render the same main menu in order.

**My Story · Your Rights · Find an Advocate · Review Hearings · Complaints · Knowledge Base · Why G? · How it Works · Our Stats · Dev Platform**

Through 680 CSS pixels, **Menu** reveals all ten links. From 681 through 960 pixels, **Your Rights**
and **Find an Advocate** also stay visible when the menu is closed. Escape closes the menu and returns
focus to its button. Above 960 pixels all ten links stay visible. The final link opens the
[Developer Platform](https://developer-platform.projectgee.com/) without sending a referrer.
Keep text sizing available at every width. Give the current topic its own active link.
Privacy keeps **How it Works** active. On the catalogue, including links to filtered results,
mark **Knowledge Base** as the current page and keep **Data Sources (KB)** selected in the second bar.

[Our Stats](https://projectgee.com/rights/how-it-works?view=stats) selects a separate view of the existing
How Gee works page. Check the query string on direct entry and when using Back. Only **Our Stats** should be
current in that view. A reload can change the combined entry count. It must leave the dated review results intact.

The second navigation bar belongs to these five destinations. Use the same order on all five.

- **Link** — [Overview](https://projectgee.com/rights/how-it-works)
  - **What the reader can do** — Follow an interpreter question, review the topic before sending, or read the guide.
- **Link** — [Answer checks](https://projectgee.com/rights/how-it-works#checks)
  - **What the reader can do** — Inspect citations and learn why a draft can be withheld.
- **Link** — [Testing](https://projectgee.com/rights/how-it-works#testing)
  - **What the reader can do** — Compare safety examples with a [timed delivery check](../quality/acceptance-cases.md#one-minute-on-aws).
- **Link** — [Privacy](https://projectgee.com/rights/privacy)
  - **What the reader can do** — Distinguish automatic counts, optional reports and local clearing.
- **Link** — [Data Sources (KB)](https://projectgee.com/rights/data-sources)
  - **What the reader can do** — Search the loaded catalogue and open a source.

`#checks` and `#testing` select views. The [technical deep dive](https://projectgee.com/rights/how-it-works#deep-dive) is a heading within Overview. Opening it moves focus to that heading and keeps Overview selected.

Changing views updates the title, heading, focus and
current link. Direct loads and Back or Forward should show the same view. Keep catalogue fragments available for
source records. Opening a guide page should never initiate a model answer.

- **Patient path** — `/` and `/landing`
  - **Expected destination** — Home with the guide, story and Ask Gee choices
- **Patient path** — `/rights`
  - **Expected destination** — Six questions with wording to show, sources or contacts, and a matching Gee topic
- **Patient path** — `/rights?topic=hearing`
  - **Expected destination** — Hearing information as a page with document and support links
- **Patient path** — `/rights?topic=complaints`
  - **Expected destination** — A page with separate choices for hospital care, a doctor or a nurse
- **Patient path** — `/rights/data-sources`
  - **Expected destination** — Searchable forms and sources with direct links to individual records
- **Patient path** — `/get-help`
  - **Expected destination** — Advocacy options for hospital, extended leave and review hearings
- **Patient path** — `/rights/privacy`
  - **Expected destination** — Privacy information and a clear action when a chat or search is active
- **Patient path** — `/rights/why-gee`
  - **Expected destination** — The story behind the name Gee
- **Patient path** — `/rights/how-it-works`
  - **Expected destination** — How Gee works · Overview, Answer checks, Testing, Privacy and Data Sources (KB)
- **Patient path** — `/rights/how-it-works?view=stats`
  - **Expected destination** — Our Stats · [Answer review](../quality/acceptance-cases.md#answer-review), timing, feedback tests and page counts
- **Patient path** — `/my-story`
  - **Expected destination** — Standalone essay with chapter navigation and text-size controls

**Know your rights.** In the [base page](sources-and-search.md#find-a-question), **Find a question** searches
24 questions locally. Press Enter on “interpreter” to open the related answer and focus its summary.
When the optional [V22 reader](../LOCAL_DEVELOPMENT.md#test-both-rights-readers) is packaged, a plain
`/rights` visit can open that reader instead. Use `/rights?view=classic`, a topic link or a fragment to test the classic view.

**Chat with Gee AI** opens from Home. Picking a topic reveals suggestions. With an empty composer, a tap can
submit a rights question immediately. An existing draft stays in place and blocks submission.
[Contract §4.1 and the browser differ](verification.md#suggestions-and-consent). The separate
[chat consent prompt](data-boundaries.md#everyday-chat) covers the current general message and limited history.

**On a phone**, a direct tap to open chat can request full screen on supported touch browsers up to
1,024 CSS pixels wide (`a49eb9d`). If the browser declines, chat fits the visible viewport and respects safe areas.
Closing chat exits only a full-screen session that Gee started. The Home Screen manifest requests full-screen
display, opens `/` and offers `/#gee` as a shortcut. The browser and operating system control their own bars.

**Check the keyboard and zoom.** The composer should stay visible when the keyboard opens.
Start typing while a reply is pending. The reply should leave the new draft and keyboard focus in place.
Expand **Check the sources** to inspect the citations.

**Browser reference.** Use the [pinned fixture](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) for the checks below.
Keep **Show this sentence** close to the answer. Opening a document must never suggest that a form was submitted.
If a page cannot load, offer Home and independent advice. Offer **Retry** for temporary failures.

**Follow a hearing request.** Turn on **Customize topics and answer style before sending** to reproduce the
[topic review step](data-boundaries.md#2-one-decision-to-send). An eligible submission can use AI immediately by default.
Ask “How do I request an MHRB hearing?” in Ask Gee. The prepared answer
offers Form 7 even if AI is unavailable. Compare the link with the form reached through the hearing page
and the [source catalogue](sources-and-search.md#3-match-numbers-and-preserve-links). The reader can open
the form or find an advocate without confirming an AI request.

### 1.2 Companion site

- **Companion path** — `/landing`
  - **Expected destination** — Four role choices, a story link and access to the official guide
- **Companion path** — `/get-help` and `/get-help/`
  - **Expected destination** — Patient sign-in with the role already selected
- **Companion path** — `/rights/how-it-works?view=stats`
  - **Expected destination** — Our Stats · [Answer review](../quality/acceptance-cases.md#answer-review), timing, feedback tests and page counts
- **Companion path** — `/my-story`
  - **Expected destination** — The shared public essay
- **Companion path** — `/rights/why-gee` and `/rights/operating-contract`
  - **Expected destination** — Public background and operating information
- **Companion path** — `/rights/data-sources` and `/rights/privacy`
  - **Expected destination** — Companion site sources and privacy information

The four choices describe the entry screen. Their presence says nothing about account availability.
Verify that visitors can open the official guide without signing in. Choosing to read more must leave the
acceptance checkbox unchecked. Keep this sign-in flow separate from the patient site's advocacy choices.

## 2. Deep links, history and drafts

**Website build.** The header warns **Closing clears chat and draft.** Closing erases both without a second
confirmation. **Chat options → Clear chat** also resets the session. Reopening must not restore the draft.
The 15-minute inactivity limit is independent of the close action.

**Reading on a phone.** After several replies, scroll up and type a new draft. **Latest** returns focus to the
newest reply. It must preserve the draft. At 360 characters the counter shows 40 remaining, down to a 400-character
limit. This composer limit differs from the [gateway limit](service-contract.md#website-requests).
Check that the question, time and start of the reply fit together when space permits. Repeat with the keyboard
open and text enlarged. [Browser cases](https://github.com/Project-Gee-MH-Advocacy/GeeBackendService/blob/b0a62deb8177194aab3cbde8a0a0ad68575bbfea/outputs/AWS/gee-com/check.cjs) use synthetic content.

**Source links in the reviewed website.** Open `/rights/data-sources#form7` and check that the search
is filled in. Compare the [catalogue filters](sources-and-search.md#3-match-numbers-and-preserve-links)
with the pinned browser test. Each uses a different set of records.

**Earlier browser reference.** These checks apply to the build with a combined **Clear chat and search**
control and direct record focus. Keep them separate from the current site tests.

Test each link from a fresh tab and from its in-page control. Confirm the same view opens either way.
Check the page title, active navigation link and keyboard focus after each transition.

1. Open `/rights/data-sources#form11`. Confirm the selected record's heading receives focus.
2. Open `/get-help#extended-leave` from the guide. Switch to hearing support. The address should end in
   `#review-hearing`. Press Back once to return to the guide without revisiting every support choice.
3. Leave a synthetic draft in Ask Gee, open advocacy support, follow a source and return.
   Confirm the same draft and earlier wording remain available. Guide links from an essay conversation
   should announce that they open in a new tab.
4. Choose **Clear chat and search**. Try Back, Forward and reopening Ask Gee. Discarded text must stay cleared.

Keep drafts and reading positions in page memory. Keep free text out of URLs and browser history.
Clearing the page cannot erase browser history. This earlier build warns after 14 minutes of inactivity and allows
one minute to choose **Keep reading**. Search text expires after 15 minutes or when leaving the sources view.

## 3. Shared design and phone checks

Review the shared essay, imagery, attribution and typography on both sites when changing common content.
Check image metadata separately from appearance. Preserve each site's navigation and entry actions.

At 320 and 390 pixels wide, open the keyboard and enlarge text to 200%. Check that the active size stays
visible and keyboard focus returns to the control after selection. Use a screen reader to check that the
focused question identifies its answer. In the sharing view, only the selected sentence and **Done** should
appear. Let long text scroll while **Done** remains reachable. Closing should restore the original passage.

## 4. Interpret verification results

The offline build uses fragment navigation and linked local documents. It disables report submission.
Use the rendered candidate to exercise direct paths and query links on both simulated patient hostnames.
Offline navigation alone cannot verify a server response.

The [offline browser tests](../LOCAL_DEVELOPMENT.md#replay-the-evidence-example) exercise a simulated interface. They can check
which link appears and whether a cleared conversation stays empty when a late answer arrives.
Test the actual destination, rendered layout, phone keyboard and screen reader announcements separately.
Record the site, revision, route, viewport, text size, expected focus and actual outcome for each check.

---

[← System Architecture](../../README.md#system-architecture) &nbsp;·&nbsp; [Routing Logic →](routing-logic.md)
