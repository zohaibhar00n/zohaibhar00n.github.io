# LinkedIn

## What the site does

The site links to the LinkedIn profile from the home page, the footer and the Contact page once `links.linkedin` is filled in and approved in `src/data/profile.yaml`. It does not sign in to LinkedIn, call LinkedIn's API or copy anything from linkedin.com.

## Why there is no live LinkedIn connection

LinkedIn's official option for individual developers is "Sign In with LinkedIn using OpenID Connect". According to LinkedIn's documentation on Microsoft Learn, it grants three permissions (`openid`, `profile`, `email`) and returns only the member's name, profile photo, locale and email address. It does not return positions, education, skills or posts. Access to that richer data is limited to approved LinkedIn partners.

A sign-in also needs a server that keeps a client secret, which a free static site does not have. Since it would only return a name and photo that the site already shows, adding it would bring cost and risk with no benefit. Scraping linkedin.com is against LinkedIn's terms and is not used.

Source: https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/sign-in-with-linkedin-v2

## Importing your LinkedIn data (supported, free)

LinkedIn lets every member download their own data.

1. On LinkedIn: **Me > Settings & Privacy > Data privacy > Get a copy of your data**. Choose the full archive or pick Profile, Positions, Education, Skills, Certifications, Projects, Honors and Publications.
2. LinkedIn emails a download link, usually within a day. Download and unzip it.
3. On your computer, in this project folder, run:

   ```bash
   npm run import:linkedin -- "path/to/the/unzipped/folder"
   ```

4. The import:
   - adds experience and project entries as new files in `src/content/` with `status: draft`
   - adds education, certificates, honours and publications to the YAML files in `src/data/` with `status: draft`
   - writes your profile headline and summary to `imports/linkedin-profile.yaml` for you to copy by hand
   - lists your LinkedIn skills in `imports/linkedin-report.md`, so you can add the ones you have evidence for
   - never overwrites existing entries, so it is safe to run again
5. Run `npm run dev:drafts`, check each imported entry, correct it, and set `status: approved`.

The `imports/` folder is in `.gitignore`, so your export and report stay on your computer. Delete the downloaded archive when you are done: it contains private data such as messages and connections.
