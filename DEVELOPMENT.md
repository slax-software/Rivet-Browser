# Mono Development Log

**Version:** 1.2.0 · **Platform built on:** Windows 11 (Electron 45 / Chromium 142 / Node 24)

## 1.2.0 – Chrome Web Store installs

- The Chrome Web Store is now usable inside Mono: on an extension detail page a slim bar
  offers "Add to Mono", and the store's own "Add to Chrome" button works through a
  `chrome.webstore` shim that only loads on chromewebstore.google.com. Installing downloads
  the CRX from Google's update endpoint over TLS, parses the CRX2/CRX3 header, extracts the
  embedded ZIP into `userData/webstore/<id>/<version>` (path-traversal entries are rejected)
  and loads it like an unpacked extension. Reinstalling replaces the previous version.
- Store installs only start from the extension's own detail page; arbitrary pages cannot
  trigger them. Extensions remain disabled in private windows and only the Electron subset
  of the extension APIs is available.
- Unit tests cover CRX header parsing, entry-path safety and Web Store URL parsing.

## 1.1.0 – Chrome extension support and UI cleanup

- Added support for unpacked Chrome extensions (Manifest V2/V3) on the normal browsing
  session: Settings -> Extensions can load a folder, list what is loaded and remove it.
  Installed extensions persist in SQLite (schema v2). The Chrome Web Store is not supported
  and extensions are disabled in private windows; Electron only implements a subset of the
  extension APIs. A minimal example lives in `examples/hello-extension`.
- The About page no longer advertises the Electron/Chromium/Node build stack; it shows the
  app version and where the data lives.
- E2E test loads and removes a real unpacked extension in the running app.

## 1.0.0 – Milestone release and a new identity

- New mark: a monoed camera-aperture iris with a hexagonal socket. It replaces the globe,
  has no letterform and no square container, and still reads as a lens at 16 px (checked as
  luminance maps at 16 and 32 px). The app icon is generated from the same geometry.
- The mark is used in the tab strip, settings, new tab page, sidebar and empty states.
- 1.0.0 is a milestone label for this build, not a claim of Chrome parity. Extensions, a
  password manager, DRM playback, code signing and auto-update remain unfinished and are
  documented under Known limitations.

## 0.10.0 – Full-stack sync server

- Added a self-hostable sync server (`server/`) built only on Node's standard library
  (`node:http` + `node:sqlite`): account creation with hashed bearer keys and storage of
  encrypted snapshots. The server never sees plaintext bookmarks or settings.
- Mono's sync service now supports two transports: the shared cloud folder (existing) and
  the Mono server. Settings -> Account & Sync can create an account, show its one-time
  account key, or connect another device with that key and the same passphrase.
- Server tests cover health, authentication, snapshot storage, account isolation, payload
  limits and malformed bodies. A third Electron e2e test starts the real server and syncs a
  bookmark between two app profiles over HTTP.
- See `server/README.md` for the API, deployment notes and security model.

## 0.9.1 – Two-bar layout restored, address bar fix

- Restored the separate tab strip and navigation toolbar (40 px + 48 px) with more spacing;
  the single-bar experiment was too compact.
- Fixed the address bar not receiving real mouse clicks: it sat inside the window drag
  region, so Chromium routed clicks to window dragging. The toolbar is no longer a drag
  region and the address area is explicitly interactive.
- Added an e2e regression check that a synthesized real mouse click focuses the address bar
  (element-level Playwright APIs had hidden the bug).

## 0.9.0 – Encrypted cross-device sync (account foundation)

- Added sync of bookmarks, reading list and a whitelisted set of preferences through a
  shared folder. Pointed at a Google Drive (or OneDrive/Dropbox) folder, the data follows
  that cloud account to every device. Native "Sign in with Google" is intentionally not
  included: it requires an OAuth client registered in Google Cloud, which this project does
  not ship, and a fake sign-in button would be worse than none.
- Snapshots are authenticated-encrypted with AES-256-GCM and scrypt key derivation. The
  passphrase is stored with the OS keychain through Electron safeStorage and is never sent
  to the renderer again. Wrong passphrases and tampered files are rejected.
