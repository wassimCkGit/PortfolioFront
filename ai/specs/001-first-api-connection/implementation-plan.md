# First API Connection Implementation Plan

## Planned Steps

1. Extend the environment model with an `apiBaseUrl` property.
2. Populate the development environment with `https://localhost:32768`.
3. Keep production build compatibility by providing the same property in `environment.ts`.
4. Configure OIDC `secureRoutes` to include the API base URL in the development environment so the existing interceptor can attach the access token for backend requests.
5. Add typed frontend interfaces for the `/api/me` response contract.
6. Add a single-responsibility API service that wraps `HttpClient` access to `/api/me`.
7. Create a dedicated Overview page component that owns:
   - button interaction
   - signal-based request state
   - loading, success, and error rendering
8. Update routing so `/app/overview` uses the new Overview component while the remaining navigation items continue to use the generic portfolio placeholder.
9. Add tests for the service and Overview component behavior.
10. Run build and test validation commands.

## Design Decisions

- Use a dedicated API service rather than calling `HttpClient` directly in the component.
- Keep request state local to the Overview component using signals because this is a page-local concern.
- Reuse the existing auth interceptor path by configuring secure routes instead of creating a custom authorization mechanism.
- Keep the API response display intentionally simple and readable so it serves as a precedent for later API integrations.
