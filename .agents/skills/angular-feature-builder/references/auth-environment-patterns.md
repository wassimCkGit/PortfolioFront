# Auth And Environment Patterns

## Environment Model

Inspect:

- `src/environments/environment.model.ts`
- `src/environments/environment.ts`
- `src/environments/environment.development.ts`

The repository uses typed environment objects that include:

- `apiBaseUrl`
- `production`
- `appName`
- `oidc`

## Auth Modes

The app supports:

- `mock`
- `oidc`

Do not assume only one runtime mode exists.

## OIDC

Inspect:

- `src/app/core/auth/auth.ts`
- `src/app/core/auth/oidc-auth.config.ts`
- `src/app/core/auth/auth-token-interceptor.ts`
- `docs/auth-audit.md`

## Rules

- Reuse the current interceptor path for token attachment.
- Review `secureRoutes` whenever a new API route is introduced.
- Consider HTTPS certificate, backend availability, CORS, and unauthenticated behavior in assumptions and risks.
- Do not hardcode API origins or auth routes in components.
