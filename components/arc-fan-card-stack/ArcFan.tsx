"use client";
// Cue: Arc Fan Card Stack, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * ArcFan — a stack of picture cards that fans out into an arc (React 18/19, no deps).
 *  At rest only the centre card shows; the others wait behind it, a little blurred.
 *  Hover (or focus) the stack: the cards come out of the blur and spread on a gentle arc, two left and two right
 *  (any count works: half on each side), the inner ones first. Every card turns around one point far below the fan,
 *  so the outer cards sit lower and lean more. The centre card grows a touch and stays on top.
 *  Click a card (or Enter / Space): it rises a little along its own tilt and its number fades in above it, "01", "02"…
 *  in soft grey. Click it again to drop it; click another to swap. Leave the fan and everything settles back.
 * Autoplay (on by default; autoplay={false} on your own page): the fan opens, lifts each card in turn, closes, and loops,
 *  until someone points at it, clicks, taps or presses a key.
 * What you get: the fan. backdrop={true} (default) paints a white demo page around it; that page is only the demo
 *  backdrop. backdrop={false} = transparent, so your page shows through.
 * Kit-ready: "use client", SSR-safe (no window/document during render), CSS in this file (scoped under .afan) with a
 *  small kit-shield block. On narrow screens the whole fan scales down to fit its box.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

// ---------------------------------------------------------------- types
export type ArcFanCard = {
  src: string;        // the picture
  alt?: string;       // for screen readers (default: "Card 01")
};
export type ArcFanColors = {
  page: string;       // backdrop only (#ffffff)
  face: string;       // card behind the picture while it loads (#f1f1f3)
  number: string;     // the "01" above a raised card (#a1a1a8)
  focus: string;      // keyboard focus ring (#17171a)
};
export type ArcFanProps = {
  cards?: ArcFanCard[];
  cardWidth?: number;          // px (200); height = width × 4/3
  radius?: number;             // card corner, px (18)
  angle?: number;              // tilt step per card from the centre, degrees (8.5)
  pivot?: number;              // how far below the card the arc's centre sits, in card heights (4.5); bigger = flatter arc
  restScale?: number;          // size of the hidden cards at rest (0.95)
  leadScale?: number;          // size of the centre card when open (1.04)
  sideScale?: number;          // size drop per step away from the centre when open (0.03)
  blur?: number;               // blur of the cards at rest, px (6)
  lift?: number;               // how far a clicked card rises, px (26)
  duration?: number;           // open / close time, ms (800)
  stagger?: number;            // delay per step outwards, ms (50)
  showNumbers?: boolean;       // the "01" above a raised card (true)
  numberSize?: number;         // px (14)
  pad?: number;                // digits in the number, 2 = "01" (2)
  openOn?: "hover" | "click" | "always";  // what opens the fan ("hover")
  open?: boolean;              // control it yourself (with onOpenChange)
  selected?: number | null;    // control the raised card yourself (with onSelect)
  defaultSelected?: number | null;
  colors?: Partial<ArcFanColors>;
  backdrop?: boolean;          // the white demo page (true)
  height?: number;             // the fan's box height, px (420)
  autoplay?: boolean;          // the demo loop (true); set false on your own page
  simulate?: boolean;          // same as autoplay
  className?: string;
  style?: CSSProperties;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (index: number | null, card: ArcFanCard | null) => void;   // a card was raised (index) or dropped (null)
  onCardClick?: (index: number, card: ArcFanCard) => void;               // every click on a card
};

export const ARC_FAN_CARDS: ArcFanCard[] = [
  { src: "https://i.pinimg.com/736x/9b/20/c7/9b20c7e85d96d3485020e2333cb95373.jpg" },
  { src: "https://i.pinimg.com/736x/ec/28/80/ec2880697440396d2e6ef2859d033e41.jpg" },
  { src: "https://i.pinimg.com/736x/92/e3/1f/92e31f12883ffe47a228f75edeea5c00.jpg" },
  { src: "https://i.pinimg.com/1200x/8a/a2/ad/8aa2adec59dfad961ec44c2d3c3d4e81.jpg" },
  { src: "https://i.pinimg.com/736x/2a/97/46/2a974665b38d340161f5f322736532b4.jpg" },
];
const COLORS: ArcFanColors = { page: "#ffffff", face: "#f1f1f3", number: "#a1a1a8", focus: "#17171a" };

