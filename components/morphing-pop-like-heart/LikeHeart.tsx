"use client";
// Cue: Morphing Pop Like Heart, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * LikeHeart — a like button whose heart pops in, squeezing into a drop and back (React 18/19, no deps).
 *  Resting: a grey outline heart. Point at it: a soft pink circle comes in behind it, the heart turns pink and a small
 *  "Like" tip shows under it. Click (or Enter / Space): the outline goes, a tiny filled heart appears, squeezes into
 *  a drop (one lobe tucks in), opens back into a heart while it swells past full size and leans, then settles, with the "Pop and shine" sound (sound={false} to mute). Each new like goes the other way (left, then right, then left…); the count rolls up beside it and the circle stretches into a
 *  pill. Click again: back to the outline, the count rolls down and away, the pill closes up.
 * Autoplay (on by default; autoplay={false} on your own page): the demo likes and unlikes by itself every 2.4 s until
 *  someone points, taps or presses a key.
 * What you get: the button. backdrop={true} (default) paints a soft grey demo page around it; that page is only the
 *  demo backdrop. backdrop={false} = transparent, so your page shows through.
 * size: 1 = a normal 36 px toolbar button; the default 2 is the demo size.
 * Kit-ready: "use client", SSR-safe (no window/document during render), CSS in this file (scoped under .lkh) with a
 *  small kit-shield block.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

// ---------------------------------------------------------------- types
export type LikeHeartColors = {
  page: string;        // backdrop only (#f4f4f5)
  idle: string;        // outline heart at rest (#5f5f66)
  heart: string;       // pink heart + count (#f5157a)
  halo: string;        // circle / pill behind it on hover (#fde3ee)
  tip: string;         // tooltip fill (#1b1b1e)
  tipText: string;     // tooltip text (#ffffff)
  focus: string;       // keyboard focus ring (#f5157a)
};
export type LikeHeartProps = {
  liked?: boolean;              // controlled: liked or not (leave out to let the button keep its own state)
  defaultLiked?: boolean;       // uncontrolled start (false)
  count?: number;               // likes from everyone else; the shown number adds 1 while liked (0 → no number)
  size?: number;                // 1 = 36 px button, 20 px heart (2)
  label?: string;               // tooltip + screen-reader name while not liked ("Like")
  likedLabel?: string;          // the same while liked ("Unlike")
  showTip?: boolean;            // show the tooltip on hover (true)
  tipDelay?: number;            // hover time before the tip shows, ms (350)
  popDuration?: number;         // the heart pop, ms (640)
  swell?: number;               // how much of the swell to keep: 1 = as in the reference (peaks at 1.85×), 0 = none (1)
  drop?: number;                // how far it squeezes into a drop: 1 = as in the reference, 0 = stays a heart (1)
  colors?: Partial<LikeHeartColors>;
  backdrop?: boolean;           // grey demo page around it (true)
  autoplay?: boolean;           // demo: likes / unlikes by itself until touched (true)
  interval?: number;            // autoplay step, ms (2400)
  simulate?: boolean;           // run the autoplay even after a touch (false)
  sound?: boolean;              // play the "Pop and shine" sound (Cue Sounds) when someone likes it; the autoplay demo stays silent (true)
  volume?: number;              // that sound's volume, 0–1 (0.9, as on Cue Sounds)
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  onChange?: (liked: boolean, count: number) => void;   // after every click
  onLike?: (count: number) => void;
  onUnlike?: (count: number) => void;
};

const DEFAULT_COLORS: LikeHeartColors = {
  page: "#f4f4f5", idle: "#5f5f66", heart: "#f5157a", halo: "#fde3ee", tip: "#1b1b1e", tipText: "#ffffff", focus: "#f5157a",
};
// the heart and the drop it squeezes into: same six curves, so one can morph into the other (all 2D, no turning)
const HEART_PTS = [12, 20.6, 6, 16, 2.3, 12.3, 2.3, 8.1, 2.3, 5.1, 4.6, 2.8, 7.6, 2.8, 9.3, 2.8, 10.9, 3.6, 12, 4.9,
  13.1, 3.6, 14.7, 2.8, 16.4, 2.8, 19.4, 2.8, 21.7, 5.1, 21.7, 8.1, 21.7, 12.3, 18, 16, 12, 20.6];
