# Bongoboti admin

React 19, Vite, TypeScript, Tailwind v4, react-query 4. Package manager: yarn.

## UI rules

- Follow `DESIGN_SYSTEM.md`. Read the matching section before any UI work.
- Build pages from `@/Components/ui`. No raw `<input>`, `<select>`, `<textarea>`,
  `<table>` or hand-styled `<button>` in pages, and no hex colours or one-off sizes.
- A missing pattern is added to `ui` and documented, not drawn in the page.
- The maroon brand palette in `src/App.css` is fixed.
- Every view covers loading, empty, error and long content, and works at 390px.

## Checks

`npx tsc --noEmit -p .`, `npx eslint <files>`, `yarn build`. There is no test runner.

The local backend uses the live cloud database: don't save, delete or send anything
while testing.
