# Layout Precedent

Use the recent shell and theme refactor as the default precedent for layout-oriented work.

## Source Files

- `src/tailwind.css`
- `src/styles.scss`
- `src/app/core/layout/app-shell/**`
- `src/app/core/layout/navbar/**`
- `src/app/core/layout/side-menu/**`
- `src/app/shared/ui/status-message/**`
- `ai/notes/layout-theme-and-sidebar.md`

## Pattern To Follow

- Centralize palette semantics in Tailwind theme tokens.
- Consume those tokens from SCSS files through semantic component classes.
- Preserve the current visual direction unless the user asks for redesign.
- Keep mobile and desktop navigation behaviors distinct.
