# Prompt: "Mouse-Trail Image Bounce", photos pop out under the pointer, bounce on the floor and drop away

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `ImageBounce.tsx`, **exactly** as specified below. No dependencies (React 18/19, no GSAP: it uses the Web Animations API). Don't restyle or "improve" anything. The complete file is in the last section. **Use it as is.**

## Read this first

- **The photos and the two text lines are demo content.** Ask the user for their images and words and pass `images`, `line1`, `line2`.
- **In the user's app, always pass `backdrop={false}`.** It becomes a full-height section of the page (`height`, `100dvh` by default) and the demo pointer is off. With the backdrop (default) it plays in a rounded screen on a grey demo page. That grey page is ONLY the demo backdrop.
- `onSpawn(src, index)` fires each time a real pointer throws a photo.

## What it is

- **A dark stage** with two centred lines (white, then grey, 500 weight, -0.03em, up to 60px).
- **Move the pointer:** every `spacing` of the stage width (1/8; touch 1/6) a square photo (15% of the width; 35% on phones, corner 4%) pops out under it. It does an elastic scale-in from 1.3 with a small random tilt, flies in the direction you moved (fast moves throw it further), falls to the floor, bounces once, tilts and drops out. All of this takes 0.7s, and the photo is removed when it is done.
- Photos fly over the text. No spawns in the bottom quarter, so none get stuck at the edge.
- **Demo pointer** (only with the backdrop): it draws a figure-eight across the stage by itself. It stops on the first touch, starts again after `autoplayIdle` ms, and never calls `onSpawn`.

## Props

| prop | default | what it does |
|---|---|---|
| `images` | 6 demo photos | photo URLs, used in order and cycled |
| `line1`, `line2` | demo text | the two centre lines |
| `size` | `0.15` (`0.35` on phones) | photo size, share of stage width |
| `spacing` | `1/8` (`1/6` touch) | pointer travel between photos |
| `radius` | `"4%"` | photo corner |
| `colors` | `#0a0a0a`, white, `#999` | `{ bg, text, muted }` |
| `height` | `"100dvh"` | section height without backdrop |
| `onSpawn` | | `(src, index) => void` |
| `backdrop` | `true` | the grey demo page + rounded screen. Pass `false` in your app |
| `frameColor`, `screenRadius` | `#f3f3f1`, `14` | the demo page and screen corner |
| `autoplay`, `autoplayIdle` | on with backdrop, `6000` | the demo pointer |
| `className`, `style` | | on the outer element |

## The code

