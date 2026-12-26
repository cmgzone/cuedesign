"use client";
// Cue: Chained Spring Arc Carousel, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * ArcCarousel — a fanned wheel of photo cards on a grey arch, with chained spring physics (React 18/19, no deps).
 *  The cards fan out from the bottom on arrival. Move through them by clicking a card (it swings to the top),
 *  dragging or swiping sideways, the ‹ › buttons, the arrow keys, or the wheel / trackpad over the carousel. The
 *  cards follow one another on chained springs, so the wheel trails and settles. The number and the name of the
 *  card on top sit above the wheel. Hovering a card lifts it.
 * What you get: the carousel, filling the box you give it (height prop, 100vh by default). The grey page in the
 *  preview is only the demo backdrop: pass backdrop={false} and only the wheel and its arch are drawn, on your page.
 * autoplay: Cue's blue pointer clicks the next card along, then back the other way, on a loop (it pauses while you
 *  use it and plays again when the pointer leaves). All the physics runs in one requestAnimationFrame loop on refs,
 *  with no React render per frame. Kit-ready: the CSS lives in this file (scoped under .acx) and starts with a
 *  kit-shield.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type ArcCarouselProps = {
  images?: string[];
  labels?: string[];
  initialIndex?: number;          // the card on top at the start (4)
  gapAngle?: number;              // degrees between cards (16)
  stiffness?: number;             // spring pull, 0–1 (0.2)
  damping?: number;               // velocity kept each frame, 0–1 (0.4)
  radius?: number;                // the wheel's radius in px (800; 560 under 900px wide)
  height?: number | string;       // the carousel's height ("100vh")
  arch?: string;                  // the arch's colour (#d4d4d4)
  showControls?: boolean;         // the ‹ › buttons (true)
  wheel?: boolean;                // the wheel / trackpad moves it while over it (true)
  onChange?: (index: number) => void;          // the card on top changed
  onSelect?: (index: number) => void;          // the card on top was clicked
  theme?: "light" | "dark";
  backdrop?: boolean;             // the grey demo page round it (true); false = only the carousel, on your page
  background?: string;
  autoplay?: boolean;             // the blue pointer tours it (false)
  className?: string;
  style?: CSSProperties;
};

const DEFAULT_IMAGES = [
  "https://i.pinimg.com/736x/aa/07/71/aa0771966b0d5b5060bf2c658c04b189.jpg",
  "https://i.pinimg.com/736x/d6/d3/c9/d6d3c9cdf076cbfe41366bc5ee34f1ec.jpg",
  "https://i.pinimg.com/736x/cd/31/03/cd31039a8e616b2cd2dae9bda9be4160.jpg",
  "https://i.pinimg.com/736x/06/33/8c/06338cdd05ce56b4963126ef315542c0.jpg",
  "https://i.pinimg.com/736x/2f/0a/2d/2f0a2d773f714c183741931a3830f826.jpg",
  "https://i.pinimg.com/1200x/37/e9/12/37e9126981c7ced8e86baa206673c6c8.jpg",
  "https://i.pinimg.com/736x/d6/d3/c9/d6d3c9cdf076cbfe41366bc5ee34f1ec.jpg",
  "https://i.pinimg.com/736x/cd/31/03/cd31039a8e616b2cd2dae9bda9be4160.jpg",
  "https://i.pinimg.com/736x/06/33/8c/06338cdd05ce56b4963126ef315542c0.jpg",
  "https://i.pinimg.com/736x/2f/0a/2d/2f0a2d773f714c183741931a3830f826.jpg",
];
const DEFAULT_LABELS = ["Portrait", "Street", "Urban", "Fashion", "Vintage", "Nature", "Minimal", "Classic", "Modern", "Edgy"];

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.acx) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.acx) :where(*), :where(.acx) :where(*)::before, :where(.acx) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; }
:where(.acx) :where(img, svg) { display: revert; vertical-align: revert; }
:where(.acx) :where(button) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; appearance: revert; }
.acx { --ink: #111; --sub: #777; --btn: rgba(255,255,255,.7); --btnEdge: rgba(0,0,0,.08);
  position: relative; width: 100%; overflow: hidden; font-family: Inter, ui-sans-serif, system-ui, sans-serif; -webkit-font-smoothing: antialiased; touch-action: pan-y; user-select: none; -webkit-user-select: none; outline: none; }
