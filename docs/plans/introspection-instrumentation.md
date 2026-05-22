# Introspection instrumentation plan

## Goal

Add verified Introspection SDK coverage for Open Agent model calls so traces can be grouped by the durable chat and logical agent.

## Target surfaces

- `packages/agent/open-agent.ts` — main `ToolLoopAgent` for user chat turns.
- `packages/agent/subagents/*.ts` — explorer, executor, and design subagents launched through the task tool.
- `apps/web/app/workflows/chat.ts` — durable chat workflow that owns the chat id and can pass it into agent call options.
- Helper `generateText` paths for title generation, checks fixes, commit messages, PR content, auto-commit, and git helpers need either shared helper coverage or an explicit follow-up issue if they are outside the Open Agent trace boundary.

## Recommended implementation

1. Add a standalone instrumentation module in the agent package that constructs one long-lived `IntrospectionAISDKIntegration` with service name `open-agents`.
2. Expose a small helper that builds AI SDK `experimental_telemetry` settings from a stable agent name and optional conversation id.
3. Extend the main agent call options with `conversationId` and thread `options.chatId` from the chat workflow into that field.
4. Attach telemetry in `prepareCall` for the main agent using `Open Agent` as the stable agent name.
5. Propagate the same conversation id through the task tool into subagent call options, and attach telemetry in each subagent with stable names: `Explorer Subagent`, `Executor Subagent`, and `Design Subagent`.
6. Audit helper `generateText` call sites and either route them through the same helper with task-specific agent names or document why they are intentionally out of scope.

## Verification plan

Run a deterministic two-turn fixture against the AI SDK v6 public dependency closure with:

- fake LLM responses for both turns,
- a local OTLP receiver for exported spans,
- `INTROSPECTION_BASE_URL` pointed at the receiver,
- a fixed conversation id such as `verify-conv-001`.

The fixture should assert that every chat span has the required `gen_ai.*` attributes, all observed agent names are stable for the logical agent under test, and every chat span carries the expected conversation id.

## Current blocker

The first implementation attempt used the documented AI SDK integration shape, but the AI SDK v6 fixture did not emit post-state chat spans. Before code lands, confirm the current AI SDK v6 integration API or update the SDK integration dependency to a version that emits the required spans through `experimental_telemetry.integrations`.
