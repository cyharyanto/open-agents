# Explorer read-only shell policy

Related Introspection issue: I-3

## Problem

The explorer subagent is described as read-only, but it still receives the general bash tool. That means the read-only boundary is currently a prompt instruction, not an enforced capability boundary.

## Recommended change

Introduce an inspection-only execution profile for explorer:

- either remove shell from explorer and rely on read, grep, and glob
- or inject a read-only shell policy that allows only safe inspection commands
- deny file creation, file mutation, dependency changes, git mutations, process managers, and arbitrary interpreter writes
- keep executor and design on the broader shell policy from the main approval work

## Verification

Add tests that prove explorer cannot run representative mutating commands such as touch, mkdir, npm install, git reset, and interpreter-based file writes, while common inspection commands still work.
