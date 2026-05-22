# Read-only explorer subagent can still mutate the workspace through bash

## Summary

**Context:** Explorer delegation is meant to be analysis-only so the parent can safely parallelize codebase exploration without hidden side effects.

**Problem:** The explorer prompt says it is read-only, but the toolset includes the same generic bash command runner used by write-capable agents.

**Impact:** A delegated exploration task can install dependencies, create files, or change git state while the parent treats the result as read-only analysis.

**Recommendation:** Give explorer a deterministic read-only command surface instead of relying on prompt wording.

## Evidence

- `packages/agent/subagents/explorer.ts` prohibits state-changing operations in prose.
- The same file gives explorer `bashTool()`.
- `packages/agent/tools/bash.ts` only approval-gates narrow destructive and sensitive-file patterns, so common mutations such as npm install, touch, mkdir, and git commit are still available.

## What I Found

The file tools are correctly scoped by role, but shell access bypasses that scoping. Because bash is a broad meta-tool, prompt-only read-only rules are not dependable enough for delegated work.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Remove bash from explorer. | Strongest safety boundary. | Loses useful commands like git status and find. |
| B | Add a read-only bash wrapper for explorer with an allowlist of inspection commands. | Preserves useful shell inspection with deterministic denials. | Requires maintaining the allowlist. |
| C | Route explorer shell commands through approval. | Lower implementation effort. | Still asks users to reason about subagent internals. |

## Recommended Plan

1. Add a read-only shell wrapper or mode that allows only inspection commands needed by explorer.
2. Use the wrapper in `explorerSubagent` instead of generic bash.
3. Return a clear tool error when a command is denied so the subagent can switch to read, grep, or glob.
4. Add tests for allowed commands and denied workspace/git mutations.

## Acceptance Criteria

- [ ] Explorer cannot create, modify, delete, install, commit, reset, or otherwise mutate state through bash.
- [ ] Explorer can still perform practical read-only inspection through safe commands or dedicated tools.
- [ ] Executor and design agents retain the broader shell behavior they need.
