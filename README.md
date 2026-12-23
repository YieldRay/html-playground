# HTML Playground

A browser-based playground for HTML, TypeScript module scripts and React. Built with npm, Vite, React, Tailwind CSS and shadcn/ui.

## Features

- **Module-only TypeScript / TSX transpilation** — inline `<script type="module">` blocks are transpiled in the browser with TypeScript. JSX uses the automatic React runtime; classic scripts and external scripts pass through untouched.
- **Import maps instead of rewriting** — bare imports stay as written. A generated import map resolves them through [esm.sh](https://esm.sh), externalizing React so every package shares one React instance.
- **Preview vs export modes** — the live preview loads esm.sh development builds (`?dev`); downloaded HTML uses production builds and contains no debugger code.
- **On-demand debugger** — [chii](https://github.com/liriliri/chii) injects into the live preview and opens Chrome DevTools at the bottom of the preview. Eruda loads a mobile console inside the preview on demand.
- **Extras** — templates, URL-fragment sharing (editor and full-page preview links), copyable share links, standalone HTML download, publishing the production build to [found.as](https://found.as/) using an auto-generated key stored in the browser or a password-derived key (PBKDF2-SHA256, password remembered in localStorage), light/dark/system theme, resizable panes and a compact mobile layout with Editor/Preview tabs.

## Scripts

```bash
npm install
npm run dev       # start Vite (chii assets served by Vite plugin)
npm run build     # typecheck + build dist (chii assets emitted by Vite plugin)
npm run preview   # serve the production build locally
npm test          # run compiler unit tests
npm run typecheck
npm run lint
```

The `plugins/chii-assets.ts` Vite plugin serves chii debugger assets from `node_modules/chii/public` during development and copies them into `dist/chii` on build.

## Subpath hosting

`vite.config.ts` sets `base: "./"`. The build is relative and can be served from any subpath. Runtime asset URLs for chii are resolved against `document.baseURI`, so the debugger works under nested paths as well.

## Architecture

- `src/lib/compiler/` — pure compiler: scans modules, transpiles with TypeScript, parses specifiers/versions, builds the import map, merges user import maps, reports diagnostics. Covered by Vitest.
- `src/lib/preview-runtime.ts` — chii/Eruda injection and the CDP postMessage relay.
- `src/lib/foundas.ts` — signed CBOR client for the found.as publish API; `foundas-storage.ts` keeps per-address keys in localStorage.
- `src/hooks/` — lazy compiler loading, chii session lifecycle, media queries.
- `src/components/` — shadcn-based UI, Prism editor, resizable preview/debugger split pane and dialogs.

## Known limits

- Only inline `type="module"` scripts are transpiled; external module and classic scripts are untouched.
- Module scripts are parsed as TSX, so use `value as Type` instead of angle-bracket type assertions.
- Embedded chii has no server: source maps, breakpoints and inline script sources are unavailable. Console, Elements and Network work.
- The preview runs same-origin with the playground so chii can communicate; shared code can access the parent page.
