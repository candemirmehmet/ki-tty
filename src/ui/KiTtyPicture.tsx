/**
 * A wordless KI-tty for the moments before the ui module is loaded, when no interface text exists
 * (task 0025): waiting while the data loads, asleep when it could not be loaded. A plain cat, still,
 * with no text in the picture; her own KI-tty is chosen in the app later (task 0026).
 */
export function KiTtyPicture({ mood }: { mood: "waiting" | "failed" }) {
  const asleep = mood === "failed";
  return (
    <svg className="kitty-picture" data-picture={mood} viewBox="0 0 200 200" width="200" height="200" aria-hidden="true" focusable="false">
      <path d="M48 70 L58 22 L92 52 Z M152 70 L142 22 L108 52 Z" fill="#e0781a" />
      <path d="M58 60 L62 36 L80 52 Z M142 60 L138 36 L120 52 Z" fill="#ffc7a3" />
      <ellipse cx="100" cy="108" rx="64" ry="58" fill="#f39a3d" />
      <ellipse cx="100" cy="132" rx="30" ry="22" fill="#fff4dc" />
      {asleep ? (
        <path d="M66 104 Q76 112 86 104 M114 104 Q124 112 134 104" stroke="#2b1d12" strokeWidth="5" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <ellipse cx="76" cy="102" rx="8" ry="11" fill="#2b1d12" />
          <ellipse cx="124" cy="102" rx="8" ry="11" fill="#2b1d12" />
          <circle cx="79" cy="98" r="3" fill="#fff" />
          <circle cx="127" cy="98" r="3" fill="#fff" />
        </>
      )}
      <path d="M94 122 L106 122 L100 129 Z" fill="#d9536a" />
      <path d="M100 129 Q100 138 90 138 M100 129 Q100 138 110 138" stroke="#2b1d12" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M40 120 L72 124 M40 134 L72 132 M160 120 L128 124 M160 134 L128 132" stroke="#2b1d12" strokeWidth="2.5" strokeLinecap="round" />
      {asleep && <path d="M150 40 h16 l-16 18 h16 M172 18 h10 l-10 12 h10" stroke="#6c7bd9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
    </svg>
  );
}
