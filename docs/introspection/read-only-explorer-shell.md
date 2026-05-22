# Read-only explorer can still run mutating shell commands

## Summary

**Context:** The explorer subagent is intended for read-only codebase exploration and returns findings to the parent agent.

**Problem:** The explorer prompt forbids mutation, but the subagent still receives the generic shell tool whose approval policy allows many state-changing commands.

**Impact:** A delegated exploration task can change dependencies, git state, or files and leave contaminated workspace state for the parent agent or later publishing automation.

**Recommendation:** Enforce read-only capability in tool wiring instead of relying on the explorer prompt.

## Evidence

- `packages/agent/subagents/explorer.ts` says the role is read-only but wires `bashTool()`.
- `packages/agent/tools/bash.ts` only requests approval for a narrow dangerous/sensitive pattern list.
- Existing tests show commands such as package installs and git reset-style commands are not classified as requiring approval by the generic guard.

## Recommended Plan

1. Introduce a read-only shell variant for explorer with an allowlist for inspection commands such as `ls`, `find` without mutating predicates, `git status`, `git diff`, `git log`, and package-manager read-only metadata commands if needed.
2. Reject redirection, shell chaining, package install/update commands, git mutation commands, file creation/deletion/move/copy commands, and detached processes before execution.
3. Wire explorer to the read-only shell variant while leaving executor/design on the existing write-capable shell.
4. Add tests proving explorer shell rejects representative mutating commands and still permits useful read-only inspection.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Explorer cannot execute mutating shell commands even if the model asks.
- [ ] Explorer retains enough read-only inspection capability for code exploration.
- [ ] Executor/design behavior is unchanged except for shared helper reuse if any.
