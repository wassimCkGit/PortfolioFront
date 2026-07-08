# Authentication and Authorization Audit

This document describes the current authentication and authorization implementation in the project as it exists today.

Scope reviewed:

- `src/app/core/auth/**`
- `src/app/core/layout/**`
- `src/app/core/navigation/**`
- `src/app/features/auth/**`
- `src/app/features/home/**`
- `src/app/features/portfolio/**`
- `src/app/app.routes.ts`
- `src/app/app.config.ts`
- `src/app/app.ts`
- `src/main.ts`
- `src/environments/*`
- `package.json`
- Installed OIDC runtime dependency: `angular-auth-oidc-client`

This is an audit only. No runtime code changes are described here.

---

# 1. Overall Architecture

## Summary

The project uses two authentication modes:

- `mock`
  - Implemented directly in the app.
  - Creates a fake authenticated user and fake access token.
  - Persists that fake session in `localStorage`.
- `oidc`
  - Delegates the OpenID Connect flow to `angular-auth-oidc-client`.
  - Uses the app's `AuthService` as a wrapper/facade around the library.
  - Uses OIDC discovery and library-managed token/state handling.

There is no separate authorization service. Authorization is currently implemented in two places:

- `authGuard`
  - Decides whether `/app/**` routes are accessible.
- `AppShell`
  - Filters navigation items by `requiredRole`.

These two mechanisms are not equivalent:

- Route access only checks whether the user is authenticated.
- Role-based filtering only affects menu visibility.
- There is no route-level role guard for `admin` or any other role.

## Participating Components and Services

### Authentication components

- `LoginPage`
  - Presents the login button.
  - Reads `returnUrl` from the route query string.
  - Calls `AuthService.login(returnUrl)`.
- `HomePage`
  - Uses auth state to decide whether the primary CTA goes to `/login` or `/app/overview`.
- `AppShell`
  - Shows authenticated layout.
  - Reads the authenticated user from `AuthService`.
  - Calls `AuthService.logout()`.
- `Navbar`
  - Receives authenticated user display data and emits sign-out UI events.

### Authentication services

- `AuthService`
  - Main application auth facade.
  - Maintains application-facing auth state.
  - Wraps `OidcSecurityService` in `oidc` mode.
  - Implements fake auth in `mock` mode.
- `OidcSecurityService` from `angular-auth-oidc-client`
  - Handles OIDC protocol behavior.
  - Performs discovery.
  - Starts authorization.
  - Processes callbacks.
  - Retrieves tokens and user data.
  - Performs validation and logout.

### Authorization logic

- `authGuard`
  - Gate for `/app/**`.
  - Requires `AuthService.isAuthenticated()`.
- `AppShell.navigationItems`
  - Filters menu items using `AuthenticatedUser.roles`.

There is no distinct authorization service class.

## Authentication State

Application-visible authentication state is held inside `AuthService` in a private signal:

- `accessToken: string | null`
- `error: string | null`
- `isLoading: boolean`
- `user: AuthenticatedUser | null`

It is exposed as callable signal-backed accessors:

- `isAuthenticated()`
- `user()`
- `isLoading()`
- `error()`

## Where the Authenticated User Is Stored

There are two different storage stories:

### Application user model

- In memory:
  - `AuthService.#state.user`
- In `mock` mode only:
  - serialized in `localStorage` under `portfolio.auth.session`

### OIDC user data

- Managed by `angular-auth-oidc-client`
- Exposed to the app through `OidcSecurityService.userData$`
- Mapped by `AuthService.#mapUserData(...)` into the app-specific `AuthenticatedUser` shape

## Where Tokens Are Stored

### Mock mode

- Fake access token stored in:
  - memory: `AuthService.#state.accessToken`
  - `localStorage`: `portfolio.auth.session`

### OIDC mode

- The app itself does not manually store OIDC tokens.
- The app subscribes to:
  - `OidcSecurityService.getAccessToken()`
- The installed `angular-auth-oidc-client` package binds its default security storage to `DefaultSessionStorageService`, so its protocol data and token artifacts are stored in `sessionStorage` by default.

The app adds its own extra session entry:

- `portfolio.auth.return-url` in `sessionStorage`

