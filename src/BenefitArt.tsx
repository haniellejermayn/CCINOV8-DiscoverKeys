import type { ReactNode } from "react";

/*
 * Decorative illustrations for the landing benefits. Each benefit has artwork
 * above and below its label, so the label reads on a shared middle axis while
 * the objects surround it. Colors come from theme tokens through CSS classes
 * defined in pitchLanding.css (prefix `art-`).
 */

type ArtProps = { children: ReactNode; className: string };

function Art({ children, className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 100"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Shared symbols. Rendered once per page, hidden. */
export function ArtDefs() {
  return (
    <svg className="art-defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="dk-hands" x1="0" y1="0" x2="1" y2="0">
          <stop className="art-stop-teal" offset="0" />
          <stop className="art-stop-teal" offset=".15" />
          <stop className="art-stop-skin-shade" offset=".151" />
          <stop className="art-stop-skin-shade" offset=".5" />
          <stop className="art-stop-skin" offset=".501" />
          <stop className="art-stop-skin" offset=".849" />
          <stop className="art-stop-sage" offset=".85" />
          <stop className="art-stop-sage" offset="1" />
        </linearGradient>
        <g id="dk-coin">
          <path
            className="art-gold-deep"
            d="M-24 0v7c0 4.4 10.7 8 24 8s24-3.6 24-8V0Z"
          />
          <ellipse className="art-gold art-stroke-gold" rx="24" ry="8" />
          <ellipse
            className="art-none art-stroke-gold-light"
            rx="15"
            ry="4.6"
            strokeWidth="1.6"
          />
        </g>
        <g id="dk-bill">
          <rect className="art-sage-deep" width="86" height="48" rx="6" />
          <rect
            className="art-mist"
            x="4"
            y="4"
            width="78"
            height="40"
            rx="4"
          />
          <circle className="art-sage" cx="43" cy="24" r="12.5" />
          <text
            className="art-bill-mark"
            x="43"
            y="29.5"
            textAnchor="middle"
            fontSize="16"
            fontWeight="700"
          >
            ₱
          </text>
          <circle className="art-sage" cx="15" cy="24" r="3.2" />
          <circle className="art-sage" cx="71" cy="24" r="3.2" />
        </g>
        <path id="dk-spark" d="M0-7Q.9-.9 7 0 .9.9 0 7-.9.9-7 0-.9-.9 0-7Z" />
        {/* Head-and-shoulders figure; body takes `color`. */}
        <g id="dk-person">
          <path
            fill="currentColor"
            d="M-19 24V12C-19 4.3-12.7-2-5-2H5C12.7-2 19 4.3 19 12V24Z"
          />
          <path
            className="art-skin-shade"
            d="M-4-4h8v5a4 4 0 0 1-8 0Z"
          />
          <circle className="art-skin" cy="-14" r="10" />
          <path
            className="art-hair"
            d="M-10.4-14.5C-11-23-5.5-26.5 1-26.2 7.6-25.8 11.4-21 10.4-14 6.5-14.7 2.4-17 .5-20.3-2.4-16.3-6.2-14.6-10.4-14.5Z"
          />
        </g>
        <g id="dk-profile">
          <rect
            className="art-paper art-stroke-line"
            width="62"
            height="82"
            rx="7"
            strokeWidth="1.4"
          />
          <rect
            className="art-mist"
            x="7"
            y="7"
            width="48"
            height="38"
            rx="4"
          />
          <g transform="translate(31 31) scale(.62)" className="art-ink-teal">
            <use href="#dk-person" />
          </g>
          <path
            className="art-none art-stroke-line"
            strokeWidth="3.2"
            strokeLinecap="round"
            d="M10 56h42M10 65h32M10 74h24"
          />
        </g>
        <g id="dk-medal">
          <path
            className="art-teal"
            d="M-14 8-21 38-8 31l7 9 3-29Z"
          />
          <path
            className="art-sage-deep"
            d="M14 8 21 38 8 31l-7 9-3-29Z"
          />
          <circle className="art-gold art-stroke-gold" r="21" strokeWidth="1.5" />
          <circle
            className="art-none art-stroke-gold-light"
            r="15"
            strokeWidth="2"
          />
          <path
            className="art-gold-light"
            d="M0-10.5 3.2-3.9l7.3 1.1-5.3 5.1 1.3 7.2L0 6.1l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1.1Z"
          />
        </g>
      </defs>
    </svg>
  );
}

function Spark({ x, y, tone = "gold" }: { x: number; y: number; tone?: "gold" | "sage" }) {
  return (
    <use
      href="#dk-spark"
      x={x}
      y={y}
      className={tone === "gold" ? "art-gold" : "art-sage"}
    />
  );
}

function CoinStack({ x, y, count, scale = 1 }: { x: number; y: number; count: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {Array.from({ length: count }, (_, i) => (
        <use key={i} href="#dk-coin" y={-i * 7} />
      ))}
    </g>
  );
}

function Person({ x, y, scale = 1, tone }: { x: number; y: number; scale?: number; tone: "teal" | "sage" | "slate" | "gold" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className={`art-ink-${tone}`}>
      <use href="#dk-person" />
    </g>
  );
}

function Shadow({ x, y, rx }: { x: number; y: number; rx: number }) {
  return <ellipse className="art-shadow" cx={x} cy={y} rx={rx} ry={rx * 0.14} />;
}

/* ---------- Student organization ---------- */

const sponsoredTop = (
  <>
    <g transform="translate(44 30) rotate(-12 43 24)">
      <use href="#dk-bill" />
    </g>
    <g transform="translate(74 40) rotate(7 43 24)">
      <use href="#dk-bill" />
    </g>
    <Spark x={30} y={58} />
    <Spark x={170} y={28} tone="sage" />
    <Spark x={160} y={50} />
  </>
);

const sponsoredBottom = (
  <>
    <Shadow x={102} y={64} rx={70} />
    <CoinStack x={62} y={56} count={3} />
    <CoinStack x={104} y={58} count={5} />
    <CoinStack x={146} y={57} count={2} scale={0.9} />
    <Spark x={176} y={22} />
  </>
);

function CapGlyph() {
  return (
    <g className="art-none art-stroke-teal" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <path className="art-teal" d="M0-7 14 0 0 7-14 0Z" />
      <path d="M-8 3v6c4 3.5 12 3.5 16 0V3M14 0v8" />
    </g>
  );
}

function BuildingGlyph() {
  return (
    <g className="art-none art-stroke-teal" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <rect x="-9" y="-11" width="18" height="22" rx="1.5" />
      <path d="M-4-5h1M3-5h1M-4 1h1M3 1h1M-1 11V6h2v5" />
    </g>
  );
}

function Tile({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="art-paper art-stroke-line" width="54" height="66" rx="8" strokeWidth="1.4" />
      <rect className="art-mist" x="6" y="6" width="42" height="28" rx="5" />
      <g transform="translate(27 20)">{children}</g>
      <path className="art-none art-stroke-line" strokeWidth="3.2" strokeLinecap="round" d="M11 45h32M11 54h22" />
    </g>
  );
}

const partnersTop = (
  <>
    <Tile x={30} y={26}>
      <CapGlyph />
    </Tile>
    <Tile x={116} y={26}>
      <BuildingGlyph />
    </Tile>
    <path className="art-none art-stroke-sage" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" d="M88 59h24" />
    <circle className="art-teal" cx="100" cy="59" r="4" />
    <Spark x={100} y={24} />
  </>
);

/*
 * Handshake silhouette: Font Awesome Free 6 "handshake" icon by Fonticons,
 * Inc., CC BY 4.0 (https://fontawesome.com/license/free). Recolored through
 * the `dk-hands` gradient so the sleeves and the two hands read separately.
 */
const HANDSHAKE_PATH =
  "M323.4 85.2l-96.8 78.4c-16.1 13-19.2 36.4-7 53.1c12.9 17.8 38 21.3 55.3 7.8l99.3-77.2c7-5.4 17-4.2 22.5 2.8s4.2 17-2.8 22.5l-20.9 16.2L512 316.8 512 128l-.7 0-3.9-2.5L434.8 79c-15.3-9.8-33.2-15-51.4-15c-21.8 0-43 7.5-60 21.2zm22.8 124.4l-51.7 40.2C263 274.4 217.3 268 193.7 235.6c-22.2-30.5-16.6-73.1 12.7-96.8l83.2-67.3c-11.6-4.9-24.1-7.4-36.8-7.4C234 64 215.7 69.6 200 80l-72 48 0 224 28.2 0 91.4 83.4c19.6 17.9 49.9 16.5 67.8-3.1c5.5-6.1 9.2-13.2 11.1-20.6l17 15.6c19.5 17.9 49.9 16.6 67.8-2.9c4.5-4.9 7.8-10.6 9.9-16.5c19.4 13 45.8 10.3 62.1-7.5c17.9-19.5 16.6-49.9-2.9-67.8l-134.2-123zM16 128c-8.8 0-16 7.2-16 16L0 352c0 17.7 14.3 32 32 32l32 0c17.7 0 32-14.3 32-32l0-224-80 0zM48 320a16 16 0 1 1 0 32 16 16 0 1 1 0-32zM544 128l0 224c0 17.7 14.3 32 32 32l32 0c17.7 0 32-14.3 32-32l0-208c0-8.8-7.2-16-16-16l-80 0zm32 208a16 16 0 1 1 32 0 16 16 0 1 1 -32 0z";

const partnersBottom = (
  <>
    <Shadow x={100} y={86} rx={58} />
    <g transform="translate(43 2) scale(.178)">
      <path fill="url(#dk-hands)" d={HANDSHAKE_PATH} />
    </g>
    <Spark x={180} y={20} />
    <Spark x={20} y={26} tone="sage" />
  </>
);

const workTop = (
  <>
    <g transform="translate(46 14) rotate(-6 54 38)">
      <rect className="art-paper art-stroke-line" width="108" height="76" rx="8" strokeWidth="1.4" />
      <path className="art-teal" d="M0 8a8 8 0 0 1 8-8h92a8 8 0 0 1 8 8v8H0Z" />
      <circle className="art-paper" cx="9" cy="8" r="2" />
      <circle className="art-paper" cx="16" cy="8" r="2" />
      <rect className="art-mist" x="8" y="24" width="50" height="42" rx="4" />
      <path className="art-sage" d="m10 64 15-18 10 9 12-15 9 24Z" />
      <circle className="art-gold" cx="48" cy="33" r="4.5" />
      <path className="art-none art-stroke-line" strokeWidth="3.2" strokeLinecap="round" d="M67 28h32M67 39h26M67 50h32M67 61h18" />
    </g>
    <Spark x={166} y={24} />
    <Spark x={30} y={70} tone="sage" />
  </>
);

const workBottom = (
  <>
    <Person x={50} y={50} scale={0.84} tone="slate" />
    <Person x={150} y={50} scale={0.84} tone="teal" />
    <g transform="translate(100 34)">
      <use href="#dk-medal" />
    </g>
    <Spark x={22} y={24} tone="sage" />
    <Spark x={178} y={30} />
  </>
);

/* ---------- Company ---------- */

const brandTop = (
  <g transform="translate(100 0)">
    {/* poles */}
    <path className="art-none art-stroke-line" strokeWidth="3" strokeLinecap="round" d="M-56 30v62M56 30v62" />
    {/* awning */}
    <g>
      {[-60, -40, -20, 0, 20, 40].map((x, i) => (
        <rect key={x} className={i % 2 ? "art-paper" : "art-teal"} x={x} y={22} width={20} height={16} />
      ))}
      {[-50, -30, -10, 10, 30, 50].map((cx, i) => (
        <path key={cx} className={i % 2 ? "art-paper art-stroke-line" : "art-teal"} strokeWidth="1" d={`M${cx - 10} 38a10 8 0 0 0 20 0Z`} />
      ))}
      <rect className="art-none art-stroke-line" x={-60} y={22} width={120} height={16} strokeWidth="1.2" />
    </g>
    {/* counter */}
    <rect className="art-paper art-stroke-line" x={-50} y={60} width={100} height={34} rx={4} strokeWidth="1.4" />
    <rect className="art-teal" x={-34} y={68} width={68} height={16} rx={3} />
    <text className="art-brand-mark" x={0} y={79.5} textAnchor="middle" fontSize="7.4" fontWeight="700" letterSpacing="0.9">
      YOUR BRAND
    </text>
    {/* pennant flag */}
    <path className="art-none art-stroke-line" strokeWidth="2" d="M56 30V6" />
    <path className="art-gold" d="M57 6 76 12 57 18Z" />
    <Spark x={-78} y={30} tone="sage" />
  </g>
);

const brandBottom = (
  <>
    <Person x={62} y={50} scale={0.82} tone="slate" />
    <Person x={100} y={46} scale={0.92} tone="teal" />
    <Person x={138} y={50} scale={0.82} tone="gold" />
    <g transform="translate(168 18)">
      <rect className="art-paper art-stroke-line" x={-15} y={-11} width={30} height={22} rx={7} strokeWidth="1.2" />
      <path className="art-rose" d="M0 6C-12-1-6-9 0-3 6-9 12-1 0 6Z" />
    </g>
    <Spark x={28} y={24} />
  </>
);

const hiresTop = (
  <>
    <g transform="translate(36 22) rotate(-11 31 41) scale(.86)">
      <use href="#dk-profile" />
    </g>
    <g transform="translate(112 22) rotate(11 31 41) scale(.86)">
      <use href="#dk-profile" />
    </g>
    <g transform="translate(72 14) scale(.9)">
      <use href="#dk-profile" />
    </g>
    <Spark x={174} y={24} />
  </>
);

const hiresBottom = (
  <>
    <g transform="translate(74 38)">
      <path className="art-none art-stroke-teal-dark" strokeWidth="9" strokeLinecap="round" d="M19 20 37 38" />
      <circle className="art-paper art-stroke-line" r="28" strokeWidth="1.5" />
      <circle className="art-mist art-stroke-sage-deep" r="20" strokeWidth="2" />
      <g transform="translate(0 4) scale(.6)" className="art-ink-sage">
        <use href="#dk-person" />
      </g>
    </g>
    <circle className="art-teal" cx="142" cy="44" r="20" />
    <path className="art-none art-stroke-paper" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d="m133 44 6 6 12-13" />
    <Spark x={176} y={18} tone="sage" />
  </>
);

const customersTop = (
  <>
    <g transform="translate(58 18) rotate(-6 32 40)">
      <path className="art-none art-stroke-teal" strokeWidth="3" d="M18 22V14a14 14 0 0 1 28 0v8" />
      <path className="art-sage" d="M4 20h56l5 56H-1Z" />
      <path className="art-sage-deep" d="M60 20l5 56h-8l-3-56Z" />
      <path className="art-none art-stroke-paper" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d="m22 48 8 8 15-17" />
    </g>
    <g transform="translate(124 38) rotate(12)">
      <path className="art-gold art-stroke-gold" strokeWidth="1.2" d="M0 6 6 0h28v24H6L0 18Z" />
      <circle className="art-paper" cx="7" cy="12" r="2.6" />
      <path className="art-none art-stroke-gold-deep" strokeWidth="2.6" strokeLinecap="round" d="M15 9h12M15 16h8" />
    </g>
    <Spark x={170} y={22} />
    <Spark x={36} y={64} tone="sage" />
  </>
);

const customersBottom = (
  <>
    <g transform="translate(36 10)">
      <path className="art-none art-stroke-line" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M0 4h10l8 34h44l7-24H14" />
      <rect className="art-gold" x="22" y="16" width="14" height="14" rx="2" />
      <rect className="art-teal" x="38" y="12" width="12" height="18" rx="2" />
      <rect className="art-sage" x="52" y="18" width="12" height="12" rx="2" />
      <circle className="art-ink-fill" cx="24" cy="46" r="4.5" />
      <circle className="art-ink-fill" cx="56" cy="46" r="4.5" />
    </g>
    <Person x={128} y={48} scale={0.82} tone="teal" />
    <Person x={162} y={52} scale={0.74} tone="slate" />
    <Spark x={110} y={18} />
  </>
);

export type BenefitArtwork = { top: ReactNode; bottom: ReactNode };

export const benefitArt: Record<string, BenefitArtwork> = {
  "Get sponsored": { top: sponsoredTop, bottom: sponsoredBottom },
  "Gain industry partners": { top: partnersTop, bottom: partnersBottom },
  "Show off your work": { top: workTop, bottom: workBottom },
  "Show off your brand": { top: brandTop, bottom: brandBottom },
  "Find talented hires": { top: hiresTop, bottom: hiresBottom },
  "Attract more customers": { top: customersTop, bottom: customersBottom },
};

export function BenefitArtTop({ label }: { label: string }) {
  return <Art className="pitch-benefit__art pitch-benefit__art--top">{benefitArt[label].top}</Art>;
}

export function BenefitArtBottom({ label }: { label: string }) {
  return <Art className="pitch-benefit__art pitch-benefit__art--bottom">{benefitArt[label].bottom}</Art>;
}

/* ---------- Idle state ---------- */

function IdleCard({ x, rotate, children }: { x: number; rotate: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 25) rotate(${rotate} 36 43)`}>
      <rect className="art-mist" x={rotate < 0 ? 3 : -3} y="4" width="72" height="87" rx="11" />
      <rect className="art-paper art-stroke-line" width="72" height="87" rx="11" strokeWidth="1.3" />
      <rect className="art-mist" x="10" y="10" width="52" height="40" rx="6" />
      <g transform="translate(36 30) scale(1.3)">{children}</g>
      <path className="art-none art-stroke-line" strokeWidth="3" strokeLinecap="round" d="M13 61H59M13 70H48" />
    </g>
  );
}

/**
 * Shown under the selector before an identity is chosen: a campus card and a
 * company card joined through a central link, the platform's purpose drawn
 * without words.
 */
export function PartnershipArt() {
  return (
    <svg className="pitch-idle__art" viewBox="0 0 480 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <ellipse className="art-idle-glow" cx="240" cy="76" rx="221" ry="62" />
      <g className="art-none art-stroke-sage" strokeWidth="1.5" strokeLinecap="round">
        <path d="M119 69H210M270 69H361" strokeDasharray="4 6" />
        <path d="M119 85H150Q164 85 174 99L187 116H293L306 99Q316 85 330 85H361" opacity=".4" />
      </g>
      <circle className="art-mist art-stroke-sage" cx="163" cy="69" r="4" strokeWidth="1.5" />
      <circle className="art-mist art-stroke-sage" cx="317" cy="69" r="4" strokeWidth="1.5" />
      <IdleCard x={53} rotate={-7}>
        <CapGlyph />
      </IdleCard>
      <IdleCard x={355} rotate={7}>
        <BuildingGlyph />
      </IdleCard>
      <circle className="art-paper art-stroke-line" cx="240" cy="69" r="36" strokeWidth="1.5" />
      <circle className="art-mist" cx="240" cy="69" r="28" />
      <g transform="rotate(-40 240 69)" className="art-none art-stroke-sage-deep" strokeWidth="3.5" strokeLinecap="round">
        <rect x="218" y="60" width="27" height="18" rx="9" />
        <rect x="235" y="60" width="27" height="18" rx="9" />
      </g>
      <g className="art-sage">
        <circle cx="180" cy="36" r="3" />
        <circle cx="300" cy="104" r="3" />
        <circle cx="300" cy="35" r="2" />
        <circle cx="180" cy="103" r="2" />
      </g>
    </svg>
  );
}

/** Faint connection lines framing the top and bottom of the hero. */
export function EdgeGeometry({ edge }: { edge: "top" | "bottom" }) {
  const top = edge === "top";
  return (
    <svg className={`pitch-geometry pitch-geometry--${edge}`} viewBox="0 0 640 125" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g className="art-none art-stroke-sage-deep" strokeLinecap="round">
        <path
          d={top ? "M5 100C113 100 131 25 235 25H405C509 25 527 100 635 100" : "M5 25C113 25 131 100 235 100H405C509 100 527 25 635 25"}
          opacity=".26"
          strokeWidth="1.5"
        />
        <path
          d={top ? "M37 114C145 114 160 48 253 48H387C480 48 495 114 603 114" : "M37 11C145 11 160 77 253 77H387C480 77 495 11 603 11"}
          opacity=".15"
        />
      </g>
      <circle className="art-mist art-stroke-sage" cx="235" cy={top ? 25 : 100} r="4" />
      <circle className="art-mist art-stroke-sage" cx="405" cy={top ? 25 : 100} r="4" />
    </svg>
  );
}