const DROP_PTS = [12, 20.6, 9.2, 17.4, 6.6, 13.6, 6.6, 9.6, 6.6, 6, 8.8, 2.8, 11.8, 2.8, 12.9, 2.8, 13.9, 3.1, 14.8, 3.7,
  15.7, 4.3, 16.4, 5.1, 16.8, 6.1, 17.2, 7.1, 17.4, 8.3, 17.4, 9.6, 17.4, 13.6, 14.8, 17.4, 12, 20.6];
function shape(m: number) {
  const p = HEART_PTS.map((h, i) => +(h + (DROP_PTS[i] - h) * m).toFixed(2));
  let d = "M" + p[0] + " " + p[1];
  for (let i = 2; i < p.length; i += 6) d += "C" + p.slice(i, i + 6).join(" ");
  return d + "Z";
}
const HEART = shape(0);
// how much of a drop it is through the pop (0 → 1 of its time), measured from the reference at 30 fps (19 frames)
const DROP_AT: [number, number][] = [[0, 0], [2, 0], [3, .45], [4, .85], [5, 1], [6, .75], [7, .4], [8, .15], [9, 0], [19, 0]];
function dropAt(t: number) {
  const f = t * 19;
  for (let i = 1; i < DROP_AT.length; i++) {
    const [f1, v1] = DROP_AT[i], [f0, v0] = DROP_AT[i - 1];
    if (f <= f1) return v0 + (v1 - v0) * ((f - f0) / (f1 - f0));
  }
  return 0;
}

