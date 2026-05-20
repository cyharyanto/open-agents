# Durable completion state

## Summary

**Context:** The workflow streams assistant output, persists chat and sandbox state, then clears the active stream and finishes the client response.

**Problem:** Critical persistence helpers catch write failures and return, so finalization can continue even when durable state was not saved.

**Impact:** A user can see completed streamed work that disappears after refresh, or a resumed run can continue from stale chat or workspace state.

**Recommendation:** Treat final chat-message and sandbox-state writes as completion-critical: retry them, fail the run, or persist an explicit recoverable partial-completion state before clearing the active stream.

## Evidence

- User-message, assistant-message, tool-result, and sandbox-state persistence helpers catch and log errors.
- The workflow awaits those helpers before sending the normal finish path, but the helpers do not report failure to the caller.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Split best-effort helpers from completion-critical writes and let critical writes throw. | Simple correctness model. | Requires care to avoid stuck active streams on repeated DB failure. |
| B | Add bounded retries, then write a recoverable failed-completion state before clearing the stream. | Better user recovery path. | Slightly more state design. |
| C | Keep streaming success but add a follow-up warning when persistence fails. | Lower implementation cost. | Still risks stale resume unless paired with durable failure state. |

## Recommended Plan

1. Identify which writes are required before the workflow may report completion.
2. Make those writes return success/failure instead of swallowing errors.
3. Add bounded retry for transient failures.
4. On final failure, persist or stream an explicit recovery state and avoid presenting the run as normal completion.
5. Add tests for failed assistant-message and sandbox-state persistence.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Critical persistence failures cannot produce a normal successful finish.
- [ ] Users receive a clear recovery state when final persistence cannot be confirmed.
