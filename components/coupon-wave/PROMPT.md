# Prompt: "CouponWave", a discount code field that sends a liquid rainbow across the card when the code works

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `CouponWave.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** a small order card (items, a discount code field, the total, a blue Pay Now button) on a black page.
> - **Apply a code:** a small spinner, then the Apply button's own shape **opens until it becomes the applied code** (tick, code, "25% off", ×).
> - **The wave:** a liquid rainbow leaves the button, crosses the card and lets it go clean again. It stays inside the card and never spills onto the page.
> - **The words move with it:** each one is pushed 6px away from the button as the front reaches it, then floats back. "You save" unfolds, the total rolls to the new price, a glint crosses Pay Now.
> - **Wrong code:** a short shake, a red field and one clear line. No wave.
> - **×** removes the code and rolls the total back.
> - **Soft edge:** the card's edge melts into the page in three blurred layers.
> - **Autoplay (on by default):** it types a code, applies it, shows the wave, removes it and repeats. A click or key stops it at once; it starts again after 6 s of quiet. It is silent and calls none of your callbacks.
> - **Sounds** are made in code and play only on what a person does.
> - The page around the card, with the demo codes and the theme switch, is **only the demo backdrop**. On your own page use `backdrop={false}`: just the card, no page colour or padding.

## Exact measurements
| part | value |
|---|---|
| page (backdrop) | dark `#000`, light `#f3f3f2`; one screen tall |
| card | 414px wide, content 364px (padding 40, 36×30 under 420px); dark `#1d1d1f`, light `#fff` |
| soft edge | radius 30 blur 3px; radius 34 blur 7px at 55%; radius 38 blur 12px at 35% |
| type | Inter 400 17px / 1.47, −.022em; buttons and code 500; total 40px, −.03em |
| field | 56px tall, radius 14, 1px border; label floats up to 70.6% in .125s; focus ring 4px |
| Apply → code | `clip-path` opens in .56s `cubic-bezier(.52,.16,.24,1)`; tick draws in .36s |
| wave | WebGL, 2.5 s; front reaches 1080px in 2.4 s, slowing down; multiply on light, screen on dark |
| wave colours, light | `#ff5c9e #ff9957 #ffdb61 #6be6bd #57b8ff #a175ff` |
| wave colours, dark | `#ff5c9e #ff9957 #ff80b8 #4ddbe6 #57b8ff #a175ff` |
| card press | scale 1 → .988 → 1 in .62s |
| total | digits roll in .9s, 40ms apart, .3s after the code works |
| Pay Now | 52px, radius 14, `#0071e3`; press scale .98 |

## Props
| prop | default | |
|---|---|---|
| `items` | Desk lamp 180, Walnut tray 40 | `{ name, price }[]` |
| `currency` / `locale` | `"USD"` / `"en-US"` | |
| `codes` | `WINTER25` 25%, `SAVE10` 10% | `{ CODE: { percent } or { amount }, label? }`; the first one is used by autoplay |
| `onApply` | none | your own check: return a discount, `null` for a wrong code, or a string to show as the error. Replaces `codes` |
| `onApplied` / `onRemove` / `onPay` | none | called with `{ code, subtotal, saved, total }` |
| `showPay` | `true` | |
| `uppercase` | `true` | codes are typed in capitals |
| `theme` | `"dark"` | or `"light"` |
| `accent` | `"#0071e3"` | Pay Now and focus |
| `colors` | per theme | six wave colours |
| `waveSpeed` / `waveStrength` | `1` / `1` | strength 0–1.3 |
| `softEdge` | `true` | `false` = a clean 24px corner |
| `width` | `414` | card width in px |
| `sound` / `volume` | `true` / `0.8` | |
| `autoplay` / `idleDelay` | `true` / `6000` | set `autoplay={false}` in a real checkout |
| `labels` | see file | every word, including the error lines |
| `loadFont` | `true` | adds Inter from Google Fonts |
| `backdrop` / `background` | `true` / per theme | DEMO ONLY |
| `className` / `style` | none | |

## In a real checkout
```tsx
<CouponWave
  backdrop={false}
  autoplay={false}
  items={cart}
  onApply={async (code) => (await fetch(`/api/coupon?code=${encodeURIComponent(code)}`)).json()}
  onPay={({ code }) => startCheckout(code)}
/>
```
`/api/coupon` returns `{ "percent": 25 }`, `null`, or a string such as `"This code has expired."`. **Check the code again on the server when you charge:** what the browser says is only for show.

## Behaviour
- Enter applies too. Spaces are removed. The spinner shows for at least .55 s, so it never flashes.
- The wave's canvas exists only from Apply until the wave ends, so an idle card holds no 3D context. With no WebGL everything else still works.
- `prefers-reduced-motion`: no wave, no autoplay, instant changes.
- The result is read out to screen readers; errors use `role="alert"`; every control has a visible focus ring.
- React 18/19, no other packages, safe to render on the server.

