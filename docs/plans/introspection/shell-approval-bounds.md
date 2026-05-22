# Shell approval bounds

Related Introspection issue: I-2

## Problem

The current shell approval policy is a small denylist. It blocks recursive forced deletion, a few destructive primitives, fork-bomb syntax, and secret-like paths, but non-denylisted mutating commands can run without explicit user approval.

Examples that currently skip approval include dependency-changing installs and hard git resets.

## Recommended change

Replace the single denylist with a scoped command policy:

- allow known read-only inspection commands without approval
- require approval for dependency changes, git worktree/history mutations, process managers, network side effects, and unknown commands
- keep the existing secret-path and destructive-pattern checks as mandatory approval triggers
- make the policy reusable so subagents can request stricter profiles

## Verification

Add tests that cover at least:

- dependency install commands require approval
- git reset/checkout/clean/stash mutations require approval
- safe read-only commands still run without approval
- unknown commands require approval unless explicitly allowed
