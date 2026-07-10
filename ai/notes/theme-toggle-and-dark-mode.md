# Tailwind Styling Refactor Note

## Scope

This note now covers the broader Tailwind-first styling refactor for the authenticated shell, shared status message, Overview page, and generic portfolio page. It supersedes the narrow theme-toggle-only focus and remains separate from the `/api/me` API precedent.

## Files Inspected

- `AGENTS.md`
- `src/tailwind.css`
- `src/styles.scss`
- `src/index.html`
- `src/app/app.config.ts`
- `src/app/core/theme/theme.service.ts`
- `src/app/core/layout/app-shell/app-shell.ts`
- `src/app/core/layout/app-shell/app-shell.html`
- `src/app/core/layout/app-shell/app-shell.scss`
- `src/app/core/layout/navbar/navbar.ts`
- `src/app/core/layout/navbar/navbar.html`
- `src/app/core/layout/navbar/navbar.scss`
- `src/app/core/layout/side-menu/side-menu.html`
- `src/app/core/layout/side-menu/side-menu.scss`
- `src/app/features/overview/overview-page.html`
- `src/app/features/overview/overview-page.scss`
- `src/app/features/portfolio/portfolio-page.html`
- `src/app/features/portfolio/portfolio-page.scss`
- `src/app/shared/ui/status-message/status-message.html`
- `src/app/shared/ui/status-message/status-message.scss`
- `ai/notes/layout-theme-and-sidebar.md`

## Theme Strategy

- Keep `src/tailwind.css` as the global Tailwind v4 entrypoint.
- Keep semantic `app-*` theme tokens as the shared color language for both Tailwind utilities and any remaining custom SCSS.
- Use Tailwind utilities as the default styling mechanism for layout, spacing, typography, borders, surfaces, and responsive behavior.
- Keep SCSS only for styles Tailwind does not express cleanly, especially the animated sun/moon toggle internals and a few stateful layout selectors.

## Investigation Findings

- `angular.json` correctly includes `src/tailwind.css` before `src/styles.scss`, so the Tailwind global stylesheet is loaded.
- `@import 'tailwindcss';` is active and the build emits Tailwind utilities.
- A temporary probe confirmed that `m-10`, `bg-red-500`, `bg-app-surface`, and `text-app-accent` all compile when used in Angular templates. The probe was removed after verification.
- The app looked like it only used two colors because too much visual styling still lived in broad component SCSS files instead of template utilities.
- Those SCSS files were not just duplicating layout and spacing; they also made it hard to see where palette semantics were actually being applied.
- The largest offenders were navbar, side-menu, app-shell, overview, portfolio, and status-message SCSS files, which were carrying generic layout, spacing, background, border, and text rules that Tailwind can express directly.
- The remaining SCSS is now limited mostly to the custom theme-toggle animation and a few selector-based layout states such as collapsed/mobile navigation behavior.

## Navbar Integration

- Add a real checkbox-based toggle to the existing navbar using the provided sun/moon visual base.
- Keep the control keyboard accessible and focus-visible.
- Reflect the current state through the checkbox checked state and accessible labeling.
- Keep the theme toggle in place but do not make dark/light mode the focus of this refactor.
- Style the navbar shell, controls, and typography with Tailwind utilities rather than broad navbar SCSS.

## Persistence Strategy

- Persist explicit user choice in `localStorage`.
- On first load, fall back to `prefers-color-scheme`.
- Apply the resolved theme as early as possible in `index.html` to reduce first-paint flicker.
- Mirror the active theme in an Angular service so the navbar stays repo-consistent and Angular-native.

## Accessibility Decisions

- Use a real form control instead of a fake clickable div.
- Keep an accessible name on the checkbox.
- Preserve focus-visible behavior from global styles.
- Keep the toggle usable on desktop and mobile navbar layouts.

## Styling Strategy Now Used

- Tailwind utilities now drive:
  - layout
  - spacing
  - typography
  - semantic text colors
  - surface colors
  - borders
  - radius
  - simple hover/focus states
  - responsive visibility and spacing
- Semantic theme utilities used directly in templates include:
  - `bg-app-surface`
  - `bg-app-surface-muted`
  - `bg-app-primary`
  - `text-app-text`
  - `text-app-text-muted`
  - `text-app-accent`
  - `border-app-border/15`
  - `border-app-accent/30`
- SCSS remains only where it still adds real value:
  - sun/moon toggle animation
  - collapsed side-menu descendant layout
  - shell background gradient

## Short Validation Checklist

- Confirm Tailwind global CSS is loaded from `angular.json`.
- Confirm `@import 'tailwindcss';` remains in `src/tailwind.css`.
- Confirm semantic utilities are used in templates, not only SCSS.
- Confirm navbar, side-menu, cards, muted text, accents, and buttons visibly use more than two colors in normal light mode.
- Confirm responsive shell and navigation still work.
- Run `npm run build`.

## Validation Focus

- `npm run build`
- Confirm built CSS contains generated utilities for semantic tokens.
- Confirm the temporary utility probe compiled during investigation and was removed afterward.
- Verify navbar, sidebar, active nav item, cards, buttons, and page text still render correctly.
- Verify responsive layout is not broken.
