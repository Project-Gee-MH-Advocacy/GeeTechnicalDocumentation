# GeeHorizontalPromptAndRouting

**Draft package README · Proposed public contract**

This package would define common interaction patterns for Gee. A request to simplify an explanation should
keep the current subject, whether the reader started in a guide or chose a question in Ask Gee.
The design below describes expected behaviour for future consumers.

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
- **Optional preview.** Let the reader review and change the general question before deciding whether to send it.
- **Fallback.** Explain what remains unclear and offer a safe starting point. Keep urgent support visible when needed.

The website owns presentation, keyboard focus and cancellation. Only an explicit send authorises the approved
general choices to leave the browser for an answer. The private application validates those choices before
GeeAgentOrchestrator coordinates evidence retrieval, generation and checking.

Prompts for contributors belong in GeeLargeLanguageModelPrompts. They guide engineering work and have no role
in deciding what a visitor sees.

## 3. Protect context and verify changes

Keep original wording on the device. Exclude it from links, persistent storage and measurement.
A new subject replaces the earlier one. Clearing or expiring the session removes its context.
If the current intent is uncertain, offer clarification instead of silently reusing a previous choice.

Test with fictional topics and a simulated answer service. Check visible text, focus and outgoing answer requests.

1. Choose opening hours, then request simpler wording. Expect the same subject and source.
2. Switch to reservation instructions. A follow-up should now refer to the reservation process.
3. Cancel a preview. Expect zero answer requests and focus back on the initiating control.
4. Cancel after sending and start another task. A late reply must leave the new task untouched.
   Cancellation cannot recall a request already sent.
