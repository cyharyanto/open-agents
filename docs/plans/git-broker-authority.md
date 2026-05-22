# Cloud Git commit instructions can bypass brokered PR persistence

## Summary

**Context:** In cloud sessions, reviewed filesystem changes are supposed to stay in the working tree so the application broker can create verified commits and PRs.

**Problem:** The agent prompt still includes a general explicit-user-request commit procedure, while the cloud sandbox section later says not to run git commit or push. The shell tool does not enforce the broker boundary.

**Impact:** A user can ask the agent to commit and get a local sandbox commit that the broker does not push or turn into a PR.

**Recommendation:** Make cloud Git authority deterministic in both prompt assembly and shell execution.

## Evidence

- `packages/agent/system-prompt.ts` tells the agent how to run a commit when the user explicitly asks.
- The cloud sandbox section says not to run git commit or push and says the broker persists reviewed changes.
- `packages/agent/tools/bash.ts` does not require approval or reject git commit, git push, git config, or reset commands.
- `apps/web/lib/chat/auto-commit-direct.ts` returns without brokered commit or push when no uncommitted changes remain.

## What I Found

This is not just wording drift. The prompt gives the model two incompatible policies in the same system message, and the runtime does not provide a deterministic backstop for the higher-authority cloud broker rule.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Split Git instructions by runtime mode so cloud sessions never include the local commit procedure. | Low risk and removes the contradiction. | Prompt-only if used alone. |
| B | Add a shell-level gate for git write commands in cloud sessions. | Deterministic protection even when repo instructions or users request local commits. | Needs careful allowlist for read-only git commands. |
| C | Combine A and B. | Best protection and clearest model behavior. | Slightly larger change. |

## Recommended Plan

1. Remove or scope the explicit local commit procedure from cloud prompt assembly.
2. Add a deterministic bash guard for cloud sessions that rejects git commit, push, config writes, hard reset, branch deletion, and similar write operations with a broker-oriented message.
3. Keep read-only git commands such as status, diff, log, and show available.
4. Add tests covering the assembled cloud prompt and rejected/allowed git shell commands.

## Acceptance Criteria

- [ ] Cloud sessions do not instruct the agent to create local commits.
- [ ] Git writes are rejected or approval-gated outside model prose.
- [ ] Brokered commit and PR creation remain the only GitHub persistence path for cloud sessions.