This is only for navigation return flow, not for protocol tokens.

## Routing Integration

- Root component `App` contains only a `router-outlet`.
- `main.ts` bootstraps `App` with `appConfig`.
- `appConfig` registers:
  - router
  - OIDC provider config
  - HTTP client with auth interceptor
  - app initializer calling `AuthService.initialize()`
- `app.routes.ts` defines:
  - public routes:
    - `/`
    - `/login`
  - protected route shell:
    - `/app`
  - `authGuard` on `/app`

## ASCII Architecture Diagram

```text
+-------------------+       click login        +------------------+
| LoginPage         | -----------------------> | AuthService      |
| HomePage          |                          | app facade       |
| AppShell/Navbar   | <----------------------- | signals state    |
+-------------------+     user/loading/error   +---------+--------+
                                                        |
                                                        | wraps
                                                        v
                                             +----------------------+
                                             | OidcSecurityService  |
                                             | angular-auth-oidc-   |
                                             | client               |
                                             +----+-----------------+
                                                  |
                     discovery / auth / token /   |
                     userinfo / logout / refresh  |
                                                  v
                                      +---------------------------+
                                      | Keycloak / OIDC Provider  |
                                      +---------------------------+

+-------------------+    checks authenticated     +------------------+
| authGuard         | <-------------------------- | AuthService      |
+-------------------+                             +------------------+

+-------------------+    filters requiredRole     +------------------+
| AppShell menu     | <-------------------------- | AuthService.user |
+-------------------+                             +------------------+
```

---

# 2. Complete Login Flow

## Current Flow

### Public entry

1. User lands on `/` or `/login`.
2. `main.ts` bootstraps Angular.
3. `app.config.ts` registers an app initializer.
4. The app initializer calls `AuthService.initialize()`.

### Initialization in `mock` mode

1. `AuthService.initialize()` checks `environment.oidc.mode`.
2. If `mode === 'mock'`, it restores a serialized fake session from `localStorage` if present.
3. No OIDC network calls occur.

### Initialization in `oidc` mode

1. `AuthService.initialize()` sets `isLoading = true`.
2. It calls `OidcSecurityService.preloadAuthWellKnownDocument()`.
3. The library loads the discovery document from:
   - `<authority>/.well-known/openid-configuration`
4. It then calls `OidcSecurityService.checkAuth()`.
5. `checkAuth()` lets the library inspect the current URL for callback parameters such as `code` and `state`.
6. If the URL is an authorization callback, the library processes it internally.
7. `AuthService` clears loading and copies any `errorMessage` into its own state.
8. If the library reports the user as authenticated, `AuthService` navigates to the saved app return URL from `sessionStorage`, if one exists.

### User-initiated login

1. User clicks `Login with OIDC` in `LoginPage`.
2. `LoginPage.login()` reads:
   - `returnUrl` query parameter, or
   - defaults to `/app/overview`
3. `LoginPage` calls `AuthService.login(returnUrl)`.
4. `AuthService.login()` stores `portfolio.auth.return-url` in `sessionStorage`.

#### Mock branch

5. If `mode === 'mock'`:
   - a fake `AuthenticatedUser` is created
   - `mock-access-token` is created
   - the session is serialized to `localStorage`
   - in-memory state is updated
   - router navigates directly to the protected route

#### OIDC branch

5. If `mode === 'oidc'`:
   - `AuthService` calls `OidcSecurityService.authorize(...)`
   - passes `redirectUrl: environment.oidc.redirectUri`
6. The library builds the authorization request.
7. The library redirects the browser to the OIDC authorization endpoint discovered from the discovery document.

### Provider callback

1. Keycloak authenticates the user.
2. Keycloak redirects back to `redirectUri`.
3. The app does not use a dedicated callback component or callback route.
4. Instead, callback handling is centralized in `AuthService.initialize()` via `OidcSecurityService.checkAuth()`.
5. The library exchanges the authorization code for tokens.
6. The library validates callback state and tokens.
7. The library publishes auth state through:
   - `isAuthenticated$`
   - `userData$`
   - `getAccessToken()`
8. `AuthService` subscribes to those streams and mirrors the library state into its own signal state.
9. `AuthService` maps OIDC claims into `AuthenticatedUser`.
10. If a `returnUrl` exists, the app navigates there.

