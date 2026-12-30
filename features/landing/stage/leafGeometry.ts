import type * as Three from "three";
import { LETTERS, LOGO_WIDTH } from "./logoOutlines";

type Point = [number, number];
type Ring = { x: number; y: number; nx: number; ny: number }[];

const LEAF_DEPTH = 0.05;
const LETTER_DEPTH = 0.04;
const LEAF_BEVEL = 0.014;
const LETTER_BEVEL = 0.004;
/** Twelve leaves, eleven letters: the last leaf doubles up behind the aperture "o". */
const letterFor = (leaf: number) => (leaf < LETTERS.length ? leaf : 5);

/** Logo units are scaled so the whole word is 2 wide, matching a model radius of 1. */
const UNIT = 2 / LOGO_WIDTH;

function centre(points: Point[]): Point {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

const pairs = (flat: number[]): Point[] => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2] * UNIT, flat[i * 2 + 1] * UNIT]);

/** Adds an outward direction to every point of a closed outline. */
function withNormals(points: Point[]): Ring {
  return points.map(([x, y], i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    const nx = after[1] - before[1];
    const ny = -(after[0] - before[0]);
    const length = Math.hypot(nx, ny) || 1;
    return { x, y, nx: nx / length, ny: ny / length };
  });
}

/** Reads a point at fraction `t` of the way around an outline. */
function pointAt(outline: Point[], t: number): Point {
  const position = (((t % 1) + 1) % 1) * outline.length;
  const i = Math.floor(position);
  const a = outline[i % outline.length];
  const b = outline[(i + 1) % outline.length];
  return [a[0] + (b[0] - a[0]) * (position - i), a[1] + (b[1] - a[1]) * (position - i)];
}

/** Bevelled solid: front and back faces joined by three bands around each outline. */
function solid(rings: Ring[], faces: number[][], depth: number, bevel: number) {
  const position: number[] = [];
  const normal: number[] = [];
  const flat = rings.flat();
  const z = depth / 2;
  const slope = Math.SQRT1_2;
  for (const face of faces) {
    for (const side of [1, -1]) {
      for (const index of side === 1 ? face : [...face].reverse()) {
        const p = flat[index];
        position.push(p.x - p.nx * bevel, p.y - p.ny * bevel, z * side);
        normal.push(0, 0, side);
      }
    }
  }
  const layers = [
    { inset: bevel, z, out: slope, up: slope },
    { inset: 0, z: z - bevel, out: slope, up: slope },
    { inset: 0, z: z - bevel, out: 1, up: 0 },
    { inset: 0, z: bevel - z, out: 1, up: 0 },
    { inset: 0, z: bevel - z, out: slope, up: -slope },
    { inset: bevel, z: -z, out: slope, up: -slope },
  ];
  for (const ring of rings) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      // Keep hard corners crisp and let gentle curves shade smoothly.
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const edge = { nx: (b.y - a.y) / length, ny: -(b.x - a.x) / length };
      const shade = (p: Ring[number]) => (p.nx * edge.nx + p.ny * edge.ny > 0.94 ? p : edge);
      for (let band = 0; band < layers.length; band += 2) {
        const [top, bottom] = [layers[band], layers[band + 1]];
        for (const [p, layer] of [[a, top], [a, bottom], [b, bottom], [a, top], [b, bottom], [b, top]] as const) {
          position.push(p.x - p.nx * layer.inset, p.y - p.ny * layer.inset, layer.z);
          const n = shade(p);
          normal.push(n.nx * layer.out, n.ny * layer.out, layer.up);
        }
      }
    });
  }
  return { position, normal };
}

/** Where leaf `i` ends up in the finished logo, relative to the logo's centre. */
export const letterCentre = (leaf: number): Point => centre(pairs(LETTERS[letterFor(leaf)][0]));

/**
 * A leaf that can turn into its letter. Both shapes share the same points, so setting
 * morph influence 0 anywhere from 0 to 1 bends one into the other. Holes open from a dot.
 */
export function createLeafGeometry(THREE: typeof Three, leafOutline: Point[], leaf: number) {
  const letterRings = LETTERS[letterFor(leaf)].map(pairs);
  const [cx, cy] = centre(letterRings[0]);
  const letters = letterRings.map((ring) => ring.map(([x, y]): Point => [x - cx, y - cy]));

  // Start both outlines at their rightmost point so the shape does not twist as it changes.
  const rightmost = (points: Point[]) => points.reduce((best, p, i) => (p[0] > points[best][0] ? i : best), 0);
  const letterStart = rightmost(letters[0]);
  const leafStart = rightmost(leafOutline);
  const outer = [...letters[0].slice(letterStart), ...letters[0].slice(0, letterStart)];
  const rings = [outer, ...letters.slice(1)];

  const [leafX, leafY] = centre(leafOutline);
  const leafRings = rings.map((ring, r) =>
    r === 0
      ? withNormals(ring.map((_, i) => pointAt(leafOutline, i / ring.length + leafStart / leafOutline.length)))
      : ring.map(() => ({ x: leafX, y: leafY, nx: 0, ny: 0 })),
  );

  const vectors = rings.map((ring) => ring.map(([x, y]) => new THREE.Vector2(x, y)));
  const faces = THREE.ShapeUtils.triangulateShape(vectors[0], vectors.slice(1));
  const from = solid(leafRings, faces, LEAF_DEPTH, LEAF_BEVEL);
  const to = solid(rings.map(withNormals), faces, LETTER_DEPTH, LETTER_BEVEL);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(from.position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(from.normal, 3));
  geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(to.position, 3)];
  geometry.morphAttributes.normal = [new THREE.Float32BufferAttribute(to.normal, 3)];
  return geometry;
}
