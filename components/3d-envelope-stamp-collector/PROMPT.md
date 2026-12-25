# Prompt: "3D Envelope Stamp Collector", two envelopes whose stamps fly out, swap and recolour

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `EnvelopeStamps.tsx`, **exactly** as specified below. Do not restyle it, do not swap libraries, do not change copy, colours, fonts or motion. The complete file is in the last section. **Use it as is.**

## Read this first

- The text, photos and colours are example data. Ask the user for their own and pass them as props.
- **In the user's app, always pass `backdrop={false}`.** The grey page with the rounded screen is ONLY the demo backdrop; with `backdrop={false}` you get just the component as a full-height section.
- The demo tour (`autoplay`) is for the preview; it is off by default when `backdrop={false}`.
- Connect the `on*` callbacks to the user's app. The component never sends data anywhere.

## What it is

- Two envelopes stacked like a card mockup (back one tilted -4deg, front one +3deg), each with two doors, a pocket and two stamp cards inside (a photo stamp and a text stamp: title, country, note).
- Hover: the doors swing open 135deg and the stamps lift. Click: the stamps fly out in a paper arc and land in front, facing you. Click again: they arc back into the pocket.
- Click the peeking text stamp to swap it with the photo stamp (same spot and angle).
- Top: V1 (single) / V2 (stacked) and Solid / Leather toggles. Bottom: a 6-colour palette per envelope (the first one hides in V1).
- Fonts: Space Mono, Inter, Instrument Serif (Google Fonts, loaded by the component). Plain CSS 3D, no dependencies. The whole layout scales to fit its box.

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| envelopes | [StampEnvelope, StampEnvelope] | Kyoto / Bali demo | Per envelope: image, title, subtitle, desc ("\n" = new line), infoTitle, infoSub, color |
| palette | { color, name }[] | 6 colours (forest, midnight, ox blood, deep blue, espresso, ink) | Swatches in both palettes |
| initialVersion | "v1" \| "v2" | "v2" | Single or stacked |
| initialTexture | "solid" \| "leather" | "solid" | Envelope texture |
| labels | { v1, v2, solid, leather, env1, env2 } | "V1 · Single", "V2 · Stacked", "Solid", "Leather", "Env 1", "Env 2" | Button and palette labels |
| colors | { bg, text, card, title, subtitle, desc, ink, muted } | #fff, #e2dfce, #fdfbf5, #2b3353, #ee5168, #666, #0a0a0a, #666 | Colours |
| flyMs / returnMs | number | 1000 / 800 | Fly-out and return time |
| height | string | "100dvh" | Section height without backdrop |
| onOpen | (index, open) => void | | Stamps flew out / went back |
| onSwap | (index, swapped) => void | | Stamps swapped |
| onVersionChange / onTextureChange | (v) => void | | Toggles |
| onColorChange | (index, color) => void | | Swatch picked |
| backdrop | boolean | true | Demo grey page + rounded screen. Pass false in your app |
| frameColor / radius | string / number | "#f3f3f1" / 14 | Demo page grey, screen corner |
| autoplay / autoplayIdle | boolean / number | = backdrop / 6000 | Demo tour, restarts this many ms after the last touch |
| className / style | | | On the root |

## The code

