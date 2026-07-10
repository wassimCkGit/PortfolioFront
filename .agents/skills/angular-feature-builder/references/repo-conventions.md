# Repo Conventions

## Must Read First

- Always read `AGENTS.md` before planning or editing.

## Angular Rules

- Standalone components only. Do not set `standalone: true`.
- Do not explicitly set `ChangeDetectionStrategy.OnPush`.
- Use signals for local state.
- Use `computed()` for derived state.
- Use `inject()` instead of constructor injection.
- Prefer focused components and services.
- Use native Angular control flow.
- Do not use `ngClass` or `ngStyle`.

## File Placement

- Route-facing user areas: `src/app/features/**`
- Cross-feature runtime concerns: `src/app/core/**`
- Reusable UI: `src/app/shared/**`
- Feature specs: `ai/specs/<feature-id>/`
- Smaller implementation notes: `ai/notes/<topic>.md`

## Validation

- Prefer adding or updating tests when behavior changes.
- Standard validation commands are `npm run build` and `npm test`.
