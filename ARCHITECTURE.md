# Mono Architecture

## 1. Process model

```
┌─────────────────────────── Electron main process ───────────────────────────┐
│  MonoDatabase (node:sqlite)   SettingsService   DownloadManager             │
│  WindowManager ── MonoWindow ── ManagedTab ── WebContentsView (per tab)     │
│  IPC handlers (validated)      Native menus      Shortcut handler            │
└──────────────┬───────────────────────────────────────────────┬──────────────┘
               │ contextBridge IPC                             │ Chromium process
┌──────────────▼─────────────────┐              ┌──────────────▼──────────────┐
│ Chrome renderer (React)        │              │ Tab web contents            │
│  - tab strip / toolbar        │              │  - sandboxed Chromium page  │
│  - internal pages (mono://)   │              │  - no preload, no Node      │
│  - address suggestions        │              │  - persist:mono or private │
└────────────────────────────────┘              └─────────────────────────────┘
```

- The **UI** is a normal `BrowserWindow` loading the React bundle (the "chrome renderer").
- Every **web tab** is a `WebContentsView` added to that window's `contentView`. Chromium
  views always paint above the window's own HTML, which drives several layout decisions below.
- `electron/preload/index.ts` is the only bridge. It exposes a typed `window.mono` API and
  nothing else (no `ipcRenderer`, no Node objects).

## 2. Tab model

`electron/main/window.ts` owns a `MonoWindow`:

- `tabs: Map<id, ManagedTab>` and an ordered `order: string[]`.
- `activeTabId`, `splitTabId`, tab `groups`, a stack of `closedTabs`.
- A `ManagedTab` is either `web` (with a lazily-created `WebContentsView`) or `internal`
  (a `mono://` page rendered by React, no web contents).
- Views are attached to the window only when visible. Switching tabs detaches the previous
  view and attaches the next one, so background tabs keep running but are not composited.
- Restored session tabs start **lazy**: the view is created the first time the tab is
  activated. This keeps startup fast with many restored tabs.
- Internal pages are React routes (`src/pages/InternalRouter.tsx`), not Chromium pages.
  Navigating the address bar to a URL converts an internal tab into a web tab and vice versa.

### Layout protocol

The React content area measures itself with a `ResizeObserver` and sends
`{x, y, width, height}` over `nav:setBounds`. The main process clamps the rectangle to the
window and positions visible views inside it. This is why the sidebar, bookmark bar and find
bar can all resize the browsing surface without any hard-coded chrome heights in main.

Split view divides that rectangle into two panes (1 px gap). Only two views are ever visible
at once.

### State synchronization

Main is the source of truth. Every structural or navigation change schedules a coalesced
`WindowState` broadcast (`tabs:state`) containing tabs, groups, active/split ids, closed tabs
and window flags. The renderer stores it in Zustand and renders purely from it. Commands go
the other way through validated invoke channels.

## 3. Internal pages

`mono://newtab`, `mono://settings`, `mono://history`, `mono://bookmarks`,
`mono://downloads`, `mono://reading-list`.

`shared/constants.ts` normalizes these URLs (hash/query aware), so
`mono://settings#privacy` routes to the settings page. No custom protocol handler is needed
because these pages are rendered by the chrome UI itself. Web content is never allowed to
navigate to `mono://` (the navigation guard permits only http/https plus mailto/tel).

## 4. Sessions

| Context | Chromium session |
| --- | --- |
| Normal windows | `persist:mono` (shared, on disk) |
| Private window | `mono-private-<n>` (no `persist:` prefix → in-memory) |
| Chrome UI | default session (loads local UI only) |

Private sessions get the same permission handlers but never write permission decisions;
they are cleared (`clearStorageData`, `clearCache`, `clearAuthCache`, `closeAllConnections`)
when the window closes. Private downloads are tracked in memory only, though Chromium still
writes the downloaded file to disk.

Session restore persists normal windows/tabs/groups/active index to SQLite with a 1.2 s
debounce and again on quit. Private windows are never persisted.

## 5. Data layer

SQLite via Electron's bundled `node:sqlite` (no native rebuild). Database file:
`<userData>/mono.db`. Schema (`electron/main/database.ts`, `PRAGMA user_version = 1`):