### Protected application access

1. User requests `/app/...`
2. `authGuard` runs.
3. If `AuthService.isAuthenticated()` returns `true`, access is granted.
4. Otherwise the user is redirected to:
   - `/login?returnUrl=<requested-url>`

## What Builds the Authorization URL

At application level, no custom code now builds the URL manually.

The call chain is:

- `LoginPage.login()`
- `AuthService.login(returnUrl)`
- `OidcSecurityService.authorize(...)`

The authorization URL is built inside `angular-auth-oidc-client`, not in project code.

## Keycloak Endpoint Contacted

In `oidc` mode, the app configures:

- `authority = http://100.125.173.82:8080/realms/Portfolio-web`

The library uses OIDC discovery at:

- `http://100.125.173.82:8080/realms/Portfolio-web/.well-known/openid-configuration`

From that document, Keycloak publishes:

- authorization endpoint:
  - `/protocol/openid-connect/auth`
- token endpoint:
  - `/protocol/openid-connect/token`
- userinfo endpoint:
  - `/protocol/openid-connect/userinfo`
- end session endpoint:
  - `/protocol/openid-connect/logout`
- JWKS endpoint:
  - `/protocol/openid-connect/certs`

## Parameters Sent

### App-owned parameters

Project code explicitly configures:

- `clientId`
- `redirectUrl`
- `postLogoutRedirectUri`
- `responseType = 'code'`
- `scope`
- custom auth param:
  - `response_mode = query`

### Library-owned protocol parameters

The library is responsible for appending OIDC/OAuth parameters such as:

- `client_id`
- `redirect_uri`
- `response_type`
- `scope`
- `state`
- `nonce`
- `code_challenge`
- `code_challenge_method=S256`

## PKCE, State, and Nonce

The project does not generate these values itself.

Responsibility is delegated to `angular-auth-oidc-client`.

The installed package implementation includes internal generation and validation logic for:

- `state`
- `nonce`
- `code_verifier`
- `code_challenge`

The app wrapper never sees these raw values directly.

## ASCII Sequence Diagram

```text
User              LoginPage          AuthService         OidcSecurityService       Keycloak
 |                    |                   |                       |                    |
 | click login        |                   |                       |                    |
 |------------------->|                   |                       |                    |
 |                    | login()           |                       |                    |
 |                    |------------------>|                       |                    |
 |                    |                   | save returnUrl        |                    |
 |                    |                   |---------------------->|                    |
 |                    |                   | authorize()           |                    |
 |                    |                   |---------------------->|                    |
 |                    |                   |                       | discovery if needed |
 |                    |                   |                       |------------------->|
 |                    |                   |                       | auth redirect       |
 |                    |                   |                       |------------------->|
 |                    |                   |                       |                    |
 | <------------------------- browser redirected to Keycloak ------------------------> |
 |                                                                                     |
 | <----------------------- redirected back with code/state -------------------------- |
 |                    |                   | initialize()            |                   |
 |                    |                   |----------------------->|                   |
 |                    |                   |                       | checkAuth()        |
 |                    |                   |                       | token exchange --->|
 |                    |                   |                       | userinfo --------->|
 |                    |                   |                       | validate tokens    |
 |                    |                   |<-----------------------|                   |
 |                    |                   | update signals         |                   |
 |                    |                   | navigate returnUrl     |                   |
 |                    |                   |----------------------->| Angular Router    |
```

---

# 3. OAuth2 / OpenID Connect Implementation

## Flow Type

The project is configured for:

- OAuth2 Authorization Code Flow
- with PKCE
- with OpenID Connect

Evidence in app configuration:

- `responseType: 'code'`
- OIDC authority configuration
- discovery usage through `preloadAuthWellKnownDocument()`
- login bootstrap through `checkAuth()`
- OIDC library integration through `provideAuth(...)`

## Responsibility Breakdown

### Discovery document

- Implemented by:
  - `OidcSecurityService.preloadAuthWellKnownDocument()`
- Triggered by:
  - `AuthService.initialize()`
- Config source:
  - `buildOidcConfiguration()`
  - `environment.oidc.authority`

### Issuer

