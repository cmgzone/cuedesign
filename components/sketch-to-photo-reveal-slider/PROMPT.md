# Prompt: "SketchSlider", a sketch-to-picture before/after slider with a line that bends

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `SketchSlider.tsx`, **pixel for pixel** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** a picture card (600px wide, 3:2, radius 18). Left of the divider is a **black-and-white pencil sketch** of the picture, right of it the **finished picture**.
> - **The sketch** is made in the browser from the same picture: grey, then a colour-dodge of its blurred negative, with more contrast, on a soft paper tone (`#f3f3f0`). Pass `before` to use your own picture instead.
> - **Moving it:** drag anywhere on the picture, click to jump, or use the ← → keys (5% a press).
> - **The line bends:** the divider is a clean 2px white line. While it moves, it stays fixed at the top and bottom and its middle lags behind the movement, a soft arc, like a string being pulled.
>   - The faster it goes, the deeper the arc.
>   - It springs back straight with a small wobble.
>   - The round handle rides the middle of the arc.
> - **Under the card:** "● Sketch" on the left and "New ●" on the right, as plain text with small dots.
> - **`autoplay`:** the divider glides to 82%, 50%, 16% and 50% on a loop, 1.1s each with a 1.3s pause between. Any touch or key stops it. With reduced motion there's no autoplay.
> - **Backdrop:** the white page around it (at least the full screen height, with the card centred on it) is only the demo backdrop. `backdrop={false}` makes it transparent.

## Demo image
`https://i.pinimg.com/1200x/c1/ce/d5/c1ced5018baffdd87e03b541ce8d3ebd.jpg`, loaded with `new Image()` after mount (no crossOrigin, since its pixels are only drawn, never read).

## Exact measurements
| part | value |
|---|---|
| card | `width` 600 (max 100%), `ratio` 1.5, `radius` 18, a 1px inside edge `rgba(22,22,22,.08)`, no shadow; both pictures cover-fitted on a canvas at up to 2× pixel density |
| sketch | grey = `grayscale(1) contrast(1.1)`; negative = `grayscale(1) invert(1) blur(3px)` drawn on it with `color-dodge`; then `contrast(1.5) brightness(1.02)` on white, and `multiply` with `paper` |
| line | 2px `lineColor` (white): a quadratic curve from (x, 0) through a control point at (x + 2·bow, H/2) to (x, H); the picture is clipped to its right |
| follow | the divider eases toward the pointer at 0.2 a frame |
| bend | target bow = −(movement this frame) × width × 2.6 × `bend`, at most 16% of the width; a spring: v += (target − bow) × .22, v × .72, bow += v |
| handle | 40px white circle, 1px `rgba(22,22,22,.1)`, a ‹ › icon 18×14 1.8px; scale .92 while dragging |
| labels | 13px, 12px below the card; "Sketch" `#6c6c66` with a `#b9b9b3` dot, "New" `#161616` with a `#161616` dot (6px) |

## Props
`image, before, beforeLabel, afterLabel, start, ratio, width, radius, bend, paper, lineColor, fontFamily, loadFont, backdrop, autoplay, simulate, onChange, className, style`.

## Usage
```tsx
<SketchSlider autoplay />

<SketchSlider image="/art/final.jpg" before="/art/lineart.jpg" beforeLabel="Line art" afterLabel="Coloured"
  backdrop={false} onChange={(p) => track("compare", p)} />
```

