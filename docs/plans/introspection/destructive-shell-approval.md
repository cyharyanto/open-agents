# Destructive shell command approval

## Summary

**Context:** Open Agent exposes a general bash tool because coding tasks need project scripts, package managers, and repository commands.

**Problem:** The current approval matcher catches a narrow set of destructive patterns, while destructive git commands such as `git reset --hard` and related workspace cleanup commands can run without a user gate.

**Impact:** A coding turn can discard user work or reset repository state even though the prompt says destructive commands should not run without explicit user intent.

**Recommendation:** Keep the bash tool broad for normal project work, but add a deterministic risky-command policy before execution and cover representative git/filesystem mutations in tests.

## Evidence

- [Bash approval matcher](https://github.com/cyharyanto/open-agents/blob/main/packages/agent/tools/bash.ts#L31-L75) only checks a small denylist and secret-like path references.
- [Current tool tests](https://github.com/cyharyanto/open-agents/blob/main/packages/agent/tools/tools.test.ts#L403-L414) explicitly expect `git reset --hard HEAD~1` to be unapproved.

## What I Found

The shell tool is intentionally general-purpose, so prompt instructions are the only effective guard for many destructive commands. That leaves a wide gap between what the UI labels as needing approval and what can actually rewrite or delete the workspace.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Expand `commandNeedsApproval` with known destructive git and filesystem patterns. | Small, compatible, easy to test. | Still denylist-based and will miss some shell equivalents. |
| B | Add scoped first-class tools for common risky mutations and steer bash away from them. | Stronger control surface and clearer UI. | Larger product change; bash still needs a fallback policy. |
| C | Require approval for every bash command with mutation-looking tokens. | Safer default. | Higher friction for normal coding workflows. |

## Recommended Plan

1. Start with option A for the immediate safety gap: require approval for `git reset --hard`, `git clean`, branch deletion, recursive deletes without `-f`, redirection/truncation of tracked files when detectable, and similar high-risk patterns.
2. Add regression tests that demonstrate safe commands still bypass approval while representative destructive commands require it.
3. Consider option B as a follow-up if approval prompts become too noisy or the denylist grows difficult to reason about.

## Acceptance Criteria

- [ ] The linked issue is referenced from the PR.
- [ ] Representative destructive git and filesystem commands require approval.
- [ ] Safe read-only or build/test commands still run without unnecessary prompts.
- [ ] Tests cover the policy examples that motivated the issue.
