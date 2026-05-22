# Workspace action boundaries

## Summary

**Context:** Open Agent runs shell and filesystem tools inside a sandboxed repository workspace.

**Problem:** The shell tool accepts absolute working directories without the same workspace-boundary check used by file tools, and new file writes can pass through a symlinked parent directory because only the final target path is realpathed.

**Impact:** A repo-controlled symlink or model-selected working directory can make a tool action operate outside the intended workspace boundary while appearing to be a normal sandbox-scoped action.

**Recommendation:** Enforce one shared workspace-boundary helper for command cwd and file targets, and resolve parent directories before creating new files.

## Evidence

- The shell approval path only inspects the command string and execution accepts absolute cwd values.
- The write path lexically accepts workspace-relative targets, realpaths the full target, and treats a missing target realpath as safe before writing through its parent directory.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject or approval-gate any bash cwd that does not resolve inside the sandbox working directory. | Smallest shell-side fix and aligns behavior with the tool description. | Does not fix symlink-parent writes by itself. |
| B | Resolve the nearest existing parent directory before new file writes, then ensure it remains inside the workspace. | Closes the symlink-parent escape without changing normal write UX. | Needs careful handling for new nested directories. |
| C | Centralize all workspace path checks in one helper used by bash, read, write, and edit. | Reduces future drift between tools. | Slightly larger refactor. |

## Recommended Plan

1. Add a shared resolver that validates cwd, existing targets, and nearest existing parent directories against the sandbox working directory.
2. Use it in bash execution before calling sandbox exec or execDetached.
3. Use it in write before creating parent directories or writing file contents.
4. Add regression tests for absolute cwd, cwd traversal, a symlinked parent directory for a new file, and normal nested file creation.

## Acceptance Criteria

- [ ] Shell commands cannot run with cwd outside the workspace without an explicit approved path.
- [ ] New file writes through symlinked parents are rejected.
- [ ] Existing normal read/write/edit behavior remains unchanged.
- [ ] Issue I-2 is linked to this PR.
