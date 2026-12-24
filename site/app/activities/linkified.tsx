const urlPattern = /(https?:\/\/[^\s]+)/g;

/** Plain CMS text with any web address in it turned into a link. */
export function Linkified({ text }: { text: string }) {
  return text.split(urlPattern).map((part, index) =>
    index % 2 === 1 ? (
      <a
        key={index}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-foreground underline decoration-primary/70 underline-offset-[0.2em] hover:text-primary"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}
