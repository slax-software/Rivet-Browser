# Changelog

All notable changes to Mono (formerly RIVET). The project uses milestone versions during
active development; detailed engineering notes live in [DEVELOPMENT.md](DEVELOPMENT.md).

## 1.2.0 - Mono identity and motion redesign

- Renamed the browser from RIVET to Mono: app name, `mono://` internal pages, package,
  appId, executable, installer, sync server and docs.
- New identity: a two-tone orb split by a single seam with a central rivet.
- Redesigned UI with a motion system: staggered hero reveals, tab-open transitions,
  sidebar slide-in, tab-search pop-in, press micro-interactions and animated theme switching
  (View Transitions), all respecting Reduce motion.
- New asymmetric new tab hero with a large clock, drifting glow and shortcut plates.
- Bookmark drag-to-reorder.
- Tab group rename from the tab context menu.
- Download taskbar progress and completion/failure notifications.

## 1.1.0 - Chrome extension support

- Unpacked Manifest V2/V3 extensions on the normal browsing session, managed from
  Settings -> Extensions (load, list, remove), persisted in SQLite schema v2.
- About page no longer advertises the Electron/Chromium/Node build stack.

## 1.0.0 - Milestone release

- First milestone release and a new riveted-aperture identity.
- Documented as a milestone, not Chrome parity.

## 0.10.0 - Full-stack sync server

- Self-hostable account and encrypted snapshot server (`server/`) using only Node's
  standard library.
- Sync transports: shared cloud folder or Mono sync server, with account creation and
  one-time account keys.

## 0.9.1 - Two-bar layout restored

- Restored the separate tab strip and toolbar after the single-bar experiment proved too
  compact.
- Fixed address bar mouse clicks being swallowed by the window drag region, with a real-mouse
  e2e regression test.

## 0.9.0 - Encrypted cross-device sync

- AES-256-GCM encrypted snapshots with scrypt key derivation; passphrase kept in the OS
  keychain.
- Additive merge of bookmarks and reading list; settings from the newest snapshot.

## 0.8.0 - New identity and modern new tab

- Riveted-globe identity and a modern start page with clock, search, shortcut plates and
  recent-site cards.

## 0.7.0 - Competitive feature pass

- Tracking protection with a bundled domain list.
- Tab search (`Ctrl+Shift+A`) and sleeping tabs / memory saver.

## 0.6.0 - Identity iteration

- Hexagonal fastener-head mark and regenerated app icon.

## 0.5.0 - Single-bar chrome

- Merged the tab strip and toolbar into one row (reverted in 0.9.1).

## 0.4.0 - UI fidelity redesign

- New design tokens, rebuilt new tab page, grouped settings navigation, theme previews and
  light-theme fixes.

## 0.3.0 - Fidelity pass

- Adaptive hover tokens for the light theme, focus rings, window-control drag fix, window
  position validation and a working `Ctrl+S`.

## 0.2.0 - Identity and layout

- Removed the separate title bar, introduced the warm orange palette and a new mark.

## 0.1.0 - First working browser

- Electron + React + TypeScript foundation with real Chromium tabs, bookmarks, history,
  downloads, private windows, settings, new tab page, sidebar and a Windows installer.
