# Surface step-limit recovery

## Summary

**Context:** The chat workflow caps the number of agent steps to prevent runaway turns.

**Problem:** When the cap is exhausted, the workflow records an internal failed status but persists the current assistant message and closes the user stream like a normal finish.

**Impact:** A long or looping coding task can stop incomplete without telling the user why it stopped or how to recover.

**Recommendation:** Add an explicit incomplete-run assistant part and recovery path when the step cap is reached.

## Evidence

- The loop sets the exhausted flag after a tool-call finish at the cap.
- The workflow persists the assistant message and sends a normal stream finish before assigning failed workflow status.
- Existing tests assert the internal failed status but do not assert a user-visible incomplete-run message.

## Recommended Plan

1. When the step cap is reached, append a clear assistant text/data part that says the run stopped because it hit the step limit.
2. Include a safe next action, such as asking the user to resume, narrow scope, or inspect current changes.
3. Ensure post-finish automation does not run for step-exhausted turns.
4. Add tests for persisted chat history and streamed output on step-limit exhaustion.

## Acceptance Criteria

- [ ] Step-exhausted turns show a clear incomplete-run message in chat.
- [ ] Users get an actionable recovery path.
- [ ] Internal failed workflow status and user-visible state agree.
- [ ] The issue is linked to this PR.
