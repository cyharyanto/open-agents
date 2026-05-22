# Early failure classification

## Summary

**Context:** The chat workflow writes a fallback assistant message when a turn fails before it has accumulated assistant parts.

**Problem:** That fallback maps every unknown early error to a workspace setup failure, even when setup already succeeded and the error came from model streaming, tool execution, or workflow runtime.

**Impact:** Users can retry the wrong recovery path and support has less useful user-facing context about what failed.

**Recommendation:** Classify early failures before writing the assistant fallback message, and keep setup-specific wording only for setup-specific failures.

## Evidence

- `apps/web/app/workflows/chat.ts` uses `getSetupErrorMessage` whenever the workflow catches an early error and the pending assistant message has no parts.
- `getSetupErrorMessage` returns `Workspace setup failed. Try again in a moment.` for all unknown errors.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Split runtime resolution from model/tool execution and map each phase to a specific user-visible recovery message. | Clear recovery path and easier tests. | Requires carrying phase state through the workflow. |
| B | Keep a generic unexpected-turn failure message outside known setup errors. | Smallest safe change. | Less detailed for model/provider errors. |
| C | Persist structured failure metadata on the assistant message and render phase-specific UI copy. | Best UI flexibility. | Larger UI/data model surface. |

## Recommended Plan

1. Track the current workflow phase before setup, model call, tool execution, and post-finish automation.
2. Change fallback copy so only session/sandbox provisioning failures use workspace setup wording.
3. Add tests for setup failure, model-stream failure before output, and unexpected workflow failure before output.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Early model or workflow errors no longer render as workspace setup failures.
- [ ] Setup failures still give setup-specific recovery guidance.
