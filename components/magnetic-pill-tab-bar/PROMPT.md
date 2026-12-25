# Prompt: "MagneticTabs", a tab bar where a soft pill glides magnetically to the hovered item, with a soft click sound

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `MagneticTabs.tsx`, **exactly** as specified below. The complete file is in the last section: **use it as is**. Don't round, restyle or "improve" anything; only pass your own props.

> **What the user gets:** a nav / tab bar. A soft grey pill glides to the item under the pointer, stretches a little on the way (its two edges move on separate springs), leans 3px toward the pointer like a magnet, and plays a short soft "thock" on each new item. A thin underline marks the active item; a small speaker button at the end turns the sound on or off.
> - With `backdrop` (default) it also draws a white demo page around the bar, and `autoplay` moves an invisible pointer across the items. **Both are only the demo.**
> - In your app: `<MagneticTabs backdrop={false} autoplay={false} items={[...]} value={…} onChange={…} />`. The items "Overview, Guides, API, Changelog" are sample data: pass your own.

## Behaviour
- **Hover** an item: the pill springs to it (leading edge fast, trailing edge a beat later), the label turns dark, one thock plays. Inside the item the pill leans up to `magnet` px toward the pointer.
- **Leave** the bar: the pill fades out where it is. **Re-enter**: it grows in on the entered item (no slide from far away).
- **Click**: the item becomes active, the underline slides under it (0.35 s), `onChange(id, item)` fires. Items with `href` render as real links.
- **Keyboard**: Tab focuses an item (the pill and the sound follow focus); ← → Home End move between items; Enter / Space selects.
- **Sound**: made in the browser with the Web Audio API, no file: a 40 ms triangle wave dropping from `pitch × 1.6` to `pitch` (160 Hz) plus 8 ms of band-passed noise at 2.4 kHz. **Browsers only allow sound after the visitor has clicked or pressed a key on the page** (a hover is not enough), so the speaker button shows muted until then and its first click turns the sound on with one confirming thock. Any other click or key press on the page unlocks it too.
- **Reduced motion**: the pill jumps instead of springing; the underline doesn't animate.

## Exact measurements
| part | value |
|---|---|
| bar | only as wide as its items (`width: max-content; max-width: 100%`), padding 12 0 14, gap 2, scrolls sideways inside itself if it doesn't fit (no scrollbar), 1px bottom hairline `#ebebed` |
| item | height 40, padding 0 16, radius 999, Inter 500 15px, letter-spacing −0.01em, rest `#85858c`, hovered / active `#111113`, colour transition .15 s |
| pill | height 40, radius 999, `#f1f1f2`, drawn from two edge springs: stiffness 620 (leading), trailing = 620 × (1 − `stretch` 0.5), damping 44; fade-in 16/s, grow-in from 0.94 |
| tag ("New") | height 22, padding 0 8, radius 999, `#7d7d84` on white text, Inter 500 12px, 8px after the label |
| underline | 2px, radius 2, `#111113`, at the bar's bottom edge, width = the active item |
| speaker button | 36×36, radius 999, 13px after the last item, a 1px divider 8px before it; icon 16px; muted `#85858c`, on `#111113`; hover fills `#f1f1f2` |
| demo page | white, the bar centred, padding 24 |

## Props
`items` · `value` · `defaultValue` · `onChange` · `onHover` · `sound` · `soundToggle` · `onSoundChange` · `volume` · `pitch` · `magnet` · `stiffness` · `damping` · `stretch` · `underline` · `colors` (page, bar, text, active, pill, underline, line, tag, tagText) · `fontFamily` · `loadFont` · `autoplay` · `autoplayEvery` · `backdrop` · `className` · `style`

