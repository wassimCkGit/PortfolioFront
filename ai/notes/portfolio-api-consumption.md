# Portfolio API Consumption

## Goal

Replace temporary and mock frontend API usage with a scalable Angular API layer backed by `ai/context/openapi.json`.

## Current State

- `src/app/core/api/me-api.service.ts` manually calls `/api/me`.
- `src/app/features/overview/overview-page` is a precedent page for manual API inspection.
- Most private portfolio routes still render placeholders instead of consuming real backend data.
- Auth token attachment currently relies on `angular-auth-oidc-client`'s `authInterceptor`.

## Scope

- Add a reusable API core under `src/app/core/api/`.
- Isolate generated OpenAPI models from handwritten code.
- Expose typed domain services for:
  - `/api/me`
  - `/api/me/consents`
  - `/api/profile/details`
  - `/api/profile/languages`
  - `/api/profile/experience`
  - `/api/profile/skills`
  - `/api/intake/questions`
  - `/api/intake/answers`
- Refactor private feature pages so they consume services instead of placeholder logic.

## Architecture Decisions

- Keep generated types in `src/app/core/api/models/generated/`.
- Keep handwritten API wrappers in `src/app/core/api/services/`.
- Centralize base URL composition in `core/api/core/api-client.ts`.
- Keep auth token attachment in an interceptor path, not in components or services.
- Add a dedicated global API error interceptor for consistent status handling.
- Use `Observable` return types in services and signals in components for request state.

## Risks

- OpenAPI describes profile and intake endpoints, but the existing route structure is portfolio-section based rather than endpoint grouped.
- The development auth flow depends on valid OIDC and backend CORS configuration.
- Some routes such as `projects`, `education`, `contact`, and `admin` do not have explicit backing endpoints in the current contract, so they must avoid inventing unsupported API calls.

## Validation

- `npm run build`
- `npm test -- --watch=false`
- Manually verify secured API calls once the backend and OIDC provider are available.
