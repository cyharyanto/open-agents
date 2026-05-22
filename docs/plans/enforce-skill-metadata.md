# Enforce or reject skill capability metadata

Related Introspection issue: I-5

## Problem

Skill frontmatter can declare allowed tools, execution context, and agent preferences, but the invocation path only enforces model invocation disablement. Other capability fields are inert while still appearing in parsed metadata.

## Recommended options

### Option A: enforce metadata

- Apply `allowedTools` when a skill is active so the model can only call the declared tool subset.
- Implement supported execution contexts such as forked execution before accepting `context: fork`.
- Route to the declared agent only when that agent mode is implemented and tested.

### Option B: reject unsupported metadata

- Keep the current same-context skill model.
- Fail discovery or invocation for `allowed-tools`, `context`, or `agent` declarations until those controls are implemented.
- Surface a clear error to skill authors so configuration cannot imply unavailable safety boundaries.

## Recommendation

Start with Option B unless there is an immediate product need for scoped/forked skills. It is smaller, makes the current behavior honest, and leaves a clean path to Option A later.

## Verification

- Add unit tests for skills that declare unsupported capability metadata.
- Confirm `disable-model-invocation` remains enforced.
- Confirm ordinary skills without unsupported capability declarations still invoke normally.
