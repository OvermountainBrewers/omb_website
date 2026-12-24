import { groq } from "next-sanity";

/// `alt` is where the description lives: on the image itself, unless the
/// document keeps it in a field of its own.
function groqMetaAltImage(key: string, alt = `${key}.alt`) {
  return groq`"${key}": {
    "ref": ${key},
    "metadata": ${key}.asset->metadata,
    "alt": ${alt}
  }`;
}

// Fields
const _postFields = groq`
  ...,
  ${groqMetaAltImage("coverImage")},
  "slug": slug.current,
  "author": author->{name, ${groqMetaAltImage("picture")},},
`;

const _meetingMinutesFields = groq`
  ...,
  "slug": slug.current,
  "author": author->{name, ${groqMetaAltImage("picture")},}
`;

// End Fields

// Queries

export const aboutQuery = groq`
*[_type == "about"] {
  body,
}`;

export const meetingMinutesQuery = groq`
*[_type == "meetingMinutes"] | order(meetingDate desc, _updatedAt desc) {
  ${_meetingMinutesFields},
}`;

export const meetingMinutesBySlugQuery = groq`
*[_type == "meetingMinutes" && slug.current == $slug][0] {
  ${_meetingMinutesFields}
}`;

export const meetingMinutesSlugsQuery = groq`
*[_type == "meetingMinutes"]{"slug": slug.current}`;

// Members switched to inactive in the CMS are kept, but not listed.
export const membersQuery = groq`
*[_type == "member" && inactive != true] {
  name,
  ${groqMetaAltImage("picture")},
  officerPosition,
  favoriteBrew,
  badges,
}`;

export interface SlugType {
  slug: string;
}

export const postSlugsQuery = groq`
*[_type == "post"]{"slug": slug.current}`;

export const postsQuery = groq`
*[_type == "post"] | order(date desc, _updatedAt desc) {
  ${_postFields}
}`;

export const postBySlugQuery = groq`
*[_type == "post" && slug.current == $slug][0] {
  ${_postFields}
}`;

// create queries for events, and resources

export const eventsQuery = groq`
*[_type == "event"] | order(date desc, _updatedAt desc) {...}`;

const resourcesQuery = groq`
*[_type == "resource"] {
  name,
  description,
  "fileUrl": file.asset->url,
  "fileSize": file.asset->size,
  "fileExtension": file.asset->extension,
}`;

const linksQuery = groq`
*[_type == "link"] {
  name,
  url,
}`;

export const allResourcesQuery = `
{
  "links": ${linksQuery},
  "resources": ${resourcesQuery},
}
`;

export const brewsQuery = groq`
*[_type == "brew"] | order(brewDates.endDate desc, _updatedAt desc) {
    ...,
    "brewer": brewer->,
  }`;

export const activitiesQuery = `
{
  "events": ${eventsQuery},
  "brews": ${brewsQuery},
}
`;

const _galleryImageFields = groq`
  _id,
  date,
  ${groqMetaAltImage("image", "alt")},
  event,
  title
`;

/// Every gallery photo, with only what /gallery and its event pages use: the
/// image's size, blur-up and main color rather than all of its metadata.
/// The pages group and order them (lib/gallery/albums.ts).
export const galleryPhotosQuery = groq`
*[_type == "galleryImage"] {
  _id,
  event,
  title,
  date,
  featured,
  cover,
  "image": {
    "ref": image,
    "metadata": image.asset->metadata {
      dimensions,
      lqip,
      "palette": { "dominant": palette.dominant { background } }
    },
    alt
  }
}`;

/// Just enough of every gallery photo to name and address its event, for
/// building the event pages ahead (see getGalleryEventSlugs).
export const galleryEventKeysQuery = groq`
*[_type == "galleryImage"] { _id, event, date }`;

/// The homepage's photos, newest first: the newest 8 marked "Show on the
/// homepage", and the newest 7 overall for when none are marked.
export const homePhotosQuery = groq`
{
  "featured": *[_type == "galleryImage" && featured == true] | order(date desc, title asc) [0...8] {
    ${_galleryImageFields}
  },
  "latest": *[_type == "galleryImage"] | order(date desc, title asc) [0...7] {
    ${_galleryImageFields}
  }
}`;

// End Queries
