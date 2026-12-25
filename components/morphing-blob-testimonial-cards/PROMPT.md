# Prompt: "Morphing Blob Testimonial Cards", testimonial cards that reveal a breathing gradient blob on hover

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `BlobCards.tsx`, **exactly** as specified below. No extra libraries (no Tailwind, GSAP or Lenis). The complete file is in the last section. **Use it as is.**

## Read this first

- All text, people and photos are example data. Ask the user for their own and pass them as props.
- **In the user's app, always pass `backdrop={false}`.** The grey page and the rounded screen are ONLY the demo backdrop, and the demo tour runs only with it.
- Connect the `on*` callbacks to the user's real actions (routes, analytics, forms). The component never sends data anywhere.

## What it is

- Lora serif header (one italic word in a dimmer grey) with right-aligned Inter text, over a horizontal, scrollbar-free row of 5 testimonial cards (280px min, 420px tall, 4px corners).
- Hover or tap a card: it springs up (scale 1.05, -10px) and a blurred 4-stop gradient blob rises from the bottom and morphs (shape and colour drift, 3s alternate). Click pins it.
- Colour toggle: Orange / Blue / Green / Custom (colour picker; 4 stops derived from one hex by HSL rotation). Light / Dark toggle. All colours flip with a 0.4s ease.
- Header stacks and toggles move above the content under 900px; smaller type under 640px. Reduced motion keeps the reveal without the morph.

## Props

| Prop | What it does |
|---|---|
| `title` | header (ReactNode, use <em> for the italic word) |
| `intro` | right text |
| `cards` | [{quote,text,avatar,name,role}] |
| `palettes` | 4 stops per orange/blue/green |
| `themeLabels / modeLabels` | toggle labels |
| `defaultTheme / defaultMode / defaultCustom` | start state |
| `showToggles` | show the two toggles (true) |
| `cardHeight` | card height (420) |
| `onThemeChange(theme,stops) / onModeChange(mode) / onCardClick(card,i)` | callbacks |
| `backdrop` | demo page + screen (true); pass false in your app |
| `frameColor / radius` | demo page grey / screen corner |
| `autoplay / autoplayIdle` | demo tour / ms before it restarts |

## The code

