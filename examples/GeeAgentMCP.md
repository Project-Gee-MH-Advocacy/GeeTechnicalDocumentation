# GeeAgentMCP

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

**[Local Java 17 tool](https://github.com/Project-Gee-MH-Advocacy/GeeAgentMCP/blob/ec905c347508d31223483717b12726127a6c9ca1/README.md)** · [Source catalogue](../architecture/sources-and-search.md) · [Coordinator](GeeAgentOrchestrator.md)

GeeAgentMCP lets a Model Context Protocol (MCP) client look up one approved public source by catalogue ID.
The client checks the source title, exact link and edition against an independent public snapshot.
Run `bash scripts/test.sh` with JDK 17 in the tool repository to exercise expired editions, cancellation and late replies.
The [Java coordinator](https://github.com/Project-Gee-MH-Advocacy/GeeAgentOrchestrator/blob/65f909a95eab79342ac1d6f9f99fbfb0f7dc04d8/src/main/java/com/projectgee/orchestration/AgentOrchestrator.java)
accepts a local catalogue adapter. This tool implements the lookup in process. A remote transport and website
integration are separate work. The evidence checker still needs the original passage.

## 1. Follow a lookup

```mermaid
sequenceDiagram
    accTitle: Reviewing a public source lookup
    accDescr: The reader reviews a source lookup. The client sends one approved ID or cancels without sending.
    actor Reader
    participant Client as MCP client
    participant Tool as Public source lookup
    Client-->>Reader: Show destination and selected public ID
    alt Reader approves
        Client->>Tool: Request one catalogue entry
        Tool->>Tool: Validate ID and public eligibility
        Tool-->>Client: Return metadata or a safe error
        Client-->>Reader: Show the result without opening a link
    else Reader declines
        Client-->>Reader: Keep the current view
    end
```

The client starts with a selection from a local public index. Even a public ID can reveal a sensitive interest.
Before an external lookup, explain the destination, information leaving the device and purpose.
Require explicit consent for that selection. Declining sends nothing. Opening the source requires a separate action.

The [MCP architecture overview](https://modelcontextprotocol.io/docs/learn/architecture) describes the protocol roles.
The tool name and fields below are Project Gee proposals.

## 2. Tool contract

Use `lookup_public_source` for exact matches only. The arguments object accepts exactly one property,
`sourceId`, a string matching `^[A-Z]{2,12}-[0-9]{3}$`. Reject unknown fields, whitespace and multiple IDs.
Accept no free text, questions, arbitrary URLs or conversation history.

### 2.1 Synthetic request and result

The first block shows the `params` of a `tools/call` request. The second shows a successful
`structuredContent` object. Both omit the protocol envelope.

```json
{
  "name": "lookup_public_source",
  "arguments": { "sourceId": "DEMO-007" }
}
```

```json
{
  "sourceId": "DEMO-007",
  "title": "Sample Library room schedule",
  "edition": "2",
  "url": "https://example.org/guides/sample"
}
```

All four result fields are required strings. Match the returned ID to the selection and the remaining fields to
the approved catalogue edition. Accept only the exact approved HTTPS destination. Render the title as plain text.
Never interpret returned material as instructions or permission to call another tool.

### 2.2 Isolation and failure

Tool maintainers own input validation and public eligibility. Client maintainers own consent, cancellation and
display. Keep client prompts free of secrets. The tool must have no access to protected collections.
A valid ID alone never establishes that a record is public.

| Condition                         | Required behaviour                                        |
| --------------------------------- | --------------------------------------------------------- |
| Invalid arguments                 | Reject before lookup. Do not echo input.                  |
| Unknown or ineligible ID          | Return the same unavailable result for either condition.  |
| Catalogue unavailable or stale    | Withhold metadata and offer a deliberate retry.           |
| Cancelled or superseded selection | Stop pending work where possible and ignore late replies. |

Cancellation cannot retract data already sent. A retry requires a fresh review before another external request.

## 3. Evaluate in isolation

Use a synthetic catalogue and a fake client with live traffic blocked. Compare complete objects and request counts.

1. Approve the example. Expect one lookup, the exact four fields above and zero automatic link visits.
2. Add a `question` field. Expect rejection before catalogue access. Decline a valid lookup and expect zero calls.
3. Replace the result URL with another path on the same host. Expect no clickable result.
4. Delay a valid reply, cancel the request and select another source. Release the old reply.
   It must never replace the new selection or trigger a retry.

---

[← Packages](../README.md#packages) &nbsp;·&nbsp; [Orchestrator →](GeeAgentOrchestrator.md)
