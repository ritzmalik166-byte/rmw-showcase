// Where the 3D aperture is, and what shape it takes, at the start and end of each scene.
export type Form = "iris" | "helix" | "turbine" | "fan" | "lotus" | "columns";

export type Stop = {
  form: Form;
  /** Centre, as a fraction of the screen. */
  x: number;
  y: number;
  /** Radius, as a fraction of half the shorter screen side. */
  size: number;
  /** Rotation in radians. */
  turn: [number, number, number];
  /** Iris only: 0 is shut, 1 is wide open. */
  open: number;
  color: string;
};

export type SceneName = "hero" | "intro" | "films" | "billboard" | "reels" | "ribbon" | "table" | "services" | "about" | "numbers" | "contact";

const TANGERINE = "#ff5a1f";
const GOLD = "#e0a94a";
const INK = "#2a2030";
const LILAC = "#b9a5ff";

const stop = (form: Form, x: number, y: number, size: number, turn: Stop["turn"], color: string, open = 1): Stop => ({
  form, x, y, size, turn, color, open,
});

const desktop: Record<SceneName, [Stop, Stop]> = {
  hero: [stop("iris", 0.77, 0.5, 0.56, [0, 0, 0], TANGERINE, 0.4), stop("iris", 0.5, 0.5, 4.6, [0, 0, 1.8], TANGERINE)],
  intro: [stop("iris", 0.5, 0.5, 4.6, [0, 0, 1.8], TANGERINE), stop("helix", 0.86, 0.5, 0.8, [0.2, 1, 0.3], GOLD)],
  films: [stop("turbine", 0.95, 0.5, 0.72, [0.5, 0, 0.3], GOLD), stop("turbine", 0.05, 0.5, 0.72, [0.9, 7, -0.3], LILAC)],
  billboard: [stop("fan", 0.09, 0.7, 0.6, [0, -0.5, 0.2], TANGERINE), stop("fan", 0.92, 0.72, 0.6, [0, 0.6, -0.3], INK)],
  reels: [stop("helix", 0.5, 0.5, 0.9, [0, 0, 0.15], GOLD), stop("helix", 0.5, 0.5, 0.9, [0, 9, -0.15], TANGERINE)],
  ribbon: [stop("lotus", 0.2, 0.2, 0.5, [0.7, 0, 0], TANGERINE), stop("lotus", 0.82, 0.82, 0.7, [-0.9, 3, 1], LILAC)],
  table: [stop("iris", 0.5, 0.5, 0.95, [0, 0, 0], TANGERINE, 0), stop("iris", 0.5, 0.5, 1.5, [0.3, 0.3, 2], TANGERINE)],
  services: [stop("turbine", 0.8, 0.34, 0.5, [0.4, 0, 0], GOLD), stop("lotus", 0.8, 0.36, 0.5, [0.7, 0.5, 5], TANGERINE)],
  about: [stop("fan", 0.2, 0.76, 0.42, [0, 0, 0.4], INK), stop("helix", 0.2, 0.8, 0.3, [0.3, 5, 0.9], TANGERINE)],
  numbers: [stop("columns", 0.17, 0.62, 0.55, [0.15, -0.5, 0], TANGERINE, 0), stop("columns", 0.17, 0.62, 0.55, [0.15, 0.5, 0], TANGERINE)],
  contact: [stop("iris", 0.74, 0.55, 0.7, [0, 0, 0], TANGERINE), stop("iris", 0.76, 0.6, 0.6, [0.35, -0.45, 3], TANGERINE, 0.1)],
};

/** Phones have no side margins, so the model moves above or below the content. */
const phone: Partial<Record<SceneName, [Partial<Stop>, Partial<Stop>]>> = {
  hero: [{ x: 0.5, y: 0.66, size: 0.72 }, { size: 6 }],
  intro: [{ size: 6 }, { x: 0.75, y: 0.84, size: 0.5 }],
  films: [{ x: 0.35, y: 0.79, size: 0.5 }, { x: 0.65, y: 0.79, size: 0.5 }],
  billboard: [{ x: 0.25, y: 0.82, size: 0.5 }, { x: 0.75, y: 0.82, size: 0.5 }],
  services: [{ x: 0.7, y: 0.2, size: 0.42 }, { x: 0.7, y: 0.2, size: 0.42 }],
  about: [{ x: 0.76, y: 0.17, size: 0.34 }, { x: 0.76, y: 0.17, size: 0.3 }],
  numbers: [{ x: 0.8, y: 0.29, size: 0.24 }, { x: 0.8, y: 0.29, size: 0.24 }],
  contact: [{ x: 0.5, y: 0.66, size: 0.7 }, { x: 0.5, y: 0.68, size: 0.6 }],
};

export function getStops(name: SceneName, narrow: boolean): [Stop, Stop] {
  const [from, to] = desktop[name];
  const small = narrow ? phone[name] : undefined;
  return small ? [{ ...from, ...small[0] }, { ...to, ...small[1] }] : [from, to];
}

export const isNarrow = () => window.innerWidth < window.innerHeight;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeStop = (t: number) => t * t * (3 - 2 * t);

/** Shared by the model and the hole in the opening scene, so the two stay aligned. */
export function mixPlacement(a: Stop, b: Stop, t: number) {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    size: a.size * Math.pow(b.size / a.size, t),
    open: lerp(a.open, b.open, t),
    turn: a.turn.map((value, i) => lerp(value, b.turn[i], t)) as Stop["turn"],
  };
}
