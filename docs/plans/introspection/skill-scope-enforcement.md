# Skill scope enforcement

## Summary

**Context:** Skills can declare execution metadata such as allowed tools, context, and agent type.

**Problem:** Invocation currently loads the skill body into the main agent conversation without changing the active tool set or execution context.

**Impact:** A skill that appears read-only or specialized can still use the main agent's full write, shell, task, web, and question surface.

**Recommendation:** Enforce supported scope fields at invocation time, or stop accepting fields that are not honored so the contract is not misleading.

## Evidence

- `packages/agent/skills/types.ts` parses `allowed-tools`, `context`, and `agent` into skill options.
- `packages/agent/tools/skill.ts` checks only missing and disabled skills, then returns skill text to the main conversation.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Run scoped skills through a dedicated skill execution path that filters tools and applies agent/context metadata. | Matches the frontmatter contract and supports safer skills. | Larger runtime change and needs UI/runtime decisions for paused skill tool calls. |
| B | Keep text-injection skills but reject or ignore unsupported scope fields during discovery with clear warnings. | Smaller change and avoids false safety claims. | Does not provide scoped skill execution yet. |

## Recommended Plan

1. Decide which scope fields are supported now: at minimum `allowed-tools`; defer `context` and `agent` only if the product does not need forked skill execution yet.
2. Add a deterministic tool-filtering layer for invoked skills, or reject unsupported declarations during discovery and in skill metadata returned to the model.
3. Add tests for a skill declaring a read-only tool set and verify write/bash/task tools are unavailable or the skill is rejected with a clear message.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Runtime behavior either enforces declared tool scopes or refuses unsupported scope declarations.
- [ ] Tests cover supported and unsupported skill-scope metadata.
