# First API Connection Functional Spec

## Goal

Establish the first documented Angular-to-API connection precedent in the frontend by adding a user-triggered call from the authenticated application area to `GET /api/me`.

## Current Context

- The authenticated shell route is `/app`.
- The `/app/overview` route currently resolves to a generic placeholder page.
- HTTP is already configured through `provideHttpClient(withInterceptors([authTokenInterceptor]))`.
- The auth interceptor is the `angular-auth-oidc-client` interceptor, so token forwarding should continue to use that mechanism instead of adding a second authorization path.

## User-Facing Behavior

On the Overview page:

- A visible button is rendered for manually triggering the API request.
- When the button is activated, the frontend calls `GET {apiBaseUrl}/api/me`.
- While the request is in progress, the page shows a clear loading state.
- On success, the page shows:
  - `isAuthenticated`
  - `authenticationType`
  - `name`
  - `claims`
- On failure, the page shows a safe, user-readable error message without exposing raw internal details.

## Accessibility Requirements

- The trigger must be a semantic `<button>`.
- Loading and error feedback must be announced with appropriate live-region behavior.
- The rendered response must remain readable with keyboard-only navigation and default browser zoom.
- The implementation must satisfy WCAG AA contrast and focus requirements using the project’s existing visual language.

## Non-Goals

- No automatic polling or background refresh.
- No new global error-handling system.
- No new third-party state or data-fetching library.
- No second auth interceptor unless the existing one is proven insufficient.
