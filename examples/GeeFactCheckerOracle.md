# GeeFactCheckerOracle

**Draft package README · Target public contract**

GeeFactCheckerOracle would help a contributor decide whether a proposed factual statement is supported by a cited
passage. A source can mention the right subject and still fail to support the claim. The public repository starts empty.
This example describes intended behaviour using a fictional room schedule.

## 1. Check one claim

```mermaid
sequenceDiagram
    accTitle: Reviewing a claim against dated evidence
    accDescr: The reviewer compares a claim with applicable passages and withholds unsupported wording for review.
    actor Author
    participant Check as Evidence check
    actor Reviewer
    Author->>Check: Propose a claim and its sources
    Check->>Check: Compare scope, dates and conditions
    alt Every material detail is supported
        Check-->>Author: Return the claim and exact support
    else Evidence is incomplete or contradictory
        Check-->>Author: Withhold the claim and explain the gap
        Author->>Reviewer: Request clarification with relevant passages
        Reviewer-->>Author: Return evidence or leave the issue unresolved
    end
```

An author supplies one testable claim, its intended scope and candidate evidence. The result should identify the
decision, the exact supporting or conflicting passages and any conditions that change the meaning. A withheld claim
stays out of the answer. A replacement statement requires its own check.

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

Start with the two schedules. Add the bulletin only for the final case.

| Proposed May claim                        | Decision and reason                               |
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
