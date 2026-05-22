# Step-limit recovery message

## Summary

When the coding workflow reaches its step limit while the model still wants more tool calls, it records the run as failed after closing the stream. The recommended fix is to persist a clear incomplete-work message before the stream closes so the user knows the run stopped at the ceiling and can continue safely.

## Evidence

- The workflow sets an exhausted-step flag when the loop reaches the configured limit.
- The workflow persists the current assistant message, closes the stream, and records failed status without adding a user-visible recovery note.
- Existing tests cover the failed status but not a durable user-facing recovery message.

## Recommended implementation

1. Build a small helper that appends a text or data part explaining that the run stopped because the step limit was reached.
2. Include the safest next action, such as asking the user to continue or inspect current changes before proceeding.
3. Persist the augmented assistant message before clearing the active stream and closing.
4. Add a workflow test that forces a low step limit, asserts failed status, and asserts the persisted assistant message contains the recovery context.

## Acceptance criteria

- [ ] Step-limit exhaustion produces a durable chat message that says the work may be incomplete.
- [ ] The message gives a safe continuation path.
- [ ] Existing stream cleanup and failed-run recording still happen.