```tsx
"use client";
/**
 * EnvelopeStamps (3D Envelope Stamp Collector): two tilted envelopes stacked like a card mockup. Hover one and its
 * two doors swing open and the stamps lift; click and the stamps fly out in a paper arc and land facing you; click
 * again and they go back into the pocket. Click the peeking second stamp to swap the two cards.
 * React 18/19 + TypeScript, plain CSS 3D transforms, no dependencies.
 *  - V1 (single) / V2 (stacked) toggle, Solid / Leather texture toggle.
 *  - One 6-colour palette per envelope (the first palette hides in V1).
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page, and a short demo
 * tour (hover, fly out, swap, leather, colours, V1) runs by itself until you touch it. In your app pass
 * backdrop={false}: it becomes a white full-height section (`height`, 100dvh by default) of your page with the same
 * content, scaled to fit; only the grey page goes away.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .esc with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type StampEnvelope = {
  image: string;        // first stamp photo
  title: string;        // second stamp title ("Bali")
  subtitle: string;     // second stamp subtitle ("INDONESIA")
  desc: string;         // second stamp text, "\n" = new line
  infoTitle: string;    // label on the left door ("Field notes")
  infoSub: string;      // small line under it
  color: string;        // envelope colour
};
export type Swatch = { color: string; name: string };

export type EnvelopeStampsProps = {
  envelopes?: [StampEnvelope, StampEnvelope];
  palette?: Swatch[];
  initialVersion?: "v1" | "v2";
  initialTexture?: "solid" | "leather";
  labels?: Partial<{ v1: string; v2: string; solid: string; leather: string; env1: string; env2: string }>;
  colors?: Partial<{ bg: string; text: string; card: string; title: string; subtitle: string; desc: string; ink: string; muted: string }>;
  flyMs?: number;                         // fly-out time (1000)
  returnMs?: number;                      // return time (800)
  height?: string;                        // section height without backdrop ("100dvh")
  onOpen?: (index: number, open: boolean) => void;          // stamps flew out (true) / went back (false)
  onSwap?: (index: number, swapped: boolean) => void;       // the two stamps traded places
  onVersionChange?: (v: "v1" | "v2") => void;
  onTextureChange?: (t: "solid" | "leather") => void;
  onColorChange?: (index: number, color: string) => void;
  backdrop?: boolean;                     // grey demo page + rounded screen (true). Pass false in your app.
  frameColor?: string;                    // demo page grey ("#f3f3f1")
  radius?: number;                        // demo screen corner (14)
  autoplay?: boolean;                     // demo tour (default: on with the backdrop)
  autoplayIdle?: number;                  // ms after the last touch before the tour restarts (6000)
  className?: string;
  style?: CSSProperties;
};

const DEMO: [StampEnvelope, StampEnvelope] = [
  { image: "https://i.pinimg.com/1200x/15/95/71/159571380542d3dbe3673b28a8c6362d.jpg", title: "Kyoto", subtitle: "JAPAN", desc: "Cherry blossoms\nand quiet mornings.\n04.04.2021.", infoTitle: "Field notes", infoSub: "Vol. 01 \u2014 travel", color: "#0b322a" },
  { image: "https://i.pinimg.com/736x/c9/32/c8/c932c843b28e2f41fbf5781ba712e916.jpg", title: "Bali", subtitle: "INDONESIA", desc: "A beautiful memory\ncaptured in time.\n21.09.2019.", infoTitle: "Field notes", infoSub: "Vol. 02 \u2014 kept close", color: "#1a2733" },
];
const PALETTE: Swatch[] = [
  { color: "#0b322a", name: "Forest green" }, { color: "#1a2733", name: "Midnight" }, { color: "#6d2020", name: "Ox blood" },
  { color: "#1d3a5f", name: "Deep blue" }, { color: "#3a2a1a", name: "Espresso" }, { color: "#0a0a0a", name: "Ink" },
];
const DW = 640, DH = 680; // design size of the whole layout, scaled to fit

const LEATHER = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.55  0 0 0 0 0.38  0 0 0 0 0.25  0 0 0 0.35 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>") repeat, radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.10), transparent 55%), radial-gradient(ellipse at 75% 90%, rgba(0,0,0,0.15), transparent 55%), var(--env-color)`;