## The code

```tsx
"use client";
/**
 * CouponWave — an order card with a discount code field. When a code works, the Apply button opens into the applied code
 * and a liquid rainbow leaves it, crosses the card and lets it go clean again. React 18/19, no dependencies.
 *
 *  Flow: type a code → Apply (or Enter) → a small spinner while it is checked → the button's own shape opens until it is the
 *    field, the wave runs, each word is pushed away from the button as the front reaches it, "You save" unfolds, the total
 *    rolls to the new price, a glint crosses the pay button. × removes the code and rolls the total back.
 *  Wrong code: a short shake, a red field and one clear line. No wave, so the wave stays special.
 *  Checking codes: `codes` for fixed ones, or `onApply` for your server (return a discount, null, or an error message).
 *    Always check the code again on your server when you charge: what the browser says is only for show.
 *  Wave: one WebGL shader inside the card. Its canvas exists only while it runs, so an idle card holds no 3D context.
 *    With no WebGL, or for people who ask for reduced motion, everything works without it.
 *  Sounds are made in code and play only on what a person does. sound={false} turns them off.
 *  Autoplay (demo, on by default): it types a code, applies it, shows the wave, removes it and starts again. A click or key
 *    stops it at once; it starts again after `idleDelay` ms of quiet. It is silent and calls none of your callbacks.
 *  backdrop (default true) is ONLY the demo page around the card, with the demo codes and the theme switch.
 *    backdrop={false} is just the card, on your own page.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type CouponItem = { name: string; price: number };
/** percent: 25 = 25% off. amount: 10 = 10 off, in your currency. label replaces the "25% off" text. */
export type Discount = { percent?: number; amount?: number; label?: string };
export type CouponTotals = { code: string | null; subtotal: number; saved: number; total: number };
export type CouponLabels = {
  field: string; apply: string; save: string; total: string; pay: string; remove: string;
  invalid: string; failed: string; percentOff: string; amountOff: string; demoCodes: string; dark: string; light: string;
};
export type CouponWaveProps = {
  items?: CouponItem[];
  currency?: string;                     // "USD"
  locale?: string;                       // "en-US"
  codes?: Record<string, Discount>;      // codes checked in the browser
  /** Your own check. Return a discount, null for a wrong code, or a string to show as the error. Replaces `codes`. */
  onApply?: (code: string) => Promise<Discount | string | null> | Discount | string | null;
  onApplied?: (totals: CouponTotals) => void;
  onRemove?: (totals: CouponTotals) => void;
  onPay?: (totals: CouponTotals) => void;
  showPay?: boolean;
  uppercase?: boolean;                   // codes are typed in capitals (true)
  theme?: "dark" | "light";              // "dark"
  accent?: string;                       // pay button and focus ("#0071e3")
  colors?: string[];                     // six colours of the wave; default: a soft set per theme
  waveSpeed?: number;                    // 1
  waveStrength?: number;                 // 0–1.3 (1)
  softEdge?: boolean;                    // the card's edge melts into the page (true)
  width?: number;                        // card width in px (414)
  sound?: boolean;
  volume?: number;                       // 0–1 (0.8)
  autoplay?: boolean;
  idleDelay?: number;                    // ms of quiet before the demo starts again (6000)
  labels?: Partial<CouponLabels>;
  loadFont?: boolean;                    // adds Inter from Google Fonts (true)
  backdrop?: boolean;                    // DEMO ONLY: the page around the card
  background?: string;                   // that page's colour; default: black / Cue's light grey
  className?: string;
  style?: CSSProperties;
};

const LABELS: CouponLabels = {
  field: "Discount code", apply: "Apply", save: "You save", total: "Total", pay: "Pay Now", remove: "Remove code",
  invalid: "This code isn’t valid. Check the spelling.", failed: "We couldn’t check this code. Try again.",
  percentOff: "{value}% off", amountOff: "{value} off", demoCodes: "Demo codes:", dark: "Dark", light: "Light",
};
const ITEMS: CouponItem[] = [{ name: "Desk lamp", price: 180 }, { name: "Walnut tray", price: 40 }];
const CODES: Record<string, Discount> = { WINTER25: { percent: 25 }, SAVE10: { percent: 10 } };
const LIGHT_WAVE = ["#ff5c9e", "#ff9957", "#ffdb61", "#6be6bd", "#57b8ff", "#a175ff"];
const DARK_WAVE = ["#ff5c9e", "#ff9957", "#ff80b8", "#4ddbe6", "#57b8ff", "#a175ff"];
const round = (v: number) => Math.round(v * 100) / 100;
const savedBy = (d: Discount | null, sub: number) => !d ? 0 : round(Math.max(0, Math.min(sub, d.amount ?? (sub * (d.percent ?? 0)) / 100)));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------------- the wave */
const SPAN = 2400, REACH = 1080;                                                 // ms, px: how far the front goes
const reachedAt = (d: number) => SPAN * (1 - Math.pow(1 - Math.min(d / REACH, 1), 1 / 1.5));   // when it passes a point
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;uniform vec2 R,O;uniform float T,D,K,S;uniform vec3 C[6];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
vec3 pal(float v){v=fract(v)*6.;vec3 o=mix(C[0],C[1],smoothstep(0.,1.,v));o=mix(o,C[2],smoothstep(1.,2.,v));o=mix(o,C[3],smoothstep(2.,3.,v));o=mix(o,C[4],smoothstep(3.,4.,v));o=mix(o,C[5],smoothstep(4.,5.,v));return mix(o,C[0],smoothstep(5.,6.,v));}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*K-gl_FragCoord.y)/K;
 vec2 w=p/170.;float a=n(w+T*.55),e=n(w*1.5+a*1.6-T*.45);
 float d=length(p-O)+(e-.5)*64.;
 float r=(1.-pow(1.-min(T/2.4,1.),1.5))*1080.;
 float x=(r-d)/300.;
 float ring=sin(x*21.+a*3.)*exp(-max(x,0.)*2.4)*smoothstep(0.,.08,x);
 float I=smoothstep(0.,.13,x)*(1.-smoothstep(.45,1.45,x));
 vec3 col=pal(.80-x*.72+a*.16+ring*.075);
 float rim=smoothstep(0.,.05,x)*(1.-smoothstep(.05,.2,x)),hi=max(ring,0.);
 col=mix(col,col*col,rim*.35*(1.-D));
 col=mix(col,pow(col,vec3(2.6)),D);col+=D*hi*.22;
 float A=I*mix(.74,.78,D)*(1.-hi*.5*(1.-D))+rim*.12;
 vec2 q=abs(p-R*.5)-R*.5+48.;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-48.;
 A=clamp(A*S,0.,1.)*smoothstep(-2.,-26.,sd);
 gl_FragColor=vec4(min(col,1.)*A,A);}`;
