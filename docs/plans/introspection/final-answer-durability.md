# Final answer durability

Related Introspection issue: I-5

## Problem

The workflow can clear the active stream and finish even if saving the final assistant answer failed. A user may see a streamed answer but lose it after refresh or continuation.

## Recommended change

Make final assistant persistence part of completion:

- have the persistence helper return or throw on final-answer save failure
- avoid clearing the active stream as completed until the final answer or a recoverable failure marker is durable
- preserve enough state for the user to retry without losing the streamed output context
- keep noncritical post-finish work separate from the required final-answer save

## Verification

Add a workflow test that injects a final assistant save failure and asserts the run does not silently complete with an empty durable answer.