const CSS = `
:where(.esc) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.esc) :where(*), :where(.esc) :where(*)::before, :where(.esc) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.esc) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.esc) :where(img, svg, canvas) { display: block; max-width: none; }
.esc { box-sizing: border-box; position: relative; width: 100%; font-family: 'Inter', system-ui, sans-serif; }
.esc.esc-bd { min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.esc .esc-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; }
.esc .esc-screen::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); pointer-events: none; z-index: 50; }
.esc .esc-own { position: relative; width: 100%; overflow: hidden; }
.esc .esc-stage { position: absolute; inset: 0; display: grid; place-items: center; overflow: hidden; }
.esc .esc-fit { width: ${DW}px; height: ${DH}px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px; }
.esc .esc-bar { display: flex; gap: 14px; }
.esc .esc-tg { display: inline-flex; background: rgba(0,0,0,0.04); border-radius: 100px; padding: 4px; gap: 2px; }
.esc .esc-vb { padding: 8px 16px; border-radius: 100px; cursor: pointer; font: 700 12px 'Space Mono', monospace; letter-spacing: 0.1em; color: #666; transition: all 0.3s cubic-bezier(0.34,0.02,0.16,1); }
.esc .esc-vb.on { background: var(--ink); color: #fff; }

.esc .esc-stack { position: relative; width: 520px; height: 460px; display: flex; align-items: center; justify-content: center; flex: none; }
.esc .esc-scene { position: absolute; width: 320px; height: 420px; perspective: 1800px; cursor: pointer; transition: left .5s, top .5s, transform .5s; }
.esc .esc-scene.s0 { left: 20px; top: 20px; transform: rotate(-4deg); z-index: 1; }
.esc .esc-scene.s1 { left: 180px; top: 20px; transform: rotate(3deg); z-index: 2; }
.esc .esc-stack.v1 .esc-scene.s0 { display: none; }
.esc .esc-stack.v1 .esc-scene.s1 { left: 100px; top: 20px; transform: rotate(0deg); }
.esc .esc-env { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; border-radius: 12px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); transition: transform 0.6s cubic-bezier(0.2,0.8,0.2,1); }
.esc .esc-back { position: absolute; inset: 0; background: var(--env-color); border-radius: 12px; z-index: 1; }
.esc .esc-content { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%) translateY(0); width: 200px; height: 300px; z-index: 2; transition: transform 0.9s cubic-bezier(0.25,1,0.2,1); }
.esc .esc-pocket { position: absolute; bottom: 0; left: 0; right: 0; height: 180px; background: var(--env-color); border-bottom-left-radius: 12px; border-bottom-right-radius: 12px; z-index: 3; box-shadow: 0 -2px 15px rgba(0,0,0,0.15); }
.esc .esc-door { position: absolute; top: 0; bottom: 0; width: 50%; background: var(--env-color); z-index: 4; transition: transform 0.9s cubic-bezier(0.2,0.8,0.2,1), box-shadow 0.9s; transform-style: preserve-3d; }
.esc .esc-dl { left: 0; transform-origin: left center; border-top-left-radius: 12px; border-bottom-left-radius: 12px; border-right: 1px solid rgba(0,0,0,0.2); }
.esc .esc-dr { right: 0; transform-origin: right center; border-top-right-radius: 12px; border-bottom-right-radius: 12px; }
.esc .esc-logo { position: absolute; top: 36px; left: 36px; width: 28px; height: 28px; border-radius: 50%; color: var(--text); }
.esc .esc-logo i { position: absolute; left: 50%; top: 0; width: 3px; height: 100%; margin-left: -1.5px; border-radius: 2px; background: currentColor; }
.esc .esc-lock { position: absolute; top: 50%; transform: translateY(-50%); width: 14px; height: 14px; border: 2px solid rgba(226,223,206,0.4); border-radius: 50%; }
.esc .esc-dl .esc-lock { right: 10px; }
.esc .esc-dr .esc-lock { left: 10px; }
.esc .esc-info { position: absolute; bottom: 36px; left: 36px; color: var(--text); white-space: nowrap; }
.esc .esc-it { font: 700 14px 'Space Mono', monospace; letter-spacing: 0.5px; }
.esc .esc-is { font-size: 12px; opacity: .6; margin-top: 4px; }

.esc .esc-st { position: absolute; filter: drop-shadow(0 5px 15px rgba(0,0,0,0.15)); cursor: pointer; transition: transform 0.6s, inset 0.6s, top 0.6s, left 0.6s, right 0.6s, bottom 0.6s, width 0.6s, height 0.6s cubic-bezier(0.34,0.02,0.16,1); }
.esc .esc-first { top: 0; left: 0; right: auto; bottom: auto; width: 200px; height: 300px; z-index: 2; transform: rotate(0deg); transform-origin: bottom left; }
.esc .esc-first::before { content: ''; position: absolute; inset: 0; background: var(--card); z-index: -1; border-radius: 4px; }
.esc .esc-fi { position: absolute; top: 6px; left: 6px; right: 6px; bottom: 6px; background: var(--card); z-index: 1; display: flex; flex-direction: column; padding: 10px; }
.esc .esc-art { flex: 1; border-radius: 4px; overflow: hidden; }
.esc .esc-art img { width: 100%; height: 100%; object-fit: cover; border-radius: 4px; }
.esc .esc-second { top: auto; left: auto; right: -8px; bottom: 5px; width: 175px; height: 296px; transform: rotate(6deg); transform-origin: bottom left; z-index: -1; }
.esc .esc-si { position: absolute; top: 6px; left: 6px; right: 6px; bottom: 6px; background: var(--card); padding: 24px 16px; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-end; text-align: right; }
.esc .esc-title { font: 700 42px 'Instrument Serif', serif; color: var(--title); line-height: 1.1; }
.esc .esc-sub { font: 600 13px 'Inter', sans-serif; text-transform: uppercase; letter-spacing: 2px; color: var(--subtitle); margin: 2px 0 10px; }
.esc .esc-desc { font: 400 11px 'Space Mono', monospace; color: var(--desc); line-height: 1.4; max-width: 140px; white-space: pre-line; }
.esc .esc-scene.sw .esc-first { top: auto; left: auto; right: -8px; bottom: 5px; width: 175px; height: 296px; transform: rotate(6deg); z-index: -1; }
.esc .esc-scene.sw .esc-second { right: 0px; bottom: 0px; top: 0; left: 0; width: 200px; height: 300px; transform: rotate(0deg); z-index: 2; }

.esc .esc-scene.hv:not(.op):not(.cl) .esc-dl { transform: rotateY(-135deg); box-shadow: 20px 0 40px rgba(0,0,0,0.15); }
.esc .esc-scene.hv:not(.op):not(.cl) .esc-dr { transform: rotateY(135deg); box-shadow: -20px 0 40px rgba(0,0,0,0.15); }
.esc .esc-scene.hv:not(.op):not(.cl) .esc-content { transform: translateX(-50%) translateY(-70px); transition-delay: 0.1s; }
.esc .esc-scene.hv:not(.op):not(.cl) .esc-content .esc-second { transform: rotate(11deg) translateX(4px); }
.esc .esc-scene.hv:not(.op):not(.cl).sw .esc-content .esc-first { transform: rotate(11deg) translateX(4px); }
.esc .esc-scene.op .esc-door, .esc .esc-scene.hv .esc-door, .esc .esc-scene.op .esc-pocket { pointer-events: none; }
.esc .esc-scene.op .esc-content, .esc .esc-scene.cl .esc-content { transform-origin: 50% 100%; will-change: transform; }
.esc .esc-scene.op .esc-content { animation: esc-fly var(--fly) cubic-bezier(0.22,1,0.36,1) forwards; }
.esc .esc-scene.cl .esc-content { animation: esc-ret var(--ret) cubic-bezier(0.4,0,0.2,1) forwards; }
@keyframes esc-fly {
  0% { transform: translateX(-50%) translateY(0) translateZ(0) rotateX(0deg); }
  50% { transform: translateX(-50%) translateY(-450px) translateZ(30px) rotateX(-18deg); }
  100% { transform: translateX(-50%) translateY(-50px) translateZ(80px) rotateX(0deg); }
}
@keyframes esc-ret {
  0% { transform: translateX(-50%) translateY(-50px) translateZ(80px) rotateX(0deg); }
  50% { transform: translateX(-50%) translateY(-450px) translateZ(30px) rotateX(-18deg); }
  100% { transform: translateX(-50%) translateY(0) translateZ(0) rotateX(0deg); }
}
.esc .esc-stack.lth .esc-back, .esc .esc-stack.lth .esc-pocket, .esc .esc-stack.lth .esc-door { background: ${LEATHER}; background-size: 320px 320px, cover, cover, cover; box-shadow: inset 0 0 40px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.06); }
.esc .esc-stack.lth .esc-back { box-shadow: inset 0 0 40px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.06), inset 0 0 0 1px rgba(255,255,255,0.06); }

.esc .esc-pals { display: flex; gap: 20px; justify-content: center; }
.esc .esc-pal { display: flex; align-items: center; gap: 12px; padding: 10px 18px; background: rgba(0,0,0,0.04); border-radius: 100px; backdrop-filter: blur(6px); }
.esc .esc-pl { font: 700 11px 'Space Mono', monospace; letter-spacing: 0.2em; text-transform: uppercase; color: #666; white-space: nowrap; }
.esc .esc-sw { width: 26px; height: 26px; border-radius: 50%; cursor: pointer; border: 2px solid transparent; transition: transform 0.25s, border-color 0.25s; }
.esc .esc-sw:hover { transform: scale(1.15); }
.esc .esc-sw.on { border-color: var(--ink); transform: scale(1.15); }
@media (max-width: 640px) {
  .esc.esc-bd { padding: 16px; }
  .esc .esc-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
}
@media (prefers-reduced-motion: reduce) {
  .esc .esc-scene.op .esc-content, .esc .esc-scene.cl .esc-content { animation-duration: 1ms; }
}
`;

