# Scoped shell working directory

## Summary

The shell tool should only execute from the sandbox workspace unless a user-visible approval path explicitly allows a broader directory. Today the tool accepts absolute cwd values and does not include the resolved cwd in its approval decision.

## Evidence

- The input description asks for workspace-relative cwd values.
- Runtime resolution passes absolute cwd values through directly.
- Approval checks only the command string, so a safe-looking command outside the workspace can run without additional gating.

## Changes to Make

1. Resolve `cwd` with the same workspace containment helper used by file tools.
2. Reject absolute or traversal cwd values outside the workspace, or return an approval request before execution.
3. Apply the same check to detached execution.
4. Add tests for workspace-relative cwd, `..` traversal, and absolute cwd values.

## Verification

Run the agent tool tests after implementation and add negative cases proving out-of-workspace cwd values do not silently execute.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Shell cwd cannot leave the workspace without an explicit gate.
- [ ] Tests cover normal, traversal, and absolute cwd inputs.
