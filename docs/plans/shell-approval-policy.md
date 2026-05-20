# Shell approval policy

## Summary

**Context:** The coding agent and its subagents use the shell tool for project commands, git inspection, and development servers.

**Problem:** The current approval check is a narrow denylist. It allows many state-changing or unknown commands to run without approval, and the read-only explorer subagent receives the same shell surface.

**Impact:** Prompt-only read-only guidance becomes the main control when an explorer or main-agent turn emits a mutating shell command.

**Recommendation:** Move shell execution to a role-aware policy that defaults to a small allowlist for read-only roles and explicitly gates mutating or unknown commands.

## Evidence

- `packages/agent/tools/bash.ts` only requires approval for specific dangerous and sensitive-file patterns.
- `packages/agent/tools/tools.test.ts` currently asserts that package-manager commands, custom commands, and `git reset --hard` do not need approval.
- `packages/agent/subagents/explorer.ts` describes a read-only role but gives it the same shell tool.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a role-aware shell policy with read-only allowlists for explorer and broader gated execution for main/executor. | Strongest boundary and clear tests per role. | Requires plumbing role/policy into tool construction. |
| B | Keep one shell policy but default unknown and mutating command families to approval. | Smaller change and safer default. | Less precise than role-specific controls. |
| C | Remove shell from explorer and rely on grep/glob/read only. | Simple read-only guarantee. | Explorer loses legitimate read-only git and listing commands. |

## Recommended Plan

1. Add an explicit shell policy mode when constructing `bashTool`.
2. Give the explorer a read-only policy that allowlists commands like `ls`, `find`, `git status`, `git diff`, and `git log`.
3. Require approval for package-manager installs, destructive git operations, command chaining, redirects, and unknown command families.
4. Update tests to assert read-only explorer mutations and unknown commands request approval.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Read-only subagents cannot run state-changing shell commands without approval.
- [ ] Main-agent shell policy has explicit tests for unknown, mutating, and allowed project commands.
