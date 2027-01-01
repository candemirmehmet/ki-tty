# Hosting on Cloudflare

The app is a static site: `npm run build` writes it to `dist/`, and nothing is fetched from anywhere
else after load. Cloudflare builds the repo on every push to `main` and serves `dist/` as static
files (Workers static assets; there is no Worker code).

Domain: **kittylernt.com**, registered at Cloudflare.

## What the repo provides

| File | Purpose |
|---|---|
| `wrangler.jsonc` | Tells `wrangler deploy` to serve `dist/` as static files under the name `ki-tty` |
| `.node-version` | Node 22 for the build (matches `engines` in `package.json`) |
| `public/_headers` | Cache rules for `/assets/` and `/audio/`, basic security headers, `noindex` |
| `public/robots.txt` | Asks search engines to stay out while the text is draft |
| `.github/workflows/site.yml` | Build and checks on every push and pull request; it deploys nothing |

The build needs no secret and no environment variable.

## Setting it up (in the Cloudflare dashboard, once)

1. **Workers & Pages > Create > Import a repository.** Authorise the GitHub repo
   `candemirmehmet/ki-tty` only.
2. Settings:
   - Project name: `ki-tty` (must match `name` in `wrangler.jsonc`)
   - Production branch: `main`
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. **Domain.** In the project: **Settings > Domains & Routes > Add > Custom domain**, add
   `kittylernt.com` and `www.kittylernt.com`. The DNS records are created by Cloudflare.
4. **Optional, recommended while the text is draft: a login in front.** **Zero Trust > Access >
   Applications > Add > Self-hosted**, application domain `kittylernt.com`, policy "Allow" with the
   family's email addresses. Free for up to 50 people. Switch the `workers.dev` address off under
   **Settings > Domains & Routes**, or it stays open.

## After that

- A push to `main` is built and goes live by itself; the builds are listed in the project's
  **Deployments**. GitHub runs the same build as a check (the repo's **Actions** tab).
- A failed build (typecheck or text check) leaves the last good version live.
- Limits of the free plan to keep in mind: 20,000 files per site and 25 MiB per file
  ([static assets limits](https://developers.cloudflare.com/workers/static-assets/)). The site has
  about 13,700 files today (2027-01-01), nearly all recordings; every new line adds two. Each push to `main` is
  one build, so the recording run pushes only every 10 batches and at the end, not after each commit.
- To let search engines in: remove the `X-Robots-Tag` line from `public/_headers` and delete
  `public/robots.txt`.
