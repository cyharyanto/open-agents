# Durable failed-step recovery context

## Summary

Unexpected model or tool-step errors can clear and close the chat stream without saving a failed-step marker when assistant state already exists. The recommended fix is to persist the latest assistant state plus a durable recovery marker before clearing the active stream.

## Evidence

- The workflow catch block only sends and persists a generic setup message when the pending assistant response has no parts.
- For failures after prior or partially streamed assistant state, cleanup still clears the active stream and closes the stream, but no failed-step marker is added to the saved chat.

## Recommended implementation

1. On unexpected step errors, preserve the latest known assistant response instead of only handling the empty-message setup path.
2. Append a failed-step marker or short recovery text that distinguishes setup failure from mid-run failure.
3. Persist that state before active stream cleanup so refresh/resume surfaces the same recovery context the user saw during streaming.
4. Add tests for both empty setup failures and mid-run failures after existing assistant content.

## Acceptance criteria

- [ ] Mid-run failures leave a durable failed-step or recovery marker in the chat.
- [ ] Setup failures still show the existing tailored setup messages.
- [ ] Stream cleanup remains idempotent and does not clobber newer workflow ownership.
