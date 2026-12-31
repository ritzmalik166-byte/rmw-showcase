"use client";

import { useEffect, useRef } from "react";
import type { VideoMedia } from "../data/landing";
import { pageReady } from "../motion/loading";
import { isMediaActive, MEDIA_EVENT } from "../motion/media";
import { useNear } from "../motion/useNear";

/** Silent looping video. It loads and plays only while visible. */
export function ProjectVideo({ video, className = "" }: { video: VideoMedia; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const near = useNear(ref);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // With reduced motion the poster stays still and the visitor chooses to play.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.controls = true;
      return;
    }
    element.muted = true;
    let resumeAt = 0;
    let visible = false;
    let ready = false;
    const update = () => {
      if (ready && visible && isMediaActive(element)) {
        if (!element.hasAttribute("src")) {
          element.src = video.src;
          element.currentTime = resumeAt;
        }
        // play() rejects if the browser blocks autoplay or we unload mid-load; the poster remains.
        element.play().catch(() => {});
      } else if (!element.paused) {
        // A paused video keeps its connection open, and browsers allow only six per host.
        // Unload it so the videos further down the page can start.
        resumeAt = element.currentTime;
        element.pause();
        element.removeAttribute("src");
        element.load();
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { threshold: 0.1 },
    );
    observer.observe(element);
    void pageReady.promise.then(() => {
      ready = true;
      update();
    });
    element.addEventListener(MEDIA_EVENT, update);
    return () => {
      visible = false;
      observer.disconnect();
      element.removeEventListener(MEDIA_EVENT, update);
    };
  }, [video.src]);

  return (
    <video
      ref={ref}
      src={video.src}
      poster={near ? video.poster : undefined}
      aria-label={video.alt}
      muted
      loop
      playsInline
      preload="none"
      className={`absolute object-cover ${
        video.rotate
          ? "top-1/2 left-1/2 h-[177.78%] w-[56.25%] max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-90"
          : "inset-0 size-full"
      } ${className}`}
    />
  );
}
