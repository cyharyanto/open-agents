# Tighten shell approval policy

Related Introspection issue: I-4

## Problem

The shell approval documentation says unknown and state-changing commands require approval, but the implementation auto-allows any command that does not match a small denylist.

## Recommended change

- Replace broad auto-allow with a small read-only allowlist for commands that can safely run without approval.
- Require approval for unknown prefixes, package installation commands, git write commands, shell redirects, command chaining, pipes that can invoke mutating commands, workspace escape attempts, and detached commands that are not approved dev-server starts.
- Keep the existing dotenv and destructive-command checks as defense-in-depth.
- Update the approval-system documentation so it matches the implemented policy.
- Add tests for both allowed read-only commands and blocked state-changing examples.

## Verification

- Run the agent tool tests.
- Confirm existing safe inspection commands still run without approval.
- Confirm representative mutating commands request approval before execution.
