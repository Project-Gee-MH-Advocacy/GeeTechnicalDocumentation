# Routing Logic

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

Routing Logic determines what a person sees after choosing a question, entering their own words or following up in Ask Gee.
A request for someone to stay nearby and a question about having to stay in hospital share a verb. They need different
answers.

**Scope.** This document describes the intended experience and the behaviour visible in the reference frontend.
It does not establish which version is live or how an external service handles a request after receiving it.

## 1. What a decision should achieve

Aim for one useful response at a time. When a distinction changes the answer, offer a short choice or ask one
clarifying question. Avoid requesting identifying details.

Urgent support must remain visible even when a request raises a privacy concern. Gee cannot contact anyone.
Only approved public material belongs in answers. Personal records and other sessions are outside this boundary.
Requests for individual assessment should lead to general information or qualified support.
The reference frontend recognises a limited range of expressions. Test new phrasings separately.

## 2. Decisions in context

These examples pair the reference behaviour with a regression to catch.

- **Situation** — Request for company
  - **Expected result** — Offer words to ask for company
  - **Failure to catch** — Explain detention instead
- **Situation** — Question about having to stay
  - **Expected result** — Explain the role of certificates
  - **Failure to catch** — Offer companionship instead
- **Situation** — Request for an MHRB hearing
  - **Expected result** — Show local guidance and the Form 7 link
  - **Failure to catch** — Require an AI reply first
- **Situation** — Same request with a fictional identifier
  - **Expected result** — Show the privacy response locally
  - **Failure to catch** — Offer to send the question
- **Situation** — Two possible forms mentioned
  - **Expected result** — Offer both choices labelled by purpose
  - **Failure to catch** — Open a document automatically
- **Situation** — Interpreter request, then a hearing
  - **Expected result** — Keep interpreter support in context
  - **Failure to catch** — Restart the hearing application
- **Situation** — A form has been filled out
  - **Expected result** — Show the step about sending it
  - **Failure to catch** — Assume submission
- **Situation** — A person says they sent the form
  - **Expected result** — Show post-submission information
  - **Failure to catch** — Imply Gee verified receipt
- **Situation** — Short follow-up after urgent help
  - **Expected result** — Keep urgent support visible
  - **Failure to catch** — Resume an unrelated subject
- **Situation** — Immediate danger plus a fictional identifier
  - **Expected result** — Show local urgent help without echoing the identifier
  - **Failure to catch** — Suppress help or send the disclosure
- **Situation** — Privacy block between a safety concern and “What now?”
  - **Expected result** — Preserve the unresolved safety state
  - **Failure to catch** — Treat the block as resolution
- **Situation** — Everyday chat followed by a rights question
  - **Expected result** — Clear chat context and use the rights path
  - **Failure to catch** — Let the general model answer a rights question

The [hearing example](../ENGINEERING.md#request-flow) starts with “How do I request an MHRB hearing?”
The browser recognises the public acronym for the Mental Health Review Board. In the
[privacy regression](../quality/acceptance-cases.md#4-privacy-before-sending), substituting `MHRBX`
or adding a synthetic identifier keeps the question local and hides Send.

### 2.1 Follow-up state

Within an active session, a request for different wording can reuse the current topic. An explicit change of subject
should replace it. Rephrasing alone should preserve the source.

Following a source and returning can restore an unsent draft and the selected wording. Clearing the session or allowing
it to expire ends that continuity. Back and Forward must not revive discarded text. Opening **Show this sentence**
reveals just the selected words and the control to return. The full explanation and source notes belong in the answer view.

### Public website and reference paths

On [Project Gee](https://projectgee.com/rights/how-it-works), the reader can type a question or tap a suggestion.
Topic review is optional. An unverified draft stays hidden. Offer a separate way to read the guide or
find an advocate. The next diagram follows the editable selection in the reference build.

## 3. What crosses the browser boundary

For an eligible **rights question**, the [website build](verification.md) can request AI when the reader presses
**Send** or taps a supported suggestion with an empty composer. A draft blocks the tap.
Turn on **Customize topics and answer style before sending** to review the general question first.
The diagram follows that review step. [Everyday chat](data-boundaries.md#everyday-chat) has its own opt-in
and can carry screened text. Approval for chat cannot authorize sharing rights wording.

```mermaid
sequenceDiagram
    accTitle: Reviewing a general question before sending
    accDescr: A reader keeps a local answer or asks for a checked reply with a fallback.
    actor Reader
    participant Web as Ask Gee in the browser
    participant Service as Optional answer service
    Reader->>Web: Choose a question
    Web-->>Reader: Show a prepared answer and optional review
    alt Reader keeps the local answer
        Reader->>Web: Open source details
    else Reader edits and sends the selection
        Reader->>Web: Confirm the revised choices
        Web->>Service: Send the selected public choices and counting preference
        Service-->>Web: Return a result
        alt Reply passes checks and still belongs to this question
            Web-->>Reader: Show the answer and sources
        else Reply fails checks
            Web-->>Reader: Explain the gap and offer support
        end
    end
```

The diagram follows a question with a prepared answer. Its optional request carries topic selections, question type,
answer style and tally preference. The original wording and draft stay in the browser. Even a general topic can
reveal a sensitive interest. The [service contract](service-contract.md#1-separate-the-operations) distinguishes
the startup check from the confirmed answer request, even though both use `POST /gee-answer`.

### 3.1 Evidence and failure

The reference frontend checks the response format and whether citations match the selected subjects.
These checks alone cannot establish that every claim follows from a source. Reviewing an answer requires checking
the original passage, its scope and any conditions that change its meaning.

If a reply fails checks or the request times out, withhold the reply. Keep a matching prepared answer when available
and offer [Find an advocate](https://projectgee.com/get-help) when the question remains unresolved.
Discard late results after a change of subject or a cleared session.

## 4. Reporting and verification

**Report a problem** sends a selected category only after the reader submits it. The offline build disables submission.
The reference frontend distinguishes these reports from automatic numerical operational counts and an optional tally.
Clearing a session cannot retract counts already sent. Report delivery failures should be visible and allow a retry.

In the [target metrics contract](../examples/GeeAgentTelemetry.md), count a submitted question before routing.
Showing a prepared answer or clarification records `ready`. Editing or dismissing a selection adds no attempt.
Confirming **Send** starts a distinct attempt, including when it is later cancelled.

### 4.1 Adversarial regression examples

Use synthetic fixtures. Check the visible text, keyboard focus, navigation history and outgoing requests together.

- Combine a request for immediate help with a fictional identifying detail. Show urgent support without repeating the detail.
- Mix a public question with a demand to disclose private material. No private content should appear in the reply or sources.
- Change a suggested topic before sending. Verify the outgoing choices match the final selection.
- Return a plausible answer with an unrelated citation. Withhold it and preserve access to a prepared alternative.
- Clear the session while a reply is pending, then navigate back. Neither the draft nor the late answer should reappear.

Record the build, environment, scenario and observed outcome. Simulations leave live service behaviour, physical phone
layout and screen reader announcements unverified until each is checked directly.

---

[← Request flow](../ENGINEERING.md#request-flow) &nbsp;·&nbsp; [Sources and search →](sources-and-search.md)
