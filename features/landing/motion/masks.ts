// Clip-path builders. Each takes progress from 0 (hidden) to 1 (fully shown).
type Point = [number, number];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => n * n * (3 - 2 * n);
/** Local progress of one part when parts start one after another. */
const stagger = (p: number, order: number, spread = 0.55) => ease(clamp((p - order * spread) / (1 - spread)));

/** Joins shapes into one polygon using zero-width bridges back to the first corner. */
function join(shapes: Point[][]) {
  const points: Point[] = [[0, 0]];
  for (const shape of shapes) points.push(...shape, shape[0], [0, 0]);
  return `polygon(${points.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(",")})`;
}

const rect = (x: number, y: number, w: number, h: number): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export type Mask = (p: number) => string;

const slit: Mask = (p) => join([rect(0, 50 - 50 * ease(p), 100, 100 * ease(p))]);

const iris: Mask = (p) => {
  const radius = 90 * ease(p);
  return join([
    Array.from({ length: 12 }, (_, i): Point => {
      const angle = (i / 12) * Math.PI * 2 + (1 - p) * 2.4;
      return [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius * 1.4];
    }),
  ]);
};

const blinds: Mask = (p) =>
  join(Array.from({ length: 10 }, (_, i) => rect(i * 10, 0, 10.1 * stagger(p, i / 9), 100)));

const teeth: Mask = (p) =>
  join(
    Array.from({ length: 12 }, (_, i) => {
      const height = 100 * stagger(p, Math.abs(i - 5.5) / 5.5);
      return rect((i * 100) / 12, i % 2 ? 100 - height : 0, 100 / 12 + 0.1, height);
    }),
  );

const checker: Mask = (p) =>
  join(
    Array.from({ length: 40 }, (_, i) => {
      const x = i % 8;
      const y = Math.floor(i / 8);
      // A fixed scatter order, so scrolling back retraces the same path.
      const size = stagger(p, ((i * 17) % 40) / 39, 0.7);
      return rect(x * 12.5 + 6.25 * (1 - size), y * 20 + 10 * (1 - size), 12.6 * size, 20.1 * size);
    }),
  );

const shards: Mask = (p) =>
  join(
    Array.from({ length: 7 }, (_, i) => {
      const x = -40 + i * 20;
      const reach = 100 * stagger(p, i / 6);
      const slant = (y: number) => x + 40 * (y / 100);
      return i % 2
        ? [[slant(100 - reach), 100 - reach], [slant(100 - reach) + 20.2, 100 - reach], [slant(100) + 20.2, 100], [slant(100), 100]]
        : [[slant(0), 0], [slant(0) + 20.2, 0], [slant(reach) + 20.2, reach], [slant(reach), reach]];
    }),
  );

const pinwheel: Mask = (p) => {
  const sweep = ((Math.PI * 2) / 6) * ease(p);
  return join(
    Array.from({ length: 6 }, (_, i): Point[] => {
      const start = (i / 6) * Math.PI * 2;
      const at = (angle: number): Point => [50 + Math.cos(angle) * 125, 50 + Math.sin(angle) * 125];
      return [[50, 50], at(start), at(start + sweep / 2), at(start + sweep * 1.01)];
    }),
  );
};

const stairs: Mask = (p) =>
  join(Array.from({ length: 8 }, (_, i) => rect(i % 2 ? 100 - 100 * stagger(p, i / 7) : 0, i * 12.5, 100 * stagger(p, i / 7), 12.6)));

const frames: Mask = (p) => {
  // Four corners grow until they meet.
  const w = 50.1 * ease(p);
  const h = 50.1 * ease(clamp(p * 1.25));
  return join([rect(0, 0, w, h), rect(100 - w, 0, w, h), rect(0, 100 - h, w, h), rect(100 - w, 100 - h, w, h)]);
};

export const masks: Mask[] = [slit, iris, shards, checker, blinds, pinwheel, teeth, stairs, frames];

/** A 12-sided hole in pixels, used by the opening aperture. */
export function aperture(x: number, y: number, radius: number, turn: number) {
  const points = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + turn;
    return `${(x + Math.cos(angle) * radius).toFixed(1)}px ${(y + Math.sin(angle) * radius).toFixed(1)}px`;
  });
  return `polygon(${points.join(",")})`;
}

/** Everything except a 12-sided hole at the centre. Used by the transition curtain. */
export function curtain(open: number) {
  const hole = Array.from({ length: 13 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + open * 2;
    const r = open * 75;
    return `calc(50% + ${(Math.cos(angle) * r).toFixed(2)}vmax) calc(50% + ${(Math.sin(angle) * r).toFixed(2)}vmax)`;
  });
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${hole.join(",")}, 0 0)`;
}
