# Change review

## 1. Outcome and scope

Who benefits, what changes for them and what must remain true? Link the requirement or decision.
Explain the main trade-off. Identify affected packages and anything intentionally deferred.

## 2. Evidence

Replace the example row. Include at least one negative case where behaviour changes.
Use only synthetic data in a public review.

| Requirement              | Check and environment     | Expected result           | Observed result |
| ------------------------ | ------------------------- | ------------------------- | --------------- |
| Clear a pending response | Resolve after Clear, mock | Discarded text stays gone | Not run         |

- [ ] I checked the rendered README, diagram, links and examples affected by this change.
- [ ] I reviewed the diff for secrets, personal content, private service details and unintended files.
- [ ] I identified missing checks and explained their impact.

## 3. Risk and recovery

What could fail, how would someone notice and how can they recover? For runtime changes include performance,
compatibility, access and data consequences, a stop condition and post-recovery verification.
For documentation changes name the affected instructions and how you verified them.
