# Preserve stopped assistant snapshots

Related Introspection issue: I-2

## Problem

Stopping a streaming response saves the client-side assistant snapshot before cancellation, but the workflow abort path can later persist the pre-abort pending assistant message and overwrite that snapshot.

## Recommended change

- Add a regression test that simulates a stop snapshot already existing for the current assistant message before `runAgentWorkflow` handles an aborted step.
- Change the abort cleanup path so it does not upsert an older assistant message over a newer stopped snapshot. Two acceptable implementations:
  - skip final assistant persistence when `stepWasAborted` is true and no `responseMessage` was produced, or
  - fetch/merge the existing assistant row before persistence and keep the richer stopped snapshot.
- Keep sandbox state, active stream clearing, finish chunks, and workflow run status recording unchanged.

## Verification

- Run the focused chat workflow and stop-route tests.
- Confirm a stopped response remains visible after the workflow reaches its aborted terminal state.
