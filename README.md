# Mono

A Chromium-based desktop browser built with Electron, React and TypeScript.

Mono is a real browser: every tab is an independent Chromium `WebContentsView`, not an iframe
and not a mock. The browser chrome (tabs, address bar, bookmarks, settings, new tab page) is a
React UI isolated from every website it renders.

<img src="build/icon.png" width="96" alt="Mono icon" />

## Feature highlights

- **Real Chromium tabs** with pinning, muting, duplication, drag reordering, tab groups
  (colors, collapse, rename), split view, recently-closed restore and session restore.
- **Browser chrome**: a tab strip with window controls and a separate navigation toolbar, in
  a warm graphite/copper identity built around the Mono orb mark.
- **Smart address bar** with URL detection, search, history/bookmark suggestions, keyboard
  navigation and an HTTPS/HTTP security indicator.
- **Bookmarks** with folders, a bookmark bar, search, drag-to-reorder and Netscape HTML
  import/export.
- **History** with search, day grouping, per-entry deletion and time-range clearing.
- **Downloads** driven by Chromium download events: progress, pause/resume, cancel, open,
  reveal in folder, taskbar progress and completion notifications.
- **Private windows** using isolated in-memory Chromium sessions that are wiped on close.
- **New tab page** with a large clock, search, editable shortcuts, recent sites, quick notes,
  aurora/solid/image wallpapers and a customization panel.
- **Sidebar** with vertical tabs, bookmarks, reading list, history and downloads; resizable.
- **Tracking protection** against a bundled list of ad, analytics and data-broker domains,
  with a session counter and a toggle.
- **Encrypted cross-device sync** of bookmarks, reading list and preferences through a shared
  folder (Google Drive / OneDrive / Dropbox) or the bundled self-hostable sync server.
- **Tab search** quick switcher (`Ctrl+Shift+A`) and **sleeping tabs**: inactive background
  tabs are discarded after a configurable timeout and reload when you return.
- **Chrome extension support** for unpacked Manifest V2/V3 extensions, managed from
  Settings -> Extensions. The Chrome Web Store is not supported (Electron limitation).
- **Settings** for theme, search engines, startup, homepage, downloads, privacy,
  extensions, sync, permissions, accessibility, shortcuts and default-browser registration.
- **Dark and light themes**, compact mode, reduced motion and animated theme switching.
- Find in page, print, zoom, fullscreen, save page, developer tools.
- Windows installer (NSIS) plus macOS/Linux packaging configuration.

## Stack

Desktop: Electron 45 (Chromium + Node) · React 19 · TypeScript · Vite (electron-vite) ·
Tailwind CSS 4 · Lucide icons · Zustand · SQLite via Electron's built-in `node:sqlite`.

Sync server: Node 24 · `node:http` · `node:sqlite` (no runtime dependencies).

Testing: Vitest · Playwright.

## Quick start

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev        # launches the browser with hot reload
```

Other commands:

```bash
npm run typecheck  # TypeScript for main, preload and renderer
npm test           # unit and server tests (Vitest)
npm run test:e2e   # launches the real app and browses a local page (Playwright)
npm run build      # production bundles in out/
npm run server     # builds and starts the self-hosted sync server
npm run dist:win   # Windows installer in release/ (also dist:mac / dist:linux)
```

The e2e tests need a desktop session because Electron opens a real window. See
[server/README.md](server/README.md) for the sync server's API and deployment.

## Layout

```
electron/main/      Chromium windows, tabs, sessions, IPC, downloads, extensions, sync, SQLite
electron/preload/   The contextBridge API (the only surface the UI can call)
shared/             Types, IPC contract, URL/search parsing shared by both processes
src/                React browser chrome (components, pages, stores, hooks, styles)
server/             Self-hostable account + encrypted snapshot sync server
examples/           A minimal unpacked Chrome extension
tests/              Vitest unit/server tests and Playwright Electron tests
docs/               Architecture and security documentation
scripts/            Icon generation and maintenance scripts
```

Read [CHANGELOG.md](CHANGELOG.md) for the release history,
[DEVELOPMENT.md](DEVELOPMENT.md) for status, known limitations and roadmap, and
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) / [docs/SECURITY.md](docs/SECURITY.md) for the
engineering details.

## Status

Mono 1.2.0 is a milestone release of a working, daily-usable browser core - not a claim of
Chrome parity. Still missing: Chrome Web Store installs, a password manager, DRM playback,
code signing, auto-update, and an accessibility audit. macOS/Linux packaging is configured
but untested. These limitations are documented honestly in
[DEVELOPMENT.md](DEVELOPMENT.md#known-limitations).

## License

MIT
