# API Precedent

Use the `/api/me` implementation as the default precedent for future API features.

## Source Files

- `src/app/core/api/me-api.service.ts`
- `src/app/core/api/me-response.ts`
- `src/app/features/overview/overview-page/**`
- `ai/specs/001-first-api-connection/**`

## Pattern To Follow

- Keep API origin in environment files.
- Wrap HTTP calls in a dedicated service.
- Validate unknown response payloads before trusting them.
- Translate failures into safe user-facing messages.
- Keep request state local with signals when the state is page-specific.
- Reuse the current auth interceptor path rather than adding ad hoc bearer token logic.

## Documentation Pattern

For non-trivial API work, create:

- `functional-spec.md`
- `implementation-plan.md`
- `open-questions.md`
- `assumptions.md`
- `risks-and-edge-cases.md`
- `validation-test-checklist.md`