```tsx
"use client";
/**
 * BlobCards (Morphing Blob Testimonial Cards): an editorial serif header over a horizontal row of testimonial cards.
 * Hover (or tap) a card and it springs up while a blurred 4-stop gradient blob rises from its bottom and keeps
 * morphing (shape and colour drift). Two live toggles: a colour theme (Orange / Blue / Green / Custom colour picker)
 * and Light / Dark (React 18/19 + TypeScript, no dependencies).
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page, and a short demo tour
 * hovers the cards and flips the toggles until you touch it. In your app pass backdrop={false}: it becomes a normal
 * full-height section (min-height 100vh) of your page.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .mb with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type BlobCard = { quote: string; text: string; avatar: string; name: string; role: string };
export type BlobTheme = "orange" | "blue" | "green" | "custom";
export type BlobMode = "light" | "dark";
type Pal = [string, string, string, string];

export type BlobCardsProps = {
  title?: ReactNode;                     // header (serif); wrap one word in <em> for the dim italic accent
  intro?: string;                        // right-aligned supporting text
  cards?: BlobCard[];
  palettes?: Partial<Record<"orange" | "blue" | "green", Pal>>; // 4 gradient stops per theme
  themeLabels?: { orange?: string; blue?: string; green?: string; custom?: string };
  modeLabels?: { light?: string; dark?: string };
  defaultTheme?: BlobTheme;              // "orange"
  defaultMode?: BlobMode;                // "light"
  defaultCustom?: string;                // colour picker start ("#8e44ad")
  showToggles?: boolean;                 // true
  cardHeight?: number;                   // 420
  onThemeChange?: (theme: BlobTheme, stops: Pal) => void;
  onModeChange?: (mode: BlobMode) => void;
  onCardClick?: (card: BlobCard, index: number) => void;
  backdrop?: boolean;                    // grey demo page + rounded screen (true). Pass false in your app.
  frameColor?: string;                   // "#f3f3f1"
  radius?: number;                       // demo screen corner (14)
  autoplay?: boolean;                    // demo tour (default: on with the backdrop)
  autoplayIdle?: number;                 // 6000
  className?: string;
  style?: CSSProperties;
};

const AV = [
  "https://i.pinimg.com/1200x/26/67/67/2667678a2b041ee166092d2c1dd68f74.jpg",
  "https://i.pinimg.com/1200x/cd/e8/c3/cde8c3cf8bb2ea80438defb45ef7cca0.jpg",
  "https://i.pinimg.com/1200x/6b/ba/b7/6bbab70458840c99cfdeca8c901bed0f.jpg",
  "https://i.pinimg.com/1200x/ee/b3/2c/eeb32c6c03fc580b89c460053b61e37d.jpg",
];
const CARDS: BlobCard[] = [
  { quote: "The efficiency is simply unmatched.", text: "Our team workflow improved by 10x with this new integration. It's brilliant.", avatar: AV[0], name: "Alex Mercer", role: "Product Manager at Nexus" },
  { quote: "A beautiful, seamless interface.", text: "Design meets function perfectly. It feels incredibly premium and easy to use.", avatar: AV[1], name: "Sarah Jenkins", role: "UI/UX Lead at Studio Zen" },
  { quote: "Saved us hundreds of hours.", text: "Automation at its finest. We can finally focus on what really matters now.", avatar: AV[2], name: "Marcus Thorne", role: "CEO at Velocity" },
  { quote: "Incredibly intuitive.", text: "It didn't take any training. Everyone just knew how to use it immediately.", avatar: AV[3], name: "Elena Rostova", role: "Operations Manager at Spark" },
  { quote: "Unparalleled support.", text: "Whenever we had a question, the team was there instantly to help us out.", avatar: AV[0], name: "David Chen", role: "Founder at CloudSync" },
];
const PAL: Record<"orange" | "blue" | "green", Pal> = {
  orange: ["#ff6b00", "#ffb347", "#ff3c00", "#ff9500"],
  blue: ["#0055ff", "#66a3ff", "#0033cc", "#3377ff"],
  green: ["#00a859", "#5cd68d", "#00733c", "#2eb872"],
};
const LIGHT = { "--bg": "#ffffff", "--tm": "#111111", "--ts": "#666666", "--ti": "#555555", "--cb": "#f4f4f5", "--cs": "rgba(0,0,0,0.02)", "--csh": "rgba(0,0,0,0.1)", "--tb": "#f4f4f5", "--tbo": "#eaeaea", "--tt": "#777777", "--tab": "#ffffff", "--tat": "#111111", "--tas": "rgba(0,0,0,0.06)" };
const DARK = { "--bg": "#0a0a0a", "--tm": "#ffffff", "--ts": "#a0a0a0", "--ti": "#888888", "--cb": "#141415", "--cs": "rgba(0,0,0,0.3)", "--csh": "rgba(0,0,0,0.6)", "--tb": "#1a1a1c", "--tbo": "#333333", "--tt": "#999999", "--tab": "#2a2a2c", "--tat": "#ffffff", "--tas": "rgba(0,0,0,0.3)" };

function hexToHSL(H: string) {
  let r = 0, g = 0, b = 0;
  if (H.length === 4) { r = parseInt(H[1] + H[1], 16); g = parseInt(H[2] + H[2], 16); b = parseInt(H[3] + H[3], 16); }
  else if (H.length === 7) { r = parseInt(H.slice(1, 3), 16); g = parseInt(H.slice(3, 5), 16); b = parseInt(H.slice(5, 7), 16); }
  r /= 255; g /= 255; b /= 255;
  const cmin = Math.min(r, g, b), cmax = Math.max(r, g, b), d = cmax - cmin;
  let h = 0;
  if (d === 0) h = 0; else if (cmax === r) h = ((g - b) / d) % 6; else if (cmax === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
  h = Math.round(h * 60); if (h < 0) h += 360;
  const l = (cmax + cmin) / 2, s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { h, s: +(s * 100).toFixed(1), l: +(l * 100).toFixed(1) };
}
function customStops(hex: string): Pal {
  const { h, s, l } = hexToHSL(hex);
  return [`hsl(${h}, ${s}%, ${l}%)`, `hsl(${(h + 15) % 360}, ${s}%, ${Math.min(l + 15, 90)}%)`, `hsl(${(h - 15 + 360) % 360}, ${s}%, ${Math.max(l - 15, 10)}%)`, `hsl(${h}, ${s}%, ${Math.min(l + 25, 95)}%)`];
}

const CSS = `
:where(.mb) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.mb) :where(*), :where(.mb) :where(*)::before, :where(.mb) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.mb) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.mb) :where(img, svg, canvas) { display: block; max-width: none; }
.mb { box-sizing: border-box; width: 100%; font-family: 'Inter', sans-serif; }
.mb.mb-bd { min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.mb .mb-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.mb .mb-sc { position: absolute; inset: 0; overflow: auto; scrollbar-width: none; background: var(--bg); transition: background-color .4s ease; }
.mb .mb-sc::-webkit-scrollbar { display: none; }
@media (max-width: 639px) { .mb.mb-bd { padding: 16px; } .mb .mb-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); } }

