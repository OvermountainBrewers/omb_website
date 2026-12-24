/// How /gallery orders its photos: by event, the most recent event first, and
/// in the order they were taken inside each event. The filter row and the
/// grid both come from this one grouping, so they always agree. Pure.

/// The fields of a gallery image the grouping reads. An event can be a
/// synced folder's name or one an editor typed; both are just text here.
export interface Groupable {
  _id: string;
  event?: string | null;
  date?: string | null;
  title?: string | null;
}

export interface EventGroup<T> {
  /// The event's name, trimmed. Empty for photos with no event.
  name: string;
  /// In the order taken. Undated photos come last.
  images: T[];
}

function timeOf(image: Groupable): number {
  const time = image.date ? Date.parse(image.date) : NaN;
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function byTimeTaken(a: Groupable, b: Groupable): number {
  const aTime = timeOf(a);
  const bTime = timeOf(b);
  if (aTime !== bTime) {
    // Undated last.
    if (aTime === Number.NEGATIVE_INFINITY) return 1;
    if (bTime === Number.NEGATIVE_INFINITY) return -1;
    return aTime - bTime;
  }
  return compareText(a.title ?? "", b.title ?? "") || compareText(a._id, b._id);
}

/// Groups images by event. The event whose latest photo is most recent comes
/// first, ties go by name, and an event with no dated photo comes last.
export function groupIntoEvents<T extends Groupable>(
  images: readonly T[],
): EventGroup<T>[] {
  const byName = new Map<string, T[]>();
  for (const image of images) {
    const name = image.event?.trim() ?? "";
    const list = byName.get(name);
    if (list) list.push(image);
    else byName.set(name, [image]);
  }

  const groups = [...byName].map(([name, list]) => ({
    name,
    images: list.sort(byTimeTaken),
    latest: Math.max(...list.map(timeOf)),
  }));
  groups.sort((a, b) => {
    if (a.latest !== b.latest) return a.latest > b.latest ? -1 : 1;
    return compareText(a.name, b.name);
  });
  return groups.map(({ name, images }) => ({ name, images }));
}
