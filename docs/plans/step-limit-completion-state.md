# Step-limit completion state

## Summary

The workflow has a safety cap on agent-loop steps, but exhaustion currently ends through the normal stream-finish path. Users need an explicit stopped-at-limit state and recovery instruction when the controller terminates a run.

## Evidence

- The loop records that the step cap was exhausted and breaks.
- Finalization clears the active stream and sends the normal finish path before assigning the failed workflow status.
- No assistant part or data state tells the user why the run stopped or what should happen next.

## Changes to Make

1. Add a distinct stopped-at-step-limit data or text part before finalization.
2. Persist the partial assistant state with the stop reason and next-action guidance.
3. Avoid post-finish automation when the stop reason is the safety cap.
4. Add workflow tests for max-step exhaustion and user-visible recovery state.

## Verification

Run the workflow tests after implementation and assert that max-step exhaustion does not look like a normal completed assistant turn.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Step-limit exhaustion is visible to the user.
- [ ] Recovery context is durable after refresh.
- [ ] The normal completion path does not hide the safety stop.
