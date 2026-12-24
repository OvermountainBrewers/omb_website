"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { containerStyle } from "@/components/section";
import { cn } from "@/lib/utils";
import {
  justifiedItem,
  justifiedListStyle,
  justifiedSizes,
  ratioBox,
} from "../justified";
import { PhotoViewer } from "./photo_viewer";

/** One photo as the browser gets it: only what the grid and viewer use. */
export interface ViewerPhoto {
  /** The CMS document's id. Photo links use it, so they survive new photos. */
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** A title someone wrote, if any. */
  title?: string;
  /** Already formatted, in Eastern time. Empty if unknown. */
  date: string;
  /** The photo's main color, shown until it loads. */
  color?: string;
}

/** Row heights in px: 8.5rem, 11rem and 16rem. */
const ROWS = { phone: 136, tablet: 176, desktop: 256 };

const PREFIX = "#photo-";

function hashFor(photo: ViewerPhoto) {
  return `${PREFIX}${encodeURIComponent(photo.id)}`;
}

/** The index of the photo the address names, or null. */
function indexFromHash(photos: ViewerPhoto[]): number | null {
  if (!window.location.hash.startsWith(PREFIX)) return null;
  // Compared encoded: decoding a mistyped address could throw.
  const { hash } = window.location;
  const index = photos.findIndex((photo) => hashFor(photo) === hash);
  return index < 0 ? null : index;
}

/**
 * An event's photos in justified rows, and the viewer over them. The open
 * photo lives in the address (`#photo-<id>`): opening one adds a history
 * entry so Back closes it, moving between photos replaces that entry, and an
 * address with a photo in it opens on that photo. Without JavaScript the
 * links still jump to the photo in the grid.
 */
export function EventPhotos({
  photos,
  eventTitle,
}: {
  photos: ViewerPhoto[];
  eventTitle: string;
}) {
  const [index, setIndex] = useState<number | null>(null);
  // Whether this page added the history entry the open viewer sits on.
  const pushed = useRef(false);

  useEffect(() => {
    const sync = () => {
      const fromHash = indexFromHash(photos);
      if (fromHash === null) pushed.current = false;
      setIndex(fromHash);
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [photos]);

  const open = (next: number) => {
    window.history.pushState(null, "", hashFor(photos[next]));
    pushed.current = true;
    setIndex(next);
  };

  const show = (next: number) => {
    window.history.replaceState(null, "", hashFor(photos[next]));
    setIndex(next);
  };

  const close = () => {
    setIndex(null);
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      const { pathname, search } = window.location;
      window.history.replaceState(null, "", pathname + search);
    }
  };

  return (
    <div className={containerStyle}>
      <ul
        className={cn(
          justifiedListStyle,
          "gap-1.5 [--row:8.5rem] sm:gap-2 sm:[--row:11rem] lg:[--row:16rem]",
        )}
      >
        {photos.map((photo, i) => {
          const aspect = photo.width / photo.height;
          return (
            <li
              key={photo.id}
              id={hashFor(photo).slice(1)}
              style={justifiedItem(aspect)}
              className="scroll-mt-8"
            >
              <a
                href={hashFor(photo)}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  open(i);
                }}
                className="group relative block overflow-hidden rounded-[2px]"
                style={{ ...ratioBox(aspect), backgroundColor: photo.color }}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={justifiedSizes(aspect, ROWS)}
                  loading={i < 8 ? "eager" : "lazy"}
                  className="object-cover transition-opacity duration-200 group-hover:opacity-85"
                />
              </a>
            </li>
          );
        })}
      </ul>
      <PhotoViewer
        photos={photos}
        index={index}
        eventTitle={eventTitle}
        onShow={show}
        onClose={close}
      />
    </div>
  );
}
