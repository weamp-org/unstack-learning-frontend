# Deployment

## Build

```bash
pnpm build
```

Output goes to `.next/`. You can test it locally with:

```bash
pnpm start
```

## Environment variables

These must be set in your deployment environment:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_***
CLERK_SECRET_KEY=sk_***
NEXT_PUBLIC_BACKEND_BASE_URL=https://your-api.com/api/v1
NEXT_PUBLIC_VAPID_PUBLIC_KEY=***
CLERK_DISABLE_AUTO_PROXY=true
```

`CLERK_DISABLE_AUTO_PROXY=true` is required on Vercel when serving a production
Clerk instance from a custom domain. Otherwise the Clerk SDK bakes the Vercel
`/__clerk` auto-proxy path into the build (because `VERCEL_PROJECT_PRODUCTION_URL`
ends in `.vercel.app`), then refuses to serve `/__clerk` at runtime on the
custom domain — Clerk's JS bundle and API calls 404 and the app fails to load
auth. The custom Clerk domain (`clerk.yourdomain.com`) is used directly instead.

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_BACKEND_BASE_URL`, and
`NEXT_PUBLIC_VAPID_PUBLIC_KEY` are public and must be available to the browser.
`CLERK_SECRET_KEY` is server-only. `NEXT_PUBLIC_VAPID_PUBLIC_KEY` must be
generated with `web-push generate-vapid-keys` and match the backend's
`VAPID_PUBLIC_KEY`; without it the push toggle cannot subscribe.

`NEXT_PUBLIC_SITE_URL` is optional and sets the canonical origin used in metadata, `sitemap.xml`, and `robots.txt`; it defaults to `https://unstacklearning.weamp.org`. Set it if you deploy to a different domain.

## Deploy targets

Production deploys to **Vercel**:

1. Push to a Git repository
2. Import on [Vercel](https://vercel.com/new)
3. Set the environment variables in the project settings (`NEXT_PUBLIC_BACKEND_BASE_URL` must point at the Render API, including the `/api/v1` prefix, `NEXT_PUBLIC_VAPID_PUBLIC_KEY` must match the backend's `VAPID_PUBLIC_KEY`, and `CLERK_DISABLE_AUTO_PROXY=true` is needed when using a custom domain with a production Clerk instance)
4. Deploy — zero configuration needed for Next.js

`NEXT_PUBLIC_*` values are inlined at build time, so changing them requires a rebuild.

## Clerk configuration

In your Clerk Dashboard > **Sessions**, add your production URL to:

- **Application URLs** → **Redirect URLs** (e.g. `https://yourdomain.com`)
- **Application URLs** → **Post-sign-up URL**
- **Application URLs** → **Post-sign-in URL**

## Checklist

1. Run `pnpm typecheck` and `pnpm lint`
2. Run `pnpm build` — confirm it succeeds
3. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_BACKEND_BASE_URL`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, and (on a custom domain) `CLERK_DISABLE_AUTO_PROXY=true` in the deployment
4. Ensure the R2 bucket allows `PUT` from the production origin (see backend `docs/deployment.md`)
4. Update Clerk Dashboard with your production URLs
5. Deploy and test sign-up/sign-in flow
