import { films } from "../data/landing";

// Where the 3D aperture is, and what shape it takes, at the start and end of each scene.
export type Form = "iris" | "helix" | "turbine" | "fan" | "lotus" | "columns" | "logo";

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
  /** When this stop is reached within its scene. Defaults to the start and end. */
  at?: number;
};

export type SceneName = "hero" | "intro" | "films" | "billboard" | "reels" | "ribbon" | "table" | "services" | "about" | "numbers" | "contact";

// Blues taken from the Ritz Media World mark, lightened for the dark scenes.
const NAVY = "#14235f";
const ROYAL = "#1d4ed8";
const SKY = "#4f86ff";
const ICE = "#b4ccff";

const stop = (form: Form, x: number, y: number, size: number, turn: Stop["turn"], color: string, open = 1): Stop => ({
  form, x, y, size, turn, color, open,
});

/** Each film's turn starts with a cut between these points, then holds still. */
export const CUT_START = 0.1;
export const CUT_END = 0.7;
const FILM_TURNS = films.length + 0.4;
export const filmPosition = (turn: number) => turn / FILM_TURNS;
export const filmTurn = (progress: number) => progress * FILM_TURNS;

const desktop: Record<SceneName, Stop[]> = {
  hero: [stop("iris", 0.77, 0.5, 0.56, [0, 0, 0], ROYAL, 0.4), stop("iris", 0.5, 0.5, 4.6, [0, 0, 1.8], ROYAL)],
  intro: [stop("iris", 0.5, 0.5, 4.6, [0, 0, 1.8], ROYAL), stop("helix", 0.86, 0.5, 0.8, [0.2, 1, 0.3], SKY)],
  // A slow turbine turns behind the screen, a little further with every change of film.
  films: Array.from({ length: films.length * 2 }, (_, i) => ({
    ...stop("turbine", 0.5, 0.52, 1.5, [0, 0, (Math.ceil(i / 2) * Math.PI) / 4], [NAVY, ROYAL][Math.ceil(i / 2) % 2]),
    at: filmPosition(Math.floor(i / 2) + (i % 2 ? CUT_END : CUT_START)),
  })),
  billboard: [stop("fan", 0.09, 0.7, 0.6, [0, -0.5, 0.2], ROYAL), stop("fan", 0.92, 0.72, 0.6, [0, 0.6, -0.3], NAVY)],
  reels: [stop("helix", 0.5, 0.5, 0.9, [0, 0, 0.15], SKY), stop("helix", 0.5, 0.5, 0.9, [0, 9, -0.15], ICE)],
  ribbon: [stop("lotus", 0.2, 0.2, 0.5, [0.7, 0, 0], ROYAL), stop("lotus", 0.82, 0.82, 0.7, [-0.9, 3, 1], SKY)],
  table: [stop("iris", 0.5, 0.5, 0.95, [0, 0, 0], NAVY, 0), stop("iris", 0.5, 0.5, 1.5, [0.3, 0.3, 2], ROYAL)],
  services: [stop("turbine", 0.8, 0.34, 0.5, [0.4, 0, 0], SKY), stop("lotus", 0.8, 0.36, 0.5, [0.7, 0.5, 5], ICE)],
  about: [stop("fan", 0.2, 0.76, 0.42, [0, 0, 0.4], NAVY), stop("helix", 0.2, 0.8, 0.3, [0.3, 5, 0.9], ROYAL)],
  numbers: [stop("columns", 0.17, 0.62, 0.55, [0.15, -0.5, 0], ROYAL, 0), stop("columns", 0.17, 0.62, 0.55, [0.15, 0.5, 0], SKY)],
  contact: [
    stop("iris", 0.74, 0.5, 0.7, [0, 0, -3], ROYAL),
    { ...stop("iris", 0.72, 0.58, 0.6, [0, 0, 0], SKY, 0.1), at: 0.42 },
    // The logo's size is its share of the screen width; see getStops. ApertureModel then fits it
    // into the footer's [data-logo-slot].
    { ...stop("logo", 0.5, 0.76, 0.92, [0, 0, 0], SKY), at: 0.86 },
    stop("logo", 0.5, 0.76, 0.92, [0, 0, 0], SKY),
  ],
};

/** Phones have no side margins, so the model moves above or below the content. */
const phone: Partial<Record<SceneName, Partial<Stop>[]>> = {
  hero: [{ x: 0.5, y: 0.66, size: 0.72 }, { size: 6 }],
  intro: [{ size: 6 }, { x: 0.75, y: 0.84, size: 0.5 }],
  billboard: [{ x: 0.25, y: 0.82, size: 0.5 }, { x: 0.75, y: 0.82, size: 0.5 }],
  services: [{ x: 0.7, y: 0.2, size: 0.42 }, { x: 0.7, y: 0.2, size: 0.42 }],
  about: [{ x: 0.76, y: 0.17, size: 0.34 }, { x: 0.76, y: 0.17, size: 0.3 }],
  numbers: [{ x: 0.8, y: 0.29, size: 0.24 }, { x: 0.8, y: 0.29, size: 0.24 }],
  contact: [{ x: 0.5, y: 0.66, size: 0.7 }, { x: 0.5, y: 0.66, size: 0.6 }, { y: 0.7 }, { y: 0.7 }],
};

export function getStops(name: SceneName, narrow: boolean): Stop[] {
  const small = narrow ? phone[name] : undefined;
  return desktop[name].map((base, i) => {
    const stop = { ...base, ...small?.[i] };
    // Other shapes are sized from the shorter screen side, but a wordmark has to fit the width.
    if (stop.form === "logo") stop.size *= window.innerWidth / Math.min(window.innerWidth, window.innerHeight);
    return stop;
  });
}

/** Shapes for the menu, kept clear of the links. */
export function getMenuStop(form: Form): Stop {
  const narrow = isNarrow();
  const wide = window.innerWidth / Math.min(window.innerWidth, window.innerHeight);
  const turns: Partial<Record<Form, Stop["turn"]>> = { helix: [0.2, 0.6, 0.3], turbine: [0.5, 0.3, 0], lotus: [0.7, 0.3, 0.4], columns: [0.15, -0.5, 0] };
  const size = form === "logo" ? wide * (narrow ? 0.42 : 0.4) : narrow ? 0.32 : 0.62;
  return stop(form, narrow ? 0.77 : 0.75, narrow ? 0.47 : 0.42, size, turns[form] ?? [0, 0, 0], SKY, form === "iris" ? 0.7 : 1);
}

export const isNarrow = () => window.innerWidth < window.innerHeight;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeStop = (t: number) => t * t * (3 - 2 * t);

/** Shared by the model and the hole in the opening scene, so the two stay aligned. */
type Placement = Omit<Stop, "form" | "color" | "at">;

export function mixPlacement(a: Placement, b: Placement, t: number) {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    size: a.size * Math.pow(b.size / a.size, t),
    open: lerp(a.open, b.open, t),
    turn: a.turn.map((value, i) => lerp(value, b.turn[i], t)) as Stop["turn"],
  };
}