function rgb(hex: string) {
  let c = hex.replace("#", ""); if (c.length === 3) c = c.split("").map((x) => x + x).join("");
  const v = parseInt(c.slice(0, 6), 16); return Number.isNaN(v) ? [1, 1, 1] : [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255];
}
type Wave = { run: (o: { x: number; y: number; dark: boolean; colors: string[]; speed: number; strength: number }) => void; end: (fade?: boolean) => void };
/** Makes a canvas and its shader. Made when a check starts (so the wave starts on time), gone when the wave ends. */
function makeWave(host: HTMLElement): Wave | null {
  const cv = document.createElement("canvas");
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
  const lose = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { lose(); return null; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = (k: string) => gl.getUniformLocation(p, k), uR = u("R"), uT = u("T"), uK = u("K");
  host.appendChild(cv); let raf = 0, over = false;
  const drop = () => { if (cv.parentNode) cv.remove(); lose(); };
  const end = (fade = false) => {
    if (over) return; over = true; cancelAnimationFrame(raf);
    if (fade && cv.animate) { const a = cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }); a.onfinish = drop; a.oncancel = drop; } else drop();
  };
  cv.addEventListener("webglcontextlost", () => end());
  return {
    end,
    run({ x, y, dark, colors, speed, strength }) {
      gl.uniform2f(u("O"), x, y); gl.uniform1f(u("D"), dark ? 1 : 0); gl.uniform1f(u("S"), strength);
      gl.uniform3fv(u("C"), new Float32Array(Array.from({ length: 6 }, (_, i) => rgb(colors[i % colors.length])).flat()));
      const t0 = performance.now();
      const frame = (now: number) => {
        const t = Math.max(0, (now - t0) / 1000) * speed; if (t > 2.5) return end();
        const k = Math.min(devicePixelRatio || 1, 2), w = host.clientWidth, hh = host.clientHeight;
        if (cv.width !== Math.round(w * k) || cv.height !== Math.round(hh * k)) { cv.width = Math.round(w * k); cv.height = Math.round(hh * k); gl.viewport(0, 0, cv.width, cv.height); }
        gl.uniform2f(uR, w, hh); gl.uniform1f(uT, t); gl.uniform1f(uK, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    },
  };
}

/* ---------------------------------------------------------------- sounds, made in code */
let AC: AudioContext | null = null;
function note(f: number, at: number, v: number, dur: number, type: OscillatorType = "sine") {
  try {
    AC = AC || new (window.AudioContext || (window as any).webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch { /* no audio here */ }
}
const SOUND = {
  win: (v: number) => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => { note(f, i * 0.065, 0.06 * v, 0.7); note(f * 2, i * 0.065 + 0.02, 0.017 * v, 0.5); }),
  no: (v: number) => { note(220, 0, 0.075 * v, 0.12, "triangle"); note(185, 0.09, 0.075 * v, 0.16, "triangle"); },
  tick: (v: number) => note(1500, 0, 0.038 * v, 0.05, "triangle"),
  remove: (v: number) => { note(740, 0, 0.045 * v, 0.1); note(520, 0.05, 0.045 * v, 0.14); },
};

/* ---------------------------------------------------------------- the rolling total */
function Rolling({ text }: { text: string }) {
  const c = [...text]; let d = 0;
  return (
    <span className="cpw-sum"><span className="cpw-sr">{text}</span><span aria-hidden="true" className="cpw-digits">
      {c.map((x, i) => {
        const key = c.length - i;                                                 // keyed from the right, so cents stay cents
        return /[0-9]/.test(x)
          ? <span key={"d" + key} className="cpw-roll"><span style={{ transform: `translateY(${-Number(x) * 1.1}em)`, transitionDelay: `${d++ * 40}ms` }}>{"0123456789".split("").map((k) => <i key={k}>{k}</i>)}</span></span>
          : <span key={"s" + key}>{x}</span>;
      })}
    </span></span>
  );
}

/* ================================================================ component */
export default function CouponWave({
  items = ITEMS, currency = "USD", locale = "en-US", codes = CODES, onApply, onApplied, onRemove, onPay, showPay = true, uppercase = true,
  theme = "dark", accent = "#0071e3", colors, waveSpeed = 1, waveStrength = 1, softEdge = true, width = 414, sound = true, volume = 0.8,
  autoplay = true, idleDelay = 6000, labels, loadFont = true, backdrop = true, background, className, style,
}: CouponWaveProps) {
  const L = { ...LABELS, ...labels };
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null), host = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState(theme); useEffect(() => setMode(theme), [theme]);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "error" | "applied">("idle");
  const [error, setError] = useState(L.invalid);
  const [deal, setDeal] = useState<{ code: string; d: Discount } | null>(null);   // stays while its row folds away
  const [showSave, setShowSave] = useState(false);
  const [lowered, setLowered] = useState(false);                                  // the total shows the new price
  const [say, setSay] = useState("");

  const fmt = useMemo(() => { const f = new Intl.NumberFormat(locale, { style: "currency", currency }); return (v: number) => f.format(v); }, [locale, currency]);
  const subtotal = round(items.reduce((s, i) => s + i.price, 0));
  const saved = savedBy(deal?.d ?? null, subtotal);
  const off = (d: Discount) => d.label ?? (d.amount != null ? L.amountOff.replace("{value}", fmt(d.amount)) : L.percentOff.replace("{value}", String(d.percent ?? 0)));
  const totals = (c: string | null, s: number): CouponTotals => ({ code: c, subtotal, saved: s, total: round(subtotal - s) });

  const wave = useRef<Wave | null>(null), timers = useRef<number[]>([]), run = useRef(0);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const stopAll = useCallback((fade = false) => { run.current++; timers.current.forEach(clearTimeout); timers.current = []; wave.current?.end(fade); wave.current = null; }, []);
  useEffect(() => () => stopAll(), [stopAll]);
  const hear = (k: keyof typeof SOUND) => { if (sound && volume > 0) SOUND[k](volume); };

  useEffect(() => {
    if (!loadFont || document.querySelector('link[href*="family=Inter"]')) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l);
  }, [loadFont]);

  /* ---- the moment it works ---- */
  const ripple = () => {
    const c = card.current, f = field.current, h = host.current; if (!c || !f || !h || reduced()) return;
    const hb = h.getBoundingClientRect(), fb = f.getBoundingClientRect(), k = hb.width / (h.clientWidth || 1) || 1, speed = Math.max(0.2, waveSpeed);
    const ox = (fb.right - hb.left) / k - 47, oy = (fb.top + fb.height / 2 - hb.top) / k;
    wave.current?.run({ x: ox, y: oy, dark: mode === "dark", colors: colors?.length ? colors : mode === "dark" ? DARK_WAVE : LIGHT_WAVE, speed, strength: waveStrength });
    if (!c.animate) return;
    c.animate([{ transform: "scale(1)" }, { transform: "scale(.988)", offset: 0.22 }, { transform: "scale(1)" }], { duration: 620, easing: "cubic-bezier(.3,.7,.3,1)" });
    c.querySelectorAll<HTMLElement>("[data-w] > *").forEach((m) => {
      const b = m.getBoundingClientRect(), dx = (b.left + b.width / 2 - hb.left) / k - ox, dy = (b.top + b.height / 2 - hb.top) / k - oy, d = Math.hypot(dx, dy) || 1, x = dx / d, y = dy / d;
      const at = (push: number, s: number) => ({ transform: `translate(${x * push}px,${y * push}px)`, textShadow: `${-x * s}px ${-y * s}px 0 rgba(255,60,130,${s * 0.3}),${x * s}px ${y * s}px 0 rgba(40,150,255,${s * 0.3})` });
      m.animate([{ ...at(0, 0), easing: "cubic-bezier(.2,.8,.3,1)" }, { ...at(6, 1.6), offset: 0.28, easing: "cubic-bezier(.4,0,.3,1)" }, { ...at(-1.5, 0.3), offset: 0.66, easing: "ease-in-out" }, at(0, 0)], { duration: 820, delay: reachedAt(d) / speed });
    });
    c.querySelector(".cpw-glint")?.animate([{ transform: "translateX(100%)" }, { transform: "translateX(-100%)" }], { duration: 900, delay: reachedAt(90) / speed, easing: "cubic-bezier(.4,0,.3,1)" });
  };
  const ready = () => { wave.current?.end(); wave.current = host.current && !reduced() ? makeWave(host.current) : null; };
  const win = (c: string, d: Discount, person: boolean) => {
    const s = savedBy(d, subtotal), t = totals(c, s);
    setDeal({ code: c, d }); setStatus("applied"); ripple();
    later(() => setShowSave(true), 140); later(() => setLowered(true), 300);
    if (!person) return;
    hear("win"); card.current?.focus({ preventScroll: true });
    setSay(`${c}: ${L.save} ${fmt(s)}. ${L.total} ${fmt(t.total)}.`); onApplied?.(t);
  };
  const lose = (msg: string) => {
    wave.current?.end(); wave.current = null; setError(msg); setStatus("error"); hear("no");
    if (!reduced()) field.current?.animate?.([0, -6, 5, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 360, easing: "ease-out" });
    later(() => { input.current?.focus({ preventScroll: true }); input.current?.select(); }, 0);
  };
  const submit = async () => {
    const c = code.trim(); if (!c || status === "checking" || status === "applied") return;
    stopAll(); const mine = run.current; hear("tick"); setStatus("checking"); ready();
    const t0 = performance.now(); let r: Discount | string | null = null, broke = false;
    try { r = onApply ? await onApply(c) : codes[c] ?? null; } catch { broke = true; }
    await new Promise((res) => setTimeout(res, Math.max(0, 550 - (performance.now() - t0))));   // never a flash of a spinner
    if (mine !== run.current) return;
    if (broke) lose(L.failed); else if (typeof r === "string") lose(r); else if (!r) lose(L.invalid); else win(c, r, true);
  };
  const clear = (person: boolean) => {
    const had = deal?.code ?? null; stopAll(true); setStatus("idle"); setCode(""); setShowSave(false); setLowered(false);
    if (!person) return;
    hear("remove"); setSay(""); if (had) onRemove?.(totals(null, 0)); later(() => input.current?.focus({ preventScroll: true }), 60);
  };
  const type = (v: string) => { const t = v.replace(/\s/g, ""); setCode(uppercase ? t.toUpperCase() : t); if (status === "error") setStatus("idle"); };

  /* ---- autoplay: a silent tour while nobody touches it ---- */
  const api = useRef({ win, clear, ready }); api.current = { win, clear, ready };
  const demo = Object.keys(codes)[0], demoDeal = demo ? codes[demo] : undefined;
  useEffect(() => {
    const el = root.current; if (!autoplay || !demo || !demoDeal || !el || reduced()) return;
    let turn = 0, stage: "" | "typing" | "checking" | "applied" = "", wait = 0, seen = true;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const tour = async () => {
      const mine = ++turn, on = () => mine === turn;
      while (on()) {
        if (document.hidden || !seen) { await sleep(500); continue; }
        api.current.clear(false); stage = "typing"; await sleep(900);
        for (let i = 1; i <= demo.length && on(); i++) { setCode(demo.slice(0, i)); await sleep(95); }
        await sleep(420); if (!on()) return;
        stage = "checking"; setStatus("checking"); api.current.ready(); await sleep(650); if (!on()) return;
        stage = "applied"; api.current.win(demo, demoDeal, false); await sleep(5200);
      }
    };
    const again = () => { clearTimeout(wait); wait = window.setTimeout(() => (el.contains(document.activeElement) && document.activeElement === input.current ? again() : tour()), Math.max(1000, idleDelay)); };
    const touch = (e: Event) => {
      if (stage === "typing" || stage === "checking") {
        stopAll(); setStatus("idle"); setCode(e.target === input.current ? "" : demo);   // their own typing, or a code ready to apply
      }
      turn++; stage = ""; again();
    };
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([x]) => { seen = x.isIntersecting; }) : null; io?.observe(el);
    el.addEventListener("pointerdown", touch, true); el.addEventListener("keydown", touch, true);
    wait = window.setTimeout(tour, 700);
    return () => {
      turn++; clearTimeout(wait); io?.disconnect(); el.removeEventListener("pointerdown", touch, true); el.removeEventListener("keydown", touch, true);
      if (stage) api.current.clear(false);
    };
    // the tour reads everything else through `api`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, idleDelay, demo, stopAll]);

  const applied = status === "applied", busy = status === "checking";
  const pick = (c: string) => { if (busy) return; if (applied) clear(false); setStatus("idle"); setCode(c); hear("tick"); };
  return (
    <div ref={root} data-theme={mode} className={"cpw" + (backdrop ? " cpw-page" : "") + (className ? " " + className : "")}
      style={{ ["--cpw-accent" as any]: accent, ["--cpw-w" as any]: `${width}px`, ...(background ? { ["--cpw-bg" as any]: background } : null), ...style }}>
      <style>{CSS}</style>
      <div ref={card} className={"cpw-card" + (softEdge ? "" : " cpw-hard")} tabIndex={-1}>
        <span className="cpw-edge" aria-hidden="true" />
        {items.map((it, i) => <div className="cpw-row cpw-item" data-w key={i}><span>{it.name}</span><span>{fmt(it.price)}</span></div>)}

        <div ref={field} role="group" aria-label={L.field} aria-busy={busy}
          className={"cpw-field" + (code ? "" : " cpw-empty") + (busy ? " cpw-wait" : "") + (applied ? " cpw-ok" : "") + (status === "error" ? " cpw-bad" : "")}>
          <label>
            <input ref={input} value={code} readOnly={busy} autoComplete="off" autoCorrect="off" autoCapitalize={uppercase ? "characters" : "none"} spellCheck={false} enterKeyHint="go"
              aria-invalid={status === "error"} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }} />
            <span className="cpw-label">{L.field}</span>
          </label>
          <span className="cpw-shape" />
          <button type="button" className="cpw-apply" disabled={!code || applied} onClick={submit}>{L.apply}</button>
          <span className="cpw-spin" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <i key={i} style={{ transform: `rotate(${i * 45}deg)`, animationDelay: `${-0.8 + i * 0.1}s` }} />)}</span>
          <div className="cpw-done">
            <svg className="cpw-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
            <b>{deal?.code}</b><em>{deal ? off(deal.d) : ""}</em>
            <button type="button" aria-label={L.remove} onClick={() => clear(true)}><span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></span></button>
          </div>
        </div>
        <div className={"cpw-fold" + (status === "error" ? " cpw-on" : "")}><div><div className="cpw-err" role="alert">{status === "error" ? error : "\u00a0"}</div></div></div>
        <div className={"cpw-fold" + (showSave ? " cpw-on" : "")}><div><div className="cpw-row cpw-save" data-w><span>{L.save}</span><span>−{fmt(saved)}</span></div></div></div>

        <div className="cpw-row cpw-total" data-w><span>{L.total}</span><Rolling text={fmt(lowered ? round(subtotal - saved) : subtotal)} /></div>
        {showPay && <button type="button" className="cpw-pay" onClick={() => { hear("tick"); onPay?.(totals(applied && deal ? deal.code : null, applied ? saved : 0)); }}>{L.pay}<span className="cpw-glint" aria-hidden="true" /></button>}
        <div ref={host} className="cpw-wave" aria-hidden="true" />
        <div className="cpw-sr" aria-live="polite">{say}</div>
      </div>
      {backdrop && (
        <div className="cpw-demo">
          {!onApply && Object.keys(codes).length > 0 && <span>{L.demoCodes}</span>}
          {!onApply && Object.keys(codes).slice(0, 2).map((c) => <button type="button" key={c} onClick={() => pick(c)}>{c}</button>)}
          <button type="button" onClick={() => { const el = root.current!; el.classList.add("cpw-swap"); setMode(mode === "dark" ? "light" : "dark"); hear("tick"); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("cpw-swap"))); }}>{mode === "dark" ? L.light : L.dark}</button>
        </div>)}
    </div>
  );
}

