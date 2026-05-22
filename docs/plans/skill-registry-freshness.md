# Skill registry freshness

## Summary

**Context:** Open Agent discovers project and global skills, injects skill metadata into the system prompt, and uses the skill tool to load a selected skill body at invocation time.

**Problem:** The chat runtime can reuse cached skill discovery for up to four hours using only session and sandbox scope, so slash-command availability, descriptions, and invocation options may not reflect current skill files.

**Impact:** After a user or agent adds, removes, renames, or changes skill frontmatter, the next agent run can make decisions from stale capability metadata until a manual refresh or cache expiry.

**Recommendation:** Refresh registry metadata when skill files or sandbox state change while keeping skill bodies loaded fresh at invocation time.

## Evidence

- Skill cache entries use a four-hour TTL and keys based on session plus sandbox name or snapshot.
- The chat runtime returns cached skill metadata before reading project/global skill directories.
- The skill invocation path reads the skill body fresh, so this plan targets registry freshness only.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a lightweight fingerprint of skill directory entries to the cache key or cached payload. | Keeps cache useful and refreshes when files change. | Requires sandbox file metadata reads before each agent run. |
| B | Refresh skill discovery on each chat run and keep only short-lived in-memory caching for UI suggestions. | Simple correctness model. | More sandbox filesystem work on every turn. |
| C | Invalidate cache when known skill installation or session skill changes occur. | Cheap for app-driven updates. | Misses manual repo changes inside the sandbox. |

## Recommended Plan

1. Keep skill body reads fresh at invocation time.
2. Add registry freshness for chat runtime, preferably by hashing or timestamping discovered skill file paths/frontmatter.
3. Use the manual refresh endpoint as an explicit override, not the only freshness path.
4. Add tests for added, removed, renamed, and frontmatter-changed skills within the same session/sandbox scope.

## Acceptance Criteria

- [ ] Newly added skills become available to the next agent run without waiting for the four-hour TTL.
- [ ] Removed or renamed skills do not remain advertised in the system prompt.
- [ ] Frontmatter option changes are reflected before invocation.
- [ ] Issue I-5 is linked to this PR.
