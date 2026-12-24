/// Chooses the homepage's photos from what the CMS returns.
///
/// `featured` are the photos marked "Show on the homepage" and `latest` the
/// newest photos overall, both newest first. The oldest featured photo goes
/// beside the club's story; the rest fill the photo section. When nothing is
/// featured, or the only featured photo went to the story, the photo section
/// falls back to the newest photos.
export interface HomePhotos<T> {
  story?: T;
  photos: T[];
}

export const MAX_HOME_PHOTOS = 7;

export function splitHomePhotos<T extends { _id: string }>(
  featured: readonly T[],
  latest: readonly T[],
): HomePhotos<T> {
  const story = featured.at(-1);
  const rest = featured.slice(0, -1);
  const photos = rest.length
    ? rest
    : latest.filter((photo) => photo._id !== story?._id);

  return { story, photos: photos.slice(0, MAX_HOME_PHOTOS) };
}