// ---------------------------------------------------------------- the filled heart (follows the CSS pop's clock)
function Fill({ pop, amount }: { pop: number; amount: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const path = useRef<SVGPathElement>(null);
  useEffect(() => {
    const el = box.current, p = path.current;
    if (!el || !p || !pop || !amount || typeof el.getAnimations !== "function") return;
    let raf = 0;
    const step = () => {
      const a = el.getAnimations()[0];
      if (!a) { p.setAttribute("d", HEART); return; }
      const dur = Number(a.effect?.getTiming().duration) || 1;
      const t = Math.min(1, Math.max(0, Number(a.currentTime ?? 0) / dur));
      p.setAttribute("d", shape(amount * dropAt(t)));
      if (a.playState === "finished") p.setAttribute("d", HEART); else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [pop, amount]);
  // every other like goes the other way: the drop tucks in from the other side and it leans the other way
  const dir = pop % 2 === 0 ? -1 : 1;
  return (
    <span ref={box} className={"lkh-fill" + (pop ? " pop" : "")} style={{ ["--lkh-dir" as string]: String(dir) } as CSSProperties}>
      <svg viewBox="0 0 24 24" style={{ transform: `scaleX(${dir})` }}><path ref={path} d={HEART} /></svg>
    </span>
  );
}

// ---------------------------------------------------------------- the sound: "Pop and shine" from Cue Sounds (sounds.cuedesign.space)
// The exact code Cue Sounds gives for it: a round pop, then a little shine rings on, through Cue Sounds' own output
// (warmth, gentle saturation, a short soft room, a compressor). Made in code, no audio file. The audio starts on the
// first like (a click), never during render.
type AC = AudioContext;
type Out = GainNode & { wet: GainNode; vol: GainNode };
function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}
function tone(x: AC, o: AudioNode, t: number, { f, f2, glide, type = "sine", peak = 0.3, attack = 0.003, decay = 0.12 }:
  { f: number; f2?: number; glide?: number; type?: OscillatorType; peak?: number; attack?: number; decay?: number }) {
  const osc = x.createOscillator(), g = x.createGain();
  osc.type = type; osc.frequency.setValueAtTime(f, t);
  if (f2) osc.frequency.exponentialRampToValueAtTime(f2, t + (glide || decay));
  env(g, t, peak, attack, decay);
  osc.connect(g).connect(o); osc.start(t); osc.stop(t + attack + decay + 0.05);
}
const pn = (x: AC, o: AudioNode, t: number, p: number) => { const s = x.createStereoPanner(); s.pan.setValueAtTime(p, t); s.connect(o); return s; };
const bloop = (x: AC, o: AudioNode, t: number, f1: number, f2: number, { dur = 0.1, peak = 0.3 } = {}) =>
  tone(x, o, t, { f: f1, f2, glide: dur * 0.8, peak, attack: 0.004, decay: dur });
function shimmer(x: AC, o: AudioNode, t: number, notes: number[], { gap = 0.03, peak = 0.04, len = 0.18 } = {}) {
  notes.forEach((f, i) => tone(x, pn(x, o, t, i % 2 ? 0.35 : -0.35), t + i * gap, { f, peak, attack: 0.002, decay: len }));
}
function chain(c: AC): Out {
  const warm = c.createBiquadFilter(); warm.type = "lowshelf"; warm.frequency.value = 220; warm.gain.value = 3;
  const tame = c.createBiquadFilter(); tame.type = "highshelf"; tame.frequency.value = 5500; tame.gain.value = -6;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 11000; lp.Q.value = 0.5;
  const sat = c.createWaveShaper(), N = 1024, cv = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1; cv[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); }
  sat.curve = cv; sat.oversample = "2x";
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 2.5; comp.attack.value = 0.004; comp.release.value = 0.12;
  const v = c.createGain(); v.gain.value = 0.9;
  const dry = c.createGain() as Out, mix = c.createGain();
  dry.connect(warm).connect(tame).connect(lp).connect(sat).connect(mix);
  // early reflections: the sound bounces once off a near wall on each side
  ([[0.011, 0.7, 0.2], [0.019, -0.7, 0.16]] as const).forEach(([d, p, g]) => {
    const dl = c.createDelay(0.05), gg = c.createGain(), pp = c.createStereoPanner(), f = c.createBiquadFilter();
    dl.delayTime.value = d; gg.gain.value = g; pp.pan.value = p; f.type = "lowpass"; f.frequency.value = 3500;
    sat.connect(dl).connect(f).connect(gg).connect(pp).connect(mix);
  });
  // the tail: a short soft room, generated here
  const verb = c.createConvolver(), sr = c.sampleRate, len = Math.floor(sr * 1.1), ir = c.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let s = 3 + ch * 7;
    for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = ((s / 2147483647) * 2 - 1) * Math.pow(1 - i / len, 4) * (i < sr * 0.015 ? i / (sr * 0.015) : 1); } }
  verb.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.2; const dark = c.createBiquadFilter(); dark.type = "lowpass"; dark.frequency.value = 3200;
  sat.connect(dark).connect(verb).connect(wet).connect(mix);
  mix.connect(comp).connect(v).connect(c.destination);
  dry.wet = wet; dry.vol = v;
  return dry;
}
let ac: AC | null = null, out: Out | null = null;
function popAndShine(volume: number) {
  if (typeof window === "undefined" || volume <= 0) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!ac) { ac = new Ctx(); out = chain(ac); }
    if (ac.state === "suspended") void ac.resume();
    const x = ac, t = x.currentTime + 0.005, g = x.createGain();
    out!.wet.gain.value = 0.2; out!.vol.gain.value = Math.min(1, volume);
    g.gain.value = 1.07; g.connect(out!);                       // Cue Sounds' level for this sound
    bloop(x, g, t, 420, 860, { dur: 0.08, peak: 0.3 });
    shimmer(x, g, t + 0.06, [2093, 2637], { gap: 0.04, peak: 0.035, len: 0.35 });
  } catch { /* no sound is fine */ }
}

// ---------------------------------------------------------------- the rolling count
function Roll({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState<"up" | "down">("up");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (value === shown) return;
    setDir(value > shown ? "up" : "down");
    setPrev(shown); setShown(value); setTick((t) => t + 1);
    const id = setTimeout(() => setPrev(null), 420);
    return () => clearTimeout(id);
  }, [value]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className="lkh-roll" aria-hidden="true">
      {prev !== null && prev > 0 && <span key={"o" + tick} className={"lkh-num out " + dir}>{prev}</span>}
      {shown > 0 && <span key={"n" + tick} className={"lkh-num" + (tick ? " in " + dir : "")}>{shown}</span>}
    </span>
  );
}