.mb .mb-page { position: relative; background: var(--bg); color: var(--tm); min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 40px; transition: background-color .4s ease, color .4s ease; }
.mb.mb-bd .mb-page { min-height: 100%; }
.mb .mb-head { width: 100%; max-width: 1200px; display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 50px; gap: 40px; }
.mb .mb-h2 { font-family: 'Lora', serif; font-weight: 400; font-size: 32px; flex: 1; color: var(--tm); transition: color .4s ease; }
.mb .mb-h2 em { font-style: italic; color: var(--ti); transition: color .4s ease; }
.mb .mb-intro { font-size: 14px; line-height: 1.6; max-width: 400px; color: var(--ts); text-align: right; transition: color .4s ease; }
.mb .mb-row { width: 100%; max-width: 1200px; display: flex; gap: 20px; overflow-x: auto; padding: 20px 0 40px; scrollbar-width: none; }
.mb .mb-row::-webkit-scrollbar { display: none; }
.mb .mb-card { min-width: 280px; flex: 1; background: var(--cb); border-radius: 4px; padding: 32px 24px; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; text-align: left; transition: transform .4s cubic-bezier(0.34,1.56,0.64,1), box-shadow .4s ease, background-color .4s ease; box-shadow: 0 4px 10px var(--cs); }
.mb .mb-card:hover, .mb .mb-card.hot { transform: scale(1.05) translateY(-10px); box-shadow: 0 20px 40px var(--csh); }
.mb .mb-grad { position: absolute; bottom: -60px; left: -40px; right: -40px; height: 65%; background: linear-gradient(120deg, var(--c1), var(--c2), var(--c3), var(--c4)); background-size: 250% 250%; background-position: 0% 50%; border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%; filter: blur(25px); opacity: 0; transform: translateY(60px); transition: opacity .5s ease, transform .6s cubic-bezier(0.2,0.8,0.2,1); z-index: 1; pointer-events: none; }
.mb .mb-card:hover .mb-grad, .mb .mb-card.hot .mb-grad { opacity: 1; transform: translateY(0); animation: mb-morph 3s ease-in-out infinite alternate; }
@keyframes mb-morph {
  0% { border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%; background-position: 0% 50%; }
  50% { border-radius: 70% 30% 50% 50% / 30% 40% 70% 60%; background-position: 100% 50%; }
  100% { border-radius: 30% 70% 40% 60% / 60% 30% 50% 70%; background-position: 0% 50%; }
}
.mb .mb-cc, .mb .mb-prof { position: relative; z-index: 2; }
.mb .mb-h3 { font-family: 'Lora', serif; font-weight: 400; font-size: 23px; line-height: 1.3; margin-bottom: 16px; color: var(--tm); transition: color .4s ease; }
.mb .mb-desc { font-size: 13px; line-height: 1.6; color: var(--ts); transition: color .4s ease; }
.mb .mb-prof { display: flex; align-items: center; gap: 12px; margin-top: auto; }
.mb .mb-av { width: 32px; height: 32px; border-radius: 50%; background: #ddd; overflow: hidden; flex: none; }
.mb .mb-av img { width: 100%; height: 100%; object-fit: cover; }
.mb .mb-pi { display: flex; flex-direction: column; }
.mb .mb-pn { font-weight: 600; font-size: 13px; color: var(--tm); transition: color .4s ease; }
.mb .mb-pr { font-size: 11px; color: var(--ts); transition: color .4s ease; }

.mb .mb-tg { position: absolute; top: 20px; display: flex; background: var(--tb); padding: 4px; border-radius: 8px; border: 1px solid var(--tbo); z-index: 10; align-items: center; transition: background .4s ease, border-color .4s ease; }
.mb .mb-tg.c { left: 50%; transform: translateX(-50%); }
.mb .mb-tg.r { right: 40px; }
.mb .mb-tb { color: var(--tt); padding: 6px 18px; font-weight: 500; font-size: 12px; border-radius: 4px; cursor: pointer; transition: all .3s ease; display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.mb .mb-tb:hover { color: var(--tm); }
.mb .mb-tb.on { background: var(--tab); color: var(--tat); box-shadow: 0 2px 8px var(--tas); }
.mb .mb-pick { position: relative; width: 18px; height: 18px; border-radius: 50%; border: 1px solid #ddd; overflow: hidden; flex: none; }
.mb .mb-pick input { position: absolute; inset: -6px; width: 30px; height: 30px; opacity: 0; cursor: pointer; }

.mb.mb-n900 .mb-head { flex-direction: column; align-items: flex-start; gap: 20px; }
.mb.mb-n900 .mb-intro { text-align: left; }
.mb.mb-n900 .mb-tgs { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; width: 100%; }
.mb.mb-n900 .mb-tg { position: relative; top: 0; left: 0; right: 0; transform: none; }
.mb.mb-n900 .mb-page { justify-content: flex-start; }
.mb.mb-n640 .mb-page { padding: 40px 20px; }
.mb.mb-n640 .mb-h2 { font-size: 26px; }
.mb.mb-n640 .mb-intro { font-size: 13px; }
.mb.mb-n640 .mb-card { min-width: 260px; padding: 24px 20px; }
.mb.mb-n640 .mb-h3 { font-size: 20px; }
.mb.mb-n640 .mb-tb { padding: 5px 12px; font-size: 11px; }
.mb.mb-n640 .mb-grad { filter: blur(18px); }
@media (hover: none) { .mb .mb-card:active .mb-grad { opacity: 1; transform: translateY(0); animation: mb-morph 3s ease-in-out infinite alternate; } }
@media (prefers-reduced-motion: reduce) {
  .mb .mb-card, .mb .mb-grad, .mb .mb-tg, .mb .mb-tb { transition: background-color .2s ease, color .2s ease; }
  .mb .mb-card:hover .mb-grad, .mb .mb-card.hot .mb-grad { animation: none; opacity: 1; transform: translateY(0); }
  .mb .mb-card:hover, .mb .mb-card.hot { transform: none; }
}
`;

export default function BlobCards({
  title = <>Why top teams <em>choose</em> us?</>,
  intro = "From fast-growing startups to enterprise companies, see how we are transforming the way people work and collaborate every day.",
  cards = CARDS,
  palettes,
  themeLabels,
  modeLabels,
  defaultTheme = "orange",
  defaultMode = "light",
  defaultCustom = "#8e44ad",
  showToggles = true,
  cardHeight = 420,
  onThemeChange, onModeChange, onCardClick,
  backdrop = true,
  frameColor = "#f3f3f1",
  radius = 14,
  autoplay,
  autoplayIdle = 6000,
  className, style,
}: BlobCardsProps) {
  const P = { ...PAL, ...palettes };
  const TL = { orange: "Orange", blue: "Blue", green: "Green", custom: "Custom", ...themeLabels };
  const ML = { light: "Light", dark: "Dark", ...modeLabels };
  const [theme, setTheme] = useState<BlobTheme>(defaultTheme);
  const [mode, setMode] = useState<BlobMode>(defaultMode);
  const [custom, setCustom] = useState(defaultCustom);
  const [hot, setHot] = useState<number | null>(null);
  const [w, setW] = useState(1280);
  const [zoom, setZoom] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const touring = useRef(false);
  const play = autoplay ?? backdrop;

  const stops: Pal = theme === "custom" ? customStops(custom) : P[theme];

  useEffect(() => {
    if (document.querySelector("link[data-mb-fonts]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-mb-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Lora:ital,wght@0,400;0,500;1,400&display=swap"; document.head.appendChild(l);
  }, []);

  // size: breakpoints follow the component's own width; in the demo screen a wide layout is laid out at 1200px and scaled in
  useEffect(() => {
    const el = backdrop ? screenRef.current : rootRef.current; if (!el) return;
    const ro = new ResizeObserver(() => {
      const W = el.clientWidth;
      if (backdrop && W >= 640) { setZoom(W / 1200); setW(1200); } else { setZoom(1); setW(W); }
    });
    ro.observe(el); return () => ro.disconnect();
  }, [backdrop]);

  // demo tour
  useEffect(() => {
    if (!play || !backdrop) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timers: any[] = [], alive = true;
    const at = (ms: number, f: () => void) => timers.push(setTimeout(() => { if (alive && touring.current) f(); }, ms));
    const row = () => rowRef.current;
    const scrollTo = (i: number) => { const r = row(); const c = r?.children[i] as HTMLElement | undefined; if (r && c) r.scrollTo({ left: Math.max(0, c.offsetLeft - r.offsetLeft - 10), behavior: "smooth" }); };
    const tour = () => {
      touring.current = true; timers.forEach(clearTimeout); timers = [];
      const n = Math.min(cards.length, 5), seq: [number, () => void][] = [];
      let t = 0;
      for (let i = 0; i < n; i++) { const k = i; seq.push([t, () => { setHot(k); scrollTo(k); }]); t += 1500; if (k === 1) { seq.push([t, () => setTheme("blue")]); t += 1500; } if (k === 2) { seq.push([t, () => setMode("dark")]); t += 1500; } if (k === 3) { seq.push([t, () => setTheme("green")]); t += 1500; } }
      seq.push([t, () => { setHot(null); setMode(defaultMode); setTheme(defaultTheme); scrollTo(0); }]); t += 3000;
      seq.forEach(([ms, f]) => at(ms, f));
      at(t, tour);
    };
    const stop = (e: Event) => {
      if (!e.isTrusted) return;
      if (touring.current) { setHot(null); }
      touring.current = false; timers.forEach(clearTimeout); timers = [];
      timers.push(setTimeout(() => { if (alive) tour(); }, autoplayIdle));
    };
    timers.push(setTimeout(tour, 5500));
    const ev = ["pointerdown", "wheel", "touchstart", "keydown"];
    ev.forEach((n) => window.addEventListener(n, stop, { passive: true }));
    return () => { alive = false; touring.current = false; timers.forEach(clearTimeout); ev.forEach((n) => window.removeEventListener(n, stop)); };
  }, [play, backdrop, autoplayIdle, cards.length, defaultMode, defaultTheme]);

  const pickTheme = (t: BlobTheme, hex?: string) => {
    setTheme(t); if (hex) setCustom(hex);
    if (!touring.current) onThemeChange?.(t, t === "custom" ? customStops(hex ?? custom) : P[t]);
  };
  const pickMode = (m: BlobMode) => { setMode(m); if (!touring.current) onModeChange?.(m); };

  const vars = { ...(mode === "dark" ? DARK : LIGHT), "--c1": stops[0], "--c2": stops[1], "--c3": stops[2], "--c4": stops[3] } as CSSProperties;
  const cls = `mb${backdrop ? " mb-bd" : ""}${w <= 900 ? " mb-n900" : ""}${w <= 640 ? " mb-n640" : ""}${className ? " " + className : ""}`;
  const ch = w <= 640 ? Math.min(cardHeight, 380) : cardHeight;

  const toggles = showToggles && (
    <div className="mb-tgs">
      <div className="mb-tg c" role="group" aria-label="Colour theme">
        {(["orange", "blue", "green"] as const).map((t) => <button key={t} type="button" className={`mb-tb${theme === t ? " on" : ""}`} onClick={() => pickTheme(t)}>{TL[t]}</button>)}
        <label className={`mb-tb${theme === "custom" ? " on" : ""}`}>
          <span>{TL.custom}</span>
          <span className="mb-pick" style={{ background: custom }}><input type="color" value={custom} onChange={(e) => pickTheme("custom", e.target.value)} aria-label="Custom colour" /></span>
        </label>
      </div>
      <div className="mb-tg r" role="group" aria-label="Light or dark">
        {(["light", "dark"] as const).map((m) => <button key={m} type="button" className={`mb-tb${mode === m ? " on" : ""}`} onClick={() => pickMode(m)}>{ML[m]}</button>)}
      </div>
    </div>
  );

  const page = (
    <div className="mb-page" style={backdrop && zoom !== 1 ? { width: 1200, zoom, minHeight: `${(screenRef.current?.clientHeight ?? 690) / zoom}px` } as CSSProperties : undefined}>
      {toggles}
      <div className="mb-head">
        <h2 className="mb-h2">{title}</h2>
        <p className="mb-intro">{intro}</p>
      </div>
      <div className="mb-row" ref={rowRef}>
        {cards.map((c, i) => (
          <div key={i} role="button" tabIndex={0} className={`mb-card${hot === i ? " hot" : ""}`} style={{ height: ch }}
            onClick={() => { if (touring.current) return; setHot((h) => (h === i ? null : i)); onCardClick?.(c, i); }}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setHot((h) => (h === i ? null : i)); onCardClick?.(c, i); } }}>
            <div className="mb-grad" />
            <div className="mb-cc"><h3 className="mb-h3">{c.quote}</h3><p className="mb-desc">{c.text}</p></div>
            <div className="mb-prof">
              <div className="mb-av"><img src={c.avatar} alt="" /></div>
              <div className="mb-pi"><span className="mb-pn">{c.name}</span><span className="mb-pr">{c.role}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={cls} style={{ ...vars, ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="mb-screen" ref={screenRef} style={{ borderRadius: radius }}><div className="mb-sc">{page}</div></div> : page}
    </div>
  );
}
```
