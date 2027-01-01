# Change review

## 1. Outcome and scope

Who benefits, what changes for them and what must remain true? Link the requirement or decision.
Explain the main trade-off. Identify affected packages and anything intentionally deferred.

## 2. Evidence

Identify the tested revision, local commands, results and any skipped checks. GitHub Actions is disabled. Replace the example with actual results.
Use **Passed**, **Failed**, **Blocked** or **Not run** and explain any missing evidence.
Include a negative case for a behaviour change. Use synthetic data in public reviews.

- **Requirement** — Clear a pending response
  - **Check and environment** — Resolve after Clear, mock
  - **Expected result** — Discarded text stays gone
  - **Observed result** — Not run

Mark each item **Done**, **Pending** or **Not applicable**.

- I checked affected links and reproduced the changed examples.
- For layout changes, I recorded the GitHub viewport widths and checked reading order, text alternatives and clipping.
- I reviewed the diff for secrets, personal content, private service details and unintended files.

## 3. Risk and recovery

What could fail, how would someone notice and how can they recover? For runtime changes include performance,
compatibility, access and data consequences, a stop condition and post-recovery verification.
For documentation changes, name the affected instructions and how to correct or revert them.
Distinguish what the simulated tests prove from what you observed on GitHub or a running service.
