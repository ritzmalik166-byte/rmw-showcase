/** A promise that settles when `done` is called, or after `limit` ms so nothing waits forever. */
function signal(limit: number) {
  let done = () => {};
  const promise = new Promise<void>((resolve) => {
    done = resolve;
    if (typeof window !== "undefined") setTimeout(resolve, limit);
  });
  return { promise, done };
}

/** The 3D model has drawn its first frame. The loader waits for this. */
export const modelReady = signal(4000);

/** The loader has lifted. Videos wait for this, so they do not compete with the page itself. */
export const pageReady = signal(7000);
