# Prompt: "Diagonal Field Journal Scroll", a scroll story across three postage stamps with a self-inking trail

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `FieldJournal.tsx`, **exactly** as specified below. No dependencies (React 18/19, no GSAP). Don't restyle or "improve" anything. The complete file is in the last section. **Use it as is.**

## Read this first

- **The three photos, place names and coordinates are demo data.** Ask the user for theirs and pass `stamps` (exactly three), `coords`, `nav`.
- **In the user's app, always pass `backdrop={false}`.** Then it is a normal full-width section of the page: it pins while the page scrolls past it (`length` screen widths of scroll). With the backdrop (default) the story plays inside a rounded screen on a grey demo page and scrolls inside that screen. That grey page is ONLY the demo backdrop.
- Connect `onStampClick`, `onNavClick`, `onStampReach`, `onProgress` to the user's app.

## What it is

- **A black stage.** Scrolling drifts the camera diagonally down-right across three vintage postage stamps (perforated paper edge made with a CSS mask, sepia photo, ITALIA + a lettered square on top, the place name in Anton below).
- **The trail:** a dotted yellow line with a soft glow inks itself between the stamps in step with the scroll (an SVG mask whose dash offset follows scroll progress, eased like a scrub).
- **Margin notes:** a handwritten place name (La Belle Aurore, 72px at full size) floats in beside each stamp: the first on load, the others at 45% and 95% of the route.
- Film grain and a soft vignette over everything, a top bar (INDEX • / ALL / ABOUT, all buttons) and a coordinates line at the bottom.
- Stamps lift and straighten on hover. Everything scales with the stage, so it fits a card, a laptop or a phone.
- **Demo tour** (only with the backdrop): it scrolls the screen slowly down the whole route, holds, and comes back. It stops on the first touch, starts again after `autoplayIdle` ms, and never calls your callbacks.

## Props

| prop | default | what it does |
|---|---|---|
| `stamps` | 3 demo stamps | `{ image, name, note?, header?, symbol? }[]` |
| `nav`, `dimNav` | `["INDEX •","ALL","ABOUT"]`, `1` | top bar words / which one is dimmed |
| `coords` | demo line | the bottom line |
| `length` | `4` | scroll length, in screen widths |
| `colors` | black, `#f5d44f`, paper | `{ bg, accent, paper, inner, text }` |
| `grain`, `vignette` | `true` | the film look |
| `onProgress` | | `(0..1) => void` |
| `onStampReach`, `onStampClick` | | `(index, stamp) => void` |
| `onNavClick` | | `(label, index) => void` |
| `backdrop` | `true` | the grey demo page + rounded screen. Pass `false` in your app |
| `frameColor`, `radius` | `#f3f3f1`, `14` | the demo page and screen corner |
| `autoplay`, `autoplayIdle` | on with backdrop, `6000` | the demo tour |
| `className`, `style` | | on the outer element |

## The code

