# Angular Feature Builder And Tailwind UI Refactor Analysis

## Scope

This document analyzes the current Angular repository before creating two Codex/ChatGPT Skills:

1. `angular-feature-builder`
2. `tailwind-ui-refactor`

This is analysis only. It does not define the final skill folders, `SKILL.md` files, or zip artifacts.

## Repository Analysis

### Project Structure

- App source lives under `src/`.
- Architecture is split by responsibility:
  - `src/app/core/` for cross-cutting runtime concerns such as auth, layout, navigation, and API services.
  - `src/app/features/` for route-facing user areas such as `home`, `auth/login`, `overview`, and `portfolio`.
  - `src/app/shared/` for reusable UI pieces such as `status-message`.
- Documentation and planning already use two separate buckets:
  - `ai/specs/` for feature-level analysis and implementation planning.
  - `ai/notes/` for focused implementation notes that are not full feature specs.
- Existing docs outside `ai/` currently include `docs/auth-audit.md`.

### Angular Version And Build Setup

- Angular packages are `^22.0.0`.
- CLI and build tooling are `^22.0.5`.
- The app uses the standalone bootstrap path:
  - `src/main.ts`
  - `src/app/app.config.ts`
  - `src/app/app.routes.ts`
- `provideHttpClient(withInterceptors([...]))` is configured centrally in `app.config.ts`.
- Build uses `@angular/build:application`.
- Test uses `@angular/build:unit-test`.
- Production and development environments are swapped via `angular.json` file replacements.

### Tailwind Setup

- Tailwind is installed in v4 style.
- PostCSS integration is declared in `.postcssrc.json`.
- Angular global styles include:
  - `src/tailwind.css`
  - `src/styles.scss`
- There is no separate `tailwind.config.*` file at the moment.
- Theme tokens are currently centralized in `src/tailwind.css` using `@theme`.
- Current semantic tokens include:
  - `app-bg`
  - `app-bg-alt`
  - `app-surface`
  - `app-surface-muted`
  - `app-border`
  - `app-text`
  - `app-text-muted`
  - `app-accent`
  - `app-accent-soft`
  - `app-primary`
  - `app-primary-hover`
  - `app-contrast-text`
  - `app-warm-glow`
  - `app-warm-glow-soft`
- Current styling still leans heavily on SCSS files that consume CSS custom properties from the Tailwind theme, rather than heavy inline Tailwind utility usage in templates.

### Routing And Layout Structure

- Root routes:
  - `/` -> home feature
  - `/login` -> login feature
  - `/app` -> authenticated shell
- `AppShell` wraps the protected area and owns:
  - navbar
  - side menu
  - content outlet
  - mobile menu state
  - desktop sidebar collapse state
- Portfolio child routing is driven from `NAVIGATION_ITEMS`.
- `/app/overview` is the first specialized authenticated page.
- Other `/app/*` sections still use the generic `PortfolioPage` placeholder model.

### Component Organization

- Components are standalone by default and do not explicitly set `standalone: true`.
- Components use `inject()` rather than constructor injection for services.
- Inputs/outputs use `input()` and `output()`.
- Local state prefers signals and `computed()`.
- Templates use Angular native control flow:
  - `@if`
  - `@for`
  - `@switch`
- Small focused components exist, for example:
  - `StatusMessage`
  - `Navbar`
  - `SideMenu`
- Feature pages currently use external HTML and SCSS files.

### Styling Conventions

- Global baseline styles live in `src/styles.scss`.
- Theme tokens live in `src/tailwind.css`.
- Most page and layout styling is SCSS-based, not utility-heavy markup.
- The current approach is:
  - semantic class names in templates
  - SCSS files for layout and surface composition
  - Tailwind theme tokens exposed as CSS variables for palette consistency
- Accessibility styling is already present:
  - global `:focus-visible` outline
  - semantic buttons and links
  - live region usage on status/error surfaces

### Testing Setup

- `npm test` runs `ng test`.
- The unit-test builder uses Vitest under the Angular builder.
- Current tests are focused on:
  - component creation
  - UI state transitions
  - auth service instantiation
  - HTTP service request composition and shape validation
