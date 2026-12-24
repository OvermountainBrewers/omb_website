/// How a resource is described on the Resources page. Pure, so it is tested
/// without the CMS.

/** "americancraftbeer.com": the site a link leads to, for a reader to trust. */
export function siteName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** "PDF · 240 KB": what a download is and how big, from its asset. */
export function fileSummary(extension?: string, bytes?: number): string {
  const parts: string[] = [];
  if (extension) parts.push(extension.toUpperCase());
  if (bytes && bytes > 0) parts.push(fileSize(bytes));
  return parts.join(" · ");
}

function fileSize(bytes: number): string {
  if (bytes < 1000) return `${bytes} bytes`;
  if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`;
  const megabytes = bytes / 1_000_000;
  return `${megabytes < 10 ? megabytes.toFixed(1) : Math.round(megabytes)} MB`;
}
