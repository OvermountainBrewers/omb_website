const urlPattern = /(https?:\/\/[^\s]+)/g;

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/**
 * Plain CMS text with any web address in it turned into a link, labelled
 * with its host ("web.brewfather.app") so a long address can't break the
 * line mid-word. The full address is in the href.
 */
export function Linkified({ text }: { text: string }) {
  return text.split(urlPattern).map((part, index) =>
    index % 2 === 1 ? (
      <a
        key={index}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="text-foreground underline decoration-primary/70 underline-offset-[0.2em] hover:text-primary"
      >
        {hostOf(part)}
      </a>
    ) : (
      part
    ),
  );
}