- HTTP tests use:
  - `provideHttpClient()`
  - `provideHttpClientTesting()`
  - `HttpTestingController`

### Existing Spec And Documentation Folders

- `ai/specs/001-first-api-connection/`
  - `functional-spec.md`
  - `implementation-plan.md`
  - `open-questions.md`
  - `assumptions.md`
  - `risks-and-edge-cases.md`
  - `validation-test-checklist.md`
- `ai/notes/layout-theme-and-sidebar.md`
- `docs/auth-audit.md`

### API Connection Precedent

The current first API precedent is `/api/me`:

- `MeApiService` in `src/app/core/api/me-api.service.ts`
- `MeResponse` contract in `src/app/core/api/me-response.ts`
- `OverviewPage` owns local loading/success/error state with a signal
- The service validates response shape instead of trusting unknown payloads
- Errors are translated into safe user-facing messages
- API origin comes from typed environment files via `apiBaseUrl`
- Requests rely on the existing auth interceptor setup instead of ad hoc headers in components

This precedent is the strongest current reference for future feature-building automation.

### Auth, CORS, And Environment Configuration Patterns

- Environment model is typed in `src/environments/environment.model.ts`.
- Environment files define:
  - `apiBaseUrl`
  - `production`
  - `appName`
  - `oidc` config block
- Auth supports two modes:
  - `mock`
  - `oidc`
- OIDC config is built centrally in `src/app/core/auth/oidc-auth.config.ts`.
- HTTP auth is delegated to `angular-auth-oidc-client` through `authTokenInterceptor`.
- `secureRoutes` comes from the environment config and controls bearer-token attachment.
- The app already documents auth behavior and risks in `docs/auth-audit.md`.
- Relevant environment/network assumptions already exist in `ai/specs/001-first-api-connection/assumptions.md`:
  - HTTPS local backend
  - trusted dev certificate
  - CORS allowed origin
  - token attachment through the current interceptor path

### AGENTS.md Conventions That Must Shape Both Skills

- Read `AGENTS.md` first on every run.
- Use standalone Angular components without explicitly setting `standalone: true`.
- Do not explicitly set `ChangeDetectionStrategy.OnPush`.
- Use signals for local state.
- Use `computed()` for derived state.
- Use `inject()` instead of constructor injection.
- Avoid `any`; prefer `unknown` when uncertainty exists.
- Prefer small single-responsibility services and components.
- Use native Angular control flow instead of structural directives.
- Do not use `ngClass` or `ngStyle`.
- Keep accessibility and WCAG AA in scope, including focus and ARIA behavior.

## Skill 1: angular-feature-builder

### 1. Purpose

Create a disciplined feature-delivery workflow that forces repo analysis, spec creation, implementation planning, risk capture, and validation design before code changes begin.

This skill should be the project-specific “feature analysis and execution guardrail” for Angular work in this repository.

### 2. Trigger Conditions

Use when the user wants to:

- add a new feature
- connect a new API endpoint
- introduce a new page or feature route
- change authenticated app behavior
- implement a documented requirement in this repo
- create or update `ai/specs/...` before coding
- follow the same precedent as the `/api/me` implementation

Do not use for:

- purely cosmetic one-line changes
- trivial typo fixes with no behavior impact
- pure skill creation tasks
- pure design-only analysis with no feature implementation intent

### 3. Expected User Input

The skill should expect some combination of:

- feature goal
- target route or component
- backend endpoint or data source
- expected UI behavior
- constraints from auth, environment, or accessibility
- validation commands if specified
- branch or repo-specific instructions if provided

Ideal inputs:

- goal statement
- affected path or route
- endpoint or contract if API-related
- acceptance criteria
- “document first” expectation

### 4. Expected Output

The skill should produce:

- repository-aware analysis
- a spec folder under `ai/specs/<feature-id>/` when the change is substantial
- a short implementation note under `ai/notes/` when the change is not a full feature but still needs design traceability
- an implementation plan tied to actual repo structure
- code changes only after spec/planning files exist
- tests or test updates when practical
- final validation summary

