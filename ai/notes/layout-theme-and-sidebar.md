# Layout Theme And Sidebar Note

## Scope

This note covers the Tailwind theme and sidebar layout work. It is separate from the `/api/me` connection precedent.

## What Changed

- Centralized the active UI palette in Tailwind v4 theme tokens in `src/tailwind.css`.
- Replaced repeated layout color literals with semantic theme tokens in the shell, navbar, sidebar, shared status message, and current page styles.
- Added a desktop sidebar collapse/expand control in the authenticated shell.
- Kept the mobile navigation toggle behavior separate so small-screen navigation still opens in the full readable layout.

## Theme Tokens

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

## Validation Focus

- `npm run build`
- Confirm the desktop navbar shows a sidebar toggle button.
- Confirm the sidebar collapses to a compact icon/number-first state and expands back to the full layout.
- Confirm main content gains width when the sidebar is compact.
- Confirm mobile navigation still opens and remains readable.
- Confirm updated borders, surfaces, text, and accent colors still match the existing design direction.
