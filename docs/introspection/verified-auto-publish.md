# Auto-commit can publish without recorded verification evidence

## Summary

**Context:** Open Agent can automatically commit and create PRs after a successful chat turn when the user has enabled those preferences.

**Problem:** The publish gate uses natural model finish plus uncommitted changes, not a durable record that validation actually ran and passed.

**Impact:** If the model skips tests, misreads a failure, or stops after partial work, auto-publishing can push broken or unintended code to GitHub before the user reviews it.

**Recommendation:** Define a durable verification signal and require it before auto-commit or auto-PR runs.

## Evidence

- `apps/web/app/workflows/chat.ts` runs auto-commit when the turn finishes naturally, changes exist, and publishing is enabled.
- `apps/web/lib/chat/auto-commit-direct.ts` stages all changes and writes a GitHub commit.
- Neither path consumes structured validation evidence from the assistant turn.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add an explicit `data-verification` part emitted from trusted command results and require a passing state before publish. | Durable, UI-visible, and easy for workflow code to inspect. | Requires defining which commands count and how failures are represented. |
| B | Infer verification from recent shell tool outputs. | Smaller surface change. | Brittle; may trust unrelated commands or miss semantic failures. |
| C | Disable auto-publish unless the user manually confirms each turn. | Safest short-term behavior. | Removes a core automation benefit for users who intentionally enabled it. |

## Recommended Plan

1. Choose option A: a durable verification data part or equivalent persisted state owned by workflow code, not free-form assistant text.
2. Define publishable verification states: passing, failing, skipped-by-user, not-applicable, and stale-after-new-write.
3. Mark verification stale when write/edit/bash file-changing tools run after the last passing check.
4. Gate auto-commit and auto-PR on a passing or explicitly user-accepted state.
5. Surface skipped publish status in the chat when changes exist but verification evidence is missing or stale.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Auto-commit and auto-PR cannot run after code changes without durable verification evidence or an explicit user bypass.
- [ ] Failed, missing, and stale verification states are visible to the user.
- [ ] Existing preference behavior remains available once the new publish gate is satisfied.
