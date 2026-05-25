# Approval-gate destructive shell commands

## Summary

**Context:** The coding agent's bash tool is the escape hatch for project scripts, verification commands, and shell utilities that do not have dedicated tools.

**Problem:** The current approval policy only catches a narrow set of destructive patterns and env-file references. A hard repository reset is explicitly treated as not needing approval, even though it can discard work.

**Impact:** A mistaken or induced shell command can remove user or agent changes before the UI has a chance to ask for confirmation.

**Recommendation:** Expand the deterministic approval policy for high-risk shell commands while keeping normal read-only and verification commands fast.

## Evidence

- `packages/agent/tools/bash.ts` gates only selected destructive patterns and sensitive env-like paths.
- `packages/agent/tools/tools.test.ts` currently expects `commandNeedsApproval("git reset --hard HEAD~1")` to be false.
- The main prompt tells the model not to run destructive git commands without explicit user request, but that is not an application-layer control.

## Recommended Plan

1. Add approval patterns for destructive git commands, including `git reset --hard`, `git clean`, branch deletion, checkout/restore forms that discard changes, and forceful file moves/removals not already covered.
2. Add tests for allowed routine commands (`git status`, `git diff`, package test scripts) and approval-required destructive commands.
3. Keep the policy conservative and transparent: if a command can discard local work or alter repository history, require approval.
4. Review the command descriptions so the model understands why these commands are approval-bound rather than simply forbidden.

## Acceptance Criteria

- [ ] Destructive git commands require approval before execution.
- [ ] Routine read-only and verification commands still run without approval.
- [ ] Tests cover representative destructive git and filesystem commands.
- [ ] The issue is linked to this PR.