## The complete file (`MagneticTabs.tsx`)
```tsx
"use client";
/**
 * MagneticTabs: a nav / tab bar where a soft pill glides to the item under the pointer, stretches a little on the way,
 *  leans a few pixels toward the pointer like a magnet, and plays a short soft "thock" each time it lands on a new item.
 *  React 18/19, no dependencies, Inter 500.
 *  - Hover an item: the pill springs over to it and the label turns dark. Inside the item it leans toward the pointer.
 *  - Leave the bar: the pill fades out where it is. Come back: it grows in on the item you entered.
 *  - Click: that item becomes active and the underline slides under it (onChange). Items with href are real links.
 *  - Keyboard: Tab / ← → move the pill (and the sound) between items; Enter or Space selects.
 *  - The sound is made in the browser (Web Audio), no file. Browsers only allow sound after the visitor has clicked or
 *    pressed a key somewhere on the page (a hover is not enough), so hovers before that first click are silent.
 *    The small speaker button at the end of the bar is that click: it turns the sound on (with one thock to confirm)
 *    or off. soundToggle={false} hides it; sound={false} starts muted.
 * What you get: the bar. backdrop={true} (default) also draws a grey demo page around it and autoplay moves an invisible
 *  pointer across the items; both are only the demo. In your app: <MagneticTabs backdrop={false} autoplay={false} items={…} />.
 * Kit-ready: the CSS lives in this file (scoped under .mgt) and starts with a small kit-shield block.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";

// ---------------------------------------------------------------- types
export type MagneticTab = { id: string; label: string; tag?: string; href?: string };
export type MagneticTabsColors = {
  page: string;      // demo page (backdrop only)
  bar: string;       // the bar's background
  text: string;      // labels at rest
  active: string;    // the label under the pointer, and the active one
  pill: string;      // the hover pill
  underline: string; // the active item's underline
  line: string;      // the bar's bottom hairline
  tag: string;       // the small tag's background
  tagText: string;
};
export type MagneticTabsProps = {
  items?: MagneticTab[];
  value?: string;                       // controlled active id
  defaultValue?: string;                // starting active id (the first item)
  onChange?: (id: string, item: MagneticTab) => void;
  onHover?: (id: string | null) => void; // null when the pointer leaves the bar
  sound?: boolean;                      // the "thock" on each new item (true = starts on)
  soundToggle?: boolean;                // the speaker button at the end of the bar (true)
  onSoundChange?: (on: boolean) => void;
  volume?: number;                      // 0–1 (0.35)
  pitch?: number;                       // Hz of the thock's body (160)
  magnet?: number;                      // how far the pill leans toward the pointer, px (3)
  stiffness?: number;                   // the leading edge's spring (620)
  damping?: number;                     // spring damping (44)
  stretch?: number;                     // 0–0.85: how much later the trailing edge follows, so how far the pill stretches (0.5)
  underline?: boolean;                  // the active underline (true)
  colors?: Partial<MagneticTabsColors>;
  fontFamily?: string;
  loadFont?: boolean;                   // load Inter from Google Fonts (true)
  autoplay?: boolean;                   // demo: an invisible pointer moves across the items; stops on the first real hover (true)
  autoplayEvery?: number;               // ms per item in autoplay (1100)
  backdrop?: boolean;                   // the grey demo page around the bar (true); false = just the bar
  className?: string;
  style?: CSSProperties;
};

const DEFAULT_ITEMS: MagneticTab[] = [
  { id: "overview", label: "Overview" },
  { id: "guides", label: "Guides" },
  { id: "api", label: "API" },
  { id: "changelog", label: "Changelog", tag: "New" },
];
const DEFAULT_COLORS: MagneticTabsColors = {
  page: "#ffffff", bar: "#ffffff", text: "#85858c", active: "#111113", pill: "#f1f1f2",
  underline: "#111113", line: "#ebebed", tag: "#7d7d84", tagText: "#ffffff",
};

// ---------------------------------------------------------------- sound: a short soft "thock" (Web Audio, no file)
let audioCtx: AudioContext | null = null;
function ctx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  return audioCtx;
}
function thock(volume: number, pitch: number) {
  const c = audioCtx;
  if (!c || c.state !== "running") return;          // only after the visitor has interacted (browser rule)
  const t = c.currentTime;
  const out = c.createGain(); out.gain.value = Math.max(0, Math.min(1, volume)); out.connect(c.destination);
  // body: a low triangle that drops in pitch and dies in ~40 ms
  const o = c.createOscillator(); o.type = "triangle";
  o.frequency.setValueAtTime(pitch * 1.6, t); o.frequency.exponentialRampToValueAtTime(pitch, t + 0.018);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.05);
  // tick: a few ms of filtered noise on top, the "click" of a key
  const n = c.createBuffer(1, Math.floor(c.sampleRate * 0.008), c.sampleRate), d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(); s.buffer = n;
  const hp = c.createBiquadFilter(); hp.type = "bandpass"; hp.frequency.value = 2400; hp.Q.value = 0.8;
  const ng = c.createGain(); ng.gain.value = 0.18;
  s.connect(hp).connect(ng).connect(out); s.start(t);
}

// ---------------------------------------------------------------- component
export default function MagneticTabs({
  items = DEFAULT_ITEMS, value, defaultValue, onChange, onHover,
  sound = true, soundToggle = true, onSoundChange, volume = 0.35, pitch = 160, magnet = 3, stiffness = 620, damping = 44, stretch = 0.5,
  underline = true, colors, fontFamily = "Inter, ui-sans-serif, system-ui, sans-serif", loadFont = true,
  autoplay = true, autoplayEvery = 1100, backdrop = true, className, style,
}: MagneticTabsProps) {
  const C = { ...DEFAULT_COLORS, ...colors };
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? inner;
  const [hover, setHover] = useState<string | null>(null);
  const hoverRef = useRef<string | null>(null);   // the sound and onHover fire from here, outside any state updater
  const [demo, setDemo] = useState(autoplay);
  const [soundOn, setSoundOn] = useState(sound);
  const [unlocked, setUnlocked] = useState(false);   // the browser has allowed sound (after a click or key press)
  const audible = soundOn && unlocked;
  const pressAudible = useRef<boolean | null>(null);   // what the button showed when it was pressed (before the page-wide unlock ran)
  useEffect(() => { setSoundOn(sound); }, [sound]);

  const barRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const pillRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const reduced = useRef(false);

  // the pill is drawn from two edges, each on its own spring: the leading edge (the side it travels toward) is quick,
  // the trailing edge follows a beat later, so the pill stretches on the way and settles back to the item's width.
  // No scaling, so the rounded ends never squash. lean = the magnet offset; o / sc = fade and grow-in on appear.
  const S = useRef({ l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, o: 0, to: 0, sc: 1, lean: 0, raf: 0, last: 0 });

  const measure = (id: string | null) => {
    const bar = barRef.current, el = id ? itemRefs.current[id] : null;
    if (!bar || !el) return null;
    const b = bar.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - b.left + bar.scrollLeft, w: r.width };
  };

  const tick = useCallback((now: number) => {
    const s = S.current, dt = Math.min(1 / 30, (now - (s.last || now)) / 1000 || 1 / 60); s.last = now;
    const tl = s.tl + s.lean, tr = s.tr + s.lean;
    if (reduced.current) { s.l = tl; s.r = tr; s.vl = s.vr = 0; }
    else {
      const right = tr - s.r > 0.5 || tl - s.l > 0.5;                       // travelling right: the right edge leads
      const lead = stiffness, trail = stiffness * Math.max(0.15, 1 - stretch);
      const kL = right ? trail : lead, kR = right ? lead : trail;
      const cL = damping * Math.sqrt(kL / stiffness), cR = damping * Math.sqrt(kR / stiffness);
      for (let k = 0; k < 2; k++) {                                         // two sub-steps keep the spring stable at 30 fps
        const h = dt / 2;
        s.vl += (kL * (tl - s.l) - cL * s.vl) * h; s.l += s.vl * h;
        s.vr += (kR * (tr - s.r) - cR * s.vr) * h; s.r += s.vr * h;
      }
    }
    s.o += (s.to - s.o) * Math.min(1, dt * 16);
    s.sc += (1 - s.sc) * Math.min(1, dt * 14);
    const p = pillRef.current;
    if (p) {
      const w = Math.max(0, s.r - s.l);
      p.style.transform = `translate3d(${s.l.toFixed(2)}px,0,0) scale(${s.sc.toFixed(4)})`;
      p.style.width = `${w.toFixed(2)}px`;
      p.style.opacity = s.o.toFixed(3);
    }
    const moving = Math.abs(s.vl) + Math.abs(s.vr) > 0.4 || Math.abs(tl - s.l) + Math.abs(tr - s.r) > 0.3 || Math.abs(s.to - s.o) > 0.004 || 1 - s.sc > 0.001;
    s.raf = moving ? requestAnimationFrame(tick) : 0;
  }, [stiffness, damping, stretch]);
  const kick = () => { if (!S.current.raf) { S.current.last = 0; S.current.raf = requestAnimationFrame(tick); } };

  const goTo = useCallback((id: string | null, from?: "pointer" | "key" | "demo") => {
    const s = S.current;
    if (!id) { s.to = 0; s.lean = 0; kick(); if (hoverRef.current !== null) { hoverRef.current = null; setHover(null); onHover?.(null); } return; }
    const m = measure(id); if (!m) return;
    const first = s.o < 0.05;
    s.tl = m.x; s.tr = m.x + m.w; s.to = 1; s.lean = 0;
    if (first) { s.l = s.tl; s.r = s.tr; s.vl = s.vr = 0; s.sc = 0.94; }   // grow in on the entered item, no slide from afar
    if (hoverRef.current !== id) {
      hoverRef.current = id; setHover(id); onHover?.(id);
      if (soundOn) thock(from === "demo" ? volume * 0.6 : volume, pitch);   // the demo plays softer
    }
    kick();
  }, [soundOn, volume, pitch, onHover]); // eslint-disable-line react-hooks/exhaustive-deps

  // active underline follows the active item
  const placeLine = useCallback(() => {
    const m = measure(active ?? null), l = lineRef.current;
    if (m && l) { l.style.transform = `translate3d(${m.x}px,0,0)`; l.style.width = `${m.w}px`; l.style.opacity = "1"; }
  }, [active]);
  useLayoutEffect(() => { placeLine(); }, [placeLine, items]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    reduced.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const onResize = () => { placeLine(); const h = S.current, id = hoverRef.current; if (id) { const m = measure(id); if (m) { h.tl = h.l = m.x; h.tr = h.r = m.x + m.w; kick(); } } };
    window.addEventListener("resize", onResize);
    // the browser lets sound start only after a click or key press: unlock on the first one, anywhere on the page
    const unlock = () => { const c = ctx(); Promise.resolve(c?.resume?.()).then(() => setUnlocked(c?.state === "running")); };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    if (loadFont && !document.getElementById("mgt-inter")) {
      const l = document.createElement("link"); l.id = "mgt-inter"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l);
    }
    document.fonts?.ready.then(() => placeLine());
    return () => { window.removeEventListener("resize", onResize); window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); cancelAnimationFrame(S.current.raf); S.current.raf = 0; };
  }, [placeLine, loadFont]); // eslint-disable-line react-hooks/exhaustive-deps

  // demo: an invisible pointer moves across the items, pausing on each, and leaves now and then
  useEffect(() => {
    if (!demo || !items.length) return;
    let i = 0, alive = true, t: ReturnType<typeof setTimeout>;
    const order = [...items.map((x) => x.id), null as string | null];
    const step = () => {
      if (!alive) return;
      const id = order[i % order.length]; i++;
      goTo(id, "demo");
      t = setTimeout(step, id ? autoplayEvery : autoplayEvery * 0.8);
    };
    t = setTimeout(step, 500);
    return () => { alive = false; clearTimeout(t); };
  }, [demo, items, autoplayEvery, goTo]);
  const stopDemo = () => { if (demo) setDemo(false); };

  const select = (it: MagneticTab) => { if (value === undefined) setInner(it.id); onChange?.(it.id, it); };

  const onKey = (e: KeyboardEvent<HTMLElement>, idx: number) => {
    const n = items.length; let j = -1;
    if (e.key === "ArrowRight") j = (idx + 1) % n; else if (e.key === "ArrowLeft") j = (idx - 1 + n) % n;
    else if (e.key === "Home") j = 0; else if (e.key === "End") j = n - 1;
    if (j >= 0) { e.preventDefault(); itemRefs.current[items[j].id]?.focus(); }
  };

  const vars = {
    "--mgt-page": C.page, "--mgt-bar": C.bar, "--mgt-text": C.text, "--mgt-active": C.active, "--mgt-pill": C.pill,
    "--mgt-under": C.underline, "--mgt-line": C.line, "--mgt-tag": C.tag, "--mgt-tag-text": C.tagText, "--mgt-font": fontFamily,
  } as CSSProperties;

  const bar = (
    <div className={"mgt-bar" + (underline ? " mgt-has-line" : "")} ref={barRef} role="navigation"
      onPointerLeave={() => { if (!demo) goTo(null, "pointer"); }}
      onPointerEnter={stopDemo}>
      <span className="mgt-pill" ref={pillRef} aria-hidden="true" />
      {items.map((it, idx) => {
        const on = it.id === active, hot = it.id === hover;
        const common = {
          ref: (el: HTMLElement | null) => { itemRefs.current[it.id] = el; },
          className: "mgt-item" + (on ? " is-active" : "") + (hot ? " is-hot" : ""),
          "aria-current": on ? ("page" as const) : undefined,
          onPointerEnter: () => { stopDemo(); goTo(it.id, "pointer"); },
          onPointerMove: (e: RPointerEvent<HTMLElement>) => {
            if (!magnet || reduced.current) return;
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const k = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);   // -1 … 1 across the item
            S.current.lean = Math.max(-1, Math.min(1, k)) * magnet; kick();
          },
          onFocus: () => { stopDemo(); goTo(it.id, "key"); },
          onBlur: () => { requestAnimationFrame(() => { if (!barRef.current?.contains(document.activeElement)) goTo(null, "key"); }); },
          onKeyDown: (e: KeyboardEvent<HTMLElement>) => onKey(e, idx),
          onClick: () => select(it),
        };
        const inside = <>{it.label}{it.tag ? <span className="mgt-tag">{it.tag}</span> : null}</>;
        return it.href
          ? <a key={it.id} {...common} href={it.href}>{inside}</a>
          : <button key={it.id} {...common} type="button">{inside}</button>;
      })}
      {soundToggle ? (
        <button type="button" className={"mgt-sound" + (audible ? " is-on" : "")} aria-pressed={audible} aria-label={audible ? "Turn hover sound off" : "Turn hover sound on"}
          onPointerEnter={() => { if (!demo) goTo(null, "pointer"); }}
          onPointerDown={() => { pressAudible.current = audible; }}
          onClick={() => {
            // while the browser still blocks sound the button shows muted, so its first click turns sound ON.
            // Read what it showed at press time: the page-wide unlock runs between press and click.
            const was = pressAudible.current ?? audible; pressAudible.current = null;
            const next = !was; setSoundOn(next); onSoundChange?.(next);
            const c = ctx();   // this click is the user gesture the browser needs before any sound
            if (next && c) Promise.resolve(c.resume?.()).then(() => { setUnlocked(c.state === "running"); thock(volume, pitch); });
          }}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2.5 6h2.2L8 3.2v9.6L4.7 10H2.5z" fill="currentColor" />
            {audible
              ? <path d="M10.4 5.6a3.4 3.4 0 0 1 0 4.8M12.3 3.8a6 6 0 0 1 0 8.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              : <path d="M10.6 6.2l3.6 3.6M14.2 6.2l-3.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
          </svg>
        </button>
      ) : null}
      {underline ? <span className="mgt-line" ref={lineRef} aria-hidden="true" /> : null}
    </div>
  );

  return (
    <div className={"mgt" + (backdrop ? " mgt-backdrop" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="mgt-stage">{bar}</div> : bar}
    </div>
  );
}

// ---------------------------------------------------------------- styles
const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.mgt) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.mgt) :where(*), :where(.mgt) :where(*)::before, :where(.mgt) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.mgt) :where(a) { color: revert; text-decoration: revert; }
:where(.mgt) :where(button) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; appearance: revert; }

.mgt { box-sizing: border-box; font-family: var(--mgt-font); -webkit-font-smoothing: antialiased; }
.mgt *, .mgt *::before, .mgt *::after { box-sizing: border-box; }
.mgt.mgt-backdrop { min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; padding: 24px; background: var(--mgt-page); }
.mgt-stage { min-width: 0; max-width: 100%; }   /* the demo bar sits on the page like a real site header, no card around it */

.mgt-bar { position: relative; display: flex; width: max-content; max-width: 100%; align-items: center; gap: 2px; padding: 12px 0 14px;   /* only as wide as its items, so the hairline ends with them */ background: var(--mgt-bar); overflow-x: auto; scrollbar-width: none; }
.mgt-bar::-webkit-scrollbar { display: none; }
.mgt-bar.mgt-has-line { box-shadow: inset 0 -1px 0 var(--mgt-line); }
.mgt-pill { position: absolute; left: 0; top: 12px; height: 40px; border-radius: 999px; background: var(--mgt-pill); opacity: 0; transform-origin: center; pointer-events: none; will-change: transform, width, opacity; transform-origin: 50% 50%; }
.mgt-item { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; margin: 0; border: 0; border-radius: 999px; background: none; cursor: pointer; white-space: nowrap; flex: none;
  font: 500 15px/1 var(--mgt-font); letter-spacing: -0.01em; color: var(--mgt-text); text-decoration: none; transition: color .15s cubic-bezier(.2,.8,.2,1); -webkit-tap-highlight-color: transparent; }
.mgt-item.is-hot, .mgt-item.is-active { color: var(--mgt-active); }
.mgt-item:focus-visible { outline: 2px solid var(--mgt-active); outline-offset: 2px; }
.mgt-item:active { transform: scale(.97); }
.mgt-tag { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; background: var(--mgt-tag); color: var(--mgt-tag-text); font: 500 12px/1 var(--mgt-font); letter-spacing: 0; }
.mgt-sound { position: relative; flex: none; margin: 0 0 0 13px; width: 36px; height: 36px; display: inline-grid; place-items: center; border: 0; border-radius: 999px; background: none; color: var(--mgt-text); cursor: pointer; transition: color .15s cubic-bezier(.2,.8,.2,1), background-color .15s cubic-bezier(.2,.8,.2,1); }
.mgt-sound.is-on { color: var(--mgt-active); }
.mgt-sound::before { content: ""; position: absolute; left: -8px; top: 10px; bottom: 10px; width: 1px; background: var(--mgt-line); }   /* a thin divider: it belongs to the bar but isn't a tab */
.mgt-sound:focus-visible { outline: 2px solid var(--mgt-active); outline-offset: 2px; }
@media (hover: hover) { .mgt-sound:hover { background: var(--mgt-pill); color: var(--mgt-active); } }
.mgt-sound:active { transform: scale(.94); }
.mgt-line { position: absolute; left: 0; bottom: 0; height: 2px; border-radius: 2px; background: var(--mgt-under); opacity: 0; pointer-events: none; transition: transform .35s cubic-bezier(.2,.8,.2,1), width .35s cubic-bezier(.2,.8,.2,1); }
@media (prefers-reduced-motion: reduce) { .mgt-line { transition: none; } }
`;

```
