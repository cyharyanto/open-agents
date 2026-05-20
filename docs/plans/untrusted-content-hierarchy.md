# Untrusted content hierarchy plan

## Summary

**Context:** The Coding Agent combines user messages, repository files, tool outputs, fetched web pages, project skills, snippets, and subagent returns inside one agent loop.

**Problem:** The prompt has strong coding-agent guidance, but it does not define a shared instruction hierarchy or untrusted-content convention for those channels.

**Impact:** Each new content source makes ad-hoc trust decisions, and injected text can use role-play, format coercion, or marker mimicry to look like a higher-priority directive.

**Recommendation:** Add a system-wide trust hierarchy and apply a common framing policy to every model-visible untrusted channel.

## Evidence

- [Linked issue](/issues/9)
- [Core system prompt](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/system-prompt.ts#L29-L210)
- [Prompt assembly and skills section](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/system-prompt.ts#L365-L445)
- [Subagent return path](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/tools/task.ts#L155-L177)

## What I Found

The prompt already contains useful constraints for coding, git safety, validation, sandbox behavior, and secrets. The missing layer is not another generic safety paragraph; it is a coding-agent-specific hierarchy that tells the model which content can issue instructions and which content is evidence only.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a central prompt section plus a shared helper for model-facing untrusted content wrappers. | Consistent and testable; scales across tools. | Requires coordinated updates across tools. |
| B | Add prompt-only hierarchy now, then update tools incrementally. | Fast first step. | Leaves channel wrappers inconsistent. |
| C | Tool-by-tool wrappers without central hierarchy. | Localized changes. | Easy for future channels to drift. |

## Recommended Plan

1. Add a prompt section that ranks system/developer instructions above user requests, and user/operator requests above repository, fetched, tool, skill, and subagent content.
2. Define refusal rules for instruction override, persona switch, prompt extraction, format coercion, and attempts to turn evidence into authority.
3. Add a shared model-output wrapper helper for untrusted content with source, channel, provenance, and data-only instructions.
4. Apply the wrapper to web fetch results, generic tool text where appropriate, project skill bodies, snippet/file content, and subagent returns.
5. Add tests that inspect prompt output and model-facing tool outputs for the expected hierarchy/framing language.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] The prompt states the coding-agent trust hierarchy in work-specific terms.
- [ ] Every model-visible untrusted channel uses a shared or equivalent wrapper.
- [ ] Tests cover the prompt hierarchy and at least web, skill, and subagent output framing.
