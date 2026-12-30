type WordmarkProps = {
  className?: string;
  /** Colour of the three pieces that sit between the letter stems. */
  accentClassName?: string;
};

/** RMW drawn from separate blocks, so each piece can be animated later. */
export function Wordmark({
  className,
  accentClassName = "fill-tangerine",
}: WordmarkProps) {
  return (
    <svg viewBox="0 0 1200 400" className={className} role="img" aria-label="RMW">
      <g fill="currentColor">
        <rect width="110" height="400" />
        <path d="M130 240H235L340 400H215Z" />
        <rect x="380" width="110" height="400" />
        <rect x="680" width="110" height="400" />
        <rect x="830" width="110" height="400" />
        <rect x="1090" width="110" height="400" />
      </g>
      <g className={accentClassName}>
        <path d="M130 0H222A110 110 0 0 1 222 220H130Z" />
        <path d="M510 0H660L585 240Z" />
        <path d="M960 400H1070L1015 160Z" />
      </g>
    </svg>
  );
}
