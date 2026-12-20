# Deploying the site

## GitHub Pages (recommended)

1. Sign in to GitHub as `zohaibhar00n`.
2. Create a new **public** repository named exactly `zohaibhar00n.github.io`. A repository with this name gets the short address `https://zohaibhar00n.github.io/`. Any other name works too, and the site then appears at `https://zohaibhar00n.github.io/<repository-name>/`; the workflow handles either.
3. Upload this code to the repository (for example with GitHub Desktop, or `git push`).
4. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
5. Open the **Actions** tab and wait for "Deploy to GitHub Pages" to finish (about two minutes). The address is shown in the run summary.

Each later push to `main` rebuilds and republishes the site.

GitHub's published limits for Pages: sites up to 1 GB, a soft limit of 100 GB of traffic a month, and no use as free hosting for an online business. A personal portfolio is well inside these.

### Before the repository goes public

The repository holds draft and review files too. They are hidden on the site but anyone can read them on GitHub. Before making the repository public, delete or finish any draft file you would not want read, and check that no note contains private information.

## Cloudflare Pages (alternative)

Use this only if you prefer Cloudflare. It needs a free Cloudflare account.

1. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git, and pick the repository.
2. Framework preset: Astro. Build command: `npm run build`. Output directory: `dist`.
3. Environment variable: `SITE_URL` = `https://<project-name>.pages.dev`.

The free plan allows 500 builds a month. Turn off the GitHub Pages workflow if you switch, so the site is not published in two places.

## Search engines

The live build includes `sitemap.xml` and `robots.txt`. After the first deploy, you can add the site to Google Search Console (free) and submit `https://zohaibhar00n.github.io/sitemap.xml`. Search engines usually take days to weeks to list a new site. A link to the site from the LinkedIn profile helps people find it.