### 5. Step-By-Step Workflow The Skill Should Enforce

1. Read `AGENTS.md`.
2. Inspect the relevant repository structure before proposing implementation.
3. Identify whether the work is:
   - a new feature requiring `ai/specs/...`
   - a smaller implementation requiring `ai/notes/...`
4. Inspect the closest project precedent.
   - For API work: inspect `core/api`, `overview-page`, environments, and auth.
   - For layout work: inspect shell, navbar, side menu, and theme tokens.
5. Create the spec set before code changes when the feature is non-trivial.
6. Document:
   - functional behavior
   - implementation plan
   - assumptions
   - risks and edge cases
   - validation checklist
   - open questions
7. Inspect route, auth, environment, service, and test patterns that the implementation should mirror.
8. Implement with repo conventions:
   - signals
   - typed contracts
   - dedicated service layer
   - environment-driven configuration
9. Add or update tests.
10. Run required validation commands.
11. Report changed files, manual test steps, and remaining questions.

### 6. Files/Folders The Skill Should Always Inspect

- `AGENTS.md`
- `package.json`
- `angular.json`
- `src/app/app.routes.ts`
- `src/app/app.config.ts`
- `src/environments/environment.model.ts`
- `src/environments/environment.ts`
- `src/environments/environment.development.ts`
- `src/app/core/auth/**`
- `src/app/core/layout/**` when the feature touches authenticated UI
- `src/app/core/api/**` for API work
- `src/app/shared/**` for reusable UI patterns
- `ai/specs/**`
- `ai/notes/**`
- `docs/auth-audit.md` when auth, protected routes, or token behavior may matter

### 7. Project-Specific Rules From This Repo

- Prefer spec-first delivery for non-trivial work.
- Reuse the `/api/me` precedent rather than inventing a second API pattern.
- Keep API base URLs in environment files.
- Reuse the existing auth interceptor/token mechanism; do not add ad hoc auth headers without justification.
- Validate unknown API responses before trusting them.
- Use safe user-facing error messages.
- Preserve standalone/signal-based Angular patterns.
- Keep services in `core/` when they are cross-feature concerns.
- Keep shared presentational UI in `shared/ui/`.
- Respect role-aware navigation patterns already present in `AppShell`.
- Treat mock and OIDC auth modes as real constraints during planning.

### 8. Reusable Templates/References That Should Be Bundled Into The Skill

- Spec folder template:
  - `functional-spec.md`
  - `implementation-plan.md`
  - `open-questions.md`
  - `assumptions.md`
  - `risks-and-edge-cases.md`
  - `validation-test-checklist.md`
- Reference example:
  - `ai/specs/001-first-api-connection/**`
- Smaller-note template reference:
  - `ai/notes/layout-theme-and-sidebar.md`
- Auth/environment reference:
  - `docs/auth-audit.md`
- API precedent reference:
  - `src/app/core/api/me-api.service.ts`
  - `src/app/core/api/me-response.ts`
  - `src/app/features/overview/overview-page/**`

### 9. Validation Checklist

- `AGENTS.md` reviewed first
- relevant structure inspected before editing
- spec or note created before code edits
- route impact reviewed
- auth/environment impact reviewed
- service layer used when behavior touches external data
- signals used for local component state
- no `any`
- no `ngClass`/`ngStyle`
- native Angular control flow used
- accessibility states included
- tests added or updated where reasonable
- `npm run build`
- `npm test`

### 10. Risks And Edge Cases

- Over-creating full specs for changes that only need a note
- Missing auth implications for protected features
- Forgetting `secureRoutes` when adding API endpoints
- Implementing features against mock auth behavior only
- Introducing untyped API handling
- Repeating layout or status-message patterns instead of reusing current components
- Assuming every route deserves a dedicated feature folder when the current repo still mixes specialized and placeholder pages

### 11. Open Questions Before Creating The Skill

