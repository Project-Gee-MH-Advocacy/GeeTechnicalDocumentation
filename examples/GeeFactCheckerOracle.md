# GeeFactCheckerOracle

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

**Java 21 library** · [Verification code](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/9de66e64019b55f0242ba4758d945abeb89b0c93/src/main/java/com/projectgee/oracle/FactCheckerOracle.java) · [Executable cases](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/9de66e64019b55f0242ba4758d945abeb89b0c93/src/test/java/com/projectgee/oracle/OracleTest.java)

The checker compares a draft with an independent audit and the exact passages in a trusted catalogue edition.
One unsupported claim withholds the entire draft. The caller keeps local guidance available.

Run `bash scripts/test.sh` from the [package root](https://github.com/Project-Gee-MH-Advocacy/GeeFactCheckerOracle/blob/9de66e64019b55f0242ba4758d945abeb89b0c93/README.md) with Bash and JDK 21.
Expect `GeeFactCheckerOracle checks passed.` The tests use fictional evidence and no model calls.

The verifier accepts up to 256 passages on its own. The orchestrator supplies at most 128 passages
from up to seven sources. Its caller must respect the narrower limit.

## 1. Check one claim

```mermaid
flowchart TD
    accTitle: Check a draft before display
    accDescr: The independent audit and trusted catalogue must agree on every claim and citation.
    A["Draft and audit"] --> B{"Safe and relevant?"}
    B -->|Yes| C{"Current edition?"}
    D["Reviewed passages"] --> C
    C -->|Yes| E["Match each claim to a passage"]
    E --> F{"All claims and citations supported?"}
    F -->|Yes| G["Return verified passage IDs"]
    B -->|No| H["Withhold the draft"]
    C -->|No| H
    F -->|No| H
```

The caller binds the draft to its [v2 audit](https://github.com/Project-Gee-MH-Advocacy/GeeLargeLanguageModelPrompts/blob/c56df867e69d6a2beaa5dff4291784d6e55ab4b2/evaluations/ask-gee.md)
and supplies the relevant conflicts. `FactCheckerOracle.verify` checks the original passage or a paraphrase
approved by the catalogue owner. Changed numbers and missing qualifications can still block an answer.
The [orchestrator](GeeAgentOrchestrator.md) must check cancellation and the deadline before returning a result.

**Evidence coverage** is the share of factual audit rows with support. One of two means 50% and a withheld draft.
Neutral requests do not count. When `totalClaims` is zero, coverage is unavailable even though `coveragePercent()`
returns zero. Coverage cannot tell a reader the probability that an answer is true. Use `accepted()` to decide
whether the draft can proceed.

## 2. Work through a fictional schedule

All examples concern the Blue Room in the fictional Sample Library. Times are local to the library.
The question concerns May 2030. The following invented records are the entire test collection.

- **Room schedule, edition 1.** The library published this edition on 1 March 2030. The Saturday row reads
  “Blue Room opens at 09:00 on Saturdays.”
- **Room schedule, edition 2.** Published on 20 April 2030, this edition replaces edition 1 from 1 May.
  The Saturday row reads “In May, the Blue Room opens at 10:00 on Saturdays by appointment only.”
- **Room bulletin.** A separate notice from the same library, dated 22 April 2030, says
  “In May, the Blue Room opens at 11:00 on Saturdays by appointment only.” It gives no replacement instruction.

Keep the publisher, title, edition, publication date, effective period, location within the source and exact passage
together. For a real review, include a retrievable source reference and the date checked.

### 2.1 Expected decisions

Start with the two schedules. Resolve the applicable edition before calling the checker. For the final case,
add the bulletin and declare the conflict in the catalogue. These are human review examples. An automated
fixture must also register any accepted paraphrase and its required qualifiers.

| Sample May claim                        | Decision and reason                               |
| ----------------------------------------- | ------------------------------------------------- |
| Saturday opening is 10:00 by appointment. | Supported by edition 2, Saturday row.             |
| Anyone can walk in at 10:00 on Saturdays. | Withhold. Edition 2 requires an appointment.      |
| Saturday opening is 09:00.                | Withhold. Edition 1 no longer governs May.        |
| The room closes at noon.                  | Withhold. Neither schedule states a closing time. |
| Saturday opening is 10:00 by appointment. | Withhold. The bulletin disagrees about the hour.  |

The later publication date alone cannot settle the disagreement. Both current passages still support the appointment
condition. If that fact is useful independently, check it as a separate claim and omit the unresolved hour.

## 3. Verify and escalate

Repeat the final case with the sources reversed. The result should remain unchanged. Remove the relevant passage
while retaining the source title. The title alone should never count as support.

For human review, present both passages and ask which schedule governs May. Record the authoritative clarification
and recheck the revised claim. If the conflict persists, state that the opening time could not be verified.

---

[← Packages](../README.md#packages) &nbsp;·&nbsp; [Telemetry →](GeeAgentTelemetry.md)
