import type { PortableTextBlock, QueryParams } from "next-sanity";
import { draftMode } from "next/headers";
import {
  apiVersion,
  dataset,
  projectId,
  readToken,
  studioUrl,
  useCdn,
} from "./sanity.api";
import {
  aboutQuery,
  activitiesQuery,
  allResourcesQuery,
  brewsQuery,
  eventsQuery,
  galleryPhotosQuery,
  galleryEventKeysQuery,
  homePhotosQuery,
  meetingMinutesBySlugQuery,
  meetingMinutesQuery,
  membersQuery,
  postBySlugQuery,
  postSlugsQuery,
  postsQuery,
  SlugType,
} from "./sanity.queries";
import {
  type SanityAbout,
  type SanityEvent,
  type SanityLink,
  type SanityPost,
  type SanityMeetingMinutes,
  type SanityMember,
  type SanityBrew,
  type SanityGalleryImage,
  type SanityResource,
  type SanityAuthor,
  SanityMetaAltImage,
} from "./sanity.types";
import { isSanityMetaAltImageWithRef } from "./sanity.type_guards";
import { planActivities, type ActivityPlan } from "../activities";
import { splitHomePhotos, type HomePhotos } from "../home_photos";
import { toAlbums, type Album } from "../gallery/albums";
import { createClient, type SanityClient } from "next-sanity";
import { client } from "./sanity_client";
import {
  buildImageWithHotspot,
  ImageBuilderResponse,
} from "../get_sanity_image";

export function getClient(preview?: { token: string }): SanityClient {
  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn,
    perspective: "published",
    stega: {
      enabled: preview?.token ? true : false,
      studioUrl,
    },
  });
  if (preview) {
    if (!preview.token) {
      throw new Error("You must provide a token to preview drafts");
    }
    return client.withConfig({
      token: preview.token,
      useCdn: false,
      ignoreBrowserTokenWarning: true,
      perspective: "drafts",
    });
  }
  return client;
}

/// Cache tags for each query: the `_type` of EVERY document the query reads,
/// including documents it reaches through `->` (see sanity.queries.ts). The
/// revalidate route invalidates the tag equal to a published document's
/// `_type`, so a type missing here leaves that page stale for up to an hour.
/// - `author->` and `brewer->` reference `member` only (cms/schemaTypes).
/// - `asset->metadata` reads `sanity.imageAsset`; `file.asset->url` reads
///   `sanity.fileAsset`.
const TAGS = {
  about: ["about"],
  members: ["member", "sanity.imageAsset"],
  meetingMinutes: ["meetingMinutes", "member", "sanity.imageAsset"],
  posts: ["post", "member", "sanity.imageAsset"],
  events: ["event"],
  brews: ["brew", "member"],
  activities: ["brew", "event", "member"],
  resources: ["link", "resource", "sanity.fileAsset"],
  galleryImages: ["galleryImage", "sanity.imageAsset"],
} satisfies Record<string, string[]>;

const DEFAULT_PARAMS = {} as QueryParams;
const DEFAULT_TAGS = [] as string[];

export async function clientFetch<QueryResponse>({
  query,
  params = DEFAULT_PARAMS,
  tags = DEFAULT_TAGS,
}: {
  query: string;
  params?: QueryParams;
  tags: string[];
}): Promise<QueryResponse> {
  const { isEnabled: isDraftMode } = await draftMode();
  if (isDraftMode && !readToken) {
    throw new Error(
      "The `SANITY_API_READ_TOKEN` environment variable is required.",
    );
  }

  return client.fetch<QueryResponse>(query, params, {
    token: readToken,
    ...(isDraftMode && {
      perspective: "drafts",
    }),
    next: {
      // ...(isDraftMode && { revalidate: 30 }),
      revalidate: process.env.NODE_ENV === "development" ? 0 : 3600, // no-cache but allows nextjs to build a static page
      tags, // for tag-based revalidation
    },
  });
}

export async function getAbout(): Promise<SanityAbout> {
  const abouts = await clientFetch<SanityAbout[]>({
    query: aboutQuery,
    tags: TAGS.about,
  }).catch((err) => console.error(err));

  return abouts && abouts.length ? abouts[0] : { body: [] };
}

/// The member object with the picture field converted to a SanityImageWithHotspot.
export interface Member extends Omit<SanityMember, "picture"> {
  picture?: ImageBuilderResponse;
}

