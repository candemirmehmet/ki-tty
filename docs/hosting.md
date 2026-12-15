# Hosting on Cloudflare Pages

The app is a static site: `npm run build` writes it to `dist/`, and nothing is fetched from anywhere
else after load. GitHub builds and checks it on every push and uploads `main` to Cloudflare Pages.

Domains: **kittylernt.com** is the address; **ki-tty.com** forwards to it.

## What the repo provides

| File | Purpose |
|---|---|
| `.github/workflows/site.yml` | Build and checks on every push and pull request; deploy of `main` |
| `.node-version` | Node 22 for the build (matches `engines` in `package.json`) |
| `public/_headers` | Cache rules for `/assets/` and `/audio/`, basic security headers, `noindex` |
| `public/robots.txt` | Asks search engines to stay out while the text is draft |

The build needs no secret. The deploy needs two repository secrets; until they exist the workflow
builds and checks only, and says so in its summary.

## Setting it up (once)

1. **Create the Pages project.** In the Cloudflare dashboard: **Workers & Pages > Create > Pages >
   Upload assets** (direct upload, no Git connection), name `ki-tty`, production branch `main`.
   If the name is taken, pick another and store it as the repository variable
   `CLOUDFLARE_PAGES_PROJECT` (`gh variable set CLOUDFLARE_PAGES_PROJECT --repo candemirmehmet/ki-tty`).
2. **Create an API token** under **My Profile > API Tokens > Create Token > Custom token**, with the
   single permission **Account > Cloudflare Pages > Edit**, limited to your account. The account id
   is on the **Workers & Pages** overview page.
3. **Store both as repository secrets.** Each command asks for the value in the terminal, so it
   never appears in a chat or a file:

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN --repo candemirmehmet/ki-tty
   gh secret set CLOUDFLARE_ACCOUNT_ID --repo candemirmehmet/ki-tty
   ```

   Then start the first deploy: `gh workflow run Site --repo candemirmehmet/ki-tty --ref main`.
   The site is at `<project>.pages.dev`.

Do not also connect the repo under "Connect to Git": the site would then be built twice, and
Cloudflare's own build is limited to 500 runs a month.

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

- A push to `main` is built, checked and deployed by itself; runs are under the repo's **Actions**
  tab. A row of quick pushes (voice recordings) ends in one deploy of the newest state.
- Every other push and every pull request is built and checked, not deployed.
- A failed build (typecheck or text check) leaves the last good version live.
- A change to documents only (`docs/`, `tools/`, any `.md`) starts no run.
- Limits of the free plan to keep in mind: 20,000 files per site and 25 MiB per file
  ([Pages limits](https://developers.cloudflare.com/pages/platform/limits/)). The site has about
  7,700 files today, nearly all recordings; every new line adds two.
- To let search engines in: remove the `X-Robots-Tag` line from `public/_headers` and delete
  `public/robots.txt`.
