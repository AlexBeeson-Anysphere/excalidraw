# AGENTS.md

## Cursor Cloud specific instructions

Excalidraw is a Yarn (v1) workspaces monorepo. Node >= 18 and Yarn `1.22.22` are required and already present in the cloud VM. Dependencies are installed by the startup update script (`yarn install`), so you normally do not need to reinstall.

### Services

The only service required for end-to-end development of the web app (`excalidraw-app`, i.e. excalidraw.com) is the Vite dev server. The app is local-first (autosaves drawings to the browser via IndexedDB), so no backend is needed to draw, export, or test core editor functionality.

- Start the dev server: `yarn start` (runs Vite). It serves on `http://localhost:3001` (port set by `VITE_APP_PORT` in `.env.development`).
- Optional/external backends are NOT in this repo and are not needed for normal development: real-time collaboration (`excalidraw-room`, expects `localhost:3002`), AI backend (`localhost:3016`), and Excalidraw+ (`localhost:3000`). Share links and library browsing default to remote dev hosts and work without local setup.

### Standard commands (from repo root)

These are defined in the root `package.json`; refer there for the full list.

- Lint: `yarn test:code`
- Typecheck: `yarn test:typecheck`
- Tests (single run): `yarn test:app --watch=false` (plain `yarn test` runs Vitest in watch mode)
- Update snapshots before committing: `yarn test:update`
- Build app: `yarn build`
- Auto-fix lint+format: `yarn fix`

### Notes / gotchas

- `yarn install` emits many `unmet peer dependency` warnings (React 19 vs Radix UI peer ranges). These are benign and do not break install, build, or runtime.
- Tests log `Error JSON parsing firebase config. Supplied value: undefined` to stderr; this is expected in the test environment and tests still pass.
- The production build warns about chunks > 500 kB and a stale `caniuse-lite`; both are non-blocking.