1. Should the skill always require a six-file spec set for any non-trivial feature, or is there a threshold based on scope?
2. Should API features always live under `core/api/` with one service per endpoint area, or is a broader domain API service acceptable?
3. Should the skill explicitly enforce updating `docs/auth-audit.md` when auth-related behavior changes?
4. Should the skill distinguish between feature work in authenticated `/app` routes and public routes?
5. Should the skill create feature IDs using numeric prefixes like `001-...` every time, and if so what naming rule should it follow?

## Skill 2: tailwind-ui-refactor

### 1. Purpose

Guide safe UI refactors in this repository by combining visual intent, affected component paths, Tailwind theme inspection, responsive/accessibility review, and validation before and after styling changes.

This skill should be specifically tuned to this repo’s hybrid approach:

- Tailwind v4 theme tokens
- SCSS-based component styling
- semantic classes in templates
- authenticated shell layout with navbar/sidebar/content regions

### 2. Trigger Conditions

Use when the user wants to:

- refactor the UI visually without changing product behavior
- centralize colors or spacing
- update Tailwind theme tokens
- improve layout responsiveness
- adjust navbar/sidebar/shell behavior
- restyle existing components to match a screenshot or visual goal
- clean up repeated hardcoded color usage
- improve accessibility or focus behavior in the UI layer

Do not use for:

- feature/API implementation with minimal styling
- entirely new app scaffolding
- backend/API-only tasks

### 3. Expected User Input

The skill should expect:

- a visual goal or design direction
- screenshot, mock, or description of desired UI changes
- affected components or route
- layout constraints
- responsiveness expectations
- palette/theming goals
- accessibility requirements

Ideal inputs:

- screenshots of current and target states
- list of impacted components
- whether the work is theme-level, layout-level, or component-level

### 4. Expected Output

The skill should produce:

- UI/layout analysis grounded in the actual repo structure
- a decision on whether the work belongs in:
  - `ai/notes/`
  - or a full `ai/specs/` feature folder
- theme/token changes when needed
- component/template/style updates
- accessibility-conscious interaction changes
- validation steps for render, responsiveness, and navigation

### 5. Step-By-Step Workflow The Skill Should Enforce

1. Read `AGENTS.md`.
2. Inspect Tailwind integration:
   - `src/tailwind.css`
   - `src/styles.scss`
   - `angular.json`
   - `.postcssrc.json`
3. Inspect the affected templates and SCSS files.
4. Determine whether the repo is using:
   - inline utility classes
   - SCSS consuming theme tokens
   - or a hybrid approach
5. Identify existing semantic palette tokens before adding new ones.
6. Use current UI colors as the source of truth unless the user explicitly wants a redesign.
7. Decide whether the change is:
   - palette refactor
   - layout behavior change
   - component visual cleanup
   - responsive/accessibility refinement
8. Create an `ai/notes/...` file for targeted UI/system work, or a full spec if the refactor is large and behavioral.
9. Update theme tokens first when repeated literal colors or repeated style semantics are involved.
10. Refactor affected SCSS/templates to consume those tokens consistently.
11. Preserve visual design unless a redesign is requested.
12. Validate:
   - desktop
   - mobile
   - focus states
   - navigation usability
   - build stability

### 6. Files/Folders The Skill Should Always Inspect

- `AGENTS.md`
- `package.json`
- `angular.json`
- `.postcssrc.json`
- `src/tailwind.css`
- `src/styles.scss`
- `src/app/core/layout/**`
- affected `src/app/features/**` files
- affected `src/app/shared/**` files
- `ai/notes/**`
- `ai/specs/**`

When shell/layout is involved, always inspect:

- `src/app/core/layout/app-shell/**`
- `src/app/core/layout/navbar/**`
- `src/app/core/layout/side-menu/**`

### 7. Project-Specific Rules From This Repo

- Do not assume a traditional `tailwind.config.js`; Tailwind v4 theme currently lives in `src/tailwind.css`.
- Prefer semantic theme tokens over duplicated color literals.
- Do not over-engineer with additional CSS variable systems; the repo already uses the Tailwind theme variable path.
- Preserve the current visual design by default.
- Keep templates simple; avoid excessive utility soup unless the repo clearly moves in that direction later.
- Respect the existing shell model:
  - mobile menu toggle
  - desktop sidebar collapse
  - protected route shell
