# Tailwind Layout Patterns

## Inspect First

- `src/app/core/layout/app-shell/**`
- `src/app/core/layout/navbar/**`
- `src/app/core/layout/side-menu/**`
- `src/styles.scss`

## Current Layout Model

- Protected shell under `/app`
- top navbar
- left sidebar
- content outlet
- mobile menu state
- desktop sidebar collapse state

## Rules

- Preserve the distinction between mobile menu opening and desktop sidebar collapse.
- Keep navigation usable in compact states.
- Let main content reclaim width when side navigation is compact.
- Preserve semantic buttons and ARIA state for layout toggles.
