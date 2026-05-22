# Enforce or remove skill tool scopes

## Summary

Skill frontmatter supports an `allowed-tools` field, but invoking a skill currently loads its instructions into the main agent without changing the active toolset. The recommended path is to either enforce the allowlist while a skill is active or reject the metadata so skill authors cannot rely on a nonexistent boundary.

## Evidence

- `packages/agent/skills/types.ts` parses `allowed-tools` into normalized skill metadata.
- `packages/agent/tools/skill.ts` checks disabled model invocation, reads the skill file, injects the skill directory, substitutes arguments, and returns the content; it does not apply the declared allowlist.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| Enforce active tool scopes | Track the invoked skill scope and restrict available tools until the skill completes or the agent exits the skill block. | Preserves the metadata contract and enables real capability boundaries. | Requires clear lifecycle semantics for when a skill scope starts and ends. |
| Reject unsupported metadata | Treat `allowed-tools` as invalid or warn during discovery and omit it from supported options. | Removes misleading authority claims with less runtime complexity. | Does not provide scoped skill execution. |
| Forked skill execution | Run scoped skills in a separate agent/session with only the declared tools. | Strongest isolation for complex skills. | Larger design change and more coordination overhead. |

## Recommended plan

1. Decide whether current skills need active scoped execution or whether unsupported metadata should be rejected for now.
2. If enforcing, define skill-scope lifetime and conflict behavior when a skill calls for tools outside its allowlist.
3. Add tests for a skill that allows only read/search tools and attempts to induce edit or shell actions.
4. Document the supported behavior in the skill discovery and invocation path.

## Acceptance criteria

- [ ] A declared tool allowlist is either enforced or rejected as unsupported.
- [ ] Skill authors cannot publish a misleading tool-scope contract.
- [ ] Tests cover the chosen behavior.
