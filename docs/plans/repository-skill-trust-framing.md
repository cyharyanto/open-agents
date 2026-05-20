# Repository skill trust framing plan

## Summary

**Context:** The agent discovers project skills from `.claude/skills` and `.agents/skills` inside the sandbox checkout, lists their descriptions in the system prompt, and can load their bodies into the model context.

**Problem:** Checkout-authored skill text can come from an upstream repository, contributor branch, or dependency content that the user has not explicitly trusted as agent instructions.

**Impact:** A malicious skill can be promoted above ordinary repository text and steer the agent inside a user-owned session.

**Recommendation:** Treat project skills as untrusted repository content unless the user explicitly enables them as trusted instructions.

## Evidence

- [Linked issue](/issues/7)
- [Skill directories](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/apps/web/lib/skills/directories.ts#L7-L27)
- [Skill discovery](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/skills/discovery.ts#L113-L170)
- [Prompt skill listing](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/system-prompt.ts#L367-L385)
- [Skill body loading](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/tools/skill.ts#L81-L107)

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Require explicit per-session trust before project skills become invocable instructions. | Strongest boundary; clear user intent. | Needs UI/API state. |
| B | Keep discovery automatic but frame project skills as untrusted repo content and disable automatic/model-only invocation. | Smaller change; reduces instruction elevation. | Still exposes descriptions in the prompt. |
| C | Discover only global/user-installed skills by default; show project skills as suggestions. | Simple security model. | Less convenient for repo-authored workflows. |

## Recommended Plan

1. Split skill metadata into trusted global/user-installed skills and checkout-authored project skills.
2. Add a trust state for project skills at the session level, with a visible enablement path.
3. Before trust is granted, omit project skill descriptions from the system prompt or list them only as untrusted repository suggestions that cannot be auto-invoked.
4. When a project skill is loaded, wrap its body with source/provenance and explicit untrusted-content framing unless it is trusted for the session.
5. Add tests for malicious project skill descriptions, model-only project skills, duplicate names between trusted and untrusted skills, and explicit trust enablement.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Checkout-authored skill text is not instruction-equivalent by default.
- [ ] Trusted global skills and untrusted project skills have distinct model-facing treatment.
- [ ] Tests cover untrusted project skills and explicit trust transitions.
