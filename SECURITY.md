# Mono Security Model

## Principles

1. Websites are untrusted. The browser UI is trusted. They run in separate Chromium
   processes and never share a JavaScript context.
2. The renderer gets capabilities, not primitives: no `ipcRenderer`, no `require`, no
   filesystem or shell access. Only the typed `window.mono` API exists.
3. Main validates every message (sender identity, argument type, length, range) before acting.
4. Anything the OS can execute is allowlisted by scheme.

## Electron hardening

Chrome UI window (`MonoWindow`):

- `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, `webviewTag: false`.
- Only the Mono preload runs; it exposes a fixed API via `contextBridge`.
- Navigation away from the UI URL is blocked; popups are denied.
- In production builds a strict CSP is injected at build time: `default-src 'self'`,
  `script-src 'self'`, no `object-src`, no form submissions.

Tab web contents (`WebContentsView`):

- `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, **no preload at all**.
- `webviewTag: false`; `will-attach-webview` is blocked globally.
- Websites therefore have exactly the capabilities of a normal Chromium page.

## Navigation and protocol policy

- Tabs may navigate to `http:`/`https:` only.
- `mailto:`/`tel:` are handed to the OS via `shell.openExternal`; every other scheme
  (`file:`, `javascript:`, `data:`, `about:`, `blob:`, custom protocols) is blocked at
  `will-navigate`, `will-redirect` and the window-open handler.
- `window.open`/`target=_blank` is handled by Mono: web URLs become tabs, external schemes
  are delegated or denied. Popups are never silently given privileged options.
- Address-bar input goes through the same parser as the UI (`shared/url.ts`); dangerous
  schemes (`javascript:`, `data:`, `file:`) are treated as search queries, never navigated.
- External URLs passed to `app:open-external` are re-validated in main.
- The preload's `showItemInFolder` requires an absolute, existing path.

## Permissions

- Chromium permission requests are intercepted per session.
- Automatically allowed: fullscreen, pointer lock, sanitized clipboard writes. These cannot
  expose data or devices.
- Everything else (camera, microphone, geolocation, notifications, clipboard reads, MIDI,
  display capture, …) requires an explicit native Allow/Block dialog showing the origin.
- Decisions are stored per origin in SQLite for normal sessions and can be revoked in
  Settings → Permissions. Private windows never persist decisions.
- USB, HID, serial and Bluetooth device permissions are denied. Screen capture is denied.
- There is no per-site permission UI inside the page and no in-page camera/mic indicator.

## Private browsing

- Each private window uses a fresh in-memory Chromium session (no `persist:` partition).
- No history is written; permission decisions are not stored; session data is cleared when
  the window closes (storage, cache, auth cache, connections).
- Private windows are excluded from session restore.
- Downloads are still written to disk and their records live only in memory.
- Private browsing is **not** anonymity: websites, your ISP, your network and download
  hosts can still observe activity. Mono does not claim otherwise.

## Data at rest

- Bookmarks, history, downloads metadata, reading list, settings and sessions live in
  `<userData>/mono.db` in plain SQLite. Cookies live in Chromium's profile.
- Mono does **not** encrypt this database. Anyone with access to your OS account can read it.
- There is no password manager, so Mono stores no passwords.
- Clearing browsing data is exposed in Settings → Privacy & Data (history, cookies, cache,
  local storage, IndexedDB, service workers, download records, permission decisions).

## What Mono does NOT provide

Do not assume these exist because Chrome has them:

- No Safe Browsing / malware or phishing warnings. Downloads are not scanned.
- No tracker blocking, fingerprinting resistance or DNS-over-HTTPS configuration.
- No password manager or autofill.
- No extension sandbox because extensions are not supported.
- No DRM (Widevine), so protected streaming content will not play.
- No automatic updates; the installer is not code-signed, so OS warnings are expected.
- No claim of anonymity in private mode.

## Reporting

This is a 0.1.0 prototype. Security issues should be treated as expected in an unsigned,
early build; do not use Mono for sensitive browsing until it matures and is audited.