- Additive merge: bookmarks and reading entries are unioned so nothing is deleted; settings
  come from whichever snapshot changed since this device last synced.
- Settings -> Account & Sync: folder picker, passphrase, device name, status, Sync now and
  Disconnect.
- Sync runs at startup, every five minutes, after bookmark/reading changes (debounced) and
  on demand.
- Tests: 36 unit tests (encryption round-trip, wrong passphrase, tampering, merge,
  sanitization) plus a two-device Electron e2e proving that an encrypted file carries a
  bookmark from one profile to another.
- Known limits: folder-based instead of OAuth, no history/downloads/passwords, settings
  conflicts are last-writer-wins, and both devices must use the same folder and passphrase.

## 0.8.0 – Monoed globe identity and modern new tab

- Third identity iteration after feedback that the hex bolt did not communicate "browser".
  The mark is now a globe assembled from monoed plates: an orange sphere with engraved
  meridian/latitude seams and cream mono studs. A globe is the clearest browser-category
  signal while the monos keep it Mono - and it is not Chrome's segmented circle, not a
  letter and not a square.
- New tab rebuilt as a modern start page: large clock, date line, search pill showing the
  search engine, 56 px shortcut plates, horizontal recent-site cards and a top-right
  customize control. The wallpaper presets are now layered aurora gradients instead of flat
  diagonal gradients.
- Verified: typecheck, 28 unit tests, Electron e2e and a packaged EXE launch; the new tab
  layout was checked programmatically (centered 620 px search, wrapped 56 px tiles, no
  overflow) and the mark was checked as luminance maps at 16/32/64 px.

## 0.7.0 – Competitive feature pass

Research (web search, June 2026) into what people want from Chrome alternatives and what
they complain about:

- Most wanted: privacy/ad-tracker blocking, tab management (search, groups, workspaces,
  sleeping tabs), memory savings, customization, built-in tools.
- Most complained about: RAM/bloat, tab overload, lost tabs and sessions, privacy.

Implemented from that list, within Mono's architecture:

- **Tracking protection.** A bundled, curated list of advertising, analytics, data-broker
  and social-pixel domains (`electron/main/blocklist.ts`), cancelled per request on every
  browsing session (`electron/main/privacy.ts`). Requests to main-frame navigation are never
  blocked. Toggle and per-session blocked counter in Settings -> Privacy & Data.
  Honest limits: it is not EasyList, it has no cosmetic filtering, no fingerprinting
  resistance and no DNS-level blocking.
- **Tab search / quick switcher** (`Ctrl+Shift+A`): filters open tabs by title or URL,
  arrow-key navigation, Enter to switch, Escape to close; opens as an overlay above detached
  Chromium views.
- **Sleeping tabs / memory saver.** Background tabs idle past a configurable timeout
  (Never / 15 min / 30 min / 1 h / 2 h, default 30 min) have their Chromium view discarded
  and reload on activation. Pinned tabs, the active and split tabs, audible tabs and loading
  tabs are exempt (`electron/main/memory.ts`, unit-tested). "Put Tab to Sleep" is also in the
  tab context menu. Unsaved form input in a discarded tab can be lost, as in Chrome/Edge.
- E2E coverage now asserts that a doubleclick request is cancelled and that tab search opens
  from the real shortcut.

Still not done after this pass: workspaces, extensions, sync, password manager, theming
beyond dark/light, per-site privacy controls and a download bubble.

## 0.6.0 – New identity mark

- Replaced the letter-in-a-square logo with a hexagonal fastener head and an engraved
  diagonal slot: not a letterform, not a square, and legible down to 16 px (verified by
  rendering the mark at 16/32/64 px and inspecting the luminance maps).
