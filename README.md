# Zohaib Haroon: portfolio website

Source code for Zohaib Haroon's personal portfolio: mining engineering, mineral processing and critical minerals. It is a static site built with [Astro](https://astro.build) and published for free on GitHub Pages.

Pages: Home, About, Education, Experience, Internships, Projects (with a page for each project), Research and publications, Technical skills, Certifications and achievements, Gallery, CV and Contact.

## How content goes live

Every entry has a `status`:

| status | What happens |
| --- | --- |
| `approved` | Shown on the live site |
| `review` | Hidden. The facts come from a document, but Zohaib has not confirmed the wording |
| `draft` | Hidden. Information is still missing |

Pages and menu items with nothing approved are left out of the menu and the sitemap, so the live site never shows an empty section. To see everything, including drafts with yellow notes explaining what is missing, run the drafts preview (below).

Before each deploy, `npm run check:content` stops the build if an approved entry still has a `[Draft ...]` placeholder or points to a file that does not exist.

## Update content without installing anything

1. Open the file on github.com (for example `src/data/certifications.yaml`) and press the pencil icon.
2. Make the change and press **Commit changes**.
3. GitHub Actions rebuilds and republishes the site in about two minutes (see the **Actions** tab).

Images and PDFs: open the folder on github.com (for example `public/images/gallery/`), choose **Add file > Upload files**, then refer to the file as `/images/gallery/name.jpg`.

Full instructions are in [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md).

## Work on your own computer

Needs [Node.js](https://nodejs.org) 22.23.4 or newer.

```bash
npm install            # once
npm run dev            # live site preview at http://localhost:4321
npm run dev:drafts     # the same, with drafts and review notes shown
npm run check:content  # list what is approved, under review or draft
npm run build          # build the live site into dist/
```

Add a new project or experience entry from a template:

```bash
npm run new -- project "Gold recovery from placer sand"
npm run new -- experience "Mining intern at Example Cement"
```

Import a LinkedIn data export as drafts (see [docs/LINKEDIN.md](docs/LINKEDIN.md)):

```bash
npm run import:linkedin -- "C:\Users\Zohaib\Downloads\Basic_LinkedInDataExport"
```

After changing the name, run `npm run og` to remake the social sharing image and icons.

## Where things are

```
src/data/profile.yaml          name, headline, intro, links, CV file, analytics
src/data/education.yaml        degrees
src/data/skills.yaml           skills, each with where it was used
src/data/certifications.yaml   certificates, courses, awards
src/data/publications.yaml     papers, abstracts, posters, reports
src/data/gallery.yaml          field and lab photos
src/content/projects/*.md      one file per project (becomes /projects/<file-name>/)
src/content/experience/*.md    internships and other experience
public/                        images, PDFs and the CV, served as they are
.github/workflows/deploy.yml   builds and publishes to GitHub Pages
```

## Deploy

See [docs/DEPLOY.md](docs/DEPLOY.md). In short: push to a public GitHub repository named `zohaibhar00n.github.io`, then set **Settings > Pages > Source** to **GitHub Actions**. The site appears at `https://zohaibhar00n.github.io/`.

## Cost

Everything used here is free: Astro and the fonts are open source, GitHub Pages hosting is free for public repositories, and the address `zohaibhar00n.github.io` costs nothing. A custom domain (for example `zohaibharoon.com`) is the only optional paid item, at roughly USD 10 to 15 a year from a registrar. Optional visitor statistics through GoatCounter are free for personal, non-commercial sites.

## Licence

The code is MIT licensed. The content (text, photos, CV, certificates and documents) belongs to Zohaib Haroon. See [LICENSE](LICENSE).
