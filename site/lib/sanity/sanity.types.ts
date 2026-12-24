import { PortableTextBlock } from "next-sanity";
import type { SanityImageObject, SanityReference } from "@sanity/image-url";
import { ImageMetadata } from "@sanity/types";

export interface SanityAbout {
  body: PortableTextBlock[];
}

export interface SanityAuthor {
  _id: string;
  name?: string;
  picture?: SanityMetaAltImage;
}

export interface SanityMember {
  name: string;
  picture?: SanityMetaAltImage;
  officerPosition?: string;
  favoriteBrew?: string;
  badges?: ("bjcpCertified" | "homebrewer" | "brewEnthusiast")[];
}

export interface SanityPost {
  _id: string;
  title?: string;
  coverImage?: SanityMetaAltImage;
  date?: string;
  _updatedAt?: string;
  excerpt?: string;
  author?: SanityAuthor;
  slug?: string;
  content?: PortableTextBlock[];
}

export interface SanityMeetingMinutes {
  _id: string;
  title?: string;
  meetingDate?: string;
  _updatedAt?: string;
  author?: SanityAuthor;
  slug: string;
  sharedTastings?: PortableTextBlock[];
  meetingNotes?: PortableTextBlock[];
}

export interface SanityEvent {
  _id: string;
  _type: string;
  name?: string;
  date?: string;
  location?: string;
  description?: string;
}

export interface SanityLink {
  _id: string;
  _type: string;
  name: string;
  url: string;
}

export interface SanityResource {
  _id: string;
  _type: string;
  name?: string;
  description?: string;
  fileUrl?: string;
  /** In bytes. */
  fileSize?: number;
  fileExtension?: string;
}

export interface SanityBrew {
  _id: string;
  _type: string;
  name?: string;
  brewer: SanityMember;
  style: string;
  ingredients: {
    amount: number;
    unit: string;
    name: string;
  }[];
  description?: string;
  brewDates: {
    yeastPrepDate?: string;
    brewDate?: string;
    conditioningDate?: string;
    endDate: string;
  };
  software?: string;
  equipment?: string;
}

export interface SanityImageType extends SanityImageObject {
  _type: "image";
  // @sanity/image-url v2 widened `asset` to `SanityReference | SanityAsset`.
  // Our GROQ projections return the raw image field, which is always a reference.
  asset: SanityReference;
}

export interface SanityMetaAltImage {
  ref: SanityImageType;
  metadata: ImageMetadata;
  alt: string;
}

export interface SanityGalleryImage {
  _id: string;
  // _type: string;
  title: string;
  event: string;
  image: SanityMetaAltImage;
  date: string;
  featured?: boolean;
  cover?: boolean;
  // sourceFolder: string;
  // sourceFileId: string;
}

// Story blocks: rich objects an editor can drop into a post's content.
// Every field is optional here because drafts can hold half-filled blocks;
// the components in components/blocks decide what to do with missing data.

export type SanityBeerColor =
  "pale" | "gold" | "amber" | "copper" | "brown" | "black";

export interface SanityBeer {
  _key: string;
  _type: "beer";
  name?: string;
  color?: SanityBeerColor;
  note?: string;
  upNext?: boolean;
}

export interface SanityBeerFlight {
  _key: string;
  _type: "beerFlight";
  title?: string;
  beers?: SanityBeer[];
}

export interface SanityBrewStep {
  _key: string;
  _type: "brewStep";
  title?: string;
  description?: string;
  mishap?: boolean;
}

export interface SanityBrewSteps {
  _key: string;
  _type: "brewSteps";
  title?: string;
  steps?: SanityBrewStep[];
}

export interface SanityBrewReading {
  _key: string;
  _type: "brewReading";
  label?: string;
  unit?: string;
  /** 0 to 3; the site defaults to 1. */
  decimals?: number;
  targetMin?: number;
  targetMax?: number;
  actualMin?: number;
  actualMax?: number;
  /** Not measured: labelled "Likely" instead of "Actual". */
  estimated?: boolean;
}

export interface SanityBrewReadings {
  _key: string;
  _type: "brewReadings";
  title?: string;
  note?: string;
  readings?: SanityBrewReading[];
}
