# Subagent completion contract

## Summary

**Context:** Executor and design subagents can modify files and run verification while the parent agent receives only their final tool output.

**Problem:** The task tool exposes no compact structured status, changed-file list, verification result, or blocker fields to the parent. If final content is missing, the parent-visible tool result falls back to generic completion text.

**Impact:** The parent can accept partial or failed delegated implementation work as complete and summarize success to the user without enough evidence to verify the handoff.

**Recommendation:** Add a small parent-visible completion contract for write-capable delegation, with a fallback that treats missing final content as incomplete rather than completed.

## Evidence

- `packages/agent/tools/task.ts` exposes pending calls, tool-call count, model id, final messages, and usage, but no explicit status or verification fields.
- `toModelOutput` returns generic completion text when final messages or final text are absent.
- Subagent prompts ask for Summary and Answer prose, but the parent has no machine-checkable indication of success, blockers, changed files, or verification outcomes.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Require subagents to return a structured completion object alongside prose. | Clear parent contract; simple to display and reason about. | Requires prompt and parser changes. |
| B | Have the task tool derive a manifest from git diff and command outcomes after write-capable subagents finish. | Less reliance on model self-report. | More runtime work and edge cases around untracked/generated files. |
| C | Require the parent to run an explicit follow-up inspection after every write-capable delegation. | Minimal schema changes. | Adds model/tool overhead and still depends on parent compliance unless enforced. |

## Recommended Plan

1. Add a compact completion payload with `status`, `changed_files`, `verification`, and `blockers` for executor and design subagents.
2. Change the generic missing-final fallback to an incomplete/error-shaped result that tells the parent not to claim success.
3. Teach the parent prompt or task tool description that write-capable delegation is not accepted until the completion payload is present and successful.
4. Add tests for successful completion, blocker completion, missing final content, and parent-visible output formatting.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Parent-visible task output distinguishes success, partial completion, and blocked work.
- [ ] Write-capable subagent output includes changed files and verification results when available.
- [ ] Missing final content is not reported to the parent as successful completion.
