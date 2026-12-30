import type Lenis from "lenis";

/** The one Lenis instance, shared by the menu and the page transitions. */
export const scroll: { lenis: Lenis | null } = { lenis: null };

export function jumpTo(hash: string) {
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  const top = target ? target.getBoundingClientRect().top + window.scrollY : 0;
  if (scroll.lenis) scroll.lenis.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo(0, top);
}