## The complete file: `SketchSlider.tsx`
```tsx
"use client";
/**
 * SketchSlider — a before/after slider: a black-and-white pencil sketch on one side, the finished picture on the other
 * (React 18/19, no deps).
 *  The sketch is made from the same picture in the browser (grey + a colour-dodge of its blurred negative, on a soft
 *  paper tone), or pass your own `before`. Drag anywhere on the picture, click to jump, or use the arrow keys.
 *  The divider is a clean white line that bends while it moves: it stays fixed at the top and bottom and its middle lags
 *  behind (a soft arc, like a string being pulled), deeper the faster it goes, then springs back straight with a small
 *  wobble. The round handle rides the middle of the arc.
 * Autoplay: the divider glides right, to the middle, left and back, pausing between; any touch or key stops it.
 * What you get: the picture card (600px wide by default, 3:2) with "Sketch" and "New" under it. The white page (at
 *  least the full screen height, the card centred on it) is only the demo backdrop; backdrop={false} = transparent.
 * Kit-ready: "use client", SSR-safe, no viewport units, CSS in this file (scoped under .sks) with a small kit-shield block.
 */
import { useEffect, useRef, type CSSProperties } from "react";

export type SketchSliderProps = {
  image?: string;                                  // the finished picture (a link); the sketch is made from it
  before?: string;                                 // your own picture for the sketch side instead (a link)
  beforeLabel?: string;                            // ("Sketch"); "" hides the labels
  afterLabel?: string;                             // ("New")
  start?: number;                                  // where the divider starts, 0–1 (0.5)
  ratio?: number;                                  // width / height (1.5)
  width?: number;                                  // px (600)
  radius?: number;                                 // px (18)
  bend?: number;                                   // how much the line bends with speed (1; 0 = always straight)
  paper?: string;                                  // the sketch's paper tone ("#f3f3f0")
  lineColor?: string;                              // ("#ffffff")
  fontFamily?: string;
  loadFont?: boolean;                              // load Inter (true)
  backdrop?: boolean;                              // the white demo page around it (true)
  autoplay?: boolean;                              // (false)
  simulate?: boolean;                              // same as autoplay
  onChange?: (position: number) => void;           // 0–1, when someone moves it
  className?: string;
  style?: CSSProperties;
};

const IMAGE = "https://i.pinimg.com/1200x/c1/ce/d5/c1ced5018baffdd87e03b541ce8d3ebd.jpg";
const STOPS = [0.82, 0.5, 0.16, 0.5];
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

export default function SketchSlider({
  image = IMAGE, before, beforeLabel = "Sketch", afterLabel = "New", start = 0.5, ratio = 1.5, width = 600, radius = 18, bend = 1,
  paper = "#f3f3f0", lineColor = "#ffffff", fontFamily = "Inter, ui-sans-serif, system-ui, sans-serif", loadFont = true,
  backdrop = true, autoplay = false, simulate = false, onChange, className, style,
}: SketchSliderProps) {
  const demo = autoplay || simulate;
  const phRef = useRef<HTMLDivElement>(null), cvRef = useRef<HTMLCanvasElement>(null), knobRef = useRef<HTMLDivElement>(null);
  const st = useRef({ x: start, shown: start, bow: 0, bowV: 0, raf: 0, W: 0, H: 0, dpr: 1, oldC: null as HTMLCanvasElement | null, newC: null as HTMLCanvasElement | null, auto: false });
  const opt = useRef({ bend, lineColor, onChange }); opt.current = { bend, lineColor, onChange };

  // ---- drawing
  const draw = () => {
    const s = st.current, cv = cvRef.current, ph = phRef.current, knob = knobRef.current; if (!cv || !s.oldC || !s.newC) return;
    const ctx = cv.getContext("2d")!; const { W, H } = s, cx = s.shown * W;
    ph?.setAttribute("aria-valuenow", String(Math.round(s.shown * 100)));
    if (knob) knob.style.left = (((cx + s.bow) / W) * 100).toFixed(3) + "%";
    ctx.imageSmoothingEnabled = true; ctx.drawImage(s.oldC, 0, 0);
    // the curve: x = cx at the top and bottom, cx + bow at the middle (a quadratic through those three points)
    const path = () => { ctx.beginPath(); ctx.moveTo(cx, 0); ctx.quadraticCurveTo(cx + s.bow * 2, H / 2, cx, H); };
    ctx.save(); path(); ctx.lineTo(W + 2, H); ctx.lineTo(W + 2, 0); ctx.closePath(); ctx.clip(); ctx.drawImage(s.newC, 0, 0); ctx.restore();
    path(); ctx.strokeStyle = opt.current.lineColor; ctx.lineWidth = 2 * s.dpr; ctx.stroke();
  };
  // the divider follows smoothly; the bow is a spring pulled toward "behind the movement", so it settles with a wobble
  const tick = () => {
    const s = st.current, prev = s.shown;
    s.shown += (s.x - s.shown) * 0.2;
    const lim = 0.16 * s.W, want = Math.max(-lim, Math.min(lim, -(s.shown - prev) * s.W * 2.6 * opt.current.bend));
    s.bowV += (want - s.bow) * 0.22; s.bowV *= 0.72; s.bow += s.bowV;
    draw();
    if (Math.abs(s.x - s.shown) > 0.0005 || Math.abs(s.bow) > 0.3 || Math.abs(s.bowV) > 0.3) s.raf = requestAnimationFrame(tick);
    else { s.raf = 0; s.bow = s.bowV = 0; s.shown = s.x; draw(); }
  };
  const set = (v: number, user = false) => {
    const s = st.current; s.x = Math.min(1, Math.max(0, v));
    if (user) opt.current.onChange?.(s.x);
    if (!s.raf) s.raf = requestAnimationFrame(tick);
  };

  // ---- pictures: the finished one, and the sketch made from it (or `before`), cover-fitted at the canvas size
  useEffect(() => {
    if (loadFont && !document.querySelector("link[data-sks-font]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"; l.setAttribute("data-sks-font", ""); document.head.appendChild(l); }
    let alive = true;
    const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); // no crossOrigin: pixels are only drawn, never read
    const pics = Promise.all([load(image), before ? load(before) : Promise.resolve(null)]);
    const build = async () => {
      const cv = cvRef.current; if (!cv) return;
      const [img, bImg] = await pics.catch(() => [null, null] as const); if (!alive || !img) return;
      const s = st.current, r = cv.getBoundingClientRect(); s.dpr = Math.min(2, window.devicePixelRatio || 1);
      s.W = Math.max(2, Math.round(r.width * s.dpr)); s.H = Math.max(2, Math.round(r.height * s.dpr)); cv.width = s.W; cv.height = s.H;
      const { W, H } = s;
      const canvas = () => Object.assign(document.createElement("canvas"), { width: W, height: H });
      const cover = (im: HTMLImageElement, filter: string) => {
        const c = canvas(), g = c.getContext("2d")!, k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
        g.filter = filter; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); return c;
      };
      s.newC = cover(img, "none");
      if (bImg) s.oldC = cover(bImg, "none");
      else {
        // the pencil sketch: grey, then a colour-dodge of its blurred negative, more contrast, on a soft paper tone
        const grey = cover(img, "grayscale(1) contrast(1.1)"), neg = cover(img, `grayscale(1) invert(1) blur(${(3 * s.dpr).toFixed(1)}px)`);
        const sk = canvas(), g = sk.getContext("2d")!; g.drawImage(grey, 0, 0); g.globalCompositeOperation = "color-dodge"; g.drawImage(neg, 0, 0);
        const o = canvas(), oc = o.getContext("2d")!; oc.fillStyle = "#fff"; oc.fillRect(0, 0, W, H); oc.filter = "contrast(1.5) brightness(1.02)"; oc.drawImage(sk, 0, 0);
        oc.filter = "none"; oc.globalCompositeOperation = "multiply"; oc.fillStyle = paper; oc.fillRect(0, 0, W, H);
        s.oldC = o;
      }
      draw();
    };
    build();
    const ro = new ResizeObserver(() => build()); if (cvRef.current) ro.observe(cvRef.current);
    return () => { alive = false; ro.disconnect(); };
  }, [image, before, paper]);
  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  // ---- autoplay: glide to one side and the other, pausing between; any touch or key stops it
  useEffect(() => {
    if (!demo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = st.current; s.auto = true; let timer: ReturnType<typeof setTimeout> | undefined, step = 0, frame = 0;
    const glide = (to: number, ms: number) => new Promise<void>((res) => {
      const from = s.x, t0 = performance.now();
      const f = (now: number) => { if (!s.auto) return res(); const k = Math.min(1, (now - t0) / ms); set(from + (to - from) * ease(k)); if (k < 1) frame = requestAnimationFrame(f); else res(); };
      frame = requestAnimationFrame(f);
    });
    (async () => { while (s.auto) { await new Promise((r) => (timer = setTimeout(r, 1300))); if (!s.auto) return; await glide(STOPS[step++ % STOPS.length], 1100); } })();
    const stop = (e: Event) => { if (e.isTrusted) { s.auto = false; clearTimeout(timer); cancelAnimationFrame(frame); } };
    window.addEventListener("pointerdown", stop, true); window.addEventListener("keydown", stop, true);
    return () => { s.auto = false; clearTimeout(timer); cancelAnimationFrame(frame); window.removeEventListener("pointerdown", stop, true); window.removeEventListener("keydown", stop, true); };
  }, [demo]);

  const at = (e: { clientX: number }) => { const r = phRef.current!.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  const vars = { "--sks-w": `${width}px`, "--sks-r": `${radius}px`, "--sks-ratio": String(ratio), "--sks-page": backdrop ? "#ffffff" : "transparent", fontFamily } as CSSProperties;

  return (
    <div className={`sks${backdrop ? " sks-bd" : ""}${className ? " " + className : ""}`} style={{ ...vars, ...style }}>
      <style>{CSS}</style>
      <div className="sks-in">
        <div ref={phRef} className="sks-ph" role="slider" tabIndex={0} aria-label={`Compare ${beforeLabel || "before"} and ${afterLabel || "after"}`}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(start * 100)}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add("drag"); set(at(e), true); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) set(at(e), true); }}
          onPointerUp={(e) => e.currentTarget.classList.remove("drag")}
          onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); set(st.current.x - 0.05, true); } if (e.key === "ArrowRight") { e.preventDefault(); set(st.current.x + 0.05, true); } }}>
          <canvas ref={cvRef} />
          <div ref={knobRef} className="sks-knob" style={{ left: `${start * 100}%` }}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="#161616" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 2.5 1.5 7l4 4.5M12.5 2.5l4 4.5-4 4.5" /></svg>
          </div>
        </div>
        {(beforeLabel || afterLabel) && (
          <div className="sks-legend"><span><i />{beforeLabel}</span><span className="n">{afterLabel}<i /></span></div>
        )}
      </div>
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.sks) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.sks) :where(*), :where(.sks) :where(*)::before, :where(.sks) :where(*)::after { box-sizing: border-box; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.sks) :where(svg, canvas) { display: revert; vertical-align: revert; max-width: revert; height: revert; }

.sks { box-sizing: border-box; position: relative; width: 100%; display: flex; justify-content: center; background: var(--sks-page); color: #161616; -webkit-font-smoothing: antialiased; }
.sks.sks-bd { padding: 56px 16px; min-height: 100vh; align-items: center; }   /* the white page fills the whole preview */
.sks svg { display: block; }
.sks .sks-in { width: min(var(--sks-w), 100%); }
.sks .sks-ph { position: relative; width: 100%; aspect-ratio: var(--sks-ratio); border-radius: var(--sks-r); overflow: hidden; background: #e9ece6; touch-action: none; cursor: ew-resize; user-select: none; outline: none; }
.sks .sks-ph::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(22,22,22,.08); pointer-events: none; }
.sks .sks-ph:focus-visible::after { box-shadow: inset 0 0 0 2px #2f5cff; }
.sks .sks-ph canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.sks .sks-knob { position: absolute; top: 50%; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; background: #fff; border: 1px solid rgba(22,22,22,.1); display: grid; place-items: center; pointer-events: none; transition: transform .15s; }
.sks .sks-ph.drag .sks-knob { transform: scale(.92); }
.sks .sks-legend { display: flex; justify-content: space-between; padding: 12px 6px 2px; font-size: 13px; color: #6c6c66; }
.sks .sks-legend span { display: flex; align-items: center; gap: 7px; }
.sks .sks-legend i { width: 6px; height: 6px; border-radius: 50%; background: #b9b9b3; }
.sks .sks-legend .n { color: #161616; } .sks .sks-legend .n i { background: #161616; }
@media (prefers-reduced-motion: reduce) { .sks .sks-knob { transition: none; } }
`;
```
