const EVENT = "media:active";

/** Lets a scene say which of its stacked videos may play. Off-stage ones unload. */
export function setMediaActive(root: Element | null, active: boolean) {
  if (!(root instanceof HTMLElement)) return;
  const next = String(active);
  if (root.dataset.mediaActive === next) return;
  root.dataset.mediaActive = next;
  root.querySelectorAll("video").forEach((video) => video.dispatchEvent(new CustomEvent(EVENT)));
}

export const isMediaActive = (video: HTMLVideoElement) =>
  video.closest<HTMLElement>("[data-media-active]")?.dataset.mediaActive !== "false";

export const MEDIA_EVENT = EVENT;