// ---------------------------------------------------------------- component
export default function LikeHeart({
  liked: likedProp, defaultLiked = false, count = 0, size = 2, label = "Like", likedLabel = "Unlike",
  showTip = true, tipDelay = 350, popDuration = 640, swell = 1, drop = 1,
  colors, backdrop = true, autoplay = true, interval = 2400, simulate = false, sound = true, volume = 0.9, disabled = false,
  className, style, onChange, onLike, onUnlike,
}: LikeHeartProps) {
  const c = { ...DEFAULT_COLORS, ...colors };
  const [own, setOwn] = useState(defaultLiked);
  const liked = likedProp ?? own;
  const total = Math.max(0, count) + (liked ? 1 : 0);
  const [pop, setPop] = useState(0);            // bumps on every like, restarts the pop
  const [hover, setHover] = useState(false);
  const [tip, setTip] = useState(false);
  const [tipWord, setTipWord] = useState(label);   // the tip keeps its words while it fades out
  const [auto, setAuto] = useState(autoplay);
  const tipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const likedRef = useRef(liked); likedRef.current = liked;

  const toggle = useCallback((silent?: boolean) => {
    if (disabled) return;
    const next = !likedRef.current;
    const n = Math.max(0, count) + (next ? 1 : 0);
    if (likedProp === undefined) setOwn(next);
    if (next) setPop((p) => p + 1);
    if (next && sound && !silent) popAndShine(volume);
    setTip(false); if (tipTimer.current) clearTimeout(tipTimer.current);
    onChange?.(next, n);
    if (next) onLike?.(n); else onUnlike?.(n);
  }, [disabled, count, likedProp, sound, volume, onChange, onLike, onUnlike]);

  // the demo: point at it, like, leave; point, unlike, leave… until a real person touches it
  const stop = () => { if (!simulate) setAuto(false); };
  useEffect(() => {
    if (!auto || disabled) return;
    let t1: ReturnType<typeof setTimeout>, t2: ReturnType<typeof setTimeout>;
    const id = setInterval(() => {
      setHover(true);
      t1 = setTimeout(() => toggle(true), 420);
      t2 = setTimeout(() => setHover(false), 1500);
    }, interval);
    return () => { clearInterval(id); clearTimeout(t1); clearTimeout(t2); };
  }, [auto, disabled, interval, toggle]);

  const enter = () => {
    stop(); setHover(true);
    if (showTip) { if (tipTimer.current) clearTimeout(tipTimer.current); tipTimer.current = setTimeout(() => { setTipWord(likedRef.current ? likedLabel : label); setTip(true); }, tipDelay); }
  };
  const leave = () => { setHover(false); setTip(false); if (tipTimer.current) clearTimeout(tipTimer.current); };
  useEffect(() => () => { if (tipTimer.current) clearTimeout(tipTimer.current); }, []);

  const vars = {
    "--lkh-s": String(size), "--lkh-page": c.page, "--lkh-idle": c.idle, "--lkh-heart": c.heart, "--lkh-halo": c.halo,
    "--lkh-tip": c.tip, "--lkh-tip-t": c.tipText, "--lkh-focus": c.focus,
    "--lkh-pop": `${popDuration}ms`, "--lkh-k": String(swell),
    ...style,
  } as CSSProperties;
  const name = liked ? likedLabel : label;

  return (
    <div className={"lkh" + (backdrop ? " lkh-bd" : "") + (className ? " " + className : "")} style={vars}
      onPointerDown={stop} onKeyDown={stop}>
      <style>{CSS}</style>
      <span className="lkh-wrap">
        <button type="button" className={"lkh-btn" + (liked ? " on" : "") + (hover ? " hot" : "") + (total > 0 ? " has" : "")}
          aria-pressed={liked} aria-label={total > 0 ? `${name}, ${total} like${total === 1 ? "" : "s"}` : name}
          disabled={disabled} onClick={() => toggle()} onPointerEnter={enter} onPointerLeave={leave} onFocus={enter} onBlur={leave}>
          <span className="lkh-halo" aria-hidden="true" />
          <span className="lkh-icon" aria-hidden="true">
            <svg className="lkh-line" viewBox="0 0 24 24"><path d={HEART} /></svg>
            {liked && <Fill key={pop} pop={pop} amount={Math.max(0, drop)} />}
          </span>
          <span className="lkh-count"><Roll value={total} /></span>
        </button>
        {showTip && <span className={"lkh-tip" + (tip ? " show" : "")} role="tooltip" aria-hidden={!tip}>{tipWord}</span>}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------- styles
const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.lkh) { line-height: normal; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: transparent; }
:where(.lkh) :where(*), :where(.lkh) :where(*)::before, :where(.lkh) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border-width: 0; border-style: solid; outline-color: revert; }
:where(.lkh) :where(svg) { display: block; vertical-align: revert; }
:where(.lkh) :where(button) { background: none; color: inherit; font: inherit; line-height: inherit; text-transform: none; appearance: none; }

