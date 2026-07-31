# AGENTS.md

## Cursor Cloud specific instructions

This is the Excalidraw monorepo (Yarn 1 workspaces, Node >= 18). Dependencies are
installed automatically on VM startup via the update script (`yarn install` at the
repo root). The notes below are the non-obvious things worth knowing; standard
commands live in the root `package.json` `scripts` and in `CLAUDE.md`.

### Services

- **Excalidraw web app** (`excalidraw-app`) is the only service you need to run to
  test the product end to end. Start it from the repo root with `yarn start`
  (delegates to the app's `vite` dev server). It is local-first, so the whiteboard
  (drawing, export, local autosave, PWA) works fully offline with no backend.
- The dev server listens on **port 3001** (`VITE_APP_PORT` in the root
  `.env.development`), not Vite's default 3000.
- Vite aliases `@excalidraw/*` to package **source** (`packages/*/src`), so you do
  NOT need to run `yarn build:packages` before running or testing the app. Building
  packages is only required for the `examples/*` integrations.
- Optional/external services default to hosted endpoints and are not needed for core
  testing: real-time collaboration (`excalidraw-room`, a separate repo, port 3002),
  Firebase scene persistence, the shareable-link JSON backend, and the AI backend
  (port 3016). Docs (`dev-docs`, Docusaurus) and `examples/*` are independent
  optional products.

### Lint / typecheck / test / build (run from repo root)

- Lint: `yarn test:code` (ESLint, `--max-warnings=0`).
- Format check: `yarn test:other` (Prettier). Auto-fix everything with `yarn fix`.
- Typecheck: `yarn test:typecheck` (`tsc`).
- Tests: `yarn test:app --watch=false` (Vitest). Use `yarn test:update` to update
  snapshots.
- Build packages: `yarn build:packages`. Build the app: `yarn build`.

### Known caveats

- **Pre-existing test failures**: `packages/excalidraw/components/DefaultSidebar.test.tsx`
  (and one other tunnels-dependent test file) currently fail with
  `Cannot destructure property 'tunnelsJotai' ... as it is null` — a jotai/tunnels
  context issue that reproduces on both Node 20 (CI) and Node 22, independent of
  environment setup. Roughly 1377 tests pass. Do not treat these ~10 failures as
  caused by your changes; only investigate if your work touches the tunnels context
  or that component.
- The VM's active `node` is a pinned shim at `/exec-daemon/node` (v22.x). Avoid
  `nvm use <other>` in the shell you run `yarn` from: switching the active nvm
  version moves `yarn` (installed under the default Node 22 nvm bin) off PATH. If
  `yarn: command not found` appears, run `nvm use default` to restore it.
