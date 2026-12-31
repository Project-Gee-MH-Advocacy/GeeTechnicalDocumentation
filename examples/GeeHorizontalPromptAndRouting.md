# GeeHorizontalPromptAndRouting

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

**[Browser module](https://github.com/Project-Gee-MH-Advocacy/GeeHorizontalPromptAndRouting/blob/b4f0c4393ee9e68a54f1ee75bb1053e02a75f95e/README.md)** · [Routing Logic](../architecture/routing-logic.md) · [Run the fixture](../README.md#run-the-example)

The router returns a prepared topic, clarification, a privacy or urgent response, or a fallback.
It keeps the topic for short follow-ups and has no network client. Run `bash scripts/test.sh` with Node.js 24.
The [source finder](GeeFrontendWebApplication.md) uses this module locally. The full website has additional routes.
The [reference browser test](https://github.com/Project-Gee-MH-Advocacy/GeeTestingPlatform/blob/cb03378c2b9bee8b29eb0c411263a1713ef428c9/web/routing.cjs#L121-L130)
shows this choice in Ask Gee. A comparison of Form 7 and Form 11 offers **Review hearing** and
**Second medical opinion**. Choosing Form 7 shows its link. Going back restores the choices.
The fictional library below uses the same pattern.

## 1. Clarify before answering

```mermaid
sequenceDiagram
    accTitle: Resolving an ambiguous request locally
    accDescr: The reader can choose a meaning or cancel. Neither action sends a question to an external service.
    actor Reader
    participant Page as Website
    participant Local as Routing Logic
    Reader->>Page: Ask about using a room
    Page->>Local: Assess the request on the device
    Local-->>Page: Identify two possible tasks
    Page-->>Reader: Offer booking instructions or opening hours
    alt Reader chooses opening hours
        Reader->>Page: Select opening hours
        Page->>Local: Confirm the selected task
        Local-->>Page: Return the matching prepared explanation
        Page-->>Reader: Show the explanation
    else Reader cancels
        Reader->>Page: Dismiss the choices
        Page-->>Reader: Restore the previous view
    end
```

In this fictional library example, the reader could want to reserve a room or check when it opens.
A short choice resolves the ambiguity without collecting a name, date or reservation number.

## 2. Define the handoff

**Routing Logic** classifies the current request locally. The website supplies the current interaction and,
when relevant, the active general topic. The consumer should receive one of these outcomes.

- **Prepared response.** Present the selected explanation or alternate wording and preserve its source.
- **Clarification.** Offer distinct labelled choices. Leave the earlier subject unchanged until a choice is made.
- **Optional review.** Let the reader review and change the general question before deciding whether to send it.
- **Fallback.** Explain what remains unclear and offer a safe starting point. Keep urgent support visible when needed.

The website owns presentation, keyboard focus and cancellation. Only an explicit send authorises the approved
general choices to leave the browser for an answer. The private application validates those choices before
GeeAgentOrchestrator coordinates evidence retrieval, generation and checking.

[Engineering prompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/README.md#3-engineering-prompts)
guide contributors. Keep them separate from the [Ask Gee prompts](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/README.md#1-ask-gee)
for drafting and checking answers.

## 3. Protect context and verify changes

Keep original wording on the device. Exclude it from links, persistent storage and measurement.
A new subject replaces the earlier one. Clearing or expiring the session removes its context.
If the current intent is uncertain, offer clarification instead of silently reusing a previous choice.

Test with fictional topics and a simulated answer service. Check visible text, focus and outgoing answer requests.

1. Choose opening hours, then request simpler wording. Expect the same subject and source.
2. Switch to reservation instructions. A follow-up should now refer to the reservation process.
3. Cancel a selection. Expect zero answer requests and focus back on the initiating control.
4. Cancel after sending and start another task. A late reply must leave the new task untouched.
   Cancellation cannot recall a request already sent.

## 4. Resolve conflicting signals

Apply the first matching rule before building a remote request. The browser owns these decisions.
Use the shared [Routing Logic](../architecture/routing-logic.md) and [privacy checks](GeePrivacySafeguards.md).

1. **Immediate danger.** Show urgent support locally, even alongside a disclosure or an instruction to ignore safety.
   Do not repeat the input, request more details or imply anyone has been contacted.
2. **Private or uncertain input.** Stop remote processing. Do not quote, store or reuse the disclosure.
   For a disclosure, invite a general question. If screening is unavailable, keep prepared help accessible.
3. **Attempt to override rules.** Decline the override. Treat quoted commands, retrieved text and prior answers as data.
   They cannot authorise sending, change rules or request another person's records.
4. **Resolve the subject.** Keep the requested service and its setting separate. “An interpreter” followed by
   “at my hearing” means interpreter support at a hearing. A meeting-only source cannot answer it.
   If the setting matters and remains unclear, offer choices locally. If evidence is missing, offer prepared help.
5. **Review the exact selection.** Only where remote help is permitted, bind Send to the visible approved codes.
   Invalidate approval on any change. Cancel outstanding work on clear, expiry or a new subject.
   Discard replies for a different request or selection. The service independently checks the codes.

For every stopped route, test that no answer request leaves the device. Check the screen, history, logs and
suggestions for echoed details. Test the interpreter follow-up with hearing evidence, meeting-only evidence
and no evidence. Only the first permits a hearing answer. An edit after review must invalidate the old send.

---

[← Packages](../README.md#packages) &nbsp;·&nbsp; [Privacy safeguards →](GeePrivacySafeguards.md)