function getMemberFromSanityMember(member: SanityMember): Member {
  return member.picture?.ref
    ? {
        ...member,
        // Full size: the members page shows officers large, and next/image
        // serves each place the width it needs.
        picture: buildImageWithHotspot(member.picture),
      }
    : (member as Member);
}

export async function getAllMembers(): Promise<Member[]> {
  const members = await clientFetch<SanityMember[]>({
    query: membersQuery,
    tags: TAGS.members,
  }).catch((err) => console.error(err));

  const processedMembers: Member[] | undefined = members?.map((member) =>
    getMemberFromSanityMember(member),
  );

  return processedMembers || [];
}

interface Author extends Omit<SanityAuthor, "picture"> {
  picture?: ImageBuilderResponse;
}

type ImageRefKey = SanityMetaAltImage["ref"]["asset"]["_ref"];

interface MeetingMinutes extends Omit<SanityMeetingMinutes, "author"> {
  author?: Author;
}

function getMeetingMinutesFromSanityMeetingMinutes(
  meetingMinutes: SanityMeetingMinutes,
): MeetingMinutes {
  const maybeAuthorImage = meetingMinutes.author?.picture
    ? buildImageWithHotspot(meetingMinutes.author.picture)
    : undefined;

  return {
    ...meetingMinutes,
    author: meetingMinutes.author
      ? {
          ...meetingMinutes.author,
          picture: maybeAuthorImage,
        }
      : undefined,
  };
}

export async function getMeetingMinutes(): Promise<MeetingMinutes[]> {
  const meetingMinutes = await clientFetch<SanityMeetingMinutes[]>({
    query: meetingMinutesQuery,
    tags: TAGS.meetingMinutes,
  }).catch((err) => console.error(err));

  const processedMeetingMinutes: MeetingMinutes[] | undefined =
    meetingMinutes?.map(getMeetingMinutesFromSanityMeetingMinutes);

  return processedMeetingMinutes || [];
}

export interface Post extends Omit<SanityPost, "author" | "coverImage"> {
  author?: Author;
  coverImage?: ImageBuilderResponse;
  contentImages?: Record<ImageRefKey, ImageBuilderResponse>;
}

function getPostFromSanityPost(post: SanityPost): Post {
  const maybeContentAssets = post.content
    ?.map((block: PortableTextBlock) => {
      if (block._type === "image" && "asset" in block) {
        return block.asset;
      }
    })
    .filter(isSanityMetaAltImageWithRef) as SanityMetaAltImage[];

  const contentImages = maybeContentAssets?.reduce(
    (acc, image) => {
      const ref = image.ref.asset._ref;
      // only reassign if the ref is not already in the acc
      if (!(ref in acc)) {
        acc[ref] = buildImageWithHotspot(image)!;
      }
      return acc;
    },
    {} as Record<ImageRefKey, ImageBuilderResponse>,
  );

  const maybeAuthorImage = post.author?.picture
    ? buildImageWithHotspot(post.author.picture)
    : undefined;
  const maybeCoverImage = post.coverImage
    ? buildImageWithHotspot(post.coverImage)
    : undefined;

  return {
    ...post,
    coverImage: maybeCoverImage,
    author: post.author
      ? {
          ...post.author,
          picture: maybeAuthorImage,
        }
      : undefined,
    contentImages: contentImages,
  };
}

// Create a static client
const staticClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn,
  perspective: "published",
});

// Update getPostSlugs to use static client
export async function getPostSlugs() {
  const slugs = await staticClient.fetch<{ slug: string }[]>(
    `*[_type == "post" && defined(slug.current)].slug.current`,
  );

  return slugs.map((slug) => ({
    slug: slug,
  }));
}

/// Every event's address, for generateStaticParams. It runs at build time
/// without a request, so it uses the static client like getPostSlugs.
export async function getGalleryEventSlugs(): Promise<{ event: string }[]> {
  const photos = await staticClient.fetch<
    Pick<SanityGalleryImage, "_id" | "event" | "date">[]
  >(galleryEventKeysQuery);
  return toAlbums(photos).map((album) => ({ event: album.slug }));
}

