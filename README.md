# OMB Website

This repo is a monorepo for the NextJs website, Sanity CMS, and the Google Drive > Sanity Photo Sync Google Cloud Run function.

## Website

The website is a NextJs app that uses the Sanity CMS as a headless CMS.

It is located in the [`site`](./site) directory and deployed to Vercel. Merging to `main` deploys it to production, and pushing any other branch creates a preview.

Prod URL: https://overmountainbrewers.com

## Sanity CMS

The Sanity CMS is a headless CMS that is used to manage the content for the website.

It is located in the [`cms`](./cms) directory and deployed to Vercel the same way as the website.

Prod URL: https://cms.overmountainbrewers.com

## Google Cloud Run Function

The photo sync copies photos from Google Drive to the Sanity CMS. Google Cloud Scheduler runs it once a day at 10:00 PM Eastern Time.

It is located in the [`functions`](./functions) directory and deployed to Google Cloud Run as `watchDriveChanges` (project `omb-photo-sync`, region `us-east1`).

### Development Setup

Requires Node.js 24.

1. Install dependencies:

   ```bash
   cd functions
   yarn install
   ```

2. Set up environment variables in the repo root, if you haven't already:

   ```bash
   cp .env.local.example .env.local
   ```

3. Build and run the function locally:

   ```bash
   yarn start
   ```

   Running it locally with real credentials writes to the production CMS.

### Deployment

The function reads its secrets from Google Secret Manager and runs as a custom service account.

1. Create the required secrets:

   ```bash
   gcloud secrets create SANITY_API_WRITE_TOKEN --replication-policy="automatic" --project=omb-photo-sync
   gcloud secrets create GOOGLE_DRIVE_FOLDER_ID --replication-policy="automatic" --project=omb-photo-sync
   # The service account's email address, read by `yarn deploy`
   gcloud secrets create GOOGLE_CLOUD_SERVICE_ACCOUNT --replication-policy="automatic" --project=omb-photo-sync

   # Add a value to each one
   printf "the-value" | gcloud secrets versions add SECRET_NAME --data-file=- --project=omb-photo-sync
   ```

2. Give the service account access to the secrets:

   ```bash
   gcloud projects add-iam-policy-binding omb-photo-sync \
     --member="serviceAccount:photo-sync-function@omb-photo-sync.iam.gserviceaccount.com" \
     --role="roles/secretmanager.secretAccessor"
   ```

   It also needs read access to the photo folder (share the folder with its email address in Google Drive), and read and write access to the `omb-photo-sync-drive-tokens` storage bucket, where the function keeps its place between runs.

3. Deploy the function. The script uses your active `gcloud` project, so set it for the command:

   ```bash
   cd functions
   CLOUDSDK_CORE_PROJECT=omb-photo-sync yarn deploy
   ```

   The script deploys a 2nd gen function on Node.js 24. If the existing function is 1st gen, it has to be migrated first, which changes its URL.

4. Set up Cloud Scheduler (first time only):

   ```bash
   gcloud scheduler jobs create http photo-sync-job \
     --project=omb-photo-sync \
     --location=us-east1 \
     --schedule="0 22 * * *" \
     --uri="YOUR_FUNCTION_URL" \
     --oidc-service-account-email="photo-sync-function@omb-photo-sync.iam.gserviceaccount.com" \
     --time-zone="America/New_York"
   ```

### Command Reference

#### List all service accounts in the project

```bash
gcloud iam service-accounts list --project=omb-photo-sync
```

#### List all Cloud Functions in us-east1

```bash
gcloud functions list --regions=us-east1 --project=omb-photo-sync
```

#### Show details about the function

```bash
gcloud functions describe watchDriveChanges --region=us-east1 --project=omb-photo-sync
```

#### List IAM policies for the service account

```bash
gcloud iam service-accounts get-iam-policy photo-sync-function@omb-photo-sync.iam.gserviceaccount.com --project=omb-photo-sync
```

#### List roles granted to the service account

```bash
gcloud projects get-iam-policy omb-photo-sync \
  --flatten="bindings[].members" \
  --format='table(bindings.role)' \
  --filter="bindings.members:photo-sync-function@omb-photo-sync.iam.gserviceaccount.com"
```

### Security Notes

- Never commit credentials or environment files. `.env*` files are gitignored, except the examples.
- In production, use Secret Manager and IAM roles.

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
│ ├── api/ # Contact form and cache revalidation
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
