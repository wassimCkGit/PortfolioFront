---
name: angular-feature-builder
description: Create or update Angular features in this repository using a spec-first workflow. Use when the user wants to add a feature, connect a new API endpoint, introduce a new page or feature route, change authenticated app behavior, or implement a documented requirement and expects analysis, specs, implementation guidance, tests, and validation before and after code changes.
---

# Angular Feature Builder

Analyze and implement Angular feature work in this repository with a spec-first workflow. Keep the skill focused on feature delivery discipline, not broad UI redesign.

## Workflow

1. Read `AGENTS.md` first.
2. Inspect the real repository structure before proposing implementation.
3. Classify the request:
   - Full feature: create `ai/specs/<feature-id>/`
   - Smaller implementation precedent: create `ai/notes/<topic>.md`
4. Inspect the closest precedent before planning:
   - API/data work: inspect `src/app/core/api/**`, `src/app/features/overview/overview-page/**`, environments, and auth.
   - Authenticated route work: inspect `src/app/core/layout/**`, `src/app/app.routes.ts`, `src/app/features/portfolio/portfolio.routes.ts`.
5. Create the documentation artifact before changing code.
6. Document functional behavior, implementation plan, assumptions, risks, validation, and open questions.
7. Implement only after the spec or note exists.
8. Add or update tests where practical.
9. Run validation commands and report outcomes, changed files, manual test steps, and unresolved questions.

## Required Inspections

Always inspect these first:

- `AGENTS.md`
- `package.json`
- `angular.json`
- `src/app/app.routes.ts`
- `src/app/app.config.ts`
- `src/environments/environment.model.ts`
- `src/environments/environment.ts`
- `src/environments/environment.development.ts`
- `ai/specs/**`
- `ai/notes/**`

Inspect these when relevant:

- `src/app/core/auth/**`
- `src/app/core/layout/**`
- `src/app/core/api/**`
- `src/app/shared/**`
- `docs/auth-audit.md`

## Repo Rules

- Use standalone Angular components without explicitly setting `standalone: true`.
- Do not explicitly set `ChangeDetectionStrategy.OnPush`.
- Use signals for local component state and `computed()` for derived state.
- Use `inject()` instead of constructor injection.
- Avoid `any`; use `unknown` when needed.
- Use native Angular control flow.
- Do not use `ngClass` or `ngStyle`.
- Keep services single-responsibility.
- Keep accessibility and WCAG AA in scope.
- Keep API base URLs in environment files.
- Reuse the existing auth interceptor/token mechanism instead of ad hoc auth header logic.
- Validate unknown API payloads before trusting them.
- Use safe user-facing error messages.

## Spec Decision

Create a full `ai/specs/<feature-id>/` set when the request is non-trivial:

- new endpoint integration
- new route/page
- auth or environment implications
- multiple files with behavior changes
- meaningful testing or rollout risk

Create an `ai/notes/<topic>.md` note when the work is narrower but still establishes reusable precedent.

Use the bundled templates in `assets/templates/` instead of inventing a fresh spec layout.

## Implementation Guidance

- For API work, mirror the `/api/me` precedent documented in `references/api-precedent.md`.
- For auth or protected-route work, load `references/auth-environment-patterns.md`.
- For repo-wide rules and file placement, load `references/repo-conventions.md`.
- Keep route-facing pages under `src/app/features/`.
- Keep cross-feature services under `src/app/core/`.
- Keep reusable UI in `src/app/shared/`.

## Validation

- Confirm the spec or note exists before code edits.
- Review route impact.
- Review auth/environment impact.
- Use typed contracts for external data.
- Add or update tests where practical.
- Run `npm run build`.
- Run `npm test`.

## Boundaries

Do not use this skill for:

- pure visual redesign work
- Tailwind theme-only refactors
- screenshot-driven layout refreshes

Use `tailwind-ui-refactor` for those.