const CSS = `
/* kit-shield: a site's own resets must not change the component */
.cpw, .cpw *, .cpw *::before, .cpw *::after { box-sizing: border-box; }
.cpw button, .cpw input { font: inherit; color: inherit; letter-spacing: inherit; line-height: inherit; border: 0; background: none; padding: 0; margin: 0; outline: 0; border-radius: 0; box-shadow: none; appearance: none; }
.cpw button { cursor: pointer; touch-action: manipulation; }
.cpw svg, .cpw canvas { display: block; max-width: none; }
.cpw i, .cpw em { font-style: normal; } .cpw b { font-weight: 500; }

.cpw{--cpw-bg:#f3f3f2;--card:#fff;--ink:#1d1d1f;--muted:#6e6e73;--line:#e8e8ed;--line2:#d2d2d7;--fill:#f5f5f7;--btn:#e8e8ed;--btnh:#ebebf0;--btnp:#dedee3;--bad:#e30000;--badbg:#fff2f4;--ring:color-mix(in srgb,var(--cpw-accent) 55%,transparent);--open:cubic-bezier(.32,.08,.24,1);--expand:cubic-bezier(.52,.16,.24,1);
  position:relative;width:100%;max-width:calc(var(--cpw-w) + 30px);color:var(--ink);font:400 17px/1.47059 Inter,system-ui,sans-serif;letter-spacing:-.022em;-webkit-font-smoothing:antialiased;text-align:left}
.cpw[data-theme=dark]{--cpw-bg:#000;--card:#1d1d1f;--ink:#f5f5f7;--muted:#98989d;--line:#333336;--line2:#48484c;--fill:#2a2a2d;--btn:#3a3a3d;--btnh:#424245;--btnp:#333336;--bad:#ff6961;--badbg:#2e1c1e}
/* DEMO ONLY: the page around the card */
.cpw.cpw-page{max-width:none;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:56px 4px;background:var(--cpw-bg);overflow:hidden}
.cpw .cpw-card{position:relative;isolation:isolate;width:100%;max-width:calc(var(--cpw-w) + 30px);padding:40px;outline:0}
/* soft edge: three blurred layers, each larger and softer */
.cpw .cpw-edge,.cpw .cpw-edge::before,.cpw .cpw-edge::after{position:absolute;background:var(--card);border-radius:30px}
.cpw .cpw-edge{inset:15px;z-index:-1;filter:blur(3px)}
.cpw .cpw-edge::before,.cpw .cpw-edge::after{content:"";z-index:-1}
.cpw .cpw-edge::before{inset:-6px;border-radius:34px;opacity:.55;filter:blur(7px)}
.cpw .cpw-edge::after{inset:-9px;border-radius:38px;opacity:.35;filter:blur(12px)}
.cpw .cpw-hard .cpw-edge{inset:12px;border-radius:24px;filter:none}.cpw .cpw-hard .cpw-edge::before,.cpw .cpw-hard .cpw-edge::after{display:none}
.cpw .cpw-wave{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;z-index:3}
.cpw .cpw-hard .cpw-wave{inset:12px;border-radius:24px;overflow:hidden}
.cpw[data-theme=dark] .cpw-wave{mix-blend-mode:screen}
.cpw .cpw-wave canvas{width:100%;height:100%}
.cpw .cpw-row{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-variant-numeric:tabular-nums}
.cpw .cpw-row>span:first-child{min-width:0;overflow-wrap:anywhere}
.cpw .cpw-item+.cpw-item{margin-top:8px}.cpw .cpw-item>span:first-child,.cpw .cpw-save>span:first-child{color:var(--muted)}

/* field */
.cpw .cpw-field{position:relative;height:56px;margin-top:24px;border:1px solid var(--line2);border-radius:14px;transition:border-color .1s linear,box-shadow .1s linear,background-color .1s linear}
.cpw .cpw-field:not(.cpw-ok):has(input:focus){border-color:var(--cpw-accent);box-shadow:0 0 0 4px var(--ring)}
.cpw .cpw-field.cpw-bad{border-color:var(--bad);background:var(--badbg)}
.cpw .cpw-field label{position:absolute;inset:0;display:block;margin:0;cursor:text}
.cpw .cpw-field input{width:100%;height:100%;padding:18px 104px 4px 15px}
.cpw .cpw-label{position:absolute;left:15px;top:0;line-height:54px;color:var(--muted);pointer-events:none;transform-origin:left center;transition:transform .125s ease-in}
.cpw .cpw-field input:focus~.cpw-label,.cpw .cpw-field:not(.cpw-empty) .cpw-label{transform:translateY(-12px) scale(.70588)}
/* the button and the applied code are one shape: the button opens until it is the field */
.cpw .cpw-shape{position:absolute;inset:-1px;border-radius:14px;background:var(--btn);clip-path:inset(6px 6px 6px calc(100% - 88px) round 8px);transition:clip-path .56s var(--expand),background-color .1s linear;pointer-events:none}
.cpw .cpw-apply{position:absolute;right:0;top:0;bottom:0;width:93px;font-weight:500;transition:opacity .1s linear}
.cpw .cpw-apply:disabled{cursor:default;opacity:.5}
.cpw .cpw-field:has(.cpw-apply:focus-visible){box-shadow:0 0 0 4px var(--ring)}
.cpw .cpw-field:has(.cpw-apply:active:not(:disabled)) .cpw-shape{background:var(--btnp)}
.cpw .cpw-spin{position:absolute;right:35px;top:17px;width:20px;height:20px;opacity:0;pointer-events:none}
.cpw .cpw-spin i{position:absolute;left:9px;top:0;width:2px;height:6px;border-radius:1px;background:var(--ink);transform-origin:1px 10px;opacity:.15;animation:cpw-sp .8s linear infinite paused}
@keyframes cpw-sp{0%{opacity:.9}100%{opacity:.15}}
.cpw .cpw-wait .cpw-apply{opacity:0}.cpw .cpw-wait .cpw-spin{opacity:1}.cpw .cpw-wait .cpw-spin i{animation-play-state:running}
.cpw .cpw-done{position:absolute;inset:0;display:flex;align-items:center;gap:8px;padding:0 5px 0 15px;opacity:0;visibility:hidden}
.cpw .cpw-done svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cpw .cpw-tick path{stroke-dasharray:14;stroke-dashoffset:14}
.cpw .cpw-done b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cpw .cpw-done em{color:var(--muted);white-space:nowrap}
.cpw .cpw-done button{margin-left:auto;width:44px;height:44px;display:grid;place-items:center;color:var(--muted);flex:none}
.cpw .cpw-done button span{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;transition:background-color .1s linear}.cpw .cpw-done button svg{width:14px;height:14px}
.cpw .cpw-done button:focus-visible span{box-shadow:0 0 0 4px var(--ring)}
.cpw .cpw-field.cpw-ok{border-color:transparent}
.cpw .cpw-ok .cpw-shape{clip-path:inset(0 0 0 0 round 14px);background:var(--fill);transition:clip-path .56s var(--expand),background-color .4s linear .16s}
.cpw .cpw-ok label,.cpw .cpw-ok .cpw-apply,.cpw .cpw-ok .cpw-spin{opacity:0;visibility:hidden}
.cpw .cpw-ok .cpw-done{opacity:1;visibility:visible;transition:opacity .36s var(--open) .24s}
.cpw .cpw-ok .cpw-tick path{stroke-dashoffset:0;transition:stroke-dashoffset .36s var(--open) .4s}

/* rows that unfold */
.cpw .cpw-fold{display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows .4s var(--open),opacity .2s linear,visibility 0s .4s}
.cpw .cpw-fold.cpw-on{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows .4s var(--open),opacity .3s linear .08s}
.cpw .cpw-fold>div{overflow:hidden;min-height:0;margin:0 -10px;padding:0 10px}
.cpw .cpw-err{color:var(--bad);font-size:14px;line-height:1.42859;letter-spacing:-.016em;padding:8px 0 0 15px}.cpw .cpw-save{padding-top:20px}
.cpw .cpw-total{margin-top:24px;padding-top:20px;border-top:1px solid var(--line);align-items:center}
.cpw .cpw-sum{position:relative;font-size:40px;letter-spacing:-.03em;line-height:1.1;white-space:nowrap}
.cpw .cpw-digits{display:inline-flex}
.cpw .cpw-roll{display:inline-block;overflow:hidden;height:1.1em}.cpw .cpw-roll>span{display:block;transition:transform .9s cubic-bezier(.2,.9,.25,1)}.cpw .cpw-roll i{display:block;height:1.1em}

.cpw .cpw-pay{position:relative;z-index:4;overflow:hidden;display:block;width:100%;height:52px;margin-top:20px;border-radius:14px;background:var(--cpw-accent);color:#fff;font-weight:500;text-align:center;transition:filter .1s linear,transform .1s linear}
.cpw .cpw-pay:active{filter:brightness(.94);transform:scale(.98)}.cpw .cpw-pay:focus-visible{box-shadow:0 0 0 4px var(--ring)}
.cpw .cpw-glint{position:absolute;inset:0;transform:translateX(100%);background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.38) 50%,transparent 70%);pointer-events:none}
@media(hover:hover){.cpw .cpw-pay:hover:not(:active){filter:brightness(1.06)}.cpw .cpw-field:not(.cpw-ok,.cpw-wait):has(.cpw-apply:hover:not(:disabled,:active)) .cpw-shape{background:var(--btnh)}.cpw .cpw-done button:hover span{background:var(--btn);color:var(--ink)}}
.cpw .cpw-demo{position:absolute;left:0;right:0;bottom:10px;display:flex;align-items:center;justify-content:center;gap:4px;font-size:14px;letter-spacing:-.016em;color:var(--muted)}
.cpw .cpw-demo button{color:var(--ink);padding:8px;border-radius:8px}.cpw .cpw-demo button:focus-visible{box-shadow:0 0 0 4px var(--ring)}
.cpw .cpw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(max-width:420px){.cpw .cpw-card{padding:36px 30px}}
.cpw.cpw-swap *,.cpw.cpw-swap{transition:none!important}
@media(prefers-reduced-motion:reduce){.cpw *{transition-duration:.01s!important;transition-delay:0s!important}}
`;
```
