# Data boundaries and consent

Opening the guide, asking a local question and requesting an AI answer are different actions.
This chapter follows the patient-site reference candidate. The proposed
[privacy package](../examples/GeePrivacySafeguards.md) makes those boundaries testable across packages.

## 1. What leaves the browser

| Action                     | Information sent by the feature                   | Information excluded                           |
| -------------------------- | ------------------------------------------------- | ---------------------------------------------- |
| Load a page                | Public route and ordinary web request metadata    | Unsent questions and private records           |
| Search the loaded index    | No search request                                 | Query, keystrokes and chosen text              |
| Open Ask Gee               | A service availability check on eligible hosts    | Draft or prior conversation                    |
| Review suggested topics    | No answer request until explicit confirmation     | Rejected topics and original wording           |
| Send the reviewed question | Intent, selected topic codes, style, count choice | Original question, draft, transcript and files |
| Report a problem           | A category selected by the visitor                | Message contents and a transcript              |
| Open an external source    | A new request to the chosen destination           | No automatic transfer of the draft             |

The table describes feature payloads. Ordinary network requests can reveal a destination and connection metadata.
A public topic may reveal a sensitive interest. A topic code is therefore not an anonymity guarantee.
The reference notice explains that Amazon Bedrock may process the general question and public material in Canada
or the United States. Verify the actual destinations against the current service configuration before any release.

## 2. One decision to send

```mermaid
sequenceDiagram
    accTitle: Editing a selection invalidates its earlier preview
    accDescr: Changes require an updated preview. A person can cancel or send only the current selection.
    actor V as Visitor
    participant B as Browser
    participant S as Service
    V->>B: Type a question
    B-->>V: Preview public choices
    V->>B: Remove a topic
    B-->>V: Refresh the preview
    alt Cancel or close
        B->>B: Stop pending work
    else Send current choices
        B->>S: Reviewed codes and preference
        S->>S: Validate independently
        alt Invalid or obsolete selection
            S-->>B: Unavailable
        else Accepted selection
            S-->>B: Checked result or fallback
        end
    end
```

Bind approval to the selection the visitor actually saw. A changed topic invalidates the old preview.
A stale screen must never authorize a different request. The service checks the received values independently.
Where the public catalogue and service editions differ, keep the local path usable and require a fresh review.

## 3. Local state and the limits of clearing

The reference browser keeps an active conversation in memory. Switching to a source can preserve a draft.
The sentence view exposes only selected wording and a return control. It must hide the draft, question and citations
without destroying the original answer. Closing the view restores reading position and focus.

The reviewed candidate warns after 14 minutes of inactivity and clears after one more minute unless the reader
continues. A suspended tab must recheck time when visible. Source searches clear when leaving the source view or
on expiry. Clearing must invalidate resumable history entries and discard late replies, even after pressing Forward.
It cannot undo a previous transmission, erase browser navigation history or withdraw counts already received.

## 4. Counts, reports and private access

Operational counts, optional usage measurements and visitor-initiated reports have distinct purposes.
Explain these separately. Keep the optional choice off initially. A report requires a deliberate submission.
A failed report should be visible to its sender. A failed background counter must leave the answer usable.

**Target metrics.** Every explicit question and each confirmed optional Send increments a local start counter
before validation. A separate count captures the first observed result, including cancellation, timeout or
interruption. An abrupt exit can leave the outcome unknown. Emit no request for an individual local observation.
Batch only allowed totals separately from question handling. Exclude text, topics, identifiers, timestamps and URLs.
Keep monitoring private and separate by site. The [telemetry contract](../examples/GeeAgentTelemetry.md)
explains which counts belong in each calculation.

Protected access belongs to a separate service boundary. Never populate public catalogues, model prompts,
documentation, traces or test fixtures with record contents. A client-side role choice grants no access.
Validate the current permission for each resource on each protected operation. Denial must return no record content.

## 5. Verify the boundary

Create a unique fictional marker. Type it into search and chat. Exercise Back, Forward, cancel, expiry and optional
submission in a controlled fixture. Inspect request bodies, headers, storage, diagnostic output and error paths
for the marker. Compare the complete outbound field set to the approved schema. Check that no duplicate request
follows a double click. Keep only the verdict and synthetic case reference in public evidence.

If a check fails, stop promotion, isolate the relevant data path and investigate privately.
Retest the same case after correction, including the delayed completion of an earlier request.
