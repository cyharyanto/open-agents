# Introspection instrumentation plan

## Scope

Instrument the Coding Agent AI paths with Introspection once the JavaScript SDK verification path can be captured by the OTLP HTTP JSON fixture.

## Proposed implementation

- Add `@introspection-sdk/introspection-node` to the agent package.
- Create a long-lived instrumentation module at the agent package root that constructs one `IntrospectionAISDKIntegration` with `serviceName: "open-agents"`.
- Attach the integration through AI SDK `experimental_telemetry` in the main `ToolLoopAgent` prepare-call path.
- Set the main agent id and telemetry function id to `coding-agent`.
- Extend agent call options to carry `conversationId`, populated from the durable chat id in the chat workflow.
- Propagate that conversation id through `experimental_context` so delegated subagents inherit it.
- Set stable subagent ids and telemetry names for `explorer-subagent`, `executor-subagent`, and `design-subagent`.

## Verification blocker

The pre-state diagnostic fixture confirmed the missing baseline with zero chat spans. The post-state fixture could not complete because the current JavaScript SDK integration exports OTLP protobuf, while the verification receiver for this workflow accepts OTLP HTTP JSON. Keep this PR plan-first until that protocol mismatch is resolved or the SDK exposes a documented JSON OTLP exporter option.

## Verification plan after unblock

- Run a two-turn Coding Agent fixture against the fake LLM.
- Capture spans at the local OTLP receiver.
- Assert every chat span has the required `gen_ai.*` attributes.
- Assert `gen_ai.agent.name` is stable across turns.
- Assert `gen_ai.conversation.id` equals the workflow chat id supplied by the fixture.
- Re-run the LLM constructor audit and document any intentionally deferred non-agent generateText surfaces separately.