- The app configures:
  - `authority`
- The actual issuer value comes from the discovery document.
- Issuer validation is handled by the library.
- The app does not implement custom issuer validation code.

### Authorization endpoint

- Not hardcoded in app code.
- Resolved by the library from discovery.
- Login entry point in app:
  - `AuthService.login()`
  - `OidcSecurityService.authorize(...)`

### Token endpoint

- Not called manually in app code.
- Used by the library during `checkAuth()` callback processing.

### Userinfo endpoint

- Not called manually in app code.
- Library usage is implied because:
  - `autoUserInfo: true`
  - `renewUserInfoAfterTokenRenew: true`
- App consumes the result through:
  - `OidcSecurityService.userData$`

### JWKS endpoint

- Not called manually in app code.
- Used by the library for token signature validation.

### State

- Generated and validated by the library.
- App code does not set custom state.
- App maintains a separate unrelated value:
  - `portfolio.auth.return-url`

### Nonce

- Generated and validated by the library.
- App code does not manage nonce directly.

### Code verifier / code challenge

- Generated by the library.
- App code does not generate PKCE material directly.
- `disablePkce` is not set, so PKCE is expected to be enabled.

## Protocol Compliance Assessment

### OAuth2 Authorization Code Flow

Current implementation appears aligned at the app level because:

- authorization starts through library `authorize()`
- callback is processed through library `checkAuth()`
- code flow is explicitly configured

### PKCE

Current implementation appears delegated correctly to the library because:

- flow is `code`
- PKCE is not disabled
- library internals include `code_verifier`, `code_challenge`, and `S256` handling

### OpenID Connect

Current implementation appears aligned at the app level because:

- discovery is used
- `openid` is present in scope
- library handles nonce and token validation
- user data is retrieved through OIDC library facilities

Important limitation:

- This audit can confirm the project is wired to a standards-oriented library.
- It cannot independently prove runtime issuer/client configuration correctness without running a full real login and inspecting the returned tokens.

---

# 4. Token Management

## Access Token

### Where it comes from

- `mock` mode:
  - hardcoded as `mock-access-token`
- `oidc` mode:
  - issued by Keycloak after successful code exchange
  - accessed in app via `OidcSecurityService.getAccessToken()`

### Where it is stored

- `mock` mode:
  - app memory
  - `localStorage` inside `portfolio.auth.session`
- `oidc` mode:
  - library-managed storage, defaulting to `sessionStorage`
  - mirrored into `AuthService.#state.accessToken`

### How it is validated

- `mock` mode:
  - not validated
- `oidc` mode:
  - validation is library-owned
  - the app does not validate access tokens itself

### When it expires

- `mock` mode:
  - never expires in app logic
- `oidc` mode:
  - expiry is governed by Keycloak token contents and client settings
  - the app does not parse `exp` itself
  - the library tracks token lifetime

### How it is refreshed

- `mock` mode:
  - never refreshed
- `oidc` mode:
  - configured for refresh behavior via:
    - `silentRenew: true`
    - `useRefreshToken: true`
  - actual refresh is handled by the library

### How it is removed during logout

- `mock` mode:
  - removed from in-memory state
  - removed from `localStorage`
- `oidc` mode:
  - app clears its mirrored state
  - app clears its own return URL storage
  - library logout is called via `OidcSecurityService.logoff()`

## ID Token

### Where it comes from

- Only in `oidc` mode
- Issued by Keycloak during the code flow

### Where it is stored

- Not stored manually by app code
- Stored by the library in its security storage

### How it is validated

- Validation delegated to the library
- App code performs no explicit ID token validation

### When it expires

- Controlled by provider token contents
- The library is responsible for honoring expiry

### How it is refreshed

- Managed by the library in refresh/silent-renew flows

### How it is removed during logout

- Managed by the library during `logoff()`

## Refresh Token

### Where it comes from

- Not applicable in `mock` mode
- In `oidc` mode, refresh behavior is requested by config:
  - `useRefreshToken: true`

Whether a refresh token is actually returned depends on Keycloak client configuration and provider behavior.

### Where it is stored

- Not handled directly by app code
- Expected to be stored in the library's default security storage (`sessionStorage`)

### How it is validated

