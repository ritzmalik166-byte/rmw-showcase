import type { ReactNode } from "react";
import type { ArtVariant } from "../data/home";

const P = "var(--color-plum)";
const T = "var(--color-tangerine)";
const L = "var(--color-lilac)";
const H = "#e4e0f0";

/** Stand-in artwork. Swap for next/image once real project creatives arrive. */
const art: Record<ArtVariant, { background: string; shapes: ReactNode }> = {
  orbit: {
    background: T,
    shapes: (
      <>
        <circle cx="400" cy="300" r="230" fill={P} />
        <path d="M400 70A230 230 0 0 1 400 530Z" fill={L} />
        <circle cx="400" cy="300" r="92" fill={H} />
        <circle cx="630" cy="300" r="46" fill={P} />
      </>
    ),
  },
  steps: {
    background: L,
    shapes: (
      <>
        <path d="M0 600V460H200V320H400V180H600V40H800V600Z" fill={P} />
        <circle cx="300" cy="230" r="90" fill={T} />
      </>
    ),
  },
  bloom: {
    background: P,
    shapes: [0, 45, 90, 135].map((angle) => (
      <ellipse
        key={angle}
        cx="400"
        cy="300"
        rx="250"
        ry="72"
        fill={angle % 90 ? T : L}
        transform={`rotate(${angle} 400 300)`}
      />
    )),
  },
  signal: {
    background: H,
    shapes: [90, 210, 330, 450, 570, 690].map((x, i) => {
      const height = [180, 340, 460, 260, 400, 140][i];
      return (
        <rect
          key={x}
          x={x - 40}
          y={300 - height / 2}
          width="80"
          height={height}
          rx="40"
          fill={[P, T, L][i % 3]}
        />
      );
    }),
  },
  arches: {
    background: L,
    shapes: [
      { r: 300, fill: T },
      { r: 210, fill: H },
      { r: 120, fill: P },
    ].map(({ r, fill }) => (
      <path
        key={r}
        d={`M${400 - r} 600V${400}A${r} ${r} 0 0 1 ${400 + r} 400V600Z`}
        fill={fill}
      />
    )),
  },
  cut: {
    background: T,
    shapes: (
      <>
        <path d="M0 0H470L250 600H0Z" fill={P} />
        <path d="M520 0H800V220L430 600H300Z" fill={H} />
        <circle cx="640" cy="440" r="80" fill={L} />
      </>
    ),
  },
};

export function ProjectArt({ variant }: { variant: ArtVariant }) {
  const { background, shapes } = art[variant];
  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
      style={{ background }}
      aria-hidden="true"
    >
      {shapes}
    </svg>
  );
}