- Maintain WCAG AA focus and interaction behavior.
- Use proper button semantics and ARIA attributes for interactive layout controls.

### 8. Reusable Templates/References That Should Be Bundled Into The Skill

- Tailwind/theme reference:
  - `src/tailwind.css`
- Global UX baseline reference:
  - `src/styles.scss`
- Layout references:
  - `src/app/core/layout/app-shell/**`
  - `src/app/core/layout/navbar/**`
  - `src/app/core/layout/side-menu/**`
- Shared status/accessibility surface:
  - `src/app/shared/ui/status-message/**`
- Existing UI refactor note:
  - `ai/notes/layout-theme-and-sidebar.md`

Potential bundled templates:

- short UI implementation note template for `ai/notes/`
- visual validation checklist template
- token audit checklist for repeated literal colors

### 9. Validation Checklist

- `AGENTS.md` reviewed first
- Tailwind integration inspected before editing
- affected components and layout wrappers inspected
- existing theme tokens reused where possible
- no visual change beyond requested scope
- desktop layout validated
- mobile layout validated
- keyboard/focus behavior validated
- ARIA labels/states preserved or improved
- navigation still usable
- `npm run build`
- `npm test` when markup/behavior changed enough to justify test coverage

### 10. Risks And Edge Cases

- Assuming the repo is utility-first when it is currently SCSS-first with Tailwind theme tokens
- Adding redundant palette tokens instead of reusing existing semantic ones
- Refactoring styles in a way that silently changes public pages and authenticated pages inconsistently
- Breaking the separate desktop-collapse and mobile-menu behaviors
- Introducing inaccessible compact navigation states
- Conflating visual refactor work with feature/API implementation work
- Missing the distinction between layout notes and full feature specs

### 11. Open Questions Before Creating The Skill

1. Should the skill require screenshots whenever the request mentions “refactor UI”, or only when the visual target is ambiguous?
2. Should the skill default to creating an `ai/notes/...` file for all layout/theme work, or only for changes that establish reusable precedent?
3. Should the skill explicitly include a “token audit” step that searches for repeated hardcoded colors across the whole repo?
4. Should it be allowed to migrate SCSS-heavy components toward inline Tailwind utilities, or should it preserve the current semantic-class-plus-SCSS style unless explicitly requested?
5. Should viewport validation be limited to responsive checks by reasoning/build, or should future versions of the skill expect screenshot-based verification tooling?

## Recommended Skill Boundaries

### `angular-feature-builder`

Keep this skill focused on:

- feature analysis
- repo-aware planning
- spec creation
- implementation workflow
- testing and validation discipline

Do not overload it with:

- deep visual redesign methodology
- screenshot interpretation workflows
- token/palette audit logic beyond what a feature minimally needs

### `tailwind-ui-refactor`

Keep this skill focused on:

- theme inspection
- layout/component visual refactor workflow
- accessibility-aware UI behavior changes
- responsive validation

Do not overload it with:

- API-service creation rules
- backend contract analysis
- full feature business-spec creation unless the UI change also changes product behavior materially

## Recommended Bundled References When The Skills Are Actually Created

### For `angular-feature-builder`

- `references/repo-conventions.md`
- `references/api-precedent.md`
- `references/auth-environment-patterns.md`
- `assets/spec-template/` or equivalent reusable markdown skeletons

### For `tailwind-ui-refactor`

- `references/tailwind-layout-patterns.md`
- `references/theme-token-guidelines.md`
- `references/accessibility-ui-checklist.md`
- `references/layout-precedent.md`

## Final Recommendation

These two skills should be created separately.

They overlap in repository inspection and validation discipline, but their core workflows are different:

- `angular-feature-builder` is implementation-process-first
- `tailwind-ui-refactor` is visual-system-and-layout-first

The best result will come from sharing a small amount of repo-specific reference material between them while keeping each `SKILL.md` narrow and trigger-oriented.
