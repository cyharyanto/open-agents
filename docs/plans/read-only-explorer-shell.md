# Enforce read-only explorer shell behavior

Related Introspection issue: I-3

## Problem

The explorer subagent is documented as read-only, but it receives the normal shell tool. The prompt forbids mutation, yet the runtime does not prevent commands that create files, install packages, or change git state.

## Recommended change

- Add a read-only shell variant for explorer instead of reusing the write-capable shell tool.
- Use an explicit allowlist for explorer commands such as `ls`, `pwd`, `find` without mutating predicates, `git status`, `git diff`, `git log`, and other proven read-only inspection commands.
- Reject redirects, command chaining, package managers, git write commands, file mutation commands, and unknown command prefixes in explorer.
- Add tests proving explorer rejects representative mutating commands while still allowing common read-only discovery commands.

## Verification

- Run the agent tool tests for shell approval and subagent tool wiring.
- Manually verify the explorer tool set cannot mutate the workspace through shell commands.
