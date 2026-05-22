# Step-limit recovery state

Related Introspection issue: I-4

## Problem

When the chat workflow exhausts its maximum step budget, it records the run as failed internally but closes the user stream through the normal finish path. The user does not receive a durable explanation or recovery prompt.

## Recommended change

Treat step-limit exhaustion as a terminal assistant state:

- append a short assistant message or data part before closing the stream
- persist that terminal state with the assistant response
- include retry or resume guidance that reflects the partial state
- keep usage/run status marked as failed for internal accounting

## Verification

Add a workflow test that forces max-step exhaustion and asserts the persisted assistant message and streamed chunks include the terminal recovery state before the stream closes.
