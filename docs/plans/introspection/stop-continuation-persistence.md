# Stop continuation persistence

## Summary

**Context:** Open Agent supports continuing from assistant tool interactions such as approval responses and structured user questions.

**Problem:** Those continuation turns reuse an existing assistant message ID. If the user stops after new assistant content streams, the stop route tries an insert-only snapshot and the aborted workflow falls back to the older assistant state.

**Impact:** The chat can resume without the newest assistant text or tool context the user already saw, making the next turn operate from stale conversation state.

**Recommendation:** Treat stop snapshots as guarded updates: newer client snapshots should update the existing assistant message only when they extend the same run/message safely, while stale snapshots must not overwrite fuller server output.

## Evidence

- [The chat route persists assistant tool-result messages](https://github.com/cyharyanto/open-agents/blob/main/apps/web/app/api/chat/_lib/persist-tool-results.ts#L28-L49) before starting continuation workflows.
- [The workflow reuses the latest assistant message ID](https://github.com/cyharyanto/open-agents/blob/main/apps/web/app/workflows/chat.ts#L605-L608) when the latest message is an assistant continuation.
- [The stop route inserts snapshots only if the assistant message does not already exist](https://github.com/cyharyanto/open-agents/blob/main/apps/web/app/api/chat/%5BchatId%5D/stop/route.ts#L81-L95).
- [Aborted steps return no replacement response message](https://github.com/cyharyanto/open-agents/blob/main/apps/web/app/workflows/chat.ts#L1231-L1246), so the workflow cannot persist the newly streamed partial response after cancellation.

## What I Found

The implementation has the right intent: avoid overwriting server-side content with stale client snapshots. The missing piece is a safe update path for the common continuation case where the client snapshot is the only durable source of content streamed after the latest approval or question result.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a scoped assistant-message update that checks chat ID, message ID, run ID or stream ownership, and monotonic part growth before replacing parts. | Directly fixes stopped continuation loss while preserving overwrite protection. | Requires careful message-version comparison. |
| B | Persist incremental assistant chunks from the workflow as they stream. | More durable for crashes and stops. | Higher write volume and more complex partial-message semantics. |
| C | Store stop snapshots separately and merge them on next resume. | Avoids direct overwrite risk. | Adds recovery complexity and another state surface. |

## Recommended Plan

1. Implement option A for stop snapshots: update an existing assistant message only when it belongs to the current chat and observed active run and the incoming snapshot contains the existing parts plus newer partial content.
2. Keep insert-only behavior for brand-new stopped assistant messages.
3. Add tests for: fresh stop inserts, continuation stop updates existing assistant state, stale snapshot does not overwrite a fuller message, and abort persistence does not regress.
4. Consider option B later if product expectations require crash-safe partial output without a client stop request.

## Acceptance Criteria

- [ ] The linked issue is referenced from the PR.
- [ ] Stopping after an approval or question continuation preserves the newest visible assistant content.
- [ ] Stale or shorter client snapshots cannot overwrite fuller server state.
- [ ] Route/workflow tests cover the guarded update behavior.