- `settings(key, value)` – JSON-encoded settings, merged over defaults.
- `bookmarks(id, parent_id, title, url, is_folder, position, created_at)` – a tree.
- `history(id, url UNIQUE, title, favicon, visited_at, visit_count)` – aggregated per URL.
- `downloads(id, filename, path, url, mime_type, total_bytes, received_bytes, state, started_at, ended_at)`.
- `reading_list(id, url UNIQUE, title, added_at, read_at)`.
- `permissions(origin, permission, decision, updated_at)`.
- `sessions(id=1, data JSON, updated_at)`.

History is intentionally aggregated: one row per URL with a visit counter. Per-visit rows
would be a schema change (see the roadmap).

## 6. IPC contract

`shared/ipc.ts` defines every channel name and the `MonoApi` interface implemented by the
preload. Handlers live in `electron/main/ipc.ts`.

- Every handler resolves the sending `webContents` to a known chrome renderer
  (`WindowManager.findByWebContents`). Messages from tab web contents are impossible in
  practice (they have no preload) and are rejected regardless.
- Arguments are validated by type, length and range (`str`, `num`, `bool`, `obj` helpers).
  Settings patches are whitelisted field by field.
- Fire-and-forget actions (window controls, bounds, overlay) use `send` + `ipcMain.on`;
  everything else uses invoke/handle with typed results.

## 7. Downloads

`DownloadManager` listens to `will-download` on every browsing session. It chooses a unique
save path (or delegates to Chromium's save dialog when "ask where to save" is enabled),
mirrors progress into SQLite and exposes pause/resume/cancel/open/reveal. UI updates are
throttled to 250 ms and broadcast to all windows.

## 8. Menus and shortcuts

- The application menu (`electron/main/menu.ts`) provides the native macOS menu bar and a
  Windows/Linux menu. Custom items set `registerAccelerator: false` so accelerators are
  displayed but handled once, by Mono.
- `electron/main/shortcuts.ts` listens to `before-input-event` on the chrome renderer *and*
  every tab web contents. Shortcuts therefore work whether the page or the UI has focus.
  Some commands are executed in main (new tab, reload, zoom…), others are forwarded to the UI
  (`UiCommand`: focus address bar, find bar, sidebar toggle…).
- Context menus are native (`Menu.popup`) because HTML menus would be painted underneath the
  Chromium views.

## 9. The overlay problem

Chromium views always stack above the window's HTML, so an HTML dropdown cannot appear on
top of a web page. Mono's solution for the address bar: while suggestions are open, the UI
sets overlay mode, main detaches the visible views, and React paints a subdued page backdrop
with the suggestion panel. Closing suggestions reattaches the views. Other menus are native,
and all other popovers live on internal pages or in the sidebar, where no view can cover them.

## 10. Chromium capabilities: inherited vs. implemented vs. absent

| Area | Status |
| --- | --- |
| HTML/CSS/JS rendering, networking, TLS | Inherited from Chromium via Electron |
| Sandboxed multi-process rendering | Inherited |
| Cookies, storage, cache, service workers | Inherited (per session partition) |
| Download engine | Inherited; Mono adds UI, records and controls |
| Media playback | Inherited codecs from Electron; no Widevine/DRM |
| DevTools, print, fullscreen, find-in-page, zoom | Electron APIs wired into Mono |
| Permissions | Chromium plumbing; Mono implements policy and prompts |
| Password manager / autofill | **Not provided** (Chrome service, not in Electron) |
| Extensions / Chrome Web Store | **Partial**: unpacked extensions plus Web Store installs (CRX download + unpack); Electron's extension API subset only |
| Chrome sync, Safe Browsing, tracking protection | **Not provided** |
| Chrome PDF viewer | **Not provided**; PDFs may download instead of rendering |
| Auto-update | **Not configured** |

## 11. Performance choices

- One Chromium view per open web tab, lazily materialized on session restore.
- Views detached when not visible; no offscreen rendering.
- Coalesced state broadcasts via microtask; download events throttled.
- IPC payloads are plain serializable objects; no Electron objects cross the bridge.
- React reads narrow Zustand slices; heavy pages are code-split only by route today (the
  renderer bundle is a single chunk of ~750 kB, a future optimization is lazy routes).
- Event listeners and observers are disposed in effect cleanups; web contents are closed
  when tabs or windows are destroyed.
