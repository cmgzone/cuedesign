# Prompt: "Mathematical Dot-Matrix Cascade", a word made of round-capped dashes that cascade into dots and back at exactly 10 FPS

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `DotCascade.tsx`, **exactly** as specified below. It is one file (React 18/19, no other packages, no CSS files). The complete file is in the last section. **Use it as is.**

## Read this first
- The demo content (text, images, names) is example data. Ask the user for their own and pass it in through the props.
- **In the user's app, always pass `backdrop={false}`.** The grey page and the rounded screen are ONLY Cue's demo backdrop. With `backdrop={false}` you get just the component: a canvas that fills its container (100dvh unless you pass `height`), with the Text / Color / Scale dashboard top-left (showDashboard={false} hides it).
- Connect the on* callbacks to the user's own logic. The component never sends data anywhere.
- `autoplay` runs a short demo tour (starts after about 5.5s, stops on the first touch). It is on by default only with the backdrop.

## What it is
- White canvas. The word (900 weight, 170px, on a 600 x 337 reference grid) is scanned from an offscreen canvas into dash spans on 10 rows (start 76.5, pitch 20.5, stroke 18, round caps).
- A 25-frame easing wave pulls each dash toward the axis at x = 281.5 until it is a dot, then releases it; first letter, middle letters and last letter each follow their own delay law, so the cascade sweeps row by row.
- Frames are locked to exactly 10 FPS; colour runs on its own clock: two overlapping cosine bands shift the hue +-24 degrees around the base colour.
- Hover the canvas: shimmer speed x1.6 and saturation +7%, eased over 0.5s.
- Dashboard (top-left, white 90%, 1px #ddd, 8px radius): Text (max 8), Color (#f2c94c), Scale (0.2 to 2, default 0.75). The word refits on small screens.
- Pauses when out of view or the tab is hidden. With the backdrop the matrix holds still for the first 5s (startDelay).

## Props
| Prop | Type | Default | What it does |
|---|---|---|---|
| `text` | `string` | "SYNC" | Starting word. |
| `color` | `string` | "#f2c94c" | Base colour (hex). |
| `scale` | `number` | 0.75 | Starting scale. |
| `maxLength` | `number` | 8 | Max characters in the Text field. |
| `fps` | `number` | 10 | Frame lock. |
| `background` | `string` | "#ffffff" | Canvas background. |
| `showDashboard` | `boolean` | true | Show the Text / Color / Scale panel. |
| `labels` | `{ text, color, scale }` | Text / Color / Scale | Dashboard labels. |
| `startDelay` | `number` | 5000 with backdrop, else 0 | ms the matrix holds still before it starts. |
| `height` | `string` | "100dvh" | Height without backdrop. |
| `onTextChange` | `(text) => void` |  | Text typed. |
| `onColorChange` | `(hex) => void` |  | Colour picked. |
| `onScaleChange` | `(scale) => void` |  | Scale moved. |
| `onHoverChange` | `(hovering) => void` |  | Pointer entered / left the canvas. |
| `backdrop` | `boolean` | `true` | Demo backdrop (grey page + rounded screen). Pass `false` in your app. |
| `frameColor` | `string` | `"#f3f3f1"` | Backdrop page colour. |
| `radius` | `number` | `14` | Backdrop screen corner radius. |
| `autoplay` | `boolean` | `= backdrop` | Demo tour. |
| `autoplayIdle` | `number` | `6000` | ms after the last touch before the tour restarts. |
| `className`, `style` | | | On the root. |

## The code
```tsx
"use client";
/**
 * DotCascade (Mathematical Dot-Matrix Cascade): a word drawn as 10 rows of round-capped dashes on white. The word is
 * scanned from an offscreen canvas into dash spans; a 25-frame easing wave pulls every dash in toward a vertical axis
 * (shrinking it to a dot) and back, row by row with per-letter delay laws, stepped at exactly 10 FPS. The colour
 * shimmers around a base hue with two overlapping cosine bands; hovering speeds the shimmer up 1.6x and lifts the
 * saturation. A small dashboard sets the Text, Color and Scale. React 18/19 + TypeScript, canvas 2D, no packages.
 *  - Nothing is sent anywhere: onTextChange, onColorChange, onScaleChange and onHoverChange give you every action.
 *
 * What you get: with backdrop (default) the canvas fills a rounded screen on Cue's grey demo page (the matrix holds still
 * for 5s, then cascades; a demo tour types new words and colours until you touch it). In your app pass
 * backdrop={false}: the canvas fills its container (full height, 100dvh unless you pass `height`), dashboard top-left
 * (showDashboard={false} hides it).
 * Kit-ready: "use client", SSR-safe, CSS scoped under .dmc with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type DotCascadeProps = {
  text?: string;
  color?: string;
  scale?: number;
  maxLength?: number;
  fps?: number;
  background?: string;
  showDashboard?: boolean;
  labels?: { text: string; color: string; scale: string };
  startDelay?: number;
  height?: string;
  onTextChange?: (t: string) => void;
  onColorChange?: (hex: string) => void;
  onScaleChange?: (s: number) => void;
  onHoverChange?: (hovering: boolean) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

const REF_W = 600, REF_H = 337, AXIS = 281.5, ROW_START = 76.5, ROW_PITCH = 20.5, NUM_ROWS = 10, STROKE_HEIGHT = 18;
const DOWN_AT = 4.85, DOWN_RATE = 0.58, UP_AT = 4.56, UP_RATE = 0.42, PINCH_DOWN = [4.98, 0.68], PINCH_UP = [4.73, 0.4];
const WAVE = [0.001, 0.003, 0.009, 0.028, 0.07, 0.148, 0.334, 0.674, 0.872, 0.95, 0.985, 0.998, 0.998, 0.985, 0.95, 0.873, 0.676, 0.33, 0.129, 0.052, 0.016, 0.003, 0.001, 0.0, 0.001];

type Seg = { row: number; rowY: number; zone: number; x0: number; x1: number; delay: number };

function hexToHsl(hex: string): [number, number, number] {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const r = parseInt(hex.substring(0, 2), 16) / 255, g = parseInt(hex.substring(2, 4), 16) / 255, b = parseInt(hex.substring(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0); else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h * 360, s, l];
}
function getDelay(row: number, zone: number) {
  if (zone === 0) return DOWN_AT + row * DOWN_RATE;
  if (zone === 2) return UP_AT + row * UP_RATE;
  return row % 2 === 0 ? PINCH_DOWN[0] + row * PINCH_DOWN[1] : PINCH_UP[0] + row * PINCH_UP[1];
}
function generateWordSegments(text: string): Seg[] {
  const c = document.createElement("canvas"); c.width = REF_W; c.height = REF_H;
  const ctx = c.getContext("2d", { willReadFrequently: true }); if (!ctx) return [];
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, REF_W, REF_H);
  ctx.font = "900 170px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
  ctx.fillText(text, REF_W / 2, REF_H / 2 + 15);
  const bounds: { minX: number; maxX: number; i: number }[] = [];
  const totalW = ctx.measureText(text).width; let curX = (REF_W - totalW) / 2;
  for (let i = 0; i < text.length; i++) { const cw = ctx.measureText(text[i]).width; bounds.push({ minX: curX, maxX: curX + cw, i }); curX += cw; }
  const segments: Seg[] = [];
  for (let r = 0; r < NUM_ROWS; r++) {
    const y = Math.round(ROW_START + r * ROW_PITCH);
    const img = ctx.getImageData(0, y, REF_W, 1).data;
    let inSpan = false, x0 = 0;
    for (let x = 0; x <= REF_W; x++) {
      const a = x < REF_W ? img[x * 4] : 0;
      if (a > 128 && !inSpan) { inSpan = true; x0 = x; }
      else if (a <= 128 && inSpan) {
        inSpan = false; const x1 = x - 1;
        if (x1 >= x0) {
          const mid = (x0 + x1) / 2; let zone = 1, charIdx = 0;
          for (const b of bounds) if (mid >= b.minX && mid <= b.maxX) { charIdx = b.i; break; }
          if (charIdx === 0) zone = 0; else if (charIdx === text.length - 1 && text.length > 1) zone = 2;
          segments.push({ row: r, rowY: ROW_START + r * ROW_PITCH, zone, x0, x1, delay: getDelay(r, zone) });
        }
      }
    }
  }
  return segments;
}

const CSS = `
:where(.dmc) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.dmc) :where(*), :where(.dmc) :where(*)::before, :where(.dmc) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.dmc) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.dmc) :where(img, svg, canvas) { display: block; max-width: none; }
.dmc { box-sizing: border-box; width: 100%; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
.dmc.dmc-bd { min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.dmc .dmc-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.dmc.dmc-own .dmc-screen { width: 100%; max-width: none; aspect-ratio: auto; max-height: none; box-shadow: none; }
.dmc .dmc-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.dmc .dmc-dash { position: absolute; top: 20px; left: 20px; z-index: 10; background: rgba(255, 255, 255, 0.9); border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); padding: 16px; display: flex; flex-direction: column; gap: 12px; min-width: 220px; }
.dmc .dmc-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 13px; font-weight: 600; color: #333; }
.dmc .dmc-row input[type="text"] { border: 1px solid #ccc; border-radius: 4px; padding: 6px 8px; font-family: inherit; font-weight: 700; width: 120px; outline: none; transition: border-color 0.2s; background: #fff; color: #000; font-size: 13px; }
.dmc .dmc-row input[type="text"]:focus { border-color: #666; }
.dmc .dmc-row input[type="color"] { appearance: auto; -webkit-appearance: auto; border: 1px solid #ccc; padding: 0; width: 48px; height: 28px; cursor: pointer; border-radius: 4px; outline: none; background: #fff; }
.dmc .dmc-row input[type="range"] { appearance: auto; -webkit-appearance: auto; cursor: pointer; width: 120px; accent-color: #333; }
@media (max-width: 640px) {
  .dmc.dmc-bd { padding: 16px; }
  .dmc.dmc-bd .dmc-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
  .dmc .dmc-dash { top: 12px; left: 12px; right: 12px; min-width: 0; padding: 12px; gap: 10px; }
}
`;

export default function DotCascade({
  text: textProp = "SYNC", color: colorProp = "#f2c94c", scale: scaleProp = 0.75, maxLength = 8, fps = 10,
  background = "#ffffff", showDashboard = true, labels = { text: "Text", color: "Color", scale: "Scale" },
  startDelay, height = "100dvh",
  onTextChange, onColorChange, onScaleChange, onHoverChange,
  backdrop = true, frameColor = "#f3f3f1", radius = 14,
  autoplay, autoplayIdle = 6000, className, style,
}: DotCascadeProps) {
  const [text, setText] = useState(textProp);
  const [color, setColor] = useState(colorProp);
  const [scale, setScale] = useState(scaleProp);
  useEffect(() => setText(textProp), [textProp]);
  useEffect(() => setColor(colorProp), [colorProp]);
  useEffect(() => setScale(scaleProp), [scaleProp]);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const st = useRef({ text, hsl: hexToHsl(colorProp), scale, segs: [] as Seg[] });
  const touring = useRef(false);
  const cbs = useRef({ onTextChange, onColorChange, onScaleChange, onHoverChange });
  cbs.current = { onTextChange, onColorChange, onScaleChange, onHoverChange };
  const auto = autoplay ?? backdrop;
  const delay = startDelay ?? (backdrop ? 5000 : 0);

  useEffect(() => { st.current.text = text; st.current.segs = generateWordSegments(text || " "); }, [text]);
  useEffect(() => { if (/^#?[0-9a-f]{3,6}$/i.test(color)) st.current.hsl = hexToHsl(color); }, [color]);
  useEffect(() => { st.current.scale = scale; }, [scale]);

  // the engine: dt clock, hover ease, 10 FPS frame lock
  useEffect(() => {
    const cv = cvRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let W = 0, H = 0, dpr = 1, raf = 0, last = performance.now(), acc = 0, frame = 0, hue = 0, hoverT = 0, hover = 0, active = true;
    const t0 = performance.now();
    const resize = () => { dpr = window.devicePixelRatio || 1; const r = cv.getBoundingClientRect(); W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr)); cv.width = W; cv.height = H; render(); };
    const render = () => {
      const S = st.current;
      ctx.clearRect(0, 0, W, H);
      const sc = Math.min(S.scale * dpr, (W * 0.92) / REF_W);
      const ox = (W - REF_W * sc) / 2, oy = (H - REF_H * sc) / 2;
      ctx.lineCap = "round"; ctx.lineWidth = STROKE_HEIGHT * sc;
      const satLift = 0.07 * hover;
      for (const seg of S.segs) {
        let t = Math.floor(frame - seg.delay * 3) % 80; if (t < 0) t += 80;
        const val = t < WAVE.length ? WAVE[t] : 0, m = 1 - val;
        const mX0 = AXIS + (seg.x0 - AXIS) * m, mX1 = AXIS + (seg.x1 - AXIS) * m;
        const width = (mX1 - mX0) * sc, y = oy + seg.rowY * sc;
        const hs = Math.cos(hue * 2 + mX0 * 0.02) * 12 + Math.cos(hue * 3 + seg.row * 0.3) * 12;
        const h = S.hsl[0] + hs, s = Math.min(100, (S.hsl[1] + satLift) * 100), l = S.hsl[2] * 100;
        ctx.strokeStyle = `hsl(${h}, ${s}%, ${l}%)`; ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        if (width < 0.5) { ctx.arc(ox + ((mX0 + mX1) / 2) * sc, y, (STROKE_HEIGHT / 2) * sc, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.moveTo(ox + mX0 * sc, y); ctx.lineTo(ox + mX1 * sc, y); ctx.stroke(); }
      }
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (!active || time - t0 < delay || reduced) { last = time; if (time - t0 < delay || reduced) render(); return; }
      let dt = (time - last) / 1000; last = time; if (dt > 0.5) dt = 0.5;
      const step = dt / 0.5;
      if (hover < hoverT) hover = Math.min(1, hover + step);
      if (hover > hoverT) hover = Math.max(0, hover - step);
      hue += dt * (1 + 0.6 * hover);
      acc += dt; const ft = 1 / fps;
      if (acc >= ft) { const ticks = Math.floor(acc / ft); acc -= ticks * ft; frame += ticks; render(); }
    };
    const enter = () => { hoverT = 1; if (!touring.current) cbs.current.onHoverChange?.(true); };
    const leave = () => { hoverT = 0; if (!touring.current) cbs.current.onHoverChange?.(false); };
    cv.addEventListener("mouseenter", enter); cv.addEventListener("mouseleave", leave);
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const io = new IntersectionObserver((e) => { active = e[0].isIntersecting && !document.hidden; }, { threshold: 0.2 }); io.observe(cv);
    const vis = () => { active = !document.hidden; }; document.addEventListener("visibilitychange", vis);
    resize(); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); cv.removeEventListener("mouseenter", enter); cv.removeEventListener("mouseleave", leave); };
  }, [fps, delay]);

  // demo tour: type words, change colour and scale
  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [], idle = 0;
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (t: number, f: () => void) => timers.push(window.setTimeout(f, t));
    const type = (t: number, from: string, to: string) => {
      for (let i = from.length; i >= 0; i--) { const s = from.slice(0, i); at(t, () => setText(s)); t += 70; }
      for (let i = 1; i <= to.length; i++) { const s = to.slice(0, i); at(t, () => setText(s)); t += 120; }
      return t;
    };
    const tour = (d: number) => {
      clear(); at(d, () => { touring.current = true; });
      let t = d + 2500;
      t = type(t, textProp, "FLOW"); t += 600; at(t, () => setColor("#4c8df2")); t += 3500;
      at(t, () => setScale(1)); t += 3000;
      t = type(t, "FLOW", "WAVE"); t += 600; at(t, () => setColor("#eb5757")); t += 3500;
      at(t, () => setScale(scaleProp)); t += 600;
      t = type(t, "WAVE", textProp); at(t, () => setColor(colorProp)); t += 4000;
      at(t, () => tour(0));
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; clear(); clearTimeout(idle); touring.current = false; idle = window.setTimeout(() => tour(0), autoplayIdle); };
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"];
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    tour(3000);
    return () => { clear(); clearTimeout(idle); touring.current = false; evs.forEach((e) => window.removeEventListener(e, stop)); };
  }, [auto, autoplayIdle, textProp, colorProp, scaleProp]);

  return (
    <div className={`dmc ${backdrop ? "dmc-bd" : "dmc-own"}${className ? " " + className : ""}`} style={{ ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      <div className="dmc-screen" style={{ borderRadius: backdrop ? radius : 0, background, ...(backdrop ? null : { height }) }}>
        <canvas ref={cvRef} className="dmc-cv" />
        {showDashboard ? (
          <div className="dmc-dash">
            <label className="dmc-row">{labels.text}
              <input type="text" value={text} maxLength={maxLength} onChange={(e) => { setText(e.target.value); if (!touring.current) cbs.current.onTextChange?.(e.target.value); }} /></label>
            <label className="dmc-row">{labels.color}
              <input type="color" value={color} onChange={(e) => { setColor(e.target.value); if (!touring.current) cbs.current.onColorChange?.(e.target.value); }} /></label>
            <label className="dmc-row">{labels.scale}
              <input type="range" min={0.2} max={2} step={0.05} value={scale} onChange={(e) => { const v = parseFloat(e.target.value); setScale(v); if (!touring.current) cbs.current.onScaleChange?.(v); }} /></label>
          </div>
        ) : null}
      </div>
    </div>
  );
}
```
