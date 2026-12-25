# PWA

Unstack Learning is installable as a standalone app and uses a service worker for offline fallback, static asset caching, and web push.

## Manifest

`src/app/manifest.ts` → `/manifest.webmanifest`.

- `id` / `scope` are `/`, `start_url` is `/?source=pwa` (signed-in visitors are redirected to `/dashboard` by `proxy.ts`)
- Icons: `android-chrome-192x192.png` and `android-chrome-512x512.png` (`purpose: "any"`), `icon-maskable-512x512.png` (`purpose: "maskable"`, glyph kept inside the center safe zone), `badge-96x96.png` (monochrome status-bar badge for notifications)
- Shortcuts: Request help, My requests, Notifications
- `theme_color` / `background_color` match the light background; dark-mode browser chrome comes from the `viewport.themeColor` media queries in `src/app/layout.tsx`
- `appleWebApp` metadata in the root layout controls the iOS standalone title/status bar; `apple-touch-icon.png` is opaque (iOS renders transparency as black)

## Service worker (`public/sw.js`)

Served from `/sw.js` with `Cache-Control: no-cache` (see `next.config.ts`). Plain script, no build step.

- Registered in production by `PwaBootstrap` (`src/components/pwa-bootstrap.tsx` → `src/lib/pwa.ts`); push subscribe still registers on demand in any environment (`src/lib/push.ts`)
- **Navigations**: network-first; on failure returns the precached `/offline` page
- **Static assets**: cache-first for `/_next/static/*`, same-origin images and fonts
- **Never intercepted**: non-GET requests, cross-origin requests (backend API, Clerk), RSC payloads, HTML — no stale build chunks or private data
- `install` precaches `/offline` and the icon assets, then `skipWaiting()`; `activate` drops old `unstack-static-*` caches and calls `clients.claim()`
- `push` shows the notification (icon defaults to `android-chrome-192x192.png`, badge `badge-96x96.png`); `notificationclick` focuses an existing tab and navigates it, or opens a new one

Bump `CACHE_VERSION` in `sw.js` when changing the precache list or caching rules.

## Offline page

`src/app/offline/page.tsx` — static, `noindex`, excluded from the sitemap. Shows a retry button (reloads) and a home link. Keep it self-contained; it is served from cache as plain HTML.

## Install UX

- `src/lib/install.ts` captures `beforeinstallprompt` from the root layout (`initInstallCapture` in `PwaBootstrap`) and exposes `promptInstall()`, `isStandalone()`, `isIos()`
- `src/components/install-prompt.tsx` renders in Settings: native "Install app" button on Chromium when installable, "Share → Add to Home Screen" instructions on iOS, nothing when already installed
- "Not now" is remembered in `localStorage` (`install-prompt-dismissed`)

## Push caveat

On iOS/iPadOS, web push only works when the app is installed to the Home Screen (16.4+); the install card says so.

## Verifying locally

1. `pnpm build && pnpm start`
2. Chrome DevTools → Application: Manifest has no errors, Service Workers shows `/sw.js` activated
3. Network → Offline, then reload: `/offline` is shown; pages visited before still fail their data fetches as expected (no API caching)
4. Check `beforeinstallprompt` fires and the Settings install card appears; on iOS Safari check the instructions card
