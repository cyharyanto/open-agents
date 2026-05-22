# Stopping a run can overwrite the latest assistant snapshot

## Summary

**Context:** When a user stops a long-running run, the chat should preserve the newest assistant progress the user already saw so they can resume or audit reliably.

**Problem:** The stop route saves a client-side snapshot with insert-only semantics, but the aborted workflow can later upsert an older assistant message over the same row.

**Impact:** The saved chat can lose visible text or tool progress after cancellation, making the next turn start from stale state.

**Recommendation:** Make assistant-message persistence monotonic across stop snapshots and workflow abort cleanup.

## Evidence

- `apps/web/app/api/chat/[chatId]/stop/route.ts` persists the client snapshot before cancelling the workflow.
- The snapshot path inserts only when the assistant message row does not exist.
- `apps/web/app/workflows/chat.ts` keeps the previous pending assistant response when the aborted step returns no response message.
- The workflow then calls assistant persistence, which upserts that stale message.

## What I Found

The stop route tries to preserve partial output, but the workflow does not know that a newer snapshot may already exist. Because the final workflow cleanup writes stale state unconditionally, the safety path can be undone.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | On abort without a response message, skip the assistant upsert when a snapshot may exist. | Small, direct fix. | Needs care not to lose completed previous steps. |
| B | Add version or part-count comparison before overwriting assistant messages. | Monotonic and reusable. | More schema/query work. |
| C | Merge the stored snapshot with workflow state during abort cleanup. | Preserves metadata and latest parts. | More complex merge semantics. |

## Recommended Plan

1. Add a persistence helper for abort cleanup that checks the existing assistant message before updating.
2. Prefer the stored snapshot when it has newer or richer parts than the workflow's pending state.
3. Preserve metadata such as model IDs and usage when safe.
4. Add a workflow test where stop inserts a newer snapshot and abort cleanup must not overwrite it.

## Acceptance Criteria

- [ ] Stopping a run cannot replace a newer client snapshot with an older workflow message.
- [ ] Resume uses the newest visible assistant parts after cancellation.
- [ ] Existing successful completion and post-finish persistence behavior remains unchanged.
