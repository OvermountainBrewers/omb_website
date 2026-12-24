# OMB Website

This repo is a monorepo for the NextJs website, which also runs the Google Drive > Sanity photo sync, and the Sanity CMS.

## Website

The website is a NextJs app that uses the Sanity CMS as a headless CMS.

It is located in the [`site`](./site) directory and deployed to Vercel. Merging to `main` deploys it to production, and pushing any other branch creates a preview.

Prod URL: https://overmountainbrewers.com

## Sanity CMS

The Sanity CMS is a headless CMS that is used to manage the content for the website.

It is located in the [`cms`](./cms) directory and deployed to Vercel the same way as the website.

Prod URL: https://cms.overmountainbrewers.com

## Photo sync

Photos the club puts in the shared Google Drive folder appear in the website's [gallery](https://overmountainbrewers.com/gallery) on their own.

### Adding photos

1. Open the club's shared photo folder in Google Drive.
2. Make a folder for the event inside it, named the way the event should read on the site (for example `Oktoberfest 2026`).
3. Put the photos in that folder.

They show up in the gallery within about an hour. Each photo is dated by when it was taken, and photos are titled "Oktoberfest 2026 - Photo 1", "- Photo 2" and so on in that order. The gallery lists the most recent event first. You can change a title, alt text or date in the CMS and the sync will leave it alone. Renaming the Drive folder renames the event, moving a photo to another event folder moves it on the site, and deleting a photo from Drive removes it from the gallery. To take a photo down, delete it in Drive: one deleted only in the CMS comes back on the next run.

Each picture is added once per event folder: an exact copy of a photo already there is skipped, and so is a camera raw (such as a `.CR2`) when a JPEG of the same name is in the folder. iPhone (HEIC) photos and camera raws without a JPEG are converted by Google Drive.

The date taken comes from the camera's clock if Drive has it, then from a date in the file name (such as `20240427_154315.jpg`), then from when the file was added to Drive. A folder named for a day (`2012_03_17`) or with a year in its name (`Collab_2022`) keeps those honest: the first of them that falls on the day (give or take two days) or in the year is used. A photo with none that fits is dated noon on the folder's day; in a year folder it takes the earliest date of the other photos there, or January 1. Times without a zone are read as Eastern time.

Photos added to the root folder itself, outside an event folder, are not synced. Gallery images added by hand in the CMS are never touched.

### How it works

[`site/app/api/cron/photo-sync/route.ts`](./site/app/api/cron/photo-sync/route.ts) runs the code in [`site/lib/photo_sync`](./site/lib/photo_sync). Each run lists every event folder and every photo in Drive, compares that with every synced gallery image in Sanity, and adds, removes or renames the difference. It keeps no state between runs, so a run that fails or stops early is simply caught up by the next one, and two runs at once do not create duplicates.

A run stops starting new photos after about four minutes and reports how many are left; the next run continues. If Drive cannot be read at all, or comes back with no event folders, the run stops before changing anything and answers with an error. A gallery image is only removed after Drive confirms its file is gone (deleted, in the trash, or moved out of the event folders).

The site's Sanity webhook (see "How publishing reaches the site" below) refreshes /gallery after each change.

### Schedules

- **GitHub Actions**, every hour at 17 minutes past: [`.github/workflows/photo-sync.yml`](./.github/workflows/photo-sync.yml). GitHub switches scheduled workflows off after 60 days without any activity in the repo; re-enable it from the repo's **Actions** tab.
- **Vercel cron**, once a day at 02:00 UTC: [`site/vercel.json`](./site/vercel.json). The Hobby plan allows one run a day. It is the backstop if the GitHub schedule has been switched off.

### Running it by hand

From GitHub: **Actions > Photo sync > Run workflow**. The log shows the result.

From a terminal, with the `CRON_SECRET` value from Vercel:

```bash
# See what it would do, without changing anything
curl -H "Authorization: Bearer $CRON_SECRET" "https://overmountainbrewers.com/api/cron/photo-sync?dryRun=1"

# Run it
curl -H "Authorization: Bearer $CRON_SECRET" https://overmountainbrewers.com/api/cron/photo-sync
```

