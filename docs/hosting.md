# Hosting on Cloudflare Pages

The app is a static site: `npm run build` writes it to `dist/`, and nothing is fetched from anywhere
else after load. Cloudflare Pages builds it from the GitHub repo on every push.

Domains: **kittylernt.com** is the address; **ki-tty.com** forwards to it.

## What the repo provides

| File | Purpose |
|---|---|
| `.node-version` | Node 22 for the Cloudflare build (matches `engines` in `package.json`) |
| `public/_headers` | Cache rules for `/assets/` and `/audio/`, basic security headers, `noindex` |
| `public/robots.txt` | Asks search engines to stay out while the text is draft |

The build needs no secret and no environment variable.

## Setting it up (in the Cloudflare dashboard, once)

1. **Workers & Pages > Create > Pages > Connect to Git.** Authorise the GitHub repo
   `candemirmehmet/ki-tty` only (pick "Only select repositories").
2. Build settings:
   - Production branch: `main`
   - Framework preset: None
   - Build command: `npm run build`
   - Build output directory: `dist`
3. **Save and Deploy.** The first build clones about 170 MB of recordings; allow a few minutes.
   The site is then at `<project>.pages.dev`.
4. **Domains.** Register `kittylernt.com` and `ki-tty.com` under **Domain Registration > Register
   Domains**. In the Pages project, **Custom domains > Set up a custom domain**: add
   `kittylernt.com` and `www.kittylernt.com`.
5. **Forward ki-tty.com.** Simplest: add `ki-tty.com` as a further custom domain of the Pages
   project, so both names show the site. For a real forward, add a Redirect Rule on the
   `ki-tty.com` zone (**Rules > Redirect Rules**) that sends every request to
   `https://kittylernt.com` with status 301; the zone then needs a proxied DNS record for the name.
   Cloudflare's Pages guide names Redirect Rules and Bulk Redirects for this but gives no recipe for
   a second domain, so follow the dashboard's own wizard.
6. **Optional, recommended while the text is draft: a login in front.** **Zero Trust > Access >
   Applications > Add > Self-hosted**, application domain `kittylernt.com`, policy "Allow" with the
   family's email addresses. Free for up to 50 people. Add the `*.pages.dev` address too, or switch
   it off under the project's settings, or it stays open.

## After that

- A push to `main` goes live by itself. Every other branch gets its own preview address
  (`<branch>.<project>.pages.dev`), which is how an unreviewed wave can be played on a tablet.
- A failed build (typecheck or text check) leaves the last good version live.
- Limits of the free plan to keep in mind: 20,000 files per site, 25 MiB per file, 500 builds a
  month, 20 minutes per build ([Pages limits](https://developers.cloudflare.com/pages/platform/limits/)). The site has
  about 5,900 files today, nearly all recordings; every new line adds two.
- To let search engines in: remove the `X-Robots-Tag` line from `public/_headers` and delete
  `public/robots.txt`.
