import { useEffect, useState, type RefObject } from "react";
import { pageReady } from "./loading";

/** How long the page has to settle before pictures further down load in the background. */
const QUIET = 1200;

/** True once the pictures in the scene holding `ref` should load: when it is two screens away, or
 * soon after the loader lifts, so fast scrolling never overtakes them. */
export function useNear(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(element.closest("[data-scene]") ?? element);
    let timer = 0;
    let stopped = false;
    void pageReady.promise.then(() => {
      if (!stopped) timer = window.setTimeout(() => setNear(true), QUIET);
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [ref]);

  return near;
}
