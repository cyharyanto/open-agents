# Shell workspace and read-only boundaries

## Summary

**Context:** The shell tool is the broadest action surface in the coding agent, and explorer delegation is presented as read-only.

**Problem:** Shell execution accepts absolute working directories and relative paths that can resolve outside the workspace. The explorer subagent receives the same shell tool as write-capable agents, so its read-only behavior depends on instructions rather than a runtime boundary.

**Impact:** A model can run commands outside the repository or mutate files from a supposedly read-only exploration path.

**Recommendation:** Enforce workspace containment on shell working directories and split explorer onto a constrained read-only shell surface.

## Evidence

- `packages/agent/tools/bash.ts` describes `cwd` as workspace-relative but accepts absolute paths and unconstrained relative resolution at execution time.
- `packages/agent/subagents/explorer.ts` says the explorer is read-only while still wiring the same shell tool used by write-capable agents.
- Existing shell approval tests allow commands such as package installs and hard resets without approval, so prompt text is currently the main guard for explorer read-only behavior.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject absolute cwd values and require resolved cwd containment inside the workspace. | Directly fixes workspace escape for all shell calls. | Does not by itself make explorer read-only. |
| B | Add a read-only shell variant for explorer with an allowlist of inspection commands. | Makes role boundary deterministic. | Requires maintaining a safe command catalog. |
| C | Remove shell from explorer and rely on read/grep/glob only. | Strongest read-only boundary. | Loses useful read-only git and filesystem inspection commands. |

## Recommended Plan

1. Enforce workspace containment for foreground and detached shell working directories before execution.
2. Add a read-only shell variant or command allowlist for explorer tasks; start with `ls`, `find` without mutating flags, `git status`, `git log`, and `git diff`.
3. Add tests for absolute cwd rejection, `..` cwd rejection, detached execution containment, and explorer rejecting representative mutating commands.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Shell commands cannot run with a cwd outside the workspace.
- [ ] Explorer cannot execute file- or git-mutating shell commands.
- [ ] Write-capable agents retain the shell functionality needed for normal coding tasks.
