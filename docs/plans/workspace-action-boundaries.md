# Workspace Action Boundary Plan

## Summary

**Context:** Open Agent tools describe workspace-relative file and shell actions so agent side effects stay within the repository workspace inside the session sandbox.

**Problem:** The shell tool accepts an absolute working directory, and the write tool validates the final path with `realpath` only after resolving the requested path lexically. When a new file does not exist, the final `realpath` check can return no result and a symlinked parent can still redirect the write outside the repo workspace inside the sandbox.

**Impact:** A repo with symlinked directories or a model-supplied absolute cwd can make side effects land outside the intended workspace, so diffs and safety checks may not represent everything the agent changed.

**Recommendation:** Enforce realpath containment for shell cwd values and validate parent directories before creating new files.

## Evidence

- [Shell cwd resolution](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/tools/bash.ts#L123-L160) accepts absolute cwd and passes it to sandbox execution.
- [Write path validation](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/tools/write.ts#L103-L126) treats a missing final-path `realpath` as non-blocking, then creates/writes the file.
- [Realpath helper](https://github.com/cyharyanto/open-agents/blob/53162d270260ba696710804334bd3de3f1ed7410/packages/agent/tools/path-security.ts#L23-L40) returns null when `realpath` fails, which is expected for a path that does not exist yet.

## What I Found

This is not a host/container escape claim. The gap is narrower: the repo workspace boundary inside the sandbox is described as a tool contract, but not fully enforced for cwd resolution or for new-file writes through symlinked parents.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject absolute cwd and require workspace-relative cwd that resolves under the workspace realpath. | Simple and matches tool description. | Still needs parent-realpath handling for writes. |
| B | Add shared path-resolution helpers for final path and parent path containment, then use them in read/write/edit/bash cwd handling. | One consistent boundary for all tools. | Slightly larger refactor. |
| C | Allow absolute cwd only after it realpath-resolves within the workspace. | Preserves compatibility with model/tool callers that already send absolute workspace paths. | More cases to test and explain. |

## Recommended Plan

1. Add a shared helper that resolves a requested path, realpath-checks existing paths, and realpath-checks the nearest existing parent for new-file creates.
2. Apply it to write/edit/read path handling and to bash cwd handling.
3. For bash cwd, either reject absolute cwd outright or allow it only when it resolves within the workspace realpath.
4. Add tests for absolute cwd outside the workspace, absolute cwd inside the workspace, writes below a symlinked parent, and normal new-file creates.

## Acceptance Criteria

- [ ] The shell tool rejects cwd values that realpath-resolve outside the workspace.
- [ ] The write tool rejects new-file paths whose nearest existing parent realpath is outside the workspace.
- [ ] Existing normal workspace-relative reads/writes/edits and command execution still work.
- [ ] The linked issue is updated with the chosen enforcement behavior.
