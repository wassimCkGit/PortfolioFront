# Theme Token Guidelines

## Current Theme Source

The repository uses Tailwind v4 theme tokens in:

- `src/tailwind.css`

Do not assume a separate `tailwind.config.js`.

## Current Token Direction

The current semantic token set includes:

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

## Rules

- Reuse existing semantic tokens before adding new ones.
- Use the current UI palette as the default source of truth.
- Prefer tokenized palette changes over repeated literal replacements.
- Avoid introducing a second parallel theming system.