export async function getPosts(): Promise<Post[]> {
  const posts = await clientFetch<SanityPost[]>({
    query: postsQuery,
    tags: TAGS.posts,
  }).catch((err) => console.error(err));

  const processedPosts: Post[] | undefined = posts?.map(getPostFromSanityPost);

  return processedPosts || [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const post = await clientFetch<SanityPost | null>({
    query: postBySlugQuery,
    params: { slug },
    tags: TAGS.posts,
  }).catch((err) => console.error(err));

  const processedPost = post ? getPostFromSanityPost(post) : null;

  return processedPost;
}

export async function getMeetingMinutesSlugs() {
  const slugs = await staticClient.fetch<{ slug: string }[]>(
    `*[_type == "meetingMinutes" && defined(slug.current)].slug.current`,
  );

  return slugs.map((slug) => ({
    slug: slug,
  }));
}

export async function getMeetingMinutesBySlug(
  slug: string,
): Promise<MeetingMinutes | null> {
  const meetingMinutes = await clientFetch<SanityMeetingMinutes | null>({
    query: meetingMinutesBySlugQuery,
    params: { slug },
    tags: TAGS.meetingMinutes,
  }).catch((err) => console.error(err));

  const processedMeetingMinutes = meetingMinutes
    ? getMeetingMinutesFromSanityMeetingMinutes(meetingMinutes)
    : null;

  return processedMeetingMinutes;
}

export async function getEvents(): Promise<SanityEvent[]> {
  const events = await clientFetch<SanityEvent[]>({
    query: eventsQuery,
    tags: TAGS.events,
  }).catch((err) => console.error(err));

  return events || [];
}

export interface Brew extends Omit<SanityBrew, "brewer"> {
  brewer: Member;
}

export async function getAllBrews(): Promise<Brew[]> {
  const brews = await clientFetch<SanityBrew[]>({
    query: brewsQuery,
    tags: TAGS.brews,
  }).catch((err) => console.error(err));

  const processedBrews: Brew[] | undefined = brews?.map((brew) => ({
    ...brew,
    brewer: getMemberFromSanityMember(brew.brewer),
  }));

  return processedBrews || [];
}

interface Activities {
  brews: SanityBrew[];
  events: SanityEvent[];
}

export async function getActivities(): Promise<Activities | void> {
  const activities = await clientFetch<Activities>({
    query: activitiesQuery,
    tags: TAGS.activities,
  }).catch((err) => console.error(err));

  return activities;
}

/// The club's calendar split at the moment the page renders: what is coming
/// up and what is over.
export async function getActivityPlan(): Promise<ActivityPlan> {
  const activities = await getActivities();

  return planActivities(activities ?? {}, Date.now());
}

/// The soonest event that has not happened yet, as of when the page renders.
export async function getNextEvent(): Promise<SanityEvent | undefined> {
  return (await getActivityPlan()).next;
}

interface Resources {
  links: SanityLink[];
  resources: SanityResource[];
}

export async function getResources(): Promise<Resources | void> {
  const resources = await clientFetch<Resources>({
    query: allResourcesQuery,
    tags: TAGS.resources,
  }).catch((err) => console.error(err));

  return resources;
}

export interface GalleryImage extends Omit<SanityGalleryImage, "image"> {
  image: ImageBuilderResponse;
}

/// Every event in the gallery, newest first, with its photos in the order
/// taken. See lib/gallery/albums.ts.
export async function getGalleryAlbums(): Promise<Album<GalleryImage>[]> {
  const photos = await clientFetch<SanityGalleryImage[]>({
    query: galleryPhotosQuery,
    tags: TAGS.galleryImages,
  }).catch((err) => console.error(err));

  return toAlbums(photos?.map(toGalleryImage) ?? []);
}

function toGalleryImage(galleryImage: SanityGalleryImage): GalleryImage {
  return {
    ...galleryImage,
    image: buildImageWithHotspot(galleryImage.image)!,
  };
}

/// The homepage's photos: the oldest featured one for the club's story, and
/// up to seven more for the photo section. See splitHomePhotos.
export async function getHomePhotos(): Promise<HomePhotos<GalleryImage>> {
  const result = await clientFetch<{
    featured: SanityGalleryImage[];
    latest: SanityGalleryImage[];
  }>({
    query: homePhotosQuery,
    tags: TAGS.galleryImages,
  }).catch((err) => console.error(err));

  return splitHomePhotos(
    result?.featured.map(toGalleryImage) ?? [],
    result?.latest.map(toGalleryImage) ?? [],
  );
}