- No app-level validation
- Library-managed

### When it expires

- Determined by Keycloak session and refresh token policy
- Not parsed by app code

### How it is refreshed

- Refresh token is itself used by the library for token renewal

### How it is removed during logout

- Not explicitly removed by project code
- Expected to be cleared by the library's logout/session cleanup

---

# 5. Authorization

## Current Authorization Model

The project has a minimal authorization model:

1. Authentication gate
   - All `/app/**` routes require an authenticated user.
2. Menu visibility gate
   - Navigation items may declare `requiredRole`.
   - `AppShell` filters those items against `user().roles`.

There is no broader policy engine, no dedicated authorization service, and no route-level role enforcement.

## Protected Routes

- Entire `/app` shell is protected by `authGuard`
- Public routes are:
  - `/`
  - `/login`

## How Decisions Are Made

### Route access

- `authGuard` checks:
  - `AuthService.isAuthenticated()`
- If false:
  - redirect to `/login?returnUrl=<original-url>`

### Menu visibility

- `AppShell.navigationItems` filters `NAVIGATION_ITEMS`
- Logic:
  - if item has no `requiredRole`, include it
  - otherwise include only if `user().roles.includes(requiredRole)`

## Roles

Yes, roles are used.

Source:

- `AuthService.#mapUserData(...)`
- reads `realm_access.roles` from OIDC user data

Use:

- menu filtering only

## Claims

Yes, claims are used.

Mapped claims:

- `sub`
- `preferred_username`
- `name`
- `email`
- `realm_access.roles`

These are transformed into the app-specific `AuthenticatedUser` interface.

## Scopes

Scopes are requested during authentication:

- production mock config:
  - `openid profile email`
- development OIDC config:
  - `openid profile acr basic web-origins email`

However:

- scopes are not used by the app for authorization decisions
- there is no scope-based access control logic

## Important Observation

The `admin` navigation item is hidden unless the mapped user has the `admin` role, but the corresponding route still exists in `PORTFOLIO_ROUTES` and is still reachable if a user manually navigates there after authenticating.

So current role handling is presentation-level, not enforcement-level.

---

# 6. Route Guards

## `authGuard`

File:

- `src/app/core/auth/auth-guard.ts`

### Responsibility

- Prevent unauthenticated access to the protected shell under `/app`

### Trigger Conditions

- Runs when Angular activates the `/app` route

### Logic

1. Inject `AuthService`
2. Inject `Router`
3. If `authService.isAuthenticated()` returns `true`
   - allow access
4. Otherwise
   - return `UrlTree` to `/login`
   - append `returnUrl` query param

### Protected Routes

- `/app`
- all children under `/app`

### Dependencies

- `AuthService`
- `Router`

## Other guards

No other project-defined guards were found.

The project does not currently use:

- role guard
- scope guard
- claim guard
- library auto-login guards

---

# 7. HTTP Interceptors

## `authTokenInterceptor`

File:

- `src/app/core/auth/auth-token-interceptor.ts`

### Responsibility

- Delegates to the library-provided auth interceptor

### Implementation

Project code:

```ts
import { authInterceptor as createOidcAuthInterceptor } from 'angular-auth-oidc-client';
export const authTokenInterceptor = createOidcAuthInterceptor();
```

### When it executes

- Registered globally in `app.config.ts` via `provideHttpClient(withInterceptors([...]))`
- Executes for outgoing Angular `HttpClient` requests

### Whether it injects bearer tokens

- Yes, but only according to library behavior and configured `secureRoutes`

Current project config passes:

- `secureRoutes: environment.oidc.secureRoutes ? [...environment.oidc.secureRoutes] : []`

Since neither environment currently defines `secureRoutes`, the effective configured list is empty.

Practical consequence:

- there is currently no app-defined secure route list for bearer token injection
- token attachment to API calls is therefore effectively unconfigured at project level

### Whether it refreshes tokens

- Not in project code
- Token refresh is handled elsewhere by the OIDC library, not by this interceptor

### Whether it handles authentication failures

- No project-specific 401/403 handling exists here

### Whether it triggers logout

- No

## Other interceptors

No other project-defined interceptors were found.

---

# 8. Configuration

## Configuration Sources