.acx.dark { --ink: #f2f2f3; --sub: #8e8e93; --btn: rgba(30,30,32,.7); --btnEdge: rgba(255,255,255,.1); }
.acx *, .acx *::before, .acx *::after { box-sizing: border-box; }
.acx.drag { cursor: grabbing; }
.acx-label { position: absolute; top: 12%; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 8px; z-index: 20; text-align: center; transition: opacity .8s ease; pointer-events: none; }
.acx-num { font-size: 56px; font-weight: 300; color: var(--ink); letter-spacing: -2px; line-height: 1; font-variant-numeric: tabular-nums; }
.acx-name { font-size: 13px; font-weight: 600; color: var(--sub); text-transform: uppercase; letter-spacing: 5px; }
.acx-ctrl { display: flex; align-items: center; gap: 10px; margin-top: 6px; pointer-events: auto; }
.acx-ctrl button { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--btnEdge); background: var(--btn); color: var(--ink); display: grid; place-items: center; cursor: pointer; padding: 0; margin: 0; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); transition: transform .15s, opacity .2s; }
.acx-ctrl button:active { transform: scale(.92); }
.acx-ctrl button:disabled { opacity: .35; cursor: default; }
.acx-ctrl span { font-size: 12px; color: var(--sub); font-variant-numeric: tabular-nums; min-width: 44px; }
.acx-arch { position: absolute; left: 50%; border-radius: 50% 50% 0 0; z-index: 1; transform: translateX(-50%); }
.acx-pivot { position: absolute; left: 50%; width: 0; height: 0; z-index: 5; transform: translateY(100vh); opacity: 0; animation: acxArrive 1.2s cubic-bezier(.16,1,.3,1) forwards; }
@keyframes acxArrive { to { transform: translateY(0); opacity: 1; } }
.acx-card { position: absolute; will-change: transform; cursor: pointer; }
.acx-inner { position: absolute; inset: 0; border-radius: 6px; box-shadow: 0 10px 30px rgba(0,0,0,.1); background: #fff center / cover no-repeat; transition: transform .4s ease, box-shadow .4s ease; }
.acx-card:hover .acx-inner { transform: translateY(-40px); box-shadow: 0 20px 50px rgba(0,0,0,.25); }
.acx.drag .acx-card:hover .acx-inner { transform: none; }
.acx :focus-visible { outline: 1.5px solid #3b6cf6; outline-offset: 2px; }
.acx-cur { position: absolute; left: 0; top: 0; z-index: 90; pointer-events: none; transition: opacity .25s; will-change: transform; }
.acx-cur svg { display: block; transition: transform .12s; transform-origin: 4px 3px; }
.acx-cur.down svg { transform: scale(.84); }
.acx-ring { position: absolute; z-index: 89; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; border: 2px solid #3b6cf6; pointer-events: none; animation: acxRing .5s ease-out forwards; }
@keyframes acxRing { from { opacity: .8; transform: scale(.3); } to { opacity: 0; transform: scale(1.4); } }
@media (prefers-reduced-motion: reduce) { .acx-pivot { animation: none !important; opacity: 1 !important; transform: none !important; } .acx-inner { transition: none !important; } }
`;

export default function ArcCarousel({
  images = DEFAULT_IMAGES, labels = DEFAULT_LABELS, initialIndex = 4, gapAngle = 16, stiffness = 0.2, damping = 0.4,
  radius, height = "100vh", arch = "#d4d4d4", showControls = true, wheel = true, onChange, onSelect,
  theme = "light", backdrop = true, background, autoplay = false, className, style,
}: ArcCarouselProps) {
  const n = images.length;
  const clamp = (i: number) => Math.max(0, Math.min(n - 1, i));
  const start = clamp(initialIndex);
  const [focused, setFocused] = useState(start);
  const [labelOn, setLabelOn] = useState(false);
  const [small, setSmall] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef<Array<HTMLDivElement | null>>([]);
  const st = useRef({ active: start, cards: images.map(() => ({ angle: 0, v: 0 })), intro: true, fanning: false, wheelLock: 0 });
  const cb = useRef({ onChange, onSelect }); cb.current = { onChange, onSelect };

  const R = radius ?? (small ? 560 : 800);
  const W = small ? 160 : 220, H = small ? 240 : 340;

  // the card on top, from anywhere: a click, a drag, a key, the buttons, the wheel, the tour
  const go = (i: number) => { const s = st.current; if (s.intro) { s.intro = false; setLabelOn(true); } s.active = clamp(i); };

  // narrow boxes get the smaller wheel
  useEffect(() => {
    const el = rootRef.current; if (!el) return;
    const fit = () => setSmall(el.clientWidth < 900);
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the physics: one rAF loop, transforms written straight to the cards
  useEffect(() => {
    const s = st.current;
    if (s.cards.length !== n) s.cards = images.map(() => ({ angle: 0, v: 0 }));
    cardEls.current.forEach((el, i) => { if (el) el.style.zIndex = String(n - Math.abs(i - s.active)); });
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let fanT: ReturnType<typeof setTimeout> | undefined;
    if (reduced) { s.cards.forEach((c, i) => { c.angle = (i - s.active) * gapAngle; c.v = 0; }); s.intro = false; setLabelOn(true); }
    else if (s.intro) fanT = setTimeout(() => { s.fanning = true; }, 1000);
    let raf = 0, last = -1;
    const step = () => {
      if (s.intro) {
        if (s.fanning) {
          let settled = true;
          s.cards.forEach((c, i) => { const t = (i - s.active) * gapAngle; c.v = (c.v + (t - c.angle) * 0.01) * 0.88; c.angle += c.v; if (Math.abs(t - c.angle) > 0.5 || Math.abs(c.v) > 0.5) settled = false; });
          if (settled) { s.intro = false; setLabelOn(true); }
        }
      } else {
        // chained springs: the last card leads, every other one follows the card after it
        const lead = s.cards[n - 1];
        lead.v = (lead.v + ((n - 1 - s.active) * gapAngle - lead.angle) * stiffness) * damping; lead.angle += lead.v;
        for (let i = n - 2; i >= 0; i--) { const c = s.cards[i], t = s.cards[i + 1].angle - gapAngle; c.v = (c.v + (t - c.angle) * stiffness) * damping; c.angle += c.v; }
      }
      let best = 0, min = Infinity;
      s.cards.forEach((c, i) => {
        const el = cardEls.current[i];
        if (el) { el.style.transform = `rotate(${c.angle}deg) translateY(-${R}px)`; el.style.zIndex = String(n - Math.abs(i - s.active)); }
        if (Math.abs(c.angle) < min) { min = Math.abs(c.angle); best = i; }
      });
      if (!s.intro && best !== last) { last = best; setFocused(best); cb.current.onChange?.(best); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); clearTimeout(fanT); };
  }, [n, gapAngle, stiffness, damping, R]); // eslint-disable-line react-hooks/exhaustive-deps

  // the wheel / trackpad, over the carousel only: one card a step (down or right = forward)
  useEffect(() => {
    const el = rootRef.current; if (!el || !wheel) return;
    const on = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 15) return;
      e.preventDefault();
      const s = st.current, now = performance.now();
      if (now < s.wheelLock) return;
      s.wheelLock = now + 380;
      go(s.active + (d > 0 ? 1 : -1));
    };
    el.addEventListener("wheel", on, { passive: false });
    return () => el.removeEventListener("wheel", on);
  }, [wheel, n]); // eslint-disable-line react-hooks/exhaustive-deps

  // drag or swipe sideways: one card per ~70px; a press without a drag is a click
  const drag = useRef<{ x: number; base: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const down = (e: React.PointerEvent) => { if ((e.target as Element).closest("button")) return; drag.current = { x: e.clientX, base: st.current.active, moved: false }; };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 8) { d.moved = true; setDragging(true); try { rootRef.current?.setPointerCapture(e.pointerId); } catch { /* fine */ } }
    if (d.moved) go(d.base - Math.round(dx / 70));
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null; setDragging(false);
    if (!d || d.moved) return;
    const card = (document.elementFromPoint(e.clientX, e.clientY) as Element | null)?.closest<HTMLElement>(".acx-card");
    if (!card) return;
    const i = Number(card.dataset.i);
    if (i === st.current.active && !st.current.intro) cb.current.onSelect?.(i); else go(i);
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(st.current.active + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(st.current.active - 1); }
    if (e.key === "Home") { e.preventDefault(); go(0); }
    if (e.key === "End") { e.preventDefault(); go(n - 1); }
    if (e.key === "Enter") cb.current.onSelect?.(st.current.active);
  };

  // ---------------- autoplay: the blue pointer clicks its way along ----------------
  const curRef = useRef<HTMLDivElement>(null);
  const [rings, setRings] = useState<{ id: number; x: number; y: number }[]>([]);
  const [touring, setTouring] = useState(false);
  const [tourKey, setTourKey] = useState(0);
  useEffect(() => {
    if (!autoplay) return;
    let alive = true, cx = 0, cy = 0;
    const root = rootRef.current!, cur = curRef.current!;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    let resumeT: ReturnType<typeof setTimeout> | undefined;
    const again = (ms: number) => { clearTimeout(resumeT); resumeT = setTimeout(() => setTourKey((k) => k + 1), ms); };
    const stop = (e: Event) => { if (!e.isTrusted) return; if (alive) { alive = false; setTouring(false); } again(8000); };
    const leave = (e: PointerEvent) => { if (!alive && e.pointerType === "mouse") again(700); };
    root.addEventListener("pointerdown", stop, true); root.addEventListener("keydown", stop, true); root.addEventListener("pointerleave", leave);
    const place = () => { cur.style.transform = `translate(${cx - 4}px, ${cy - 3}px)`; };
    const glide = (x: number, y: number, ms = 600) => new Promise<void>((res) => {
      const sx = cx, sy = cy, t0 = performance.now();
      const f = (t: number) => { if (!alive) return res(); const p = Math.min(1, (t - t0) / ms), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; cx = sx + (x - sx) * e; cy = sy + (y - sy) * e; place(); p < 1 ? requestAnimationFrame(f) : res(); };
      requestAnimationFrame(f);
    });
    const press = async () => { cur.classList.add("down"); setRings((r) => [...r.slice(-3), { id: Math.random(), x: cx, y: cy }]); await wait(120); cur.classList.remove("down"); await wait(60); };
    // the visible part of a card (its top half, above the arch)
    const spot = (i: number) => { const el = cardEls.current[i]; if (!el) return null; const r = el.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: Math.max(40, r.top - o.top + Math.min(r.height * .3, 90)) }; };
    const run = async () => {
      while (st.current.intro && alive) await wait(200);
      setTouring(true);
      const o = root.getBoundingClientRect(); cx = o.width * .5 + 160; cy = o.height * .62; place();
      let dir = 1;
      while (alive) {
        await wait(900);
        const nxt = st.current.active + dir;
        if (nxt < 0 || nxt > n - 1) { dir = -dir; continue; }
        const p = spot(nxt); if (!p) return;
        await glide(p.x, p.y, 650); if (!alive) return;
        await press(); go(nxt); await wait(1300);
        if (st.current.active === (dir > 0 ? Math.min(n - 1, start + 3) : Math.max(0, start - 3))) dir = -dir;
      }
    };
    run();
    return () => { alive = false; clearTimeout(resumeT); setTouring(false); root.removeEventListener("pointerdown", stop, true); root.removeEventListener("keydown", stop, true); root.removeEventListener("pointerleave", leave); };
  }, [autoplay, tourKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const dark = theme === "dark";
  return (
    <div ref={rootRef} className={`acx${dark ? " dark" : ""}${dragging ? " drag" : ""}${className ? ` ${className}` : ""}`}
      style={{ height, ...(backdrop ? { background: background ?? (dark ? "#0b0b0c" : "#f0f0ee") } : {}), ...style }}
      tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Photo carousel"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; setDragging(false); }} onKeyDown={key}>
      <style>{CSS}</style>
      <div className="acx-label" style={{ opacity: labelOn ? 1 : 0 }} aria-live="polite">
        <div className="acx-num">{String(focused + 1).padStart(2, "0")}</div>
        <div className="acx-name">{labels[focused] ?? ""}</div>
        {showControls && (
          <div className="acx-ctrl">
            <button type="button" aria-label="Previous" disabled={focused <= 0} onClick={() => go(st.current.active - 1)}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 3L4.5 7l4 4" /></svg>
            </button>
            <span>{focused + 1} / {n}</span>
            <button type="button" aria-label="Next" disabled={focused >= n - 1} onClick={() => go(st.current.active + 1)}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 3l4 4-4 4" /></svg>
            </button>
          </div>
        )}
      </div>
      <div className="acx-arch" style={{ background: arch, width: R * 2, height: R, bottom: -R * .75 }} />
      <div className="acx-pivot" style={{ bottom: -R * .75 }}>
        {images.map((src, i) => (
          <div key={i} data-i={i} className="acx-card" ref={(el) => { cardEls.current[i] = el; }}
            style={{ width: W, height: H, left: -W / 2, bottom: -H / 2 }} aria-label={labels[i] ?? `Card ${i + 1}`}>
            <div className="acx-inner" style={{ backgroundImage: `url("${src}")` }} />
          </div>
        ))}
      </div>
      {autoplay && (
        <>
          <div ref={curRef} className="acx-cur" style={{ opacity: touring ? 1 : 0 }} aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 29.5 29.5"><path d="M4.6 3.1c-.6-.3-1.3.3-1 1l6 16.4c.3.7 1.3.7 1.5 0l2.2-6.2c.1-.3.4-.6.7-.7l6.2-2.2c.7-.2.7-1.2 0-1.5z" fill="#3b6cf6" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          </div>
          {rings.map((g) => <span key={g.id} className="acx-ring" style={{ left: g.x, top: g.y }} onAnimationEnd={() => setRings((r) => r.filter((x) => x.id !== g.id))} aria-hidden="true" />)}
        </>
      )}
    </div>
  );
}
