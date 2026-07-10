---
name: tailwind-ui-refactor
description: Refactor UI and layout work in this repository using the current Tailwind v4 theme and SCSS conventions. Use when the user wants to centralize colors, update Tailwind theme tokens, improve layout responsiveness, adjust navbar or sidebar behavior, restyle existing components from a screenshot or visual goal, or improve accessibility in the UI layer without turning the work into a backend or API feature workflow.
---

# Tailwind UI Refactor

Refactor visuals and layout safely in this repository. Keep the skill focused on theme, layout, responsiveness, and accessibility, not general feature implementation.

## Workflow

1. Read `AGENTS.md`.
2. Inspect Tailwind integration first:
   - `src/tailwind.css`
   - `src/styles.scss`
   - `angular.json`
   - `.postcssrc.json`
3. Inspect the affected templates and SCSS files.
4. Determine the actual styling mode in play:
   - semantic classes plus SCSS
   - Tailwind theme tokens
   - limited inline utilities
5. Reuse existing semantic tokens before adding new ones.
6. Use the current UI as the source of truth unless the user explicitly requests a redesign.
7. Decide whether the work needs:
   - a short `ai/notes/...` note
   - or a full `ai/specs/...` folder because behavior changes materially
8. Update theme tokens first when repeated color or surface semantics are involved.
9. Refactor affected SCSS and templates consistently.
10. Validate desktop, mobile, focus behavior, ARIA state, and navigation usability.

## Required Inspections

- `AGENTS.md`
- `package.json`
- `angular.json`
- `.postcssrc.json`
- `src/tailwind.css`
- `src/styles.scss`
- `ai/notes/**`
- `ai/specs/**`

When layout is involved, always inspect:

- `src/app/core/layout/app-shell/**`
- `src/app/core/layout/navbar/**`
- `src/app/core/layout/side-menu/**`

Also inspect affected files under:

- `src/app/features/**`
- `src/app/shared/**`

## Repo Rules

- Do not assume a `tailwind.config.js`; the repo uses Tailwind v4 theme tokens in `src/tailwind.css`.
- Prefer semantic theme tokens over duplicated literals.
- Do not add an extra CSS variable system unless the existing pattern cannot support the change.
- Preserve the current visual direction by default.
- Keep templates readable; avoid utility overload unless explicitly requested.
- Maintain WCAG AA focus and interaction behavior.
- Use real buttons and ARIA state for interactive controls such as collapsible navigation.

## Reference Loading

- Load `references/theme-token-guidelines.md` for palette and token decisions.
- Load `references/tailwind-layout-patterns.md` for shell, navbar, and sidebar work.
- Load `references/accessibility-ui-checklist.md` for focus, keyboard, and ARIA review.
- Load `references/layout-precedent.md` when the work resembles the existing shell/sidebar theme refactor.

## Documentation Decision

Create an `ai/notes/...` note for targeted theme or layout precedent work.

Escalate to a full `ai/specs/...` feature folder only when the UI change also changes product behavior in a larger way.

Use the bundled templates in `assets/templates/` instead of inventing a fresh note/checklist shape.

## Validation

- Confirm the Tailwind integration was inspected before edits.
- Confirm affected layout wrappers and components were inspected.
- Reuse existing tokens where possible.
- Validate desktop layout.
- Validate mobile layout.
- Validate focus states and keyboard navigation.
- Validate ARIA labels or `aria-expanded` changes.
- Run `npm run build`.
- Run `npm test` when the markup or behavior changes enough to justify it.

## Boundaries

Do not use this skill for:

- API-service creation
- backend contract analysis
- general feature planning and spec-first delivery

Use `angular-feature-builder` for those.
