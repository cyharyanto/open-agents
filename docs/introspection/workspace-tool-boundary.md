# File tools do not enforce one workspace real-path boundary

## Summary

**Context:** Open Agent presents file and search tools as workspace-relative repository tools for a connected sandbox.

**Problem:** Search tools can run from absolute bases, and new writes can follow existing symlinked workspace parents outside the repo because validation is split across tool implementations.

**Impact:** A repo-scoped request can inspect adjacent sandbox files or write outside the intended repository workspace, which can leak setup details or corrupt files the user did not expect the agent to touch.

**Recommendation:** Centralize real-path workspace validation and apply it consistently before file/search execution.

## Evidence

- `packages/agent/tools/grep.ts` and `packages/agent/tools/glob.ts` resolve absolute input paths directly.
- `packages/agent/tools/write.ts` validates the requested target and final target realpath, but a new file under an existing symlinked parent has no target realpath yet.
- `packages/agent/tools/path-security.ts` already contains reusable path helpers, so the fix can be localized.

## What I Found

The current boundary checks are strongest in read/edit paths and weaker in search/write creation paths. The write concern is not arbitrary absolute writes; it is specifically a symlinked-parent case for new files.

## Recommended Plan

1. Add a shared helper that resolves the requested path, checks the nearest existing parent realpath for creation paths, and rejects anything outside the sandbox working directory.
2. Use that helper from read, write, edit, grep, and glob so absolute paths and symlinked parents have one policy.
3. Add tests covering absolute search bases outside the workspace, symlinked-parent writes, and legitimate in-workspace symlinks or paths if supported.
4. Keep user-facing errors short and actionable, e.g. "Path must stay within the workspace."

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Search tools reject absolute paths outside the workspace.
- [ ] New writes under symlinked parents outside the workspace are rejected before write.
- [ ] Existing in-workspace behavior remains covered by tests.
