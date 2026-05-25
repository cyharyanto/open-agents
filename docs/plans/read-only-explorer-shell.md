# Constrain read-only explorer shell access

## Summary

**Context:** The explorer subagent is meant to answer codebase questions and trace behavior without changing files.

**Problem:** Explorer receives the same general bash tool as write-capable agents. Its read-only behavior is prompt-defined, not enforced.

**Impact:** A delegated exploration task can mutate files, install packages, or change git state while the parent only receives a final summary.

**Recommendation:** Give explorer a role-aware, read-only command surface or enforce write blocking inside bash for explorer calls.

## Evidence

- `packages/agent/subagents/explorer.ts` says explorer is strictly read-only and must not create, modify, or delete files.
- The explorer tool set still includes `bash: bashTool()`.
- The bash approval gate does not block common write-capable commands such as `touch`, redirection, `cp`, package installs, or unmatched git mutations.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a read-only bash wrapper for explorer with an allowlist of safe commands | Strongest role boundary; easy to reason about | Needs ongoing allowlist maintenance |
| B | Add role/context-aware denial checks in the existing bash tool | Reuses one tool implementation | Harder to prove all mutating shell forms are blocked |
| C | Remove bash from explorer entirely | Simple and safe | Loses useful read-only commands such as `git log` or `find` |

## Recommended Plan

1. Implement a read-only explorer shell variant that allows common inspection commands and rejects mutating forms.
2. Keep `read`, `grep`, and `glob` as the preferred explorer tools.
3. Add tests showing explorer shell rejects file creation, package installs, and git mutations while allowing `git status`, `git log`, `ls`, and similar inspection commands.
4. Update the explorer prompt/tool description to match the enforced boundary.

## Acceptance Criteria

- [ ] Explorer cannot create, edit, delete, install, or mutate git state through bash.
- [ ] Explorer can still run practical read-only inspection commands.
- [ ] Write-capable subagents keep their intended implementation tools.
- [ ] The issue is linked to this PR.
