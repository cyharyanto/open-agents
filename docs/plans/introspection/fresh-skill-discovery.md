# Fresh skill discovery

## Summary

**Context:** Chat runtime discovers project and global skills from the active sandbox and includes them in the agent prompt.

**Problem:** Discovery returns cached metadata for up to four hours using only session and sandbox identity as the cache key.

**Impact:** Skills installed, removed, or edited during an active session can remain invisible or stale in later turns, including slash-command turns.

**Recommendation:** Version or invalidate the cache from the skill directories themselves before building the prompt.

## Evidence

- `apps/web/lib/skills-cache.ts` sets the shared skill cache TTL to four hours.
- `apps/web/app/workflows/chat-sandbox-runtime.ts` returns cached skills before scanning sandbox skill directories.
- The system prompt tells the model it can install skills with `npx skills`, making same-session skill changes part of the intended workflow.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Build the cache key from a cheap fingerprint of skill directory mtimes and discovered skill files. | Keeps caching while refreshing after edits. | Requires an extra sandbox stat/list pass per turn. |
| B | Use a short TTL and bypass cache when the latest turn references slash commands or skill installation. | Smaller change. | Still leaves stale behavior outside detected turns. |
| C | Remove cross-turn skill caching for active sandboxes. | Simplest correctness story. | More sandbox I/O on every turn. |

## Recommended Plan

1. Add a lightweight skill directory fingerprint from project and global skill directories.
2. Include that fingerprint in the cache key or store it with the cached payload and invalidate on mismatch.
3. Add tests for adding, editing, and removing a skill within the same session and confirming the next runtime resolution sees the change.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] New or changed skills are reflected on the next relevant turn without waiting for the TTL.
- [ ] Existing cache behavior remains safe when Redis is unavailable.