type SceneState = { open: boolean; closing: boolean; swapped: boolean; hover: boolean };
const S0: SceneState = { open: false, closing: false, swapped: false, hover: false };

export default function EnvelopeStamps({
  envelopes = DEMO,
  palette = PALETTE,
  initialVersion = "v2",
  initialTexture = "solid",
  labels,
  colors,
  flyMs = 1000,
  returnMs = 800,
  height = "100dvh",
  onOpen, onSwap, onVersionChange, onTextureChange, onColorChange,
  backdrop = true,
  frameColor = "#f3f3f1",
  radius = 14,
  autoplay,
  autoplayIdle = 6000,
  className,
  style,
}: EnvelopeStampsProps) {
  const L = { v1: "V1 \u00b7 Single", v2: "V2 \u00b7 Stacked", solid: "Solid", leather: "Leather", env1: "Env 1", env2: "Env 2", ...labels };
  const C = { bg: "#ffffff", text: "#e2dfce", card: "#fdfbf5", title: "#2b3353", subtitle: "#ee5168", desc: "#666", ink: "#0a0a0a", muted: "#666", ...colors };
  const [version, setVersion] = useState(initialVersion);
  const [texture, setTexture] = useState(initialTexture);
  const [cols, setCols] = useState<string[]>([envelopes[0].color, envelopes[1].color]);
  const [sc, setSc] = useState<SceneState[]>([S0, S0]);
  const [zoom, setZoom] = useState(1);
  const stageRef = useRef<HTMLDivElement>(null);
  const busy = useRef([false, false]);
  const scRef = useRef(sc); scRef.current = sc;
  const touring = useRef(false);
  const cb = useRef({ onOpen, onSwap, onVersionChange, onTextureChange, onColorChange });
  cb.current = { onOpen, onSwap, onVersionChange, onTextureChange, onColorChange };
  const tour = autoplay ?? backdrop;
  const fire = (f: () => void) => { if (!touring.current) f(); };

  const patch = (i: number, p: Partial<SceneState>) => setSc((s) => s.map((x, k) => (k === i ? { ...x, ...p } : x)));

  const clickScene = (i: number) => {
    if (busy.current[i]) return;
    busy.current[i] = true;
    if (scRef.current[i].open) {
      patch(i, { open: false, closing: true });
      fire(() => cb.current.onOpen?.(i, false));
      window.setTimeout(() => { patch(i, { closing: false }); busy.current[i] = false; }, returnMs);
    } else {
      patch(i, { open: true });
      fire(() => cb.current.onOpen?.(i, true));
      window.setTimeout(() => { busy.current[i] = false; }, flyMs);
    }
  };
  const swap = (i: number) => {
    const next = !scRef.current[i].swapped;
    patch(i, { swapped: next });
    fire(() => cb.current.onSwap?.(i, next));
  };
  const pickVersion = (v: "v1" | "v2") => { setVersion(v); fire(() => cb.current.onVersionChange?.(v)); };
  const pickTexture = (t: "solid" | "leather") => { setTexture(t); fire(() => cb.current.onTextureChange?.(t)); };
  const pickColor = (i: number, c: string) => { setCols((s) => s.map((x, k) => (k === i ? c : x))); fire(() => cb.current.onColorChange?.(i, c)); };

  /* fonts */
  useEffect(() => {
    if (document.querySelector("link[data-esc-fonts]")) return;
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.setAttribute("data-esc-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap";
    document.head.appendChild(l);
  }, []);

  /* scale the design layout into the stage */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => setZoom(Math.min(1.15, el.clientWidth / DW, el.clientHeight / DH));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* autoplay tour */
  useEffect(() => {
    if (!tour) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [], idleT = 0;
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    const stop = () => {
      timers.forEach(clearTimeout); timers = [];
      if (touring.current) setSc((s) => s.map((x) => ({ ...x, hover: false })));
      touring.current = false;
    };
    const run = (d: number) => {
      stop(); touring.current = true;
      at(d, () => patch(1, { hover: true }));
      at(d + 1600, () => { patch(1, { hover: false }); clickScene(1); });
      at(d + 3200, () => swap(1));
      at(d + 4600, () => swap(1));
      at(d + 5800, () => clickScene(1));
      at(d + 7000, () => patch(0, { hover: true }));
      at(d + 8400, () => patch(0, { hover: false }));
      at(d + 8800, () => pickTexture("leather"));
      at(d + 9800, () => pickColor(0, palette[2]?.color || cols[0]));
      at(d + 10600, () => pickColor(1, palette[3]?.color || cols[1]));
      at(d + 11800, () => pickVersion("v1"));
      at(d + 13600, () => pickVersion("v2"));
      at(d + 14600, () => { pickTexture(initialTexture); setCols([envelopes[0].color, envelopes[1].color]); setVersion(initialVersion); });
      at(d + 16500, () => run(0));
    };
    const user = (e: Event) => {
      if (!e.isTrusted) return;
      stop(); clearTimeout(idleT);
      idleT = window.setTimeout(() => run(0), autoplayIdle);
    };
    run(5500);
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"];
    evs.forEach((n) => window.addEventListener(n, user, { passive: true }));
    return () => { stop(); clearTimeout(idleT); evs.forEach((n) => window.removeEventListener(n, user)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour, autoplayIdle]);

  const vars = { "--text": C.text, "--card": C.card, "--title": C.title, "--subtitle": C.subtitle, "--desc": C.desc, "--ink": C.ink, "--fly": flyMs + "ms", "--ret": returnMs + "ms" } as CSSProperties;

  const scene = (i: number) => {
    const e = envelopes[i], s = sc[i];
    return (
      <div key={i}
        className={`esc-scene s${i}${s.hover ? " hv" : ""}${s.open ? " op" : ""}${s.closing ? " cl" : ""}${s.swapped ? " sw" : ""}`}
        style={{ "--env-color": cols[i] } as CSSProperties}
        onPointerEnter={(ev) => { if (ev.pointerType === "mouse") patch(i, { hover: true }); }}
        onPointerLeave={(ev) => { if (ev.pointerType === "mouse") patch(i, { hover: false }); }}
        onClick={() => clickScene(i)}>
        <div className="esc-env">
          <div className="esc-back" />
          <div className="esc-content">
            <div className="esc-st esc-first"><div className="esc-fi"><div className="esc-art"><img src={e.image} alt={e.title} draggable={false} /></div></div></div>
            <div className="esc-st esc-second" onClick={(ev) => { ev.stopPropagation(); swap(i); }}>
              <div className="esc-si">
                <div className="esc-title">{e.title}</div>
                <div className="esc-sub">{e.subtitle}</div>
                <div className="esc-desc">{e.desc}</div>
              </div>
            </div>
          </div>
          <div className="esc-pocket" />
          <div className="esc-door esc-dl">
            <div className="esc-logo">{[0, 30, 60, 90, 120, 150].map((a) => <i key={a} style={{ transform: `rotate(${a}deg)` }} />)}</div>
            <div className="esc-lock" />
            <div className="esc-info"><div className="esc-it">{e.infoTitle}</div><div className="esc-is">{e.infoSub}</div></div>
          </div>
          <div className="esc-door esc-dr"><div className="esc-lock" /></div>
        </div>
      </div>
    );
  };

  const pal = (i: number) => (
    <div className="esc-pal" key={i} style={version === "v1" && i === 0 ? { display: "none" } : undefined}>
      <span className="esc-pl">{i === 0 ? L.env1 : L.env2}</span>
      {palette.map((p) => (
        <button key={p.color} type="button" aria-label={p.name} className={"esc-sw" + (cols[i] === p.color ? " on" : "")} style={{ background: p.color }}
          onClick={(ev) => { ev.stopPropagation(); pickColor(i, p.color); }} />
      ))}
    </div>
  );

  const section = (
    <div ref={stageRef} className="esc-stage" style={{ background: C.bg }}>
      <div className="esc-fit" style={{ zoom } as CSSProperties}>
        <div className="esc-bar">
          <div className="esc-tg">
            <button type="button" className={"esc-vb" + (version === "v1" ? " on" : "")} onClick={() => pickVersion("v1")}>{L.v1}</button>
            <button type="button" className={"esc-vb" + (version === "v2" ? " on" : "")} onClick={() => pickVersion("v2")}>{L.v2}</button>
          </div>
          <div className="esc-tg">
            <button type="button" className={"esc-vb" + (texture === "solid" ? " on" : "")} onClick={() => pickTexture("solid")}>{L.solid}</button>
            <button type="button" className={"esc-vb" + (texture === "leather" ? " on" : "")} onClick={() => pickTexture("leather")}>{L.leather}</button>
          </div>
        </div>
        <div className={"esc-stack" + (version === "v1" ? " v1" : "") + (texture === "leather" ? " lth" : "")}>{scene(0)}{scene(1)}</div>
        <div className="esc-pals">{pal(0)}{pal(1)}</div>
      </div>
    </div>
  );

  return (
    <div className={"esc" + (backdrop ? " esc-bd" : "") + (className ? " " + className : "")} style={{ ...vars, ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      {backdrop
        ? <div className="esc-screen" style={{ borderRadius: radius }}>{section}</div>
        : <div className="esc-own" style={{ height }}>{section}</div>}
    </div>
  );
}
```