Files:

- `src/environments/environment.model.ts`
- `src/environments/environment.ts`
- `src/environments/environment.development.ts`
- `src/app/core/auth/oidc-auth.config.ts`

## `mode`

### Purpose

- Chooses between fake local authentication and real OIDC

### Where used

- `AuthService.initialize()`
- `AuthService.login()`
- `AuthService.logout()`

### Lifecycle

- Read during app init
- Determines entire auth branch behavior

## `authority`

### Purpose

- Base OIDC issuer URL

### Where used

- `buildOidcConfiguration()`
- passed to `provideAuth(...)`

### Lifecycle

- Used by library to load discovery document
- Defines the realm/issuer namespace

## `clientId`

### Purpose

- OIDC client identifier

### Where used

- `buildOidcConfiguration()`

### Lifecycle

- Sent during authorization and token exchange

## `redirectUri`

### Purpose

- Browser callback URL after login

### Where used

- `buildOidcConfiguration()` as `redirectUrl`
- `AuthService.login()` passes it to `authorize(...)`

### Lifecycle

- Used during authorize redirect
- Used by library when determining callback processing

## `postLogoutRedirectUri`

### Purpose

- Browser return target after logout

### Where used

- `buildOidcConfiguration()`

### Lifecycle

- Used during OIDC logout flow

## `scope`

### Purpose

- Requested scopes from the provider

### Where used

- `buildOidcConfiguration()`

### Lifecycle

- Included in authorization request
- Influences returned claims and tokens

## `responseType`

### Purpose

- Sets protocol flow type

### Where used

- `buildOidcConfiguration()`

### Lifecycle

- Used during authorization request construction
- Currently fixed to `'code'`

## `secureRoutes`

### Purpose

- Defines outbound API URLs that should receive bearer tokens via library interceptor

### Where used

- `buildOidcConfiguration()`

### Lifecycle

- Evaluated by library interceptor for outgoing requests

### Current status

- Optional in the model
- not defined in current environments
- results in empty configured secure route list

## `issuer`

### Purpose

- Expected token issuer identity

### Where used

- Not explicitly configured in app environment
- Discovered and validated by the OIDC library from discovery/token metadata

### Lifecycle

- Part of library-driven token validation

## `audience`

### Purpose

- Token audience / intended client

### Where used

- Not explicitly configured in app code
- validated internally by the library against `clientId`

### Lifecycle

- Part of token validation, not an app-managed config field

## Other Security-Related Settings

Configured in `buildOidcConfiguration()`:

- `silentRenew: true`
  - enables renewal behavior
- `useRefreshToken: true`
  - indicates refresh-token-based renewals should be used
- `autoUserInfo: true`
  - user info should be requested automatically
- `renewUserInfoAfterTokenRenew: true`
  - user info should be refreshed after renew
- `triggerAuthorizationResultEvent: false`
  - standard route-based behavior, not custom event flow
- `historyCleanupOff: false`
  - library may clean callback history
- `startCheckSession: false`
  - OIDC session iframe checks disabled
- `customParamsAuthRequest.response_mode = query`
  - requests query callback mode

---

# 9. Dependencies

## Project Dependencies Relevant to Auth

### `angular-auth-oidc-client`

- Present in `package.json`
- Version:
  - `^21.0.2`

### Not present

- `keycloak-js`
- `keycloak-angular`
- `oidc-client-ts`

## Current Implementation Style

The project uses:

- `angular-auth-oidc-client`
- plus a custom wrapper/facade service (`AuthService`)
- plus a custom guard (`authGuard`)
- plus custom UI state and mock mode behavior

So the implementation is not fully custom and not fully raw-Keycloak-specific.

It is:

- protocol/runtime behavior: library-based
- app-level orchestration and UX state: custom

## Why

Based on current code:

- OIDC protocol concerns are delegated to the library
- app-specific needs are still owned by the project:
  - mock mode
  - mapped `AuthenticatedUser`
  - return URL storage
  - menu role filtering
  - route guard integration

---

# 10. Security Review

## Strengths

- Uses Authorization Code Flow instead of implicit flow
- Delegates protocol handling to a standard OIDC library
- Uses discovery document instead of hardcoded endpoints
- Uses a standards-oriented OIDC client that handles:
  - state
  - nonce
  - PKCE
  - token validation