```tsx
"use client";
/**
 * ImageBounce (Mouse-Trail Image Bounce): move the pointer and photos pop out under it, bounce on the floor, tilt and
 * drop away (React 18/19 + TypeScript, no dependencies; Web Animations API).
 *  - A photo spawns each time the pointer has travelled `spacing` of the stage width (touch drags spawn less often).
 *  - Each one pops in with an elastic scale and a small random tilt, flies in the direction you moved, falls to the
 *    floor, bounces once, tilts and drops out of the stage. Fast moves throw them further.
 *  - Two lines of text sit in the middle ("Move your mouse to make / images fall and bounce"), photos fly over them.
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page, and a demo pointer
 * draws a path by itself until you touch it. In your app pass backdrop={false}: it becomes a full-height section
 * (`height`, 100dvh by default) of your page.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .mib with a small kit-shield block.
 */
import { useEffect, useRef, type CSSProperties } from "react";

export type ImageBounceProps = {
  images?: string[];                     // photos, used in order and cycled
  line1?: string;                        // first text line (white)
  line2?: string;                        // second text line (grey)
  size?: number;                         // photo size as a share of the stage width (0.15; 0.35 on phones)
  spacing?: number;                      // pointer travel between photos, share of stage width (1/8; touch 1/6)
  radius?: string;                       // photo corner ("4%")
  colors?: Partial<{ bg: string; text: string; muted: string }>;
  height?: string;                       // section height without backdrop ("100dvh")
  onSpawn?: (src: string, index: number) => void; // a photo popped out (real pointer only)
  backdrop?: boolean;                    // the grey demo page + rounded screen (true). Pass false in your app.
  frameColor?: string;                   // grey of the demo page (#f3f3f1)
  screenRadius?: number;                 // corner of the demo screen (14)
  autoplay?: boolean;                    // demo pointer (default: on with the backdrop)
  autoplayIdle?: number;                 // ms after the last touch before it starts again (6000)
  className?: string;
  style?: CSSProperties;
};

const DEMO = [
  "https://i.pinimg.com/1200x/15/95/71/159571380542d3dbe3673b28a8c6362d.jpg",
  "https://i.pinimg.com/736x/c9/32/c8/c932c843b28e2f41fbf5781ba712e916.jpg",
  "https://i.pinimg.com/1200x/d3/3e/6e/d33e6e52b012123400520837b38ea888.jpg",
  "https://i.pinimg.com/736x/05/3b/ea/053beadbd69b6577342b4cd87865627f.jpg",
  "https://i.pinimg.com/736x/80/1d/e8/801de85e8d59ca7a6a55836d0feabe04.jpg",
  "https://i.pinimg.com/736x/7c/47/bb/7c47bb90f6f9491c2a57033616bf5640.jpg",
];
const R = () => Math.random() - 0.5;

export default function ImageBounce({
  images = DEMO,
  line1 = "Move your mouse to make",
  line2 = "images fall and bounce",
  size,
  spacing,
  radius = "4%",
  colors,
  height = "100dvh",
  onSpawn,
  backdrop = true,
  frameColor = "#f3f3f1",
  screenRadius = 14,
  autoplay,
  autoplayIdle = 6000,
  className,
  style,
}: ImageBounceProps) {
  const C = { bg: "#0a0a0a", text: "#ffffff", muted: "#999999", ...colors };
  const stageRef = useRef<HTMLDivElement>(null);
  const opts = useRef({ images, size, spacing, radius, onSpawn }); opts.current = { images, size, spacing, radius, onSpawn };
  const touring = useRef(false);

  useEffect(() => {
    const stage = stageRef.current; if (!stage || typeof window === "undefined") return;
    // preload
    opts.current.images.forEach((s) => { const i = new Image(); i.src = s; });
    let incr = 0, ox = 0, oy = 0, first = true, idx = 0;
    const coarse = window.matchMedia?.("(hover: none)").matches;

    const spawn = (x: number, y: number, dx: number, dy: number) => {
      const o = opts.current, W = stage.clientWidth, H = stage.clientHeight;
      const s = Math.round(W * (o.size ?? (W < 640 ? 0.35 : 0.15)));
      if (y > H - Math.min(200, H * 0.25) || !o.images.length) return;
      const src = o.images[idx % o.images.length];
      const box = document.createElement("div"); box.className = "mib-fly";
      box.style.width = box.style.height = s + "px";
      const img = document.createElement("img"); img.src = src; img.alt = ""; img.draggable = false; img.style.borderRadius = o.radius;
      box.appendChild(img); stage.appendChild(box);
      const jx = -50 + R() * 80, jy = -50 + R() * 10, r0 = R() * 20, r1 = R() * 40;
      const floor = H - y;                                   // distance to the floor
      const x1 = x + dx * 2, x2 = x1 + dx * 1.6;
      const T = (tx: number, ty: number, yp: number, xp = jx) => `translate(${tx}px, ${ty}px) translate(${xp}%, ${yp}%)`;
      // path: pop + fly + fall to the floor (0.4s, back.in), then drift + tilt + drop off (0.3s)
      const move = box.animate([
        { transform: T(x, y, jy), easing: "cubic-bezier(.6,-.28,.74,.05)" },
        { transform: T(x1, y + floor, -95), offset: 0.57, easing: "cubic-bezier(.6,-.5,.74,.05)" },
        { transform: T(x2, y + floor, 150), offset: 1 },
      ], { duration: 700, fill: "forwards" });
      img.animate([
        { transform: `scale(1.3) rotate(${r0}deg)` },
        { transform: `scale(.94) rotate(${r0 * .6}deg)`, offset: 0.14 },
        { transform: `scale(1.04) rotate(${r0 * .3}deg)`, offset: 0.26 },
        { transform: `scale(.98) rotate(${r0 * .15}deg)`, offset: 0.38 },
        { transform: `scale(.9) rotate(0deg)`, offset: 0.57 },
        { transform: `scale(.9) rotate(${r1}deg)`, offset: 1 },
      ], { duration: 700, fill: "forwards", easing: "linear" });
      move.onfinish = () => box.remove();
      if (!touring.current) o.onSpawn?.(src, idx % o.images.length);
      idx++;
    };
    const apply = (cx: number, cy: number) => {
      const r = stage.getBoundingClientRect();
      const x = Math.min(r.width, Math.max(0, cx - r.left)), y = Math.min(r.height, Math.max(0, cy - r.top));
      if (first) { first = false; ox = x; oy = y; return; }
      incr += Math.abs(x - ox) + Math.abs(y - oy);
      const gap = r.width * (opts.current.spacing ?? (coarse ? 1 / 6 : 1 / 8));
      if (incr > gap) { incr = 0; spawn(x, y, x - ox, y - oy); }
      ox = x; oy = y;
    };
    const onMove = (e: PointerEvent) => { if (e.isTrusted || touring.current) apply(e.clientX, e.clientY); };
    const onLeave = () => { first = true; };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    (stage as any).__mibApply = (x: number, y: number) => apply(x, y);
    (stage as any).__mibReset = () => { first = true; incr = 0; };
    return () => { stage.removeEventListener("pointermove", onMove); stage.removeEventListener("pointerleave", onLeave); stage.querySelectorAll(".mib-fly").forEach((n) => n.remove()); };
  }, []);

  // demo pointer: a looping figure-eight path drawn across the stage; the first real touch stops it
  const play = (autoplay ?? backdrop);
  useEffect(() => {
    const stage = stageRef.current;
    if (!play || !stage || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, idle = 0, t0 = 0, running = false;
    const step = (now: number) => {
      if (!running) return;
      const r = stage.getBoundingClientRect(), t = (now - t0) / 1000;
      const x = r.left + r.width * (0.5 + 0.38 * Math.sin(t * 0.9)), y = r.top + r.height * (0.38 + 0.2 * Math.sin(t * 1.8));
      (stage as any).__mibApply?.(x, y);
      raf = requestAnimationFrame(step);
    };
    const start = () => { running = true; touring.current = true; (stage as any).__mibReset?.(); t0 = performance.now(); raf = requestAnimationFrame(step); };
    const stop = (e: Event) => { if (!e.isTrusted) return; running = false; touring.current = false; cancelAnimationFrame(raf); (stage as any).__mibReset?.(); clearTimeout(idle); idle = window.setTimeout(start, autoplayIdle); };
    const first = window.setTimeout(start, 1500);
    const evs = ["pointerdown", "pointermove", "touchstart", "wheel"] as const;
    evs.forEach((ev) => stage.addEventListener(ev, stop, { passive: true }));
    return () => { running = false; touring.current = false; cancelAnimationFrame(raf); clearTimeout(idle); clearTimeout(first); evs.forEach((ev) => stage.removeEventListener(ev, stop)); };
  }, [play, autoplayIdle]);

  const vars = { "--bg": C.bg, "--txt": C.text, "--mut": C.muted } as CSSProperties;
  const inner = (
    <div ref={stageRef} className="mib-stage" style={backdrop ? undefined : { height }}>
      <p className="mib-text"><span>{line1}</span><span>{line2}</span></p>
    </div>
  );
  return (
    <div className={"mib" + (backdrop ? " mib-demo" : "") + (className ? " " + className : "")} style={{ ...vars, ...(backdrop ? { background: frameColor } : null), ...style }}>
      {backdrop ? <div className="mib-screen" style={{ borderRadius: screenRadius }}>{inner}</div> : inner}
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.mib) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.mib) :where(*), :where(.mib) :where(*)::before, :where(.mib) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.mib) :where(img) { display: block; max-width: none; }

.mib { box-sizing: border-box; position: relative; width: 100%; font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
.mib.mib-demo { min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.mib .mib-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16 / 10; max-height: calc(100dvh - 160px); overflow: hidden; background: var(--bg); box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); isolation: isolate; }
@media (max-width: 640px) { .mib.mib-demo { padding: 16px; } .mib .mib-screen { width: 100%; aspect-ratio: 9 / 16; max-height: calc(100dvh - 32px); } }
.mib .mib-stage { position: relative; width: 100%; overflow: hidden; background: var(--bg); cursor: crosshair; touch-action: pan-y; user-select: none; -webkit-user-select: none; container-type: inline-size; }
.mib.mib-demo .mib-stage { height: 100%; }
.mib .mib-text { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 1; display: flex; flex-direction: column; align-items: center; text-align: center; pointer-events: none;
  font-size: min(60px, 5.6cqw); font-weight: 500; letter-spacing: -.03em; line-height: 1.15; color: var(--txt); }
.mib .mib-text span { display: block; width: max-content; }
.mib .mib-text span:last-child { color: var(--mut); }
@media (max-width: 640px) { .mib .mib-text { font-size: 7.4cqw; } }
.mib .mib-fly { position: absolute; left: 0; top: 0; z-index: 5; pointer-events: none; will-change: transform; }
.mib .mib-fly img { width: 100%; height: 100%; object-fit: cover; }
`;
```
