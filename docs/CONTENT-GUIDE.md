# Content guide

This guide covers every kind of content on the site. All files are plain text and can be edited on github.com or in any editor. YAML files are indentation-sensitive: use spaces, not tabs, and copy the shape of the example at the top of each file.

## The status field

- `approved`: live.
- `review`: hidden, waiting for Zohaib to confirm.
- `draft`: hidden, information missing.

`note` explains what is missing. It shows only in the drafts preview. The repository is public, so never put anything private in a note.

To publish an entry: fill in the missing parts, remove every `[Draft ...]` placeholder, then change its status to `approved`.

## Profile (src/data/profile.yaml)

Each part has its own status (`nameStatus`, `introStatus`, `aboutStatus` and so on), so you can approve the name and headline before the About text is ready.

- Portrait: upload to `public/images/` (a 4:5 photo about 900 x 1125 pixels works well), then set `photo.src: /images/your-photo.jpg`.
- CV: upload the PDF to `public/cv/`, then set `cvFile: Zohaib-Haroon-CV.pdf` and `cvUpdated: January 2027`. The CV page then shows a download button. Without a file, the CV page builds a printable CV from the approved content.
- Links: fill in `links.linkedin`, `links.email` and the others, then set `linksStatus: approved`. Only add an email address you are happy for anyone to see.

## Projects (src/content/projects/)

One Markdown file per project. The file name becomes the web address, so `attock-placer-gold.md` is shown at `/projects/attock-placer-gold/`.

The top part, between the `---` lines, holds the facts used on cards and filters:

- `category`: one of Mineral Processing, Critical Minerals, Exploration & Geology, Mine Environment & Safety, Mine Planning & Design, Engineering Software, Research. The project filter buttons come from these.
- `featured: true` puts a project on the home page (up to three).
- `cover`: a photo for the card and the top of the project page. Without one, the card shows a contour-line drawing.
- `gallery`: more photos, each with `src`, `alt` and an optional `caption`.
- `links` and `documents`: for example `- { label: "Slides (PDF)", url: /documents/attock-gold-slides.pdf }`. Put files in `public/documents/`.

Below the second `---` line, write the page under these headings: Overview, Problem, Objectives, Methodology, My contribution, Results.

Before publishing a group project, describe only your own part under "My contribution", and ask your group members and supervisor before naming them or linking a full report.

## Experience (src/content/experience/)

Same idea as projects. `type` is one of `internship`, `work`, `training`, `leadership`, `volunteer`. Internships also appear on the Internships page.

## Education, skills, certificates, publications, gallery (src/data/)

Each file starts with a commented example. Copy it, remove the `#` signs and fill it in. Each entry needs a unique `id` with no spaces.

Skills: list a skill only where you can point to a course, project or certificate, and put that in `evidence`.

Gallery: add only your own photos, or ones you have permission to use. Check that nothing confidential (company documents, screens, faces of people who did not agree) is visible. Write `alt` text that says what the photo shows, for readers who use screen readers.

## Images

- Use JPG for photos and PNG for diagrams.
- Resize photos to about 1600 pixels on the long side before uploading. Phone photos straight from the camera are 3 to 6 MB and make pages slow.
- Lower-case file names with hyphens, no spaces: `ball-mill-lab.jpg`.

## Analytics (optional)

Create a free account at goatcounter.com (personal, non-commercial use is free), choose a code such as `zohaib`, and put it in `goatcounterCode` in profile.yaml. GoatCounter does not use cookies. Leave the field empty to switch analytics off.
