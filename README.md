# RIVET

A Chromium-based desktop browser built with Electron, React and TypeScript.

RIVET is a real browser: every tab is an independent Chromium `WebContentsView`, not an iframe
and not a mock. The browser chrome (tabs, address bar, bookmarks, settings, new tab page) is a
React UI isolated from every website it renders.

<img src="build/icon.png" width="96" alt="RIVET icon" />

## Feature highlights

- **Real Chromium tabs** with pinning, muting, duplication, drag reordering, tab groups
  (colors + collapse), split view, recently-closed restore and session restore.
- **Browser chrome**: a tab strip with window controls and a separate navigation toolbar,
  in a warm graphite/copper identity built around a riveted-aperture mark.
- **Smart address bar** with URL detection, search, history/bookmark suggestions, keyboard
  navigation and an HTTPS/HTTP security indicator.
- **Bookmarks** with folders, a bookmark bar, search and Netscape HTML import/export.
- **History** with search, day grouping, per-entry deletion and time-range clearing.
- **Downloads** driven by Chromium download events: progress, pause/resume, cancel,
  open, reveal in folder, records and a configurable download folder.
- **Private windows** using isolated in-memory Chromium sessions that are wiped on close.
- **New tab page** with clock, greeting, search, editable shortcuts, recent sites,
  quick notes, gradient/solid/image wallpapers and a customization panel.
- **Sidebar** with vertical tabs, bookmarks, reading list, history and downloads; resizable.
- **Tracking protection** against a bundled list of ad, analytics and data-broker domains,
  with a session counter and a toggle.
- **Encrypted cross-device sync** of bookmarks, reading list and preferences through a shared
  folder (works with your Google Drive / OneDrive / Dropbox folder) or the bundled
  self-hostable sync server (`npm run server`).
- **Tab search** quick switcher (`Ctrl+Shift+A`) and **sleeping tabs**: inactive background
  tabs are discarded after a configurable timeout and reload when you return.
- **Chrome extension support** for unpacked Manifest V2/V3 extensions, managed from
  Settings → Extensions (Electron's subset of the extension APIs; no Web Store installs).
- **Settings** for theme, search engines, startup, homepage, downloads, privacy,
  permissions, accessibility, shortcuts and default-browser registration.
- **Dark and light themes**, compact mode and reduced motion.
- Find in page, print, zoom, fullscreen, save page, developer tools.
- Windows installer (NSIS) plus macOS/Linux packaging configuration.

## Stack

Electron 45 (Chromium + Node) · React 19 · TypeScript · Vite (electron-vite) · Tailwind CSS 4 ·
Lucide icons · Zustand · SQLite via Electron's built-in `node:sqlite` · Vitest · Playwright.

## Quick start

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev        # launches the browser with hot reload
```

Other commands:

```bash
npm run typecheck  # TypeScript for main, preload and renderer
npm test           # unit tests (Vitest)
npm run test:e2e   # launches the real app and browses a local page (Playwright)
npm run build      # production bundles in out/
npm run dist:win   # Windows installer in release/ (also dist:mac / dist:linux)
```

The e2e test needs a desktop session because Electron opens a real window.

## Layout

```
electron/main/      Chromium windows, tabs, sessions, IPC, downloads, menus, SQLite
electron/preload/   The contextBridge API (the only surface the UI can call)
shared/             Types, IPC contract, URL/search parsing shared by both processes
src/                React browser chrome (components, pages, stores, hooks, styles)
tests/              Vitest unit tests and Playwright Electron tests
docs/               Architecture and security documentation
```

Read [DEVELOPMENT.md](DEVELOPMENT.md) for status, known limitations and roadmap, and
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) / [docs/SECURITY.md](docs/SECURITY.md) for the
engineering details.

## Status

RIVET 1.1.0 is a milestone release of a working, daily-usable browser core - not a claim of
Chrome parity. Extensions, a password manager, DRM playback, code signing and auto-update are
still missing; see [DEVELOPMENT.md](DEVELOPMENT.md#known-limitations).
It is **not** a Chrome replacement yet: there is no extension support, password manager,
sync, DRM playback, Safe Browsing or auto-update. These limitations are documented honestly
in [DEVELOPMENT.md](DEVELOPMENT.md#known-limitations).

## License

MIT
