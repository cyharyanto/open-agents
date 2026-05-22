# Active stream stale cleanup

## Summary

**Context:** Open Agent stores the currently running workflow ID on each chat so browser reconnects and duplicate-submission guards can find the active response.

**Problem:** Some stale-cleanup paths clear `activeStreamId` after observing an old terminal or missing workflow, but they do not verify that the chat row still points at the same workflow ID.

**Impact:** A late reconnect or message-delete request for an old run can clear ownership for a newer running response, leaving the browser unable to reconnect to active work.

**Recommendation:** Treat every stale-clear as a compare-and-set operation against the observed workflow ID.

## Evidence

- The chat stream reconnect route clears stale workflow IDs with an unconditional update.
- The message-delete route does the same after allowing deletes to proceed when a stored workflow is terminal or missing.
- Adjacent start, stop, and workflow-finish paths already use compare-and-set, so the intended invariant is clear.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Replace the unconditional clears in reconnect and delete routes with the existing compare-and-set helper. | Small, consistent with existing ownership model. | Each route still owns its own stale-cleanup logic. |
| B | Extract a shared `clearStaleActiveStream(chatId, observedRunId)` helper. | Reduces future drift and centralizes logging. | Slightly more refactor. |

## Recommended Plan

1. Use compare-and-set for stale cleanup in reconnect and message-delete routes.
2. Prefer a small helper if it keeps both routes consistent without hiding route-specific behavior.
3. Add tests where the route observes an old run ID but the row changes before cleanup; cleanup must not clear the newer ID.
4. Keep terminal/not-found stale cleanup behavior for the original observed run.

## Acceptance Criteria

- [ ] Reconnect cleanup cannot clear a newer active stream.
- [ ] Message-delete cleanup cannot clear a newer active stream.
- [ ] Existing terminal/not-found cleanup still works for the observed stale run.
- [ ] Issue I-3 is linked to this PR.
