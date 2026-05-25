# Workspace-bound writes

## Summary

**Context:** File tools are supposed to operate inside the connected repository workspace even when paths include symlinks.

**Problem:** The write path checks the requested full path with realpath before creating missing directories. When a path traverses an in-workspace symlink and an intermediate directory after the symlink is missing, realpath fails and the write proceeds; mkdir/write then follows the symlink outside the workspace.

**Impact:** The agent can create files outside the intended repository boundary while reporting a normal workspace-relative write.

**Recommendation:** Resolve the deepest existing parent directory, verify that resolved parent stays inside the workspace, then create the missing suffix only under that verified parent.

## Evidence

- `packages/agent/tools/write.ts` allows writes to continue when the full target realpath cannot be resolved, then calls recursive mkdir and writeFile.
- `packages/agent/tools/path-security.ts` returns null when realpath fails, which is ambiguous between a safe missing target and a symlink escape with a missing intermediate directory.
- Local reproduction during review confirmed `realpath -- link/missing/new.txt` fails when `link` points outside the workspace, and recursive mkdir/write creates `missing/new.txt` in the symlink target.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Resolve the deepest existing parent, enforce workspace containment, then create the missing suffix. | Smallest targeted fix; preserves normal create-file behavior. | Needs careful tests for missing parent chains. |
| B | Reject writes whenever the full target realpath fails. | Simple and conservative. | Breaks legitimate creation of new nested files. |
| C | Ban symlink traversal in write paths. | Strong boundary. | May break projects that intentionally use workspace-internal symlinks. |

## Recommended Plan

1. Add a helper that walks up from the requested target until it finds an existing path, resolves that path, and confirms containment inside the workspace.
2. Use that helper before write and edit operations that can create or follow paths.
3. Add regression tests for safe new nested files, workspace-internal symlinks if supported, and symlinked parents with missing intermediate directories that point outside the workspace.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Writes cannot create files outside the workspace through symlinked parent paths.
- [ ] Legitimate new-file creation inside the workspace still works.
- [ ] Regression coverage exercises the missing-intermediate-directory case.
