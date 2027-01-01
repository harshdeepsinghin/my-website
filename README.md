# harshdeepsingh.in

Personal website of Harshdeep Singh. Built with Hugo and a custom theme in `themes/shellterm`, deployed on Cloudflare Workers static assets.

## Requirements

- Hugo 0.173.2 (same version for dev, production and the old site)
- Node.js 20 or later (for `ci/check-headers.mjs`)
- Wrangler, logged in to the Cloudflare account that owns the Worker

## Local development

```bash
hugo server -D
```

The site runs at `http://localhost:1313/`.

## Build

```bash
hugo --cleanDestinationDir
```

The output is written to `public/`. Do not edit files in `public/` by hand; change `content/`, `layouts/`, `themes/` or `static/` and rebuild. The build clears stale files first, so old experiments in `public/` do not survive.

Two checks before any deploy:

```bash
node ci/check-headers.mjs
grep -rnE 'OWNER:|googleapis|gstatic|jsdelivr|Phind' public/
```

`check-headers.mjs` must print `OK`. It compares the inline script hashes in the built HTML with the `Content-Security-Policy` in `static/_headers`, and prints the `sha256-…` values to add if any inline script changed.

## Deploy

**Preview (dev):**

```bash
./deploy-dev.sh
bash ci/prelaunch-check.sh https://dev.harshdeepsingh.in dev
```

The dev Worker is `harshdeepsingh-dev` (`wrangler.dev.jsonc`). It is served at `dev.harshdeepsingh.in` and sends `X-Robots-Tag: noindex, nofollow`. Do not copy `wrangler.dev.jsonc` over `wrangler.jsonc`; that would move the production address.

**Production:**

```bash
hugo --cleanDestinationDir
node ci/check-headers.mjs
npx wrangler versions upload -c wrangler.jsonc --message "release <commit>"
# note the new version id from the output
npx wrangler versions deploy <new-id>@100 -y --message "release"
bash ci/prelaunch-check.sh https://harshdeepsingh.in prod
```

To roll back: `npx wrangler rollback <previous-id> --name harshdeepsingh-in --message "rollback"`.

**What a push to `main` does:** A push to main may also deploy the live site. This is not confirmed. Do not push to main before checking Cloudflare, Workers and Pages, harshdeepsingh-in, Settings. Deploy by command, not by merging.

The old site is served from `old.harshdeepsingh.in` by its own Worker (`harshdeepsingh-old`, config `wrangler.old.jsonc` on the `old-site-2027` branch).

## Repository layout

- `content/` — pages and posts as Markdown (`content/posts/`, `content/prompts/`).
- `layouts/` — site templates, shortcodes and the sitemap/feed templates.
- `themes/shellterm/` — the custom theme: layouts, CSS and JS.
- `static/` — files copied as-is: `_headers`, `_redirects`, `robots.txt`, fonts and images.
- `assets/` — files processed by Hugo (fingerprinted CSS/JS and the video card script).
- `ci/` — `check-headers.mjs` and `prelaunch-check.sh`.
- `public/` — generated output; not edited directly.

## Content notes

- Posts live in `content/posts/`; the URL comes from the file name. Change titles in the front matter only.
- Prompts live in `content/prompts/` and are hidden from search engines and the sitemap.
- Internal visible link text uses "Résumé"; the URL stays `/resume/`.
- Redirects for old short links are in `static/_redirects`.
