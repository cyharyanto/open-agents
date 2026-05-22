# Read-only explorer shell control

## Summary

The explorer subagent is presented as read-only, but it still receives the shared shell tool. The recommended fix is to give explorer a shell wrapper that only permits an allowlist of read-only commands and rejects redirects, command chaining, package installs, git mutations, and filesystem writes before execution.

## Evidence

- `packages/agent/subagents/explorer.ts` configures the explorer with `bashTool()` even though its prompt prohibits file creation, edits, deletes, and state-changing commands.
- `packages/agent/tools/bash.ts` only asks for approval for narrow destructive or sensitive command patterns; most ordinary state-changing commands are not blocked.

## Recommended implementation

1. Add a read-only shell mode or separate explorer shell tool that validates commands before execution.
2. Permit only known read-only commands needed for exploration, such as `ls`, `find` without `-delete` or `-exec`, `git status`, `git diff`, `git log`, and package-manager read-only inspection commands if needed.
3. Reject shell features commonly used for mutation, including redirection, pipes to write commands, `&&`/`;` chaining, `touch`, `mkdir`, `cp`, `mv`, `rm`, `git add`, `git commit`, `npm install`, and detached processes.
4. Wire the explorer to the read-only shell while leaving executor and design on the normal shell.
5. Add tests that an explorer shell rejects representative writes and accepts representative read-only commands.

## Acceptance criteria

- [ ] Explorer cannot create, modify, or delete files through shell access.
- [ ] Executor and design keep the shell behavior they need for implementation work.
- [ ] Tests cover allowed and rejected explorer shell commands.
