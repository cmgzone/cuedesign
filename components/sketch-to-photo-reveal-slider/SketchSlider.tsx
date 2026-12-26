"use client";
// Cue: Sketch-To-Photo Reveal Slider, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * SketchSlider — a before/after slider: a black-and-white pencil sketch on one side, the finished picture on the other
 * (React 18/19, no deps).
 *  The sketch is made from the same picture with CSS (grey + a colour-dodge of its blurred negative, on a soft paper
 *  tone), or pass your own `before`. Pictures are real <img> tags, added after mount (Cue's thumbnail capture can only
 *  redraw those, not a canvas). Drag anywhere on the picture, click to jump, or use the arrow keys.
 *  The divider is a clean white line that bends while it moves: it stays fixed at the top and bottom and its middle lags
 *  behind (a soft arc, like a string being pulled), deeper the faster it goes, then springs back straight with a small
 *  wobble. The round handle rides the middle of the arc.
 * Autoplay: the divider glides right, to the middle, left and back, pausing between; any touch or key stops it.
 * What you get: the picture card (600px wide by default, 3:2) with "Sketch" and "New" under it. The white page (at
 *  least the full screen height, the card centred on it) is only the demo backdrop; backdrop={false} = transparent.
 * Kit-ready: "use client", SSR-safe, no viewport units, CSS in this file (scoped under .sks) with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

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
  const [mounted, setMounted] = useState(false);
  const phRef = useRef<HTMLDivElement>(null), newRef = useRef<HTMLImageElement>(null), lineRef = useRef<SVGPathElement>(null), svgRef = useRef<SVGSVGElement>(null), knobRef = useRef<HTMLDivElement>(null);
  const st = useRef({ x: start, shown: start, bow: 0, bowV: 0, raf: 0, auto: false });
  const opt = useRef({ bend, onChange }); opt.current = { bend, onChange };

  // ---- drawing: the finished picture is clipped to the right of the curve, and the white line is an SVG path on it
  const draw = () => {
    const s = st.current, ph = phRef.current, nw = newRef.current, ln = lineRef.current, sv = svgRef.current, knob = knobRef.current; if (!ph) return;
    const W = ph.clientWidth, H = ph.clientHeight, cx = s.shown * W, q = cx + s.bow * 2;
    ph.setAttribute("aria-valuenow", String(Math.round(s.shown * 100)));
    if (knob) knob.style.left = (((cx + s.bow) / W) * 100).toFixed(3) + "%";
    // the curve: x = cx at the top and bottom, cx + bow at the middle (a quadratic through those three points)
    const curve = `M ${cx.toFixed(2)} 0 Q ${q.toFixed(2)} ${(H / 2).toFixed(2)} ${cx.toFixed(2)} ${H}`;
    if (nw) nw.style.clipPath = `path('${curve} L ${W + 2} ${H} L ${W + 2} 0 Z')`;
    if (sv) sv.setAttribute("viewBox", `0 0 ${W} ${H}`);
    if (ln) ln.setAttribute("d", curve);
  };
  // the divider follows smoothly; the bow is a spring pulled toward "behind the movement", so it settles with a wobble
  const tick = () => {
    const s = st.current, prev = s.shown, W = phRef.current?.clientWidth || 600;
    s.shown += (s.x - s.shown) * 0.2;
    const lim = 0.16 * W, want = Math.max(-lim, Math.min(lim, -(s.shown - prev) * W * 2.6 * opt.current.bend));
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

  useEffect(() => {
    setMounted(true);
    if (loadFont && !document.querySelector("link[data-sks-font]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"; l.setAttribute("data-sks-font", ""); document.head.appendChild(l); }
    const ro = new ResizeObserver(() => draw()); if (phRef.current) ro.observe(phRef.current);
    return () => { ro.disconnect(); cancelAnimationFrame(st.current.raf); };
  }, []);
  useEffect(() => { if (mounted) draw(); }, [mounted]);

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
          {mounted && (
            <>
              {/* the sketch: real pictures (so Cue's thumbnail capture can draw them), made a pencil drawing with CSS:
                  grey, then its blurred negative on top with color-dodge, more contrast, and a paper tone multiplied in */}
              <div className="sks-oldw">
                <div className={`sks-old${before ? " own" : ""}`}>
                  {before ? <img src={before} alt="" draggable={false} /> : <><img className="g" src={image} alt="" draggable={false} /><img className="n" src={image} alt="" draggable={false} /></>}
                </div>
                {!before && <i className="sks-paper" style={{ background: paper }} />}
              </div>
              <img ref={newRef} className="sks-new" src={image} alt="" draggable={false} onLoad={draw} />
              <svg ref={svgRef} className="sks-line" preserveAspectRatio="none" aria-hidden="true"><path ref={lineRef} fill="none" stroke={lineColor} strokeWidth="2" /></svg>
            </>
          )}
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
:where(.sks) :where(img, svg) { display: revert; vertical-align: revert; max-width: revert; height: revert; }

.sks { box-sizing: border-box; position: relative; width: 100%; display: flex; justify-content: center; background: var(--sks-page); color: #161616; -webkit-font-smoothing: antialiased; }
.sks.sks-bd { padding: 56px 16px; min-height: 100vh; align-items: center; }   /* the white page fills the whole preview */
.sks svg { display: block; }
.sks .sks-in { width: min(var(--sks-w), 100%); }
.sks .sks-ph { position: relative; width: 100%; aspect-ratio: var(--sks-ratio); border-radius: var(--sks-r); overflow: hidden; background: #e9ece6; touch-action: none; cursor: ew-resize; user-select: none; outline: none; }
.sks .sks-ph::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(22,22,22,.08); pointer-events: none; }
.sks .sks-ph:focus-visible::after { box-shadow: inset 0 0 0 2px #2f5cff; }
.sks .sks-ph img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; display: block; user-select: none; -webkit-user-drag: none; pointer-events: none; }
.sks .sks-oldw { position: absolute; inset: 0; isolation: isolate; }
.sks .sks-old { position: absolute; inset: 0; isolation: isolate; background: #fff; filter: contrast(1.5) brightness(1.02); }
.sks .sks-old.own { filter: none; }
.sks .sks-old .g { filter: grayscale(1) contrast(1.1); }
.sks .sks-old .n { filter: grayscale(1) invert(1) blur(3px); mix-blend-mode: color-dodge; }
.sks .sks-paper { position: absolute; inset: 0; mix-blend-mode: multiply; pointer-events: none; }
.sks .sks-new { will-change: clip-path; }
.sks .sks-line { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.sks .sks-knob { position: absolute; top: 50%; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; background: #fff; border: 1px solid rgba(22,22,22,.1); display: grid; place-items: center; pointer-events: none; transition: transform .15s; }
.sks .sks-ph.drag .sks-knob { transform: scale(.92); }
.sks .sks-legend { display: flex; justify-content: space-between; padding: 12px 6px 2px; font-size: 13px; color: #6c6c66; }
.sks .sks-legend span { display: flex; align-items: center; gap: 7px; }
.sks .sks-legend i { width: 6px; height: 6px; border-radius: 50%; background: #b9b9b3; }
.sks .sks-legend .n { color: #161616; } .sks .sks-legend .n i { background: #161616; }
@media (prefers-reduced-motion: reduce) { .sks .sks-knob { transition: none; } }
`;
