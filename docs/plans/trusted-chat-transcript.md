# Trusted chat transcript plan

## Summary

**Context:** Chat turns currently send AI SDK UI messages from the browser to the chat API, which starts the durable workflow with that same message array.

**Problem:** The server authenticates the user and session, but it does not rebuild the model-visible transcript from trusted chat storage before conversion. A raw caller can include assistant or tool-result messages in the request body and make them part of the next model context.

**Impact:** Attacker-authored prior assistant/tool context can be presented to the model as trusted conversation state instead of as the current untrusted user request.

**Recommendation:** Reconstruct the transcript server-side and accept only narrowly validated client deltas.

## Evidence

- [Linked issue](/issues/6)
- [Request parsing](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/apps/web/app/api/chat/_lib/request.ts#L30-L35)
- [Workflow start](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/apps/web/app/api/chat/route.ts#L136-L145)
- [Message conversion](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/apps/web/app/workflows/chat.ts#L113-L140)

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Route accepts only the new user message plus specific tool-interaction deltas, then loads prior messages from DB for workflow input. | Strongest trust boundary; clear audit path. | More route/workflow plumbing. |
| B | Keep client transcript but validate every role/part against DB and reject unknown assistant/tool state. | Smaller shape change. | Harder to prove complete; still trusts more client structure. |

## Recommended Plan

1. Define a runtime schema for chat POST input that accepts session/chat IDs plus either a new user message or approved tool-interaction response.
2. Load persisted chat history after ownership checks and construct the model-visible transcript on the server.
3. Validate tool-interaction continuations against a persisted pending assistant/tool call before accepting client-provided results.
4. Reject unexpected client roles, unknown message IDs, and assistant/tool parts that do not match server state.
5. Add route/workflow tests for forged assistant messages, forged tool results, replayed message IDs, and valid tool-interaction continuation.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Raw assistant/system/tool-result messages in the request body are rejected or ignored unless they match server-trusted pending state.
- [ ] Model context is derived from persisted chat history plus a validated new delta.
- [ ] Tests cover both malicious forged transcripts and expected client continuation flows.