.lkh { position: relative; box-sizing: border-box; width: 100%; display: flex; justify-content: center; align-items: center;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
.lkh.lkh-bd { min-height: 100vh; background: var(--lkh-page); }   /* the grey demo page */
.lkh-wrap { position: relative; display: inline-flex; flex-direction: column; align-items: center; font-size: calc(var(--lkh-s) * 16px); }

/* the button: a 36 px circle (at size 1) that stretches into a pill when the count shows */
.lkh-btn { position: relative; display: inline-flex; align-items: center; height: 2.25em; padding: 0 .5em; border-radius: 999px; cursor: pointer;
  color: var(--lkh-idle); outline: none; user-select: none; -webkit-user-select: none; touch-action: manipulation; transition: color .2s ease; }
.lkh-btn:disabled { cursor: default; opacity: .5; }
.lkh-btn.hot, .lkh-btn.on { color: var(--lkh-heart); }
.lkh-btn:focus-visible { box-shadow: 0 0 0 2px var(--lkh-focus); }
.lkh-halo { position: absolute; inset: 0; border-radius: inherit; background: var(--lkh-halo); opacity: 0; scale: .7; transition: opacity .22s ease, scale .32s cubic-bezier(.2,.9,.3,1.25); }
.lkh-btn.hot .lkh-halo { opacity: 1; scale: 1; }

/* the heart: outline at rest, the filled one pops in on top of it */
.lkh-icon { position: relative; width: 1.25em; height: 1.25em; flex: none; }
.lkh-icon svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.lkh-line path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
.lkh-fill { position: absolute; inset: 0; }
.lkh-fill path { fill: var(--lkh-heart); }
.lkh-btn.on .lkh-line { opacity: 0; }
.lkh-fill.pop { animation: lkh-pop var(--lkh-pop) linear both; transform-origin: 50% 84%; }
@keyframes lkh-pop {
  /* measured from the reference, frame by frame (30 fps): grows from a dot, swells to 1.85× while it leans right,
     dips a touch under full size, then settles. Its shape (heart → drop → heart) is set by Fill, on the same clock */
  0.0% { transform: rotate(calc(0deg * var(--lkh-dir, 1))) scale(calc(1 + (0.12 - 1) * var(--lkh-k))); }
  5.3% { transform: rotate(calc(0deg * var(--lkh-dir, 1))) scale(calc(1 + (0.3 - 1) * var(--lkh-k))); }
  10.5% { transform: rotate(calc(2deg * var(--lkh-dir, 1))) scale(calc(1 + (0.75 - 1) * var(--lkh-k))); }
  15.8% { transform: rotate(calc(7deg * var(--lkh-dir, 1))) scale(calc(1 + (1.15 - 1) * var(--lkh-k))); }
  21.1% { transform: rotate(calc(14deg * var(--lkh-dir, 1))) scale(calc(1 + (1.45 - 1) * var(--lkh-k))); }
  26.3% { transform: rotate(calc(16deg * var(--lkh-dir, 1))) scale(calc(1 + (1.6 - 1) * var(--lkh-k))); }
  31.6% { transform: rotate(calc(15deg * var(--lkh-dir, 1))) scale(calc(1 + (1.7 - 1) * var(--lkh-k))); }
  36.8% { transform: rotate(calc(12deg * var(--lkh-dir, 1))) scale(calc(1 + (1.8 - 1) * var(--lkh-k))); }
  42.1% { transform: rotate(calc(10deg * var(--lkh-dir, 1))) scale(calc(1 + (1.85 - 1) * var(--lkh-k))); }
  47.4% { transform: rotate(calc(9deg * var(--lkh-dir, 1))) scale(calc(1 + (1.85 - 1) * var(--lkh-k))); }
  52.6% { transform: rotate(calc(8deg * var(--lkh-dir, 1))) scale(calc(1 + (1.82 - 1) * var(--lkh-k))); }
  57.9% { transform: rotate(calc(7deg * var(--lkh-dir, 1))) scale(calc(1 + (1.76 - 1) * var(--lkh-k))); }
  63.2% { transform: rotate(calc(6deg * var(--lkh-dir, 1))) scale(calc(1 + (1.66 - 1) * var(--lkh-k))); }
  68.4% { transform: rotate(calc(5deg * var(--lkh-dir, 1))) scale(calc(1 + (1.5 - 1) * var(--lkh-k))); }
  73.7% { transform: rotate(calc(3deg * var(--lkh-dir, 1))) scale(calc(1 + (1.28 - 1) * var(--lkh-k))); }
  78.9% { transform: rotate(calc(1deg * var(--lkh-dir, 1))) scale(calc(1 + (1.1 - 1) * var(--lkh-k))); }
  84.2% { transform: rotate(calc(0deg * var(--lkh-dir, 1))) scale(calc(1 + (0.98 - 1) * var(--lkh-k))); }
  89.5% { transform: rotate(calc(0deg * var(--lkh-dir, 1))) scale(calc(1 + (0.95 - 1) * var(--lkh-k))); }
  94.7% { transform: rotate(calc(0deg * var(--lkh-dir, 1))) scale(calc(1 + (0.98 - 1) * var(--lkh-k))); }
  100.0% { transform: rotate(calc(0deg * var(--lkh-dir, 1))) scale(calc(1 + (1 - 1) * var(--lkh-k))); }
}

/* the count: its column opens from nothing, so the circle stretches into a pill */
.lkh-count { position: relative; display: grid; grid-template-columns: 0fr; margin-left: 0; transition: grid-template-columns .34s cubic-bezier(.22,1,.36,1), margin-left .34s cubic-bezier(.22,1,.36,1); }
.lkh-btn.has .lkh-count { grid-template-columns: 1fr; margin-left: .4em; }
.lkh-roll { position: relative; display: inline-grid; min-width: 0; overflow: hidden; height: 1.4em; line-height: 1.4em; font-size: .95em; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--lkh-heart); }
.lkh-btn:not(.on) .lkh-roll { color: currentColor; }
.lkh-num { grid-area: 1 / 1; white-space: nowrap; }
.lkh-num.in.up { animation: lkh-in-up .38s cubic-bezier(.22,1,.36,1) both; }
.lkh-num.in.down { animation: lkh-in-down .38s cubic-bezier(.22,1,.36,1) both; }
.lkh-num.out.up { animation: lkh-out-up .3s ease both; }
.lkh-num.out.down { animation: lkh-out-down .24s ease both; }
@keyframes lkh-in-up { from { transform: translateY(100%); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes lkh-in-down { from { transform: translateY(-100%); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes lkh-out-up { to { transform: translateY(-100%); opacity: 0; } }
@keyframes lkh-out-down { to { transform: translateY(60%); opacity: 0; } }

/* the tip under it */
.lkh-tip { position: absolute; top: calc(100% + .45em); left: 50%; translate: -50% -.25em; padding: .3em .6em; border-radius: .45em; white-space: nowrap; pointer-events: none;
  font-size: .72em; font-weight: 500; line-height: 1.2; color: var(--lkh-tip-t); background: var(--lkh-tip); opacity: 0; transition: opacity .16s ease, translate .2s ease; }
.lkh-tip.show { opacity: 1; translate: -50% 0; }

@media (prefers-reduced-motion: reduce) {
  .lkh-fill.pop { animation-duration: 1ms; }
  .lkh-num.in, .lkh-num.out { animation-duration: 1ms; }
}
`;
