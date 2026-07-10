# First API Connection Assumptions

## Environment

- The frontend should read the API origin from Angular environment files rather than hardcoding URLs in components or services.
- `https://localhost:32768` is the correct development API base URL for the first integration.
- The same `apiBaseUrl` property must exist in all environment variants used by the build.

## Authentication

- The current `angular-auth-oidc-client` interceptor is the intended mechanism for attaching access tokens to API requests.
- The interceptor will only attach tokens for routes listed in `secureRoutes`, so the API origin must be included there for the OIDC development environment.
- In mock auth mode, `/api/me` may fail if the backend requires a real bearer token. That is acceptable as long as the UI surfaces a safe error state and the limitation is documented.

## Networking

- The backend must be running locally over HTTPS when manual validation is performed.
- The local machine must trust the backend development certificate; otherwise browser requests may fail before reaching the API.
- Backend CORS must allow the frontend origin used during local development.

## Data Contract

- The response shape is expected to contain:
  - `isAuthenticated: boolean`
  - `authenticationType: string | null`
  - `name: string | null`
  - `claims: Array<{ type: string; value: string }>`
- The frontend should treat missing or malformed fields as an error-worthy unexpected response scenario, not as trusted valid data.
