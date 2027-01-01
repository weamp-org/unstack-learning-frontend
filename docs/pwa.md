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

Install visibility is not gated on `beforeinstallprompt`: Chrome only fires it
after its engagement heuristics pass, and iOS, Firefox, and in-app browsers
never fire it, so a control keyed on the event disappears exactly when a user
goes looking for it. Instead:

- `src/lib/install.ts` captures `beforeinstallprompt` from the root layout (`initInstallCapture` in `PwaBootstrap`) and exposes `promptInstall()`, `isStandalone()`, `isIos()`, plus the shared `install-prompt-dismissed` storage helpers. It also listens to the `display-mode: standalone` media query so `appinstalled` is not the only exit. `isStandalone()` ignores that media query inside iframes, because a preview/mockup host in an app-like window makes embedded frames report standalone; a real installed PWA is top-level.
- `src/hooks/use-install-state.ts` (`useInstallState`) is the single reader of that state: `{ clientReady, canPrompt, standalone, ios }`.
- **Header icon** (`src/components/install-header-button.tsx`) shows on every page while the app is not installed, signed in or out. On the signed-in header below 360px it is hidden to keep the bar from wrapping. The phone nav sheet (`src/components/header-menu.tsx`, below `sm`) also carries a labeled "Install app" row above Settings at every phone width — it is the entry point when the header icon is hidden. Clicking any of these triggers the same flow (`src/hooks/use-install-action.ts`): the native install prompt when `canPrompt` is true, otherwise `InstallGuideDialog` (`src/components/install-guide-dialog.tsx`) with browser-specific manual steps from `src/lib/install-guide.ts` — iOS Share sheet (pointing non-Safari iOS browsers to Safari), Android/desktop Chrome and Edge menu paths, Safari's Add to Dock, and Firefox's lack of install support. There is no API that reports installability, so the dialog copy stays honest about it. None of these entries is affected by "Not now"; they disappear on install.
- **Settings card** (`src/components/install-prompt.tsx`) — native "Install app" button on Chromium once the prompt is captured, iOS Share instructions otherwise, nothing when already installed.
- **Dashboard card** (`src/components/install-dashboard-card.tsx`) — iOS only, while not installed: the first place an iPhone/iPad user sees the Share steps instead of hunting in Settings.
- "Not now" is remembered in `localStorage` (`install-prompt-dismissed`) and shared by the Settings and dashboard cards.

## Push caveat

On iOS/iPadOS, web push only works when the app is installed to the Home Screen (16.4+); the install cards say so.

## Verifying locally

1. `pnpm build && pnpm start` (the service worker is production-only, and standalone detection needs the built app)
2. Chrome DevTools → Application: Manifest has no errors, Service Workers shows `/sw.js` activated
3. Network → Offline, then reload: `/offline` is shown; pages visited before still fail their data fetches as expected (no API caching)
4. Header install icon shows before installing; clicking it opens the native prompt once `beforeinstallprompt` has fired and the guide dialog otherwise. After installing (or in a standalone window) it disappears
5. Device emulation with an iPhone user agent: the dashboard card shows the Share instructions, and "Not now" hides it and the Settings card
6. On phone widths (below `sm`): the signed-in header icon shows from 360px up; the nav sheet always shows the "Install app" row above Settings, including at 320px where the header icon is hidden. The signed-out header still fits with the icon at 320px
