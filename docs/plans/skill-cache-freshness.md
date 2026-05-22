# Skill Cache Freshness Plan

## Summary

**Context:** Open Agent discovers workspace skills and injects the available skill list into the model prompt so users can invoke slash-command workflows and the model can load relevant skills.

**Problem:** Skill metadata is cached by session and sandbox scope for four hours. The cache is returned before rediscovery and does not check whether skill directories were added or edited.

**Impact:** A user can install or update a skill, then ask the agent to use it, while the runtime still presents the old skill list and the skill tool cannot find the new or updated command.

**Recommendation:** Add an invalidation or freshness check tied to skill-directory changes, with a fallback rediscovery path when a requested skill is absent from cached metadata.

## Evidence

- [Runtime skill loading](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/apps/web/app/workflows/chat-sandbox-runtime.ts#L31-L51) returns cached skills before rediscovering directories.
- [Cache TTL](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/apps/web/lib/skills-cache.ts#L5-L6) keeps entries for four hours.
- [Cache reads](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/apps/web/lib/skills-cache.ts#L206-L231) validate payload shape but do not compare against skill directory state.

## What I Found

The cache key is stable for a session/sandbox scope. File changes inside the workspace do not necessarily change that scope, so the skill list can be stale even though the sandbox itself is current.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Rediscover skills on every chat turn. | Always fresh and simplest behaviorally. | Adds sandbox filesystem overhead to every turn. |
| B | Store a lightweight directory fingerprint with the cache and refresh when it changes. | Fresh enough while keeping caching useful. | Needs filesystem stat/list logic and tests for multiple skill directories. |
| C | Keep the cache but force rediscovery after skill installation and after a skill lookup misses. | Minimal overhead in normal turns. | Still stale after manual edits until a miss or explicit install flow. |

## Recommended Plan

1. Add a lightweight fingerprint for skill directories, such as directory entry names and `SKILL.md` mtimes, and store it alongside cached metadata.
2. In `loadSessionSkills`, recompute the fingerprint before returning cached metadata; refresh when it differs.
3. In the skill tool, consider a miss-triggered rediscovery path so a newly referenced slash command can recover even if the prompt list was stale.
4. Add tests covering added skill, edited frontmatter, deleted skill, and unchanged cache-hit behavior.

## Acceptance Criteria

- [ ] Newly added skills become available on the next relevant turn without waiting for the four-hour TTL.
- [ ] Edited skill frontmatter updates the prompt-visible metadata.
- [ ] Deleted or disabled skills stop appearing after refresh.
- [ ] Normal unchanged sessions still avoid unnecessary full rediscovery.
