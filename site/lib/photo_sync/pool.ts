/// Runs `task` over `items` with at most `concurrency` running at once. Each
/// worker takes the next item when it finishes one. A task that throws stops
/// the pool and rejects with that error; tasks that must not stop it catch
/// their own errors.
export async function runPool<T>(
  items: readonly T[],
  concurrency: number,
  task: (item: T, index: number) => Promise<void>,
): Promise<void> {
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      await task(items[index], index);
    }
  }
  const workers = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: workers }, worker));
}