// ---------------------------------------------------------------- component
export default function ArcFan({
  cards = ARC_FAN_CARDS,
  cardWidth = 200,
  radius = 18,
  angle = 8.5,
  pivot = 4.5,
  restScale = 0.95,
  leadScale = 1.04,
  sideScale = 0.03,
  blur = 6,
  lift = 26,
  duration = 800,
  stagger = 50,
  showNumbers = true,
  numberSize = 14,
  pad = 2,
  openOn = "hover",
  open: openProp,
  selected: selectedProp,
  defaultSelected = null,
  colors,
  backdrop = true,
  height = 420,
  autoplay = true,
  simulate = false,
  className,
  style,
  onOpenChange,
  onSelect,
  onCardClick,
}: ArcFanProps) {
  const c = { ...COLORS, ...colors };
  const n = cards.length, mid = Math.floor((n - 1) / 2);
  const [openState, setOpenState] = useState(openOn === "always");
  const [selState, setSelState] = useState<number | null>(defaultSelected);
  const [demo, setDemo] = useState(autoplay || simulate);
  const [k, setK] = useState(1);
  const boxRef = useRef<HTMLDivElement>(null);

  const isOpen = openOn === "always" || (openProp ?? openState);
  const sel = selectedProp !== undefined ? selectedProp : selState;

  const setOpen = useCallback((v: boolean) => {
    if (openOn === "always") return;
    setOpenState(v); onOpenChange?.(v);
  }, [openOn, onOpenChange]);
  const setSel = useCallback((i: number | null) => {
    setSelState(i); onSelect?.(i, i == null ? null : cards[i] ?? null);
  }, [cards, onSelect]);

  // the open fan is wider than the card: scale the whole fan down when its box is narrower
  useEffect(() => {
    const el = boxRef.current; if (!el || typeof ResizeObserver === "undefined") return;
    const span = () => { const h = cardWidth * 4 / 3, r = h * pivot + h / 2, a = (Math.max(mid, n - 1 - mid) * angle * Math.PI) / 180; return 2 * (r * Math.sin(a) + cardWidth * 0.6) + 24; };
    const ro = new ResizeObserver(([e]) => setK(Math.min(1, e.contentRect.width / span())));
    ro.observe(el); return () => ro.disconnect();
  }, [cardWidth, pivot, angle, n, mid]);

  // autoplay: open, raise each card in turn, close, loop; any real touch stops it for good
  const stop = useCallback(() => setDemo(false), []);
  useEffect(() => {
    if (!demo || n === 0) return;
    let alive = true; const t: number[] = [];
    const at = (ms: number, f: () => void) => t.push(window.setTimeout(() => alive && f(), ms));
    const run = () => {
      let ms = 600;
      at(ms, () => setOpenState(true)); ms += duration + 500;
      for (let i = 0; i < n; i++) { const j = i; at(ms, () => setSelState(j)); ms += 1100; }
      at(ms, () => setSelState(null)); ms += 700;
      at(ms, () => setOpenState(false)); ms += duration + 900;
      at(ms, run);
    };
    run();
    return () => { alive = false; t.forEach(clearTimeout); };
  }, [demo, n, duration]);
  useEffect(() => { if (!demo) { setSelState(defaultSelected); if (openOn !== "always") setOpenState(false); } }, [demo]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (i: number) => {
    stop(); onCardClick?.(i, cards[i]);
    if (!isOpen) setOpen(true);
    setSel(sel === i ? null : i);
  };
  const key = (e: KeyboardEvent, i: number) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } };
  const close = () => { if (openOn === "hover") { setOpen(false); if (sel != null) setSel(null); } };

  const h = (cardWidth * 4) / 3;
  const vars = {
    "--afan-page": c.page, "--afan-face": c.face, "--afan-num": c.number, "--afan-focus": c.focus,
    "--afan-w": `${cardWidth}px`, "--afan-r": `${radius}px`, "--afan-h": `${height}px`, "--afan-k": k,
    "--afan-origin": `50% ${pivot * 100}%`, "--afan-dur": `${duration}ms`, "--afan-lift": `${-lift}px`, "--afan-ns": `${numberSize}px`,
    ...style,
  } as CSSProperties;

  return (
    <div className={"afan" + (backdrop ? " afan-bd" : "") + (className ? " " + className : "")} style={vars}
      onPointerDown={stop} onKeyDown={stop} onTouchStart={stop}>
      <style>{CSS}</style>
      <div ref={boxRef} className="afan-box">
        <div className={"afan-fan" + (isOpen ? " open" : "")}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") stop(); }}
          onPointerLeave={close}
          onFocus={() => { if (openOn === "hover") setOpen(true); }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) close(); }}>
          {cards.map((card, i) => {
            const step = i - mid, d = Math.abs(step), lead = step === 0, up = sel === i;
            const cs = {
              "--r": isOpen ? `${step * angle}deg` : "0deg",
              "--s": isOpen ? (lead ? leadScale : 1 - d * sideScale) : lead ? 1 : restScale,
              "--b": isOpen || lead ? "0px" : `${blur}px`,
              "--o": isOpen || lead ? 1 : 0,
              "--d": `${isOpen ? Math.max(0, d - 1) * stagger : 0}ms`,
              zIndex: n + 1 - d,
            } as CSSProperties;
            const label = String(i + 1).padStart(pad, "0");
            return (
              <div key={i} className={"afan-card" + (up ? " up" : "")} style={cs} role="button" tabIndex={0}
                aria-pressed={up} aria-label={card.alt || `Card ${label}`}
                onClick={() => pick(i)} onKeyDown={(e) => key(e, i)}
                onPointerEnter={lead && openOn === "hover" ? () => setOpen(true) : undefined}>
                <div className="afan-lift">
                  {showNumbers && <span className="afan-num" aria-hidden="true">{label}</span>}
                  <div className="afan-face"><img src={card.src} alt="" draggable={false} /></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="afan-sr" aria-live="polite">{sel != null ? `Card ${String(sel + 1).padStart(pad, "0")} raised` : ""}</div>
      {/* the box keeps the card height so the arc never clips */}
      <span hidden>{h}</span>
    </div>
  );
}

// ---------------------------------------------------------------- styles
const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.afan) { line-height: normal; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: transparent; }
:where(.afan) :where(*), :where(.afan) :where(*)::before, :where(.afan) :where(*)::after { box-sizing: border-box; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.afan) :where(img) { display: block; vertical-align: revert; max-width: revert; height: revert; }

.afan { position: relative; box-sizing: border-box; width: 100%; display: flex; justify-content: center; align-items: center; font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; overflow: hidden; }
.afan.afan-bd { min-height: 100vh; background: var(--afan-page); padding: 32px 0; }   /* the white demo page */
.afan-box { position: relative; width: 100%; height: var(--afan-h); display: grid; place-items: center; }
.afan-fan { position: relative; width: var(--afan-w); aspect-ratio: 3 / 4; scale: var(--afan-k); }

/* every card turns around one point far below the fan, so the open cards sit on a gentle arc */
.afan-card { --r: 0deg; --s: 1; --b: 0px; --o: 1; --d: 0ms;
  position: absolute; inset: 0; cursor: pointer; outline: none;
  transform: rotate(var(--r)); transform-origin: var(--afan-origin);
  filter: blur(var(--b)); opacity: var(--o); will-change: transform, filter;
  transition: transform var(--afan-dur) cubic-bezier(.16, 1, .3, 1) var(--d), filter calc(var(--afan-dur) * .75) cubic-bezier(.16, 1, .3, 1) var(--d), opacity .4s ease var(--d); }
.afan-fan:not(.open) .afan-card { pointer-events: none; }
.afan-fan:not(.open) .afan-card[style*="z-index"]:last-child, .afan-fan .afan-card:focus-visible { pointer-events: auto; }
/* a click raises the card along its own tilt; size changes live on the face, scaled from its own centre */
.afan-lift { position: relative; width: 100%; height: 100%; transition: translate .5s cubic-bezier(.16, 1, .3, 1); }
.afan-card.up .afan-lift { translate: 0 var(--afan-lift); }
.afan-face { width: 100%; height: 100%; border-radius: var(--afan-r); overflow: hidden; background: var(--afan-face); scale: var(--s); transition: scale var(--afan-dur) cubic-bezier(.16, 1, .3, 1) var(--d); }
.afan-face img { width: 100%; height: 100%; object-fit: cover; user-select: none; -webkit-user-drag: none; }
.afan-card:focus-visible .afan-face { outline: 2px solid var(--afan-focus); outline-offset: 3px; }
/* the number above a raised card: soft grey, regular weight */
.afan-num { position: absolute; left: 50%; bottom: calc(100% + 10px); translate: -50% 6px; font-size: var(--afan-ns); font-weight: 400; letter-spacing: .04em; color: var(--afan-num); opacity: 0; pointer-events: none; transition: opacity .3s ease, translate .5s cubic-bezier(.16, 1, .3, 1); font-variant-numeric: tabular-nums; }
.afan-card.up .afan-num { opacity: 1; translate: -50% 0; }
.afan-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .afan-card, .afan-face, .afan-lift, .afan-num { transition-duration: .01ms !important; transition-delay: 0ms !important; } .afan-card { filter: none !important; } }
`;
