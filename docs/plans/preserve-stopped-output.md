# Preserve stopped run output

## Summary

**Context:** The stop route tries to save the latest client-side assistant snapshot before cancelling the workflow so partial output is not lost.

**Problem:** The aborted workflow can later persist an empty pending assistant message with the same id, and the scoped upsert updates the existing row's parts.

**Impact:** A user can stop a long response after useful content streamed, then return to a chat history where the partial answer disappeared.

**Recommendation:** Make aborted-run persistence preserve the richer saved assistant message or skip empty overwrites.

## Evidence

- The stop route insert-only saves the client snapshot before cancelling.
- On abort, the workflow step returns no response message.
- The workflow persists the pending assistant response after the loop.
- The chat-message upsert updates same-id, same-chat, same-role parts, so a later empty message can replace the snapshot.

## Recommended Plan

1. Detect aborted runs with no new assistant parts and skip the final assistant-message overwrite.
2. If the workflow needs to record an aborted marker, append or merge it without deleting existing content.
3. Add a regression test where a stop request saves partial streamed content and the workflow abort path cannot overwrite it with an empty message.
4. Confirm normal completed runs still upsert the final server-authored message.

## Acceptance Criteria

- [ ] Stopping after partial content preserves the latest useful assistant snapshot.
- [ ] Empty aborted assistant messages do not overwrite richer existing chat history.
- [ ] Completed non-aborted runs keep normal assistant persistence behavior.
- [ ] The issue is linked to this PR.
