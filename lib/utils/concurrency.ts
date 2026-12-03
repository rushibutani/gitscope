export class BusyError extends Error {
  constructor() {
    super("Too many analyses are running");
    this.name = "BusyError";
  }
}

/** Run at most `max` tasks at once; queue a bounded number for a bounded time. */
export function createLimiter(options: {
  max: number;
  maxQueue: number;
  maxWaitMs: number;
}) {
  let active = 0;
  const queue: (() => void)[] = [];

  function acquire(): Promise<void> {
    if (active < options.max) {
      active++;
      return Promise.resolve();
    }
    if (queue.length >= options.maxQueue)
      return Promise.reject(new BusyError());
    return new Promise((resolve, reject) => {
      const start = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(() => {
        queue.splice(queue.indexOf(start), 1);
        reject(new BusyError());
      }, options.maxWaitMs);
      queue.push(start);
    });
  }

  return async function run<T>(task: () => Promise<T>): Promise<T> {
    await acquire();
    try {
      return await task();
    } finally {
      // Hand the slot straight to the next waiter, if there is one.
      const next = queue.shift();
      if (next) next();
      else active--;
    }
  };
}

/** Like Promise.all over a map, with at most `limit` items in progress. */
export async function forEachWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>
) {
  let next = 0;
  const lane = async () => {
    while (next < items.length) await worker(items[next++]);
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, lane)
  );
}