- Avoids storing real OIDC tokens in custom app-local structures
- Uses route guard for protected application shell

## Weaknesses and Risks

### 1. Authorization is weaker than authentication

- Protected routes only require authentication.
- Roles are used only to hide menu items.
- `admin` is not route-protected by role.

Risk:

- authenticated users may access routes that UI tries to hide

### 2. `AuthService.isAuthenticated()` is derived from mapped `user`

- It returns `user !== null`, not a direct library auth state.
- The mapped app user depends on `userData$`.

Risk:

- if library auth state and app user mapping diverge, route access may not reflect actual token/session state

### 3. Role extraction assumes `realm_access.roles` exists in `userData`

- `AuthService.#mapUserData(...)` reads roles from `userData$`
- `autoUserInfo: true` means user data may come from the UserInfo endpoint
- some providers or configurations do not include role claims in userinfo

Risk:

- role-dependent UI or future authorization may silently fail or misbehave

### 4. `secureRoutes` is effectively empty

- Interceptor is installed
- but no secure route list is configured

Risk:

- outbound API calls may not receive bearer tokens even when expected

### 5. Mixed storage model

- Mock mode uses `localStorage`
- OIDC library defaults to `sessionStorage`

Risk:

- behavior differs significantly between dev/test paths and real auth path
- session persistence characteristics differ

### 6. Mock mode uses unbounded fake token/session persistence

- fake session never expires
- fake token is never validated

Risk:

- local testing behavior can drift from production auth behavior

### 7. No app-level 401/403 handling

- no custom response interceptor
- no forced logout or re-auth on API auth failures

Risk:

- future API integration may yield inconsistent user experience

### 8. No explicit app-level claim/scope validation

- authorization does not use scopes or claims beyond UI role extraction

Risk:

- app-side access model is under-specified

### 9. Callback handling is global, not route-isolated

- no dedicated callback route/component
- callback processing occurs through app initializer on startup

Risk:

- harder to reason about login entry vs callback entry
- can complicate debugging and error handling

## Best-Practice Alignment

### OAuth2 / OIDC

- Generally aligned in architecture due to the chosen library and code flow config

### PKCE

- Appears aligned because library support is active and not disabled

### SPA security recommendations

- Better than a custom hand-built OIDC implementation
- Still incomplete in authorization enforcement and API token delivery configuration

## Conclusion

The current implementation is materially better than a hand-written OIDC flow, but the app's own authorization layer is still immature. The largest architectural gap is that route authorization does not enforce roles, while UI does.

---

# 11. File Responsibility Map