The answer is JSON with counts per event: photos to import, imported, failed, skipped copies and skipped raws, plus how many were removed, renamed or are left for the next run. `redated` counts photos whose stored upload date is (or, on a dry run, would be) replaced by the date taken, by where that date came from (`camera`, `filename`, `upload`, `folder`), and `datesKept` counts photos that keep a date someone set in the CMS. It never contains file IDs or secrets, because the GitHub log is public. Failed photos are listed by event and file name in the Vercel function logs.

The sync only works on the production deployment: Google accepts only production's identity (see below). Running it locally cannot reach Drive.

### Google and Vercel setup

There is no Google key to store or rotate. Vercel gives the production function an OIDC token, and Google's Workload Identity Federation exchanges it for a short-lived, read-only Drive token for a service account, following [Vercel's guide](https://vercel.com/docs/oidc/gcp). Google Cloud's free tier covers this; the project needs no billing.

In the club's Google Cloud project, following Vercel's guide:

1. Enable the **Google Drive API**, plus the **IAM Service Account Credentials API** and **Security Token Service API** that federation uses.
2. Create a service account. It needs no project roles.
3. Share the photo folder in Google Drive with the service account's email address, as a **Viewer**.
4. Create a workload identity pool and an OIDC provider in it (both are called `vercel`), with issuer URL `https://oidc.vercel.com/overmountain-brewers-projects`, allowed audience `https://vercel.com/overmountain-brewers-projects`, and the mapping `google.subject` = `assertion.sub`.
5. On the service account, grant the **Workload Identity User** role to the production deployment of the site only, as the principal
   `principal://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/vercel/subject/owner:overmountain-brewers-projects:project:omb-website:environment:production`.

The code uses the "allowed audiences" variant of the guide, so it passes no custom audience. In Vercel, set these production environment variables:

| Variable | Value |
| --- | --- |
| `GCP_PROJECT_NUMBER` | The Google Cloud project's number (not its ID) |
| `GCP_SERVICE_ACCOUNT_EMAIL` | The service account's email address |
| `GCP_WORKLOAD_IDENTITY_POOL_ID` | `vercel` |
| `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID` | `vercel` |
| `GOOGLE_DRIVE_FOLDER_ID` | The shared photo folder's ID, from the end of its Drive URL |
| `SANITY_API_WRITE_TOKEN` | A Sanity API token with Editor rights |
| `CRON_SECRET` | A long random string. Vercel's cron sends it automatically |

Add the same `CRON_SECRET` as a GitHub Actions repository secret, for the hourly workflow.

### Security notes

- Never commit credentials or environment files. `.env*` files are gitignored, except the examples.
- The sync route answers 401 without the right `CRON_SECRET`, and 500 if it is not set.

## Deep Dives

### NextJS Website

The website is built using Next.js 16 with the App Router and is structured as follows:

#### Key Features

- **App Router**: Uses Next.js 16's App Router for routing and layouts
- **Sanity Integration**: Integrated with Sanity CMS for content management
- **TypeScript**: Built with TypeScript for type safety
- **ESLint & Prettier**: Configured with ESLint and Prettier for code quality
- **Environment Variables**: Uses `.env.local` for environment configuration

#### Directory Structure

```
site/
├── app/ # App Router pages and layouts
│ ├── layout.tsx # Root layout
│ ├── page.tsx # Home page
│ ├── about/
│ ├── activities/
│ ├── api/ # Contact form, cache revalidation and the photo sync cron
│ ├── contact/
│ ├── gallery/
│ ├── learn/
│ ├── meeting-minutes/
│ ├── member-favorites/
│ ├── members/
│ └── resources/
├── components/ # React components
├── lib/ # Utility functions and configurations
└── public/ # Static assets
```

#### Pages

- `/` - Home page
- `/about` - About the club
- `/activities` - Club activities and events
- `/gallery` - Photos from club events
- `/learn` - Blog posts and educational resources
- `/members` - Member information
- `/member-favorites` - Member favorites
- `/resources` - Brewing resources
- `/meeting-minutes` - Club meeting minutes
- `/contact` - Contact form

#### Development

Requires Node.js 26.

1. Install dependencies:

   ```bash
   cd site
   yarn install
   ```

2. Set up environment variables in the repo root:

   ```bash
   cp .env.local.example .env.local
   ```

3. Run the development server:

   ```bash
   yarn dev
   ```

   You can also use the built in configurations for VSCode in the debug panel.

4. Run the tests (Node's built-in test runner, no network):

   ```bash
   yarn test
   ```

The site will be available at `http://localhost:3000`

#### How publishing reaches the site

Pages cache their Sanity data for one hour. A Sanity GROQ webhook refreshes them as soon as something is
published, through [`site/app/api/revalidate/route.ts`](./site/app/api/revalidate/route.ts). The webhook is set up in
Sanity's project settings under **API > Webhooks**:

- **URL**: `https://overmountainbrewers.com/api/revalidate` (method `POST`)
- **Dataset**: `production`
- **Trigger on**: create, update and delete
- **Projection**: `{_type}`
- **Secret**: the same value as the site's `SANITY_REVALIDATE_SECRET` environment variable on Vercel. Sanity signs each
  call with it and the route rejects any call whose signature does not match (401).

The route clears the cache tag that equals the document's `_type`. Every query in
[`site/lib/sanity/sanity.endpoints.ts`](./site/lib/sanity/sanity.endpoints.ts) is tagged with every document type it
reads, including documents it follows through a reference (for example, posts also carry `member` for their author). When
you add a query or a `->`, add the matching tag there.

If a webhook call is missed or fails, the page refreshes on its own once its one-hour cache runs out.

If Sanity can't be reached during a refresh, the site keeps serving the last good page and tries again. This works only
because a failed query throws: don't catch it and return an empty result.

### Sanity CMS

The CMS is built using Sanity Studio v7 and provides a structured content management system for the website.

#### Key Features

- **TypeScript**: Built with TypeScript for type safety
- **Custom Schemas**: Defined content models for various types of content
- **Document Groups**: Content organized into logical groups
- **Image Management**: Built-in image handling with hotspot/crop support
- **Rich Text Editor**: Block content editor for formatted text

#### Directory Structure

```
cms/
├── schemaTypes/ # Content type definitions
│ ├── about.ts # About page schema
│ ├── blocks/ # Story blocks editors can drop into a post
│ ├── brew.ts # Brewing activity schema
│ ├── event.ts # Event schema
│ ├── galleryImage.ts # Gallery image schema
│ ├── link.ts # Link schema
│ ├── meetingMinutes.ts # Meeting minutes schema
│ ├── member.ts # Member schema
│ ├── post.ts # Blog post schema
│ └── resource.ts # Resource schema
├── validations/ # Schema validation rules
├── sanity.config.ts # Sanity studio configuration
└── sanity.cli.ts # CLI configuration
```

#### Content Types

- **About**: Single instance document for the about page
- **Brew**: Brewing activity records with BJCP style guidelines
- **Event**: Club events and activities
- **Gallery Image**: Photos from events with metadata
- **Link**: External resource links
- **Meeting Minutes**: Notes from club meetings
- **Member**: Club member profiles
- **Post**: Blog posts with rich text content and story blocks:
  - **Beer flight**: a row of glasses, each filled to the beer's colour; "Up next" beers show as empty glasses
  - **Brew steps**: a numbered timeline of the brew day, with mishaps highlighted
  - **Target vs actual**: each reading's target and measured (or likely) value, on a scale

  Each story block is a schema in `cms/schemaTypes/blocks` and a component in `site/components/blocks`, registered in that folder's `index`. `StyledText` renders them.
- **Resource**: Downloadable resources and files

#### Development

Requires Node.js 26.

1. Install dependencies:

   ```bash
   cd cms
   yarn install
   ```

2. Set up environment variables:
   If you haven't already done so, you will need to create a `.env.local` file in the root directory.

   ```bash
   cp .env.local.example .env.local
   ```

3. Run the development server:
   ```bash
   yarn dev
   ```

The studio will be available at `http://localhost:3333`

#### Content Organization

Content in the studio is organized into groups:

- **Activities**: Brews and Events
- **Resources**: Links and Files
- **Standalone**: Members, Posts, and Gallery Images
- **Singletons**: About page

#### Schema Validation

The CMS includes built-in validation for:

- Required fields
- URL formats
- Image requirements
- Date formats
- Reference integrity
