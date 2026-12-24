"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { ViewerPhoto } from "./event_photos";

interface PhotoViewerProps {
  photos: ViewerPhoto[];
  /** The open photo, or null when the viewer is closed. */
  index: number | null;
  eventTitle: string;
  onShow: (index: number) => void;
  onClose: () => void;
}

/** A swipe must travel this far, mostly sideways, to turn the photo. */
const SWIPE_PX = 48;

const controlStyle =
  "inline-flex size-11 items-center justify-center rounded-sm text-foreground transition-colors hover:bg-secondary";

/** Starts the download of `photo` at the size the viewer will ask for. */
function preload(photo: ViewerPhoto) {
  const { props } = getImageProps({
    src: photo.src,
    alt: "",
    fill: true,
    sizes: "100vw",
  });
  const image = new window.Image();
  if (props.sizes) image.sizes = props.sizes;
  if (props.srcSet) image.srcset = props.srcSet;
  image.src = props.src;
}

/**
 * Full-screen photos for one event. Arrow keys, the buttons and a sideways
 * swipe move between them (wrapping round), Escape or the close button
 * leaves. Radix keeps focus inside while it is open; on closing, focus goes
 * to the photo you ended on in the grid, not the one you opened.
 */
export function PhotoViewer({
  photos,
  index,
  eventTitle,
  onShow,
  onClose,
}: PhotoViewerProps) {
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  const count = photos.length;
  const photo = index === null ? undefined : photos[index];
  // The photo shown last, so closing can focus it after index is null.
  const [last, setLast] = useState(photo);
  if (photo && photo !== last) setLast(photo);

  const step = (by: number) => {
    if (index === null) return;
    onShow((index + by + count) % count);
  };

  // On the window, so the arrows work even before focus is inside, as when
  // the page opens on a photo's address.
  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const by =
        event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!by) return;
      event.preventDefault();
      onShow((index + by + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onShow]);

  useEffect(() => {
    if (index === null || count < 2) return;
    preload(photos[(index + 1) % count]);
    preload(photos[(index - 1 + count) % count]);
  }, [index, count, photos]);

  return (
    <Dialog.Root
      open={photo !== undefined}
      onOpenChange={(open) => !open && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
          onCloseAutoFocus={(event) => {
            const id = last && `photo-${encodeURIComponent(last.id)}`;
            const link = id && document.getElementById(id)?.querySelector("a");
            if (!link) return;
            event.preventDefault();
            link.focus();
          }}
        >
          {photo && index !== null && (
            <>
              <div className="flex items-center justify-between gap-4 px-3 py-2 sm:px-5 sm:py-3">
                <Dialog.Title className="truncate pl-2 text-sm text-muted-foreground">
                  {eventTitle}
                </Dialog.Title>
                <Dialog.Close className={controlStyle} aria-label="Close">
                  <X aria-hidden="true" className="size-6" />
                </Dialog.Close>
              </div>

              <div
                className="relative min-h-0 flex-1 touch-pan-y px-2 [container-type:size] sm:px-6"
                onPointerDown={(event) => {
                  if (event.pointerType === "mouse") return;
                  swipe.current = {
                    x: event.clientX,
                    y: event.clientY,
                    id: event.pointerId,
                  };
                }}
                onPointerUp={(event) => {
                  const start = swipe.current;
                  swipe.current = null;
                  if (!start || start.id !== event.pointerId) return;
                  // Leave a pinch-zoomed page to pan.
                  if ((window.visualViewport?.scale ?? 1) > 1.01) return;
                  const dx = event.clientX - start.x;
                  const dy = event.clientY - start.y;
                  if (
                    Math.abs(dx) < SWIPE_PX ||
                    Math.abs(dx) < Math.abs(dy) * 1.5
                  )
                    return;
                  step(dx < 0 ? 1 : -1);
                }}
                onPointerCancel={() => (swipe.current = null)}
              >
                <div className="flex h-full items-center justify-center">
                  <div
                    className="relative max-h-full"
                    style={{
                      aspectRatio: `${photo.width} / ${photo.height}`,
                      width: `min(100cqw, ${photo.width / photo.height} * 100cqh)`,
                      backgroundColor: photo.color,
                    }}
                  >
                    <Image
                      key={photo.id}
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="100vw"
                      priority
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 sm:pb-5">
                <Caption photo={photo} />
                <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                  <button
                    type="button"
                    className={cn(controlStyle, count < 2 && "invisible")}
                    onClick={() => step(-1)}
                    aria-label="Previous photo"
                  >
                    <ChevronLeft aria-hidden="true" className="size-6" />
                  </button>
                  <p className="min-w-20 text-center text-sm tabular-nums text-muted-foreground">
                    <span aria-hidden="true">
                      {index + 1} / {count}
                    </span>
                    <span className="sr-only" aria-live="polite">
                      Photo {index + 1} of {count}
                    </span>
                  </p>
                  <button
                    type="button"
                    className={cn(controlStyle, count < 2 && "invisible")}
                    onClick={() => step(1)}
                    aria-label="Next photo"
                  >
                    <ChevronRight aria-hidden="true" className="size-6" />
                  </button>
                </div>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The photo's own title if someone wrote one, then its date. */
function Caption({ photo }: { photo: ViewerPhoto }) {
  if (!photo.title && !photo.date) return <div />;
  return (
    <div className="min-w-0">
      {photo.title && (
        <p className="text-base text-foreground">{photo.title}</p>
      )}
      {photo.date && (
        <p className="text-sm text-muted-foreground">{photo.date}</p>
      )}
    </div>
  );
}
