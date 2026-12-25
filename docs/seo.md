# SEO

Metadata, crawler routes, and social cards live in the Next.js App Router conventions.

## Site origin

`SITE_URL` in `src/lib/site.ts` is the canonical origin (default `https://unstacklearning.weamp.org`, overridable with `NEXT_PUBLIC_SITE_URL`). The root layout sets `metadataBase` from it, so canonical paths and generated image URLs resolve to absolute URLs.

## Public vs private pages

| Route | Indexed | Metadata source |
| ----- | ------- | --------------- |
| `/` | yes | `src/app/page.tsx` (plus WebSite/Organization JSON-LD) |
| `/subjects` | yes | `src/app/subjects/layout.tsx` (page is a client component) |
| `/privacy`, `/terms` | yes | their `page.tsx` |
| `/contributors` | no (`noindex`, `follow`) | `src/app/contributors/page.tsx` |
| `/dashboard`, `/settings`, `/notifications`, `/requests/*`, `/teacher/*`, `/admin/*` | no (`noindex`, `nofollow`) | route `layout.tsx` (pages are client components) |

Private routes are also disallowed in `src/app/robots.ts` (`PRIVATE_PATHS`). When adding a new signed-in route, add a `layout.tsx` with `robots: { index: false, follow: false }` and list it in `PRIVATE_PATHS`.

## Title template

The root layout sets `title.template = "%s | Unstack Learning"`. Page/layout titles should be the page name only (e.g. `"Privacy Policy"`); use `title.absolute` when the full title is needed (as on the home page).

Indexable public pages build their metadata with `publicPageMetadata()` from `src/lib/seo.ts`, which sets the title, description, canonical URL, and matching Open Graph/Twitter fields in one place.

## Sitemap and robots

- `src/app/robots.ts` → `/robots.txt` (allows public pages, disallows `PRIVATE_PATHS`, points to the sitemap)
- `src/app/sitemap.ts` → `/sitemap.xml` (public pages only; `/contributors` excluded because it is `noindex`)

Add new public pages to `src/app/sitemap.ts`.

## Social cards

- `src/app/opengraph-image.tsx` and `src/app/twitter-image.tsx` share `src/lib/og-image.tsx` (`ImageResponse`, 1200×630, generated at build time)
- Root layout sets default `openGraph`/`twitter` fields; public pages override `openGraph.url`, `title`, and `description` so shared links match the page
