// The paw on a story tile she has opened (wasSeen). Scenery only: no text, no motion, no target.

const CSS = `
.pl-tile { position: relative; }
.pl-tile-paw { position: absolute; top: 14px; right: 14px; pointer-events: none; opacity: 0.5; }
/* The narrow tiles of a full door (150 px): closer to the corner, so the paw stays clear of a wide icon. */
.pl-tiles[data-many] .pl-tile-paw { top: 8px; right: 8px; }
`;

/** Four toe pads and one sole pad in the frame's ink; the tile keeps its size with or without it. */
export function PawMark({ size = 28 }: { readonly size?: number }) {
  return (
    <>
      <svg className="pl-tile-paw" width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" fill="var(--ink, #2b2b3a)">
        <ellipse cx="5" cy="11" rx="3" ry="3.8" />
        <ellipse cx="10.5" cy="5.5" rx="3" ry="3.8" />
        <ellipse cx="17.5" cy="5.5" rx="3" ry="3.8" />
        <ellipse cx="23" cy="11" rx="3" ry="3.8" />
        <path d="M14 13c-4.4 0-8 4.6-8 8.6 0 2.8 2.2 4.4 4.6 4.4 1.4 0 2.3-.6 3.4-.6s2 .6 3.4.6c2.4 0 4.6-1.6 4.6-4.4 0-4-3.6-8.6-8-8.6z" />
      </svg>
      <style href="pl-paw" precedence="default">
        {CSS}
      </style>
    </>
  );
}