```tsx
"use client";
/**
 * FieldJournal (Diagonal Field Journal Scroll): a scroll story that travels diagonally down-right across three vintage
 * postage stamps (React 18/19 + TypeScript, no dependencies).
 *  - Scrolling pins the stage and drifts the camera down a hillside route. A dotted yellow trail inks itself between the
 *    stamps in step with the scroll, and handwritten place names float in beside each stamp like margin notes.
 *  - Film grain and a soft vignette sit over everything; a small top bar and a coordinates line frame the shot.
 *  - Stamps lift and straighten on hover; the nav words are buttons (onNavClick).
 *
 * What you get: with backdrop (default) the story plays inside a rounded screen on Cue's grey demo page and scrolls
 * inside that screen (the demo autoplays and stops on touch). In your app pass backdrop={false}: it becomes a normal
 * full-width section of your page that pins while the page scrolls past it.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .dfj with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type FieldJournalStamp = {
  image: string;      // photo inside the stamp
  name: string;       // big footer word on the stamp (shown upper-case)
  note?: string;      // handwritten label beside it (defaults to name)
  header?: string;    // small word top-left of the stamp ("ITALIA")
  symbol?: string;    // letter in the little square top-right ("B")
};

export type FieldJournalProps = {
  stamps?: FieldJournalStamp[];          // exactly three are laid out on the route
  nav?: string[];                        // top bar words (["INDEX •", "ALL", "ABOUT"])
  dimNav?: number;                       // index of the dimmed nav word (1)
  coords?: string;                       // the bottom line
  length?: number;                       // how long the scroll is, in screen widths (4)
  colors?: Partial<{ bg: string; accent: string; paper: string; inner: string; text: string }>;
  grain?: boolean;                       // film grain (true)
  vignette?: boolean;                    // soft vignette (true)
  onProgress?: (p: number) => void;      // 0..1 as the route is travelled
  onStampReach?: (index: number, stamp: FieldJournalStamp) => void; // a stamp's note appeared
  onStampClick?: (index: number, stamp: FieldJournalStamp) => void;
  onNavClick?: (label: string, index: number) => void;
  backdrop?: boolean;                    // the grey demo page + rounded screen (true). Pass false in your app.
  frameColor?: string;                   // grey of the demo page (#f3f3f1)
  radius?: number;                       // corner of the demo screen (14)
  autoplay?: boolean;                    // demo scroll tour (default: on with the backdrop)
  autoplayIdle?: number;                 // ms after the last touch before it starts again (6000)
  className?: string;
  style?: CSSProperties;
};

// demo photos (Alok's links); replace with the user's own
const DEMO: FieldJournalStamp[] = [
  { image: "https://i.pinimg.com/1200x/15/95/71/159571380542d3dbe3673b28a8c6362d.jpg", name: "Monti Lessini", header: "ITALIA", symbol: "B" },
  { image: "https://i.pinimg.com/736x/c9/32/c8/c932c843b28e2f41fbf5781ba712e916.jpg", name: "Sant'Anna", header: "ITALIA", symbol: "B" },
  { image: "https://i.pinimg.com/1200x/d3/3e/6e/d33e6e52b012123400520837b38ea888.jpg", name: "Alpi Veronesi", header: "ITALIA", symbol: "B" },
];
const PATH = "M 500 500 C 800 600, 1200 400, 1400 800 C 1600 1200, 1500 1400, 2000 1350 C 2500 1300, 2800 1100, 3000 1500 S 3200 2000, 3500 2000";
const AT = [0, 0.45, 0.95];                    // scroll progress at which each note appears
const POS = [ { x: 0.5, y: 0.5, r: -4, side: "r", ny: 15, nr: -6 }, { x: 2, y: 1.35, r: 5, side: "l", ny: 35, nr: 8 }, { x: 3.5, y: 2, r: -3, side: "r", ny: 25, nr: -5 } ];
const FONTS = "https://fonts.googleapis.com/css2?family=Anton&family=La+Belle+Aurore&family=Space+Mono:wght@400;700&family=Playfair+Display:ital,wght@0,600;1,600&display=swap";

export default function FieldJournal({
  stamps = DEMO,
  nav = ["INDEX •", "ALL", "ABOUT"],
  dimNav = 1,
  coords = "CAMPOSILVANO - N 45° 37' 53.51\" E 11° 5' 46.01\"",
  length = 4,
  colors,
  grain = true,
  vignette = true,
  onProgress,
  onStampReach,
  onStampClick,
  onNavClick,
  backdrop = true,
  frameColor = "#f3f3f1",
  radius = 14,
  autoplay,
  autoplayIdle = 6000,
  className,
  style,
}: FieldJournalProps) {
  const C = { bg: "#000000", accent: "#f5d44f", paper: "#fdfbf7", inner: "#f4f0e6", text: "#ffffff", ...colors };
  const scrollRef = useRef<HTMLDivElement>(null), trackRef = useRef<HTMLDivElement>(null), stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null), maskRef = useRef<SVGPathElement>(null);
  const [shown, setShown] = useState([false, false, false]);
  const touring = useRef(false);
  const cb = useRef({ onProgress, onStampReach }); cb.current = { onProgress, onStampReach };
  const stampsRef = useRef(stamps); stampsRef.current = stamps;

  // fonts, once
  useEffect(() => {
    if (typeof document === "undefined" || document.querySelector('link[data-dfj-fonts]')) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS; l.setAttribute("data-dfj-fonts", ""); document.head.appendChild(l);
  }, []);

  // the scrub: read scroll progress, ease toward it every frame (like scrub: 1)
  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, scene = sceneRef.current, mask = maskRef.current;
    if (!track || !stage || !scene || !mask) return;
    const len = mask.getTotalLength();
    mask.style.strokeDasharray = `${len}`;
    let cur = 0, raf = 0, lastSent = -1;
    const seen = [false, false, false];
    const target = () => {
      const tr = track.getBoundingClientRect();
      const top = backdrop ? scrollRef.current!.getBoundingClientRect().top : 0;
      const vh = backdrop ? scrollRef.current!.clientHeight : window.innerHeight;
      const span = tr.height - vh; return span > 0 ? Math.min(1, Math.max(0, (top - tr.top) / span)) : 0;
    };
    const frame = () => {
      const t = target(); cur += (t - cur) * 0.12; if (Math.abs(t - cur) < 0.0004) cur = t;
      const W = stage.clientWidth, H = stage.clientHeight;
      scene.style.transform = `translate3d(${-3 * W * cur}px, ${-1.5 * H * cur}px, 0)`;
      mask.style.strokeDashoffset = `${len * (1 - cur)}`;
      AT.forEach((a, i) => {
        if (i > 0 && !seen[i] && cur >= a - 0.001) {
          seen[i] = true; setShown((s) => { const n = s.slice(); n[i] = true; return n; });
          if (!touring.current) cb.current.onStampReach?.(i, stampsRef.current[i]);
        }
      });
      const r = Math.round(cur * 1000) / 1000;
      if (r !== lastSent) { lastSent = r; if (!touring.current) cb.current.onProgress?.(r); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const first = window.setTimeout(() => { seen[0] = true; setShown((s) => [true, s[1], s[2]]); if (!touring.current) cb.current.onStampReach?.(0, stampsRef.current[0]); }, 500);
    return () => { cancelAnimationFrame(raf); clearTimeout(first); };
  }, [backdrop]);

  // stage scale: designed at 1440 x 900, never smaller than .5
  useEffect(() => {
    const stage = stageRef.current; if (!stage) return;
    const set = () => stage.style.setProperty("--k", String(Math.max(0.5, Math.min(1, stage.clientWidth / 1440, stage.clientHeight / 900) * (stage.clientWidth < 640 ? 1.5 : 1))));
    set(); const ro = new ResizeObserver(set); ro.observe(stage); return () => ro.disconnect();
  }, []);

  // demo tour: scroll the screen down the route, hold, back to the top; the first real touch stops it
  const play = (autoplay ?? backdrop) && backdrop;
  useEffect(() => {
    if (!play || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const sc = scrollRef.current; if (!sc) return;
    let run = 0, idle = 0, raf = 0;
    const glide = (to: number, ms: number, me: number) => new Promise<void>((ok, no) => {
      const from = sc.scrollTop, t0 = performance.now();
      const step = (now: number) => {
        if (me !== run) return no();
        const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        sc.scrollTop = from + (to - from) * e; if (k < 1) raf = requestAnimationFrame(step); else ok();
      };
      raf = requestAnimationFrame(step);
    });
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(2400, me);
        const end = sc.scrollHeight - sc.clientHeight;
        await glide(end, 11000, me); await wait(2200, me); await glide(0, 2600, me); await wait(1200, me);
        touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; run++; cancelAnimationFrame(raf); touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => sc.addEventListener(ev, stop, { passive: true }));
    return () => { run++; cancelAnimationFrame(raf); touring.current = false; clearTimeout(idle); evs.forEach((ev) => sc.removeEventListener(ev, stop)); };
  }, [play, autoplayIdle]);

  const vars = { "--bg": C.bg, "--acc": C.accent, "--paper": C.paper, "--inner": C.inner, "--txt": C.text, "--len": length } as CSSProperties;
  const story = (
    <div ref={trackRef} className="dfj-track">
      <div ref={stageRef} className="dfj-stage">
        <div ref={sceneRef} className="dfj-scene">
          <svg className="dfj-trail" viewBox="0 0 4000 3000" preserveAspectRatio="none" aria-hidden="true">
            <defs><mask id="dfj-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="4000" height="3000"><path ref={maskRef} d={PATH} stroke="white" strokeWidth="40" fill="none" /></mask></defs>
            <path className="dfj-dots" d={PATH} mask="url(#dfj-mask)" />
          </svg>
          {stamps.slice(0, 3).map((s, i) => {
            const p = POS[i];
            return (
              <div key={i} className="dfj-wrap" style={{ left: `${(p.x / 4) * 100}%`, top: `${(p.y / 3) * 100}%`, "--r": `${p.r}deg` } as CSSProperties}>
                <button type="button" className="dfj-stamp" aria-label={s.name} onClick={() => onStampClick?.(i, s)}>
                  <span className="dfj-bg" />
                  <span className="dfj-inner">
                    <img className="dfj-img" src={s.image} alt="" draggable={false} />
                    <span className="dfj-hd"><span>{s.header ?? "ITALIA"}</span><span className="dfj-sym">{s.symbol ?? "B"}</span></span>
                    <span className="dfj-ft">{s.name}</span>
                  </span>
                </button>
                <span className={"dfj-note dfj-" + p.side + (shown[i] ? " on" : "")} style={{ top: `${p.ny}%`, "--nr": `${p.nr}deg` } as CSSProperties}>{s.note ?? s.name}</span>
              </div>
            );
          })}
        </div>
        {grain && <div className="dfj-grain" aria-hidden="true" />}
        {vignette && <div className="dfj-vig" aria-hidden="true" />}
        <div className="dfj-ui">
          <div className="dfj-top">
            {nav.map((n, i) => <button key={i} type="button" className={"dfj-nav" + (i === dimNav ? " dim" : "")} onClick={() => onNavClick?.(n, i)}>{n}</button>)}
          </div>
          <div className="dfj-coords">{coords}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={"dfj" + (backdrop ? " dfj-demo" : "") + (className ? " " + className : "")} style={{ ...vars, ...(backdrop ? { background: frameColor } : null), ...style }}>
      {backdrop
        ? <div className="dfj-screen" style={{ borderRadius: radius }}><div ref={scrollRef} className="dfj-scroll">{story}</div></div>
        : story}
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.dfj) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.dfj) :where(*), :where(.dfj) :where(*)::before, :where(.dfj) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.dfj) :where(button) { font: inherit; color: inherit; background: none; cursor: pointer; appearance: none; }
:where(.dfj) :where(img, svg) { display: block; max-width: none; }

.dfj { box-sizing: border-box; position: relative; width: 100%; font-family: 'Space Mono', ui-monospace, monospace; color: var(--txt); }
.dfj.dfj-demo { min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.dfj .dfj-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16 / 10; max-height: calc(100dvh - 160px); overflow: hidden; background: var(--bg); box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); isolation: isolate; }
@media (max-width: 640px) { .dfj.dfj-demo { padding: 16px; } .dfj .dfj-screen { width: 100%; aspect-ratio: 9 / 16; max-height: calc(100dvh - 32px); } }
.dfj .dfj-scroll { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: none; overscroll-behavior: contain; }
.dfj .dfj-scroll::-webkit-scrollbar { display: none; }

/* the track is tall; the stage sticks while it scrolls past (screen height + length x screen width) */
.dfj .dfj-track { position: relative; background: var(--bg); height: calc(100vh + var(--len) * 100vw); }
.dfj.dfj-demo .dfj-scroll { container-type: size; }
.dfj.dfj-demo .dfj-track { height: calc(100cqh + var(--len) * 100cqw); }
.dfj .dfj-stage { position: sticky; top: 0; width: 100%; height: 100vh; overflow: hidden; --k: 1; }
.dfj.dfj-demo .dfj-stage { height: 100cqh; }
.dfj .dfj-scene { position: absolute; left: 0; top: 0; width: 400%; height: 300%; will-change: transform; }
.dfj .dfj-trail { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; filter: drop-shadow(0 0 8px color-mix(in srgb, var(--acc) 40%, transparent)); }
.dfj .dfj-dots { stroke: var(--acc); stroke-width: 8; stroke-dasharray: 16 20; stroke-linecap: round; fill: none; }

.dfj .dfj-wrap { position: absolute; z-index: 3; transform: translate(-50%, -50%) rotate(var(--r)); }
.dfj .dfj-stamp { position: relative; display: block; width: calc(280px * var(--k)); height: calc(380px * var(--k)); filter: drop-shadow(0 30px 50px rgba(0,0,0,.25)); transition: transform .4s cubic-bezier(.16,1,.3,1); outline: none; }
@media (hover: hover) { .dfj .dfj-stamp:hover { transform: scale(1.05) rotate(calc(var(--r) * -1)); } }
.dfj .dfj-stamp:focus-visible { outline: 2px solid var(--acc); outline-offset: 6px; }
.dfj .dfj-bg { position: absolute; inset: 0; background: var(--paper);
  -webkit-mask: linear-gradient(#000 0 0) center / calc(100% - 20px) calc(100% - 20px) no-repeat, radial-gradient(circle at 10px 10px, transparent 5px, #000 5.5px) -10px -10px / 20px 20px;
  mask: linear-gradient(#000 0 0) center / calc(100% - 20px) calc(100% - 20px) no-repeat, radial-gradient(circle at 10px 10px, transparent 5px, #000 5.5px) -10px -10px / 20px 20px; }
.dfj .dfj-inner { position: absolute; inset: calc(20px * var(--k)); border: 1px solid rgba(0,0,0,.1); display: flex; flex-direction: column; background: var(--inner); padding: calc(10px * var(--k)); overflow: hidden; }
.dfj .dfj-img { flex: 1; width: 100%; min-height: 0; object-fit: cover; filter: sepia(.2) contrast(1.1) brightness(.9); }
.dfj .dfj-hd { position: absolute; top: calc(20px * var(--k)); left: calc(20px * var(--k)); right: calc(20px * var(--k)); display: flex; justify-content: space-between; align-items: center; color: #fff; font: 400 calc(20px * var(--k))/1 Anton, Impact, sans-serif; letter-spacing: .1em; text-shadow: 0 2px 10px rgba(0,0,0,.3); }
.dfj .dfj-sym { width: calc(28px * var(--k)); height: calc(28px * var(--k)); border: 2px solid #fff; display: flex; align-items: center; justify-content: center; font: 600 calc(16px * var(--k))/1 'Playfair Display', Georgia, serif; letter-spacing: 0; }
.dfj .dfj-ft { position: absolute; bottom: calc(20px * var(--k)); left: calc(20px * var(--k)); right: calc(20px * var(--k)); color: #fff; font: 400 calc(24px * var(--k))/1.05 Anton, Impact, sans-serif; letter-spacing: .05em; text-transform: uppercase; text-align: left; text-shadow: 0 2px 10px rgba(0,0,0,.5); }

.dfj .dfj-note { position: absolute; font: 400 calc(72px * var(--k))/1.1 'La Belle Aurore', cursive; color: rgba(255,255,255,.9); white-space: nowrap; pointer-events: none; text-shadow: 0 10px 20px rgba(0,0,0,.6);
  opacity: 0; transform: translateY(30px) rotate(var(--nr)); transition: opacity 1.2s cubic-bezier(.25,1,.5,1), transform 1.2s cubic-bezier(.25,1,.5,1); }
.dfj .dfj-note.dfj-r { left: 125%; }
.dfj .dfj-note.dfj-l { right: 125%; }
.dfj .dfj-note.on { opacity: 1; transform: translateY(0) rotate(var(--nr)); }

.dfj .dfj-grain { position: absolute; inset: 0; z-index: 8; opacity: .05; pointer-events: none; background-image: url('data:image/svg+xml;utf8,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23n)"/></svg>'); }
.dfj .dfj-vig { position: absolute; inset: 0; z-index: 9; pointer-events: none; mix-blend-mode: multiply; background: radial-gradient(circle, transparent 40%, rgba(0,0,0,.6) 120%); }
.dfj .dfj-ui { position: absolute; inset: 0; z-index: 10; display: flex; flex-direction: column; justify-content: space-between; padding: calc(32px * var(--k)) calc(48px * var(--k)); pointer-events: none; }
.dfj .dfj-top { display: flex; justify-content: space-between; }
.dfj .dfj-nav { pointer-events: auto; font: 700 13px/1 'Space Mono', ui-monospace, monospace; letter-spacing: .08em; color: var(--txt); transition: opacity .2s ease; }
.dfj .dfj-nav.dim { opacity: .5; }
@media (hover: hover) { .dfj .dfj-nav:hover { opacity: .75; } }
.dfj .dfj-nav:focus-visible { outline: 2px solid var(--acc); outline-offset: 4px; }
.dfj .dfj-coords { text-align: center; font: 700 11px/1.4 'Space Mono', ui-monospace, monospace; letter-spacing: .17em; opacity: .8; }
@media (max-width: 640px) { .dfj .dfj-nav { font-size: 11px; } .dfj .dfj-coords { font-size: 9px; letter-spacing: .1em; } }
@media (prefers-reduced-motion: reduce) { .dfj .dfj-note, .dfj .dfj-stamp { transition: none; } }
`;
```
