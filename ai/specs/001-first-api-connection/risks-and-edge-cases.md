# First API Connection Risks And Edge Cases

## Authentication And Authorization

- Unauthenticated user reaches the page and triggers the request.
- Access token exists locally but is expired or rejected by the backend.
- OIDC is active but `secureRoutes` does not include the API origin, so the request is sent without a bearer token.
- Mock auth mode gives the UI an authenticated state but the backend rejects the request because the token is fake.

## Transport And Runtime

- Backend API is offline.
- HTTPS development certificate is not trusted.
- Browser blocks the request because of CORS.
- Mixed-origin redirect and API settings cause environment confusion during local development.

## Data And Rendering

- Backend returns an unexpected response shape.
- Claim values are numerous enough to make the page hard to scan.
- Error details from `HttpClient` include low-level transport information that should not be shown verbatim to end users.

## Mitigations

- Show explicit loading, success, and safe error states.
- Keep response typing strict and validate the response shape before rendering it as trusted data.
- Route token attachment through the existing interceptor configuration.
- Document environment and certificate prerequisites in the spec and final implementation summary.
