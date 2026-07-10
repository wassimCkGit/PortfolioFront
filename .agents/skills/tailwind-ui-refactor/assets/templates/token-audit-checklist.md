# Token Audit Checklist

- Inspect `src/tailwind.css`.
- Search affected files for repeated hardcoded colors.
- Reuse existing semantic tokens before adding new ones.
- Update theme tokens first when the same semantic appears in multiple places.
- Confirm the refactor preserves the current visual direction unless redesign was requested.