- Rejected alternatives after testing: an orbit-ring motif (illegible when small),
  overlapping tab plates (read as a generic "copy" icon) and a round seal (too close to
  Chrome's circular identity).
- Regenerated the application icon (hex head with gradient, inner bevel and dark groove);
  the same geometry is used by `MonoMark` in the tab strip, settings, new tab page,
  sidebar and empty states.
- Source of truth: `build/icon.svg`, `build/mark.svg`, `scripts/generate-icon.mjs`,
  `src/components/MonoMark.tsx`.

## 0.5.0 – Single-bar chrome

- The tab strip and toolbar are now one 46 px bar: brand mark, tabs, navigation,
  address bar, actions and window controls share a single row (`src/components/TopBar.tsx`).
  This removes a full row of chrome and matches the request for one bar at the top.
- Tabs stay usable when many are open: they shrink to a minimum width, scroll
  horizontally, and the address bar keeps a minimum width.
- Removed the now-unused `TabStrip`/`Toolbar` components and their height tokens.
- Verified: typecheck, 22 unit tests, Electron e2e, packaged EXE launch.

## 0.4.0 – UI fidelity redesign

- New visual system: warm graphite/paper neutrals with a copper accent, patina green
  success, tighter type scale, hairline borders and flatter surfaces instead of uniform
  rounded cards.
- New tab page rebuilt as an asymmetric start page: compact clock widget in the header,
  search as the hero, shortcut plates, recently-visited rail and notes card in the footer.
- Settings rebuilt: grouped navigation (General / Privacy / Mono), page descriptions and
  theme cards that preview the actual interface.
- Address bar and suggestions restyled with kind labels (History, Bookmark, Search, Mono);
  search-engine name shown in the footer.
- Tab strip refined: brand mark, accent underline on the active tab, group color bars,
  slimmer tabs and full-height window controls.
- Sidebar, history, bookmarks, downloads and empty states restyled; internal pages share the
  new type and color system.
- Light theme audited screenshot-by-screenshot; all hover/selected states now use adaptive
  tokens instead of white overlays.
- Verified: typecheck, 22 unit tests, Electron e2e, packaged EXE launch.

## 0.3.0 – Fidelity pass

- Theme-adaptive interaction tokens (`--hover`, `--pressed`) replace hard-coded white
  overlays, so every hover/pressed state is now visible in the light theme.
- Visible keyboard focus rings across the chrome; native copy/paste menu in the browser UI.
- Window controls are marked `no-drag` (they were inside the draggable tab strip) so
  minimize/maximize/close are reliably clickable.
- Removed the doubled separator under the tab strip for a cleaner Chrome-like stack.
- Restored window positions are validated against connected displays; an unplugged monitor
  no longer leaves the window off-screen.
- `Ctrl+S` now really saves the page (it was advertised in the menu but had no handler).
- Bookmark list no longer draws double borders between top-level items.
- Favicon fallback palette leads with the Mono accent; permissions nav uses a proper icon.
- UI audited from real screenshots of the running app (dark and light themes, sidebar,
  settings, history, bookmarks, downloads).

## 0.2.0 – Identity and unified layout

- New Mono mark: a slotted mono head inside an open orbit (no letterform). Shared geometry
  between `src/components/MonoMark.tsx` and `scripts/generate-icon.mjs`; app icon regenerated
  in the Brave-inspired orange palette.
- The separate 36 px title bar was removed. Tabs, brand mark, private badge and window controls
  now share one draggable 40 px tab strip, reclaiming vertical space for page content.
- Toolbar regrouped: navigation cluster, centered address bar (max 920 px), action cluster with
  separators and an active-download indicator.
- Warm orange accent palette (dark and light themes).
- Windows installer rebuilt as `Mono Setup 0.2.0.exe`; the packaged app and installer also
  live in the `EXE app/` folder at the repository root.

This file tracks progress, decisions, limitations and next steps. The architecture and
security details live in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and
[docs/SECURITY.md](docs/SECURITY.md).

---

## Phase status

| Phase | Status | Notes |
| --- | --- | --- |
| 1. Foundation | ✅ | Electron + React + TS + Vite + Tailwind, secure preload/IPC, SQLite, first window |
| 2. Browser interface | ✅ | Title bar, tab strip, toolbar, address bar, real Chromium navigation |
| 3. Essential features | ✅ | Bookmarks, history, downloads, session persistence, search engines, context menus |
| 4. Mono experience | ✅ | New tab page, themes, sidebar, settings, private browsing, shortcuts |
| 5. Advanced features | 🟡 Partial | Split view ✅, reading list ✅, PiP not surfaced, reader mode not built, web-app windows not built |
| 6. Testing & refinement | 🟡 Partial | 22 unit tests + Electron e2e pass; manual matrix of downloads/private/restart still thin |
| 7. Distribution | 🟡 Windows done | NSIS installer + icon built; macOS/Linux configured but untested; unsigned |

---

## What was built

### Browser core
- Real Chromium tabs (`WebContentsView`), one web contents per tab, isolated from the UI.
- Multiple windows; private windows on ephemeral sessions.
- Tab pinning, muting, duplication, drag reorder, middle-click close, context menus,
  recently-closed stack, tab groups with colors/collapse, split view (two panes).
- Lazy materialization of restored tabs; full session restore of normal windows.
- Navigation: back/forward/reload/force reload/stop/home, URL vs search heuristics,
  HTTPS/HTTP indicator, branded error page, crash handling, external protocol delegation,
  `window.open` handling, fullscreen events, print, zoom, DevTools, save page.

### Address bar
- Suggestions from search, history, bookmarks and internal pages; debounced IPC.
- Keyboard navigation (arrows, Tab completion, Enter, Escape).
- Suggestions backdrop detaches the web view so the dropdown is actually visible above
  Chromium content (see architecture §9).
- Native copy/paste context menu in the UI.

### Data & productivity
- Bookmarks (folders, edit, delete, search, toolbar, native folder menus, HTML import/export).
- History (persistent, search, day grouping, delete, clear hour/day/week/all).
- Downloads (progress, pause/resume, cancel, open, reveal, records, folder settings).
- Reading list; quick notes on the new tab page.

### Experience
- Polished new tab page: greeting, clock, search, editable/reorderable shortcuts, recently
  visited sites, wallpapers (gradient/solid/uploaded image), notes widget, private notice.
- Dark/light/system themes, compact layout, reduced motion.
- Resizable sidebar with vertical tabs, bookmarks, reading list, history and downloads.
- Settings for appearance, search engines (+ custom), startup, homepage, downloads, privacy,
  permissions, shortcut reference, accessibility, about, default-browser registration.
- Private browsing with an in-memory session wiped on close.
- Native menus + global shortcut handler that works whether the page or the UI has focus.

### Engineering
- `node:sqlite` persistence with migrations; no native modules to rebuild.
- Strict IPC sender/argument validation; contextIsolation/sandbox everywhere.
- Permission prompts with persisted decisions; device APIs and screen capture denied.
- Strict CSP injected into the production UI build.
- 22 unit tests (URL parsing, internal routing, bookmark HTML round-trip, SQLite history).
- Playwright Electron e2e: launches the app, browses a real local HTTP page, verifies the
  rendered DOM through the tab's web contents, opens a second tab, routes to `mono://history`,
  and exercises a main-process keyboard shortcut.
- Windows installer and application icon generated from source SVG.

---

## Key decisions

1. **Electron + WebContentsView**, not iframes or a browser-themed site. Views are the only
   way to get real independent Chromium tabs in Electron.
2. **Internal pages are React**, not `mono://` protocol handlers, because they are browser
   UI (settings, history) that must never be web-accessible.
3. **Main process owns all state**; the UI is a projection with validated commands.
4. **`node:sqlite`** instead of better-sqlite3: this machine has no C++ toolchain, and
   Electron's bundled SQLite avoids native rebuilds entirely.
5. **Native menus** for anything that would overlap a web view; the address bar uses an
   overlay mode that temporarily detaches views.
6. **Lazy tabs on restore** to keep startup fast.
7. **One shared `persist:mono` session** for normal browsing, ephemeral partitions per
   private window, and the default session for the chrome UI.

---

## Verification log

- `npm run typecheck` – passes (main + preload + renderer).
- `npm run build` – electron-vite production build passes.
- `npm test` – 22/22 unit tests pass.
- `npm run test:e2e` – 1/1 Electron test passes (real navigation, tabs, internal routing,
  shortcut, packaged-production renderer).
- `npx electron-builder --dir` – packaged app launches (`Mono.exe`).
- `npx electron-builder --win` – installer built at `EXE app/Mono Setup 1.1.0.exe`.
- Not run: macOS/Linux builds, download/private-window e2e, long-session memory profiling.

---

## Known limitations

These are real gaps, not placeholders that secretly work:

### Platform / Chrome-services
- **No extension support** (Electron only supports a limited unpacked-extension subset; Mono
  exposes none).
- **No password manager/autofill**, Chrome sync, Safe Browsing, tracking protection,
  translate, casting or profile switching.
- **No DRM/Widevine**, so protected streaming content will not play.
- **PDFs**: Mono has no custom PDF viewer; Electron may download PDFs instead of rendering
  them inline (not yet verified across cases).
- **OAuth popups**: `window.open` becomes a tab, so flows that depend on `window.opener`
  and `postMessage` may fail.
- Google sign-in and other services may block Electron user agents.

### Browser UX
- Address-bar suggestions temporarily hide the page (views detach while typing).
- Split view is fixed 50/50, two panes only, no draggable divider.
- Tab groups cannot be renamed; no tab tear-off, tab search or hibernation.
- Find in page works on web tabs only, not internal `mono://` pages.
- Bookmark bar shows top-level items only; folders open native menus.
- No bookmark drag-reordering; no history import/export.
- History is aggregated per URL (visit count), not per visit.
- Zoom is per tab and not persisted per site.
- No spellcheck dictionary UI; relies on Electron/OS behaviour.
- Language is English (US) only; other locales are formatted by Intl but not translated.
- Reader mode and dedicated web-app windows are not implemented (reading list and multiple
  windows are).
- Picture-in-picture is whatever the site itself offers; Mono adds no controls.
- No weather widget (optional in the brief).

### Data / privacy
- The SQLite profile is **not encrypted**; anyone with OS access can read it.
- Private downloads still write files to disk; their records are in-memory only and vanish
  on exit.
- Download retry after restart is not possible (the Chromium download item is gone).
- Pause/resume depends on server support.
- No per-site camera/mic recording indicator.
- Default-browser registration only works in a packaged build, and Windows may still require
  the user to confirm in system settings.

### Distribution / quality
- Installer is **unsigned** (no code-signing certificate) and there is no auto-update.
- macOS/Linux packaging is configured but untested; traffic-light spacing on macOS is
  best-effort.
- No accessibility audit; reduced motion and compact mode exist but screen-reader support
  is unverified.
- E2E coverage is one scenario; downloads, private windows, session restore and permissions
  are not yet covered by automated tests.
- Renderer bundle is a single ~750 kB chunk (no route-level code splitting yet).

---

## Next steps (prioritized)

1. **Test matrix**: e2e for downloads, private-window cleanup, session restore, permission
   storage, tab groups and split view; memory soak test with many tabs.
2. **Security depth**: code signing, auto-update channel, per-site permission UI with
   indicators, password manager using OS keychain (`safeStorage`) with explicit threat model.
3. **Browser UX polish**: draggable split divider, group rename, tab hibernation, tab search,
   bookmark drag reorder, per-visit history schema, reader mode via Readability, PDF strategy.
4. **Performance**: route-level code splitting, tab discard under memory pressure, IPC
   profiling, bundle budget in CI.
5. **Distribution**: macOS notarization and Linux CI builds, crash reporting, telemetry that
   is opt-in and documented.
6. **Extensions**: cover more of the extension API surface (permission prompts, options
   pages, update checks for Web Store installs) or evaluate a service-based architecture.

---

## Maintenance

- `npm run dev` for development; `npm run build` before packaging.
- Regenerate the icon with `npm run icon` (requires the `sharp` dev dependency).
- Update `shared/ipc.ts` when adding a channel: main handler, preload method, renderer usage.
- Bump the SQLite schema with a new `PRAGMA user_version` migration in
  `electron/main/database.ts`; never rewrite an existing migration.