| File | Responsibility | Used By | Notes |
| --- | --- | --- | --- |
| `src/main.ts` | Bootstraps Angular app | Angular runtime | Entry point |
| `src/app/app.ts` | Root component with `router-outlet` | `main.ts` | No auth logic itself |
| `src/app/app.config.ts` | Registers router, OIDC provider, HTTP interceptor, app initializer | Angular bootstrap | Central auth wiring point |
| `src/app/app.routes.ts` | Defines public and protected routes | Router | Applies `authGuard` to `/app` |
| `src/environments/environment.model.ts` | Defines auth-related config types | Environment files, OIDC config builder | Includes `mode`, `authority`, `clientId`, etc. |
| `src/environments/environment.ts` | Production auth config | `buildOidcConfiguration`, `AuthService` | Currently mock-oriented |
| `src/environments/environment.development.ts` | Development auth config | `buildOidcConfiguration`, `AuthService` | Currently real OIDC config |
| `src/app/core/auth/auth.ts` | App auth facade, mock flow, OIDC wrapper, user mapping, return URL handling | Guard, login page, shell, home page | Main auth service |
| `src/app/core/auth/auth-guard.ts` | Protects `/app` routes for authenticated users | Router | No role enforcement |
| `src/app/core/auth/auth-token-interceptor.ts` | Wraps library auth interceptor | `app.config.ts` | No project-specific logic |
| `src/app/core/auth/authenticated-user.ts` | App-specific authenticated user model | `AuthService`, UI components | Derived from OIDC user data |
| `src/app/core/auth/oidc-auth.config.ts` | Builds OIDC config for library | `app.config.ts` | Maps environment into library config |
| `src/app/features/auth/login/login.routes.ts` | Declares `/login` route | `app.routes.ts` | Public route |
| `src/app/features/auth/login/login-page/login-page.ts` | Handles login UI action and reads `returnUrl` | Login template | Calls `AuthService.login()` |
| `src/app/features/auth/login/login-page/login-page.html` | Login screen UI | `LoginPage` | Displays loading/error state |
| `src/app/features/home/home.routes.ts` | Declares `/` route | `app.routes.ts` | Public route |
| `src/app/features/home/home-page/home-page.ts` | Chooses CTA target based on auth state | Home template | Reads `AuthService.isAuthenticated()` |
| `src/app/features/home/home-page/home-page.html` | Public landing page | `HomePage` | Contains login entry link |
| `src/app/core/layout/app-shell/app-shell.ts` | Protected shell, logout handler, menu filtering by role | `/app` route | Uses `AuthService.user()` |
| `src/app/core/layout/app-shell/app-shell.html` | Protected shell layout with `router-outlet` | `AppShell` | Only reachable after auth guard |
| `src/app/core/layout/navbar/navbar.ts` | Presentational navbar API | `AppShell` | Receives user and sign-out events |
| `src/app/core/layout/navbar/navbar.html` | Auth-aware navbar UI | `Navbar` | Displays current user |
| `src/app/core/navigation/navigation-item.ts` | Type for navigation entries | Navigation config and shell | Includes optional `requiredRole` |
| `src/app/core/navigation/app-navigation.ts` | Navigation model with role metadata | `AppShell`, portfolio routes | Contains `admin` menu item with `requiredRole: 'admin'` |
| `src/app/features/portfolio/portfolio.routes.ts` | Protected child routes under `/app` | `app.routes.ts` | Creates routes for all navigation items, including admin |
| `src/app/features/portfolio/portfolio-page/portfolio-page.ts` | Displays current private section | Portfolio routes | No extra auth logic |
| `package.json` | Declares auth dependency | Build/runtime | Includes `angular-auth-oidc-client` |

---

# 12. Improvement Opportunities

Improvements only. No implementation is included here.

## 1. Add route-level authorization guards for roles

Why:

- UI filtering is not sufficient authorization

Benefits:

- actual enforcement for `admin` and future protected modules

Complexity:

- low to medium

## 2. Base `isAuthenticated` on the library's authenticated state

Why:

- current app auth status is inferred from mapped user presence

Benefits:

- clearer separation between identity mapping and authentication truth

Complexity:

- low

## 3. Define `secureRoutes` explicitly

Why:

- current interceptor configuration is effectively inert for API calls

Benefits:

- predictable bearer token injection

Complexity:

- low

## 4. Introduce a dedicated authorization service or policy layer

Why:

- authorization logic is currently split across a guard and a menu filter

Benefits:

- single source of truth for claims, roles, and route decisions

Complexity:

- medium

## 5. Clarify user-data source for roles

Why:

- `realm_access.roles` may not always be present in userinfo payloads

Benefits:

- more reliable role extraction and future RBAC

Complexity:

- medium

## 6. Add a dedicated callback route/component

Why:

- global callback handling via initializer is harder to debug and reason about

Benefits:

- clearer protocol boundaries and error handling

Complexity:

- medium

## 7. Add explicit 401/403 response handling strategy

Why:

- future API integration will need consistent behavior on auth failures

Benefits:

- better session recovery, logout, and user experience

Complexity:

- medium

## 8. Align mock mode behavior more closely with OIDC mode

Why:

- current persistence and expiry behavior differs significantly

Benefits:

- more realistic testing and fewer environment-specific surprises

Complexity:

- low to medium

## 9. Document actual Keycloak client expectations

Why:

- redirect URIs, role claims, refresh token behavior, and logout behavior depend on Keycloak config

Benefits:

- easier production debugging and environment setup

Complexity:

- low

## 10. Add auth-focused tests

Why:

- current code has minimal coverage around auth flow and authorization decisions

Benefits:

- safer future refactors
- clearer expected behavior

Complexity:

- medium
