# Prompt: "RadialCta", a call to action whose press sends a ring of colour across the page and turns it from light to dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `RadialCta.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** one soft blue button in the middle of a quiet page, with "Click me" under it.
> - **Press:** a ring of colour (pink, peach, violet, blue, pale cyan) leaves the exact point that was touched, crosses the page and turns it from light to dark behind it. Press again and it turns back.
> - **Hold, then let go:** a wider wave. Presses can overlap, up to five at once.
> - **Dot grid:** fine dots show only while a wave passes over them, and move with it. At rest the page is plain.
> - **The letters carry the wave:** every few seconds "Get started" ripples from its middle, letters rising one after another. Under the mouse the nearest letters lift. Pressed, they lean toward the finger; let go, and the ripple runs from there as the big wave leaves. The button itself stays one plain colour.
> - **Press:** the button sinks a little and settles. No shadow, no border.
> - **Autoplay (on by default):** it presses itself, silently, and calls none of your callbacks. A click, key or mouse move stops it at once; it starts again after 6 s of quiet.
> - **Sounds** are made in code and play only on what a person does.

## Exact measurements
| part | value |
|---|---|
| page | light `#f3f3f2`, dark `#0a0a0c`; one screen tall |
| button | 54px tall, padding 16 x 30, radius 99, `#0071e3`; Inter 400 17px / 22px, -.022em, white |
| button states | hover brightness 1.05; press scale .965 on a spring (300 / 20); focus ring 4px, 3px away |
| hint | 14px / 20px, 16px under the button; `#6e6e73` on light, `#a1a1a6` on dark |
| ring colours, outside to inside | `#ff85b3 #ff9980 #b385ff #5294ff #8cedf5` |
| wave | WebGL, 1.7 s, slowing down; width 46px + 17% of its radius; edge wobbles by 2.8% so it is never a perfect circle |
| hold | after 180ms the wave grows, up to 1.7x at .8 s |
| wave through the letters | every 3.2 s, 1.5 s long; letters rise up to 5.5px; on release .62 s |
| dots | 26px apart, 1.3px radius, pushed up to 11px |

## Props
| prop | default | |
|---|---|---|
| `label` / `hint` | `"Get started"` / `"Click me"` | `hint=""` hides the line |
| `onClick` | none | a person pressed the button |
| `onTurn` | none | `(dark) => void`, a person's press turned the page: switch your own theme here |
| `defaultDark` | `false` | start on the dark side |
| `turn` | `true` | `false`: the wave passes and the page stays as it is |
| `light` / `dark` | `"#f3f3f2"` / `"#0a0a0c"` | page colours, hex |
| `colors` | the ring above | five hex colours, outside to inside |
| `accent` | `"#0071e3"` | the button |
| `duration` | `1700` | ms for the wave to cross |
| `strength` | `1` | width and push of the wave, 0.5 to 2 |
| `dots` | `true` | the dot grid |
| `sound` / `volume` | `true` / `0.6` | |
| `haptics` | `true` | short buzz on phones that support it |
| `disabled` | `false` | |
| `invite` | `true` | the small wave through the letters every few seconds |
| `autoplay` / `idleDelay` | `true` / `6000` | set `autoplay={false}` on a real page |
| `loadFont` | `true` | adds Inter from Google Fonts once |
| `backdrop` | `true` | the section around the button. `false`: just the button; the ring passes over your own page and nothing is repainted |
| `className` / `style` | none | e.g. `style={{ minHeight: 520 }}` |

## On a real page
```tsx
// a hero section that turns with the button
<RadialCta autoplay={false} label="Start free" hint="" style={{ minHeight: 520 }} onClick={() => signUp()} />

// only the button, on your own page
<RadialCta autoplay={false} backdrop={false} hint="" onTurn={(dark) => document.documentElement.classList.toggle("dark", dark)} />
```

## Behaviour
- It draws only while something moves; between waves nothing runs.
- Without WebGL, or with reduced motion, the page changes with a short fade instead of the wave. Everything else works the same.
- Keyboard: Enter and Space send the wave from the middle of the button.
- No dependencies. Works in Next.js (`"use client"`, nothing touches the window while rendering on the server).

## The code
```tsx
"use client";
/**
 * RadialCta — a call to action that turns the whole page. React 18/19, no dependencies.
 *
 *  Press it: a soft ring of colour leaves the exact point that was touched, crosses the page and changes it from light to
 *    dark behind it. Press again and it goes back. Hold before letting go for a wider wave. Presses can overlap (up to 5).
 *  A fine dot grid shows only while a wave passes over it, and moves with it.
 *  The wave is one WebGL shader; it draws only while something moves. Without WebGL, or with reduced motion, the page
 *    changes with a short fade instead.
 *  Sounds are made in code and play only on what a person does. sound={false} turns them off.
 *  Autoplay (demo, on by default): it presses itself, silently, and calls none of your callbacks. Any touch, key or mouse
 *    move stops it; it starts again after `idleDelay` ms of quiet. Set autoplay={false} on a real page.
 *  backdrop (default true): the section around the button, which the wave repaints.
 *  backdrop={false} is just the button: the ring of colour passes over your own page and nothing is repainted.
 */
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";

export type RadialCtaProps = {
  label?: ReactNode;                     // "Get started"
  hint?: ReactNode;                      // the soft line under it ("Click me"); "" or null hides it
  /** Runs when a person presses the button. */
  onClick?: (e: ReactMouseEvent<HTMLButtonElement>) => void;
  /** Runs with the new state when a person's press turns the page. Switch your own theme here. */
  onTurn?: (dark: boolean) => void;
  defaultDark?: boolean;                 // start on the dark side (false)
  turn?: boolean;                        // false: the wave passes and the page stays as it is
  light?: string;                        // page colour, light side, hex (#f3f3f2)
  dark?: string;                         // page colour, dark side, hex (#0a0a0c)
  colors?: [string, string, string, string, string];  // the ring, outside to inside, hex
  accent?: string;                       // button colour (#0071e3)
  duration?: number;                     // ms for the wave to cross (1700)
  strength?: number;                     // width and push of the wave, 0.5–2 (1)
  dots?: boolean;                        // the dot grid (true)
  sound?: boolean;
  volume?: number;                       // 0–1 (0.6)
  haptics?: boolean;                     // short buzz on phones that support it (true)
  disabled?: boolean;
  invite?: boolean;                      // a small wave through the letters every few seconds (true)
  autoplay?: boolean;
  idleDelay?: number;                    // ms of quiet before the demo starts again (6000)
  loadFont?: boolean;                    // adds Inter from Google Fonts (true)
  backdrop?: boolean;
  className?: string;
  style?: CSSProperties;                 // e.g. { minHeight: 520 }
};

const RING: [string, string, string, string, string] = ["#ff85b3", "#ff9980", "#b385ff", "#5294ff", "#8cedf5"];
const N = 5;
const rgb = (h: string) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s.slice(0, 6), 16) || 0; return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_s;uniform float u_d,u_b,u_bare,u_dots;uniform vec4 u_w[${N}],u_c[${N}];uniform vec3 u_r[5],u_l,u_k;
vec3 ramp(float x){x=clamp(x,0.,1.)*4.;
  return x<1.?mix(u_r[0],u_r[1],smoothstep(0.,1.,x)):x<2.?mix(u_r[1],u_r[2],smoothstep(1.,2.,x)):x<3.?mix(u_r[2],u_r[3],smoothstep(2.,3.,x)):mix(u_r[3],u_r[4],smoothstep(3.,4.,x));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,u_s.y*u_d-gl_FragCoord.y)/u_d;float dk=u_b,vis=0.,glow=0.;vec2 off=vec2(0.);vec3 sp=vec3(0.);
  for(int i=0;i<${N};i++){vec4 w=u_w[i],k=u_c[i];if(k.y<=0.)continue;
    vec2 v=p-w.xy;float d=length(v),a=atan(v.y,v.x),r=w.z;
    float wob=(sin(a*3.+k.z*2.6)*.5+sin(a*5.-k.z*3.4+1.7)*.3+sin(a*2.+k.z*1.3+4.)*.4)*.028*r;
    float W=46.+r*.17*w.w,x=(d-r-wob)/W;
    dk=mix(dk,k.x,1.-smoothstep(-.55,.05,x));
    float e=exp(-pow(abs(x+.12)*1.45,2.4))*k.y;
    glow=glow+e*(1.-glow);sp=mix(sp,ramp(.5-x*.42+.05*sin(a*2.+k.z)),glow>.0001?e/glow:0.);
    vis=max(vis,exp(-(x*.62+.25)*(x*.62+.25))*k.y);
    off+=v/max(d,1.)*(sin(x*3.6)*exp(-x*x*.7))*11.*w.w*k.y;}
  vec3 lit=mix(mix(sp,vec3(1.),.16),sp*1.02,dk);
  vec2 q=mod(p+off,26.)-13.;float dt=smoothstep(1.75,.85,length(q))*vis*u_dots*.55;vec3 ink=mix(vec3(.05),vec3(1.),max(dk,glow));
  float g=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.;
  if(u_bare>.5){float a=glow*.93;vec3 c=lit*a;c=mix(c,ink,dt);a=mix(a,1.,dt);gl_FragColor=vec4(c+g*a,a);}
  else{vec3 o=mix(mix(u_l,u_k,dk),lit,glow*.93);gl_FragColor=vec4(mix(o,ink,dt)+g*min(1.,vis*4.),1.);}
}`;

/* ---------------------------------------------------------------- sound */
let ac: AudioContext | null = null;
function whoosh(power: number, up: boolean, volume: number) {
  try {
    ac = ac || new (window.AudioContext || (window as any).webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime + 0.005, out = ac.createGain(); out.gain.value = Math.max(0, Math.min(1, volume)) * 0.83; out.connect(ac.destination);
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.22);
    og.gain.setValueAtTime(0.55 * power, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); o.connect(og).connect(out); o.start(t); o.stop(t + 0.3);
    const L = 1.3, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * L), ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = buf; f.type = "bandpass"; f.Q.value = 0.8;
    f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(up ? 2600 : 1500, t + 0.5); f.frequency.exponentialRampToValueAtTime(500, t + L);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13 * power, t + 0.16); g.gain.exponentialRampToValueAtTime(0.0001, t + L);
    n.connect(f).connect(g).connect(out); n.start(t); n.onended = () => out.disconnect();
  } catch { /* no audio: the wave still runs */ }
}

/* ---------------------------------------------------------------- the letters: a small wave of their own */
type Charm = { hover: (x: number, on: boolean) => void; hold: (down: boolean, x?: number | null) => void; burst: (x: number) => void; invite: () => void; stop: () => void };

function charm(btn: HTMLElement, live: { current: RadialCtaProps }): Charm {
  let rings: { x: number; t0: number; T: number; amp: number }[] = [], letters: { el: HTMLElement; x: number }[] = [];
  let raf = 0, last = 0, W = 0, px = 0, hx = 0, glow = 0, over = false, down = false, k = 0, cx = 0, dead = false;
  const local = (x: number) => { const b = btn.getBoundingClientRect(); return ((x - b.left) / (b.width || 1)) * btn.offsetWidth; };
  const read = () => { W = btn.offsetWidth; letters = [...btn.querySelectorAll<HTMLElement>(".rcta-lb > span")].map((el) => ({ el, x: el.offsetLeft + el.offsetWidth / 2 })); };
  const loop = (now: number) => {
    const dt = Math.max(0.004, Math.min(0.032, (now - last) / 1000)), e = 1 - Math.exp(-dt * 14); last = now;
    hx += (px - hx) * e; glow += ((over ? 1 : 0) - glow) * (1 - Math.exp(-dt * 9)); k += ((down ? 1 : 0) - k) * (1 - Math.exp(-dt * (down ? 11 : 16)));
    rings = rings.filter((g) => now - g.t0 < g.T);
    const live2 = rings.map((g) => { const q = (now - g.t0) / g.T, far = Math.max(g.x, W - g.x) + 34; return { x: g.x, r: (1 - Math.pow(1 - q, 1.8)) * far - 8, a: g.amp * Math.min(1, q * 8) * (1 - Math.pow(q, 4)) }; });
    for (const l of letters) {
      let up = glow * 3 * Math.exp(-Math.pow((l.x - hx) / 24, 2)), dx = 0;
      for (const g of live2) up += 5.5 * g.a * Math.exp(-Math.pow((Math.abs(l.x - g.x) - g.r) / 20, 2));
      if (k > 0.004) { dx = (cx - l.x) * 0.07 * k; up *= 1 - k; }
      l.el.style.transform = Math.abs(up) + Math.abs(dx) > 0.02 ? `translate3d(${dx.toFixed(2)}px,${(-up).toFixed(2)}px,0)` : "";
    }
    const on = rings.length > 0 || down || k > 0.004 || glow > 0.004;
    if (!on) { letters.forEach((l) => (l.el.style.transform = l.el.style.willChange = "")); }
    raf = on ? requestAnimationFrame(loop) : 0;
  };
  const go = () => { if (raf || dead) return; read(); letters.forEach((l) => (l.el.style.willChange = "transform")); last = performance.now(); raf = requestAnimationFrame(loop); };
  const ring = (x: number, T: number, amp: number) => { if (rings.length > 4) rings.shift(); rings.push({ x, t0: performance.now(), T, amp }); go(); };
  return {
    hover: (x, on) => { if (on) { px = local(x); if (glow < 0.02) hx = px; } over = on; go(); },
    hold: (d, x) => { if (d === down) return; down = d; if (d) cx = x == null ? btn.offsetWidth / 2 : local(x); go(); },
    burst: (x) => ring(local(x), 620, 1),
    invite: () => { if (!down && !over && !rings.length) ring(btn.offsetWidth / 2, 1500, 0.9); },
    stop: () => { dead = true; cancelAnimationFrame(raf); letters.forEach((l) => (l.el.style.transform = l.el.style.willChange = "")); },
  };
}

/* ---------------------------------------------------------------- the wave */
type Wave = { x: number; y: number; to: number; power: number; reach: number; t0: number };
type Engine = { fire: (x: number | null, y: number | null, power: number, person: boolean) => void; press: (down: boolean, x?: number | null) => void; hover: (x: number, on: boolean) => void; stir: () => void; repaint: () => void; stop: () => void };

function engine(root: HTMLElement, btn: HTMLElement, live: { current: RadialCtaProps }, setDark: (d: boolean) => void, startDark: boolean): Engine {
  const bare = live.current.backdrop === false, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); cv.className = bare ? "rcta-over" : "rcta-cv";
  if (bare) cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000;display:none";
  (bare ? document.body : root).prepend(cv);
  let gl: WebGLRenderingContext | null = null, U: Record<string, WebGLUniformLocation | null> = {};
  let waves: Wave[] = [], base = startDark ? 1 : 0, to = base, raf = 0, last = 0, sc = 1, sv = 0, st = 1, D = 1, w = 0, h = 0, seen = true, dead = false;
  let idle = 0, step = 0, nudge = 0;
  const own = still ? null : charm(btn, live);

  const setup = () => {
    gl = still ? null : cv.getContext("webgl", { antialias: false, alpha: bare, premultipliedAlpha: true }); if (!gl) return;
    const P = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as [number, string][]) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(P, s); }
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { gl = null; return; }
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const n of ["u_s", "u_d", "u_b", "u_bare", "u_dots", "u_w", "u_c", "u_r", "u_l", "u_k"]) U[n] = gl.getUniformLocation(P, n);
  };
  const size = () => {
    w = bare ? innerWidth : root.clientWidth; h = bare ? innerHeight : root.clientHeight; if (!w || !h) return;
    D = Math.min(devicePixelRatio || 1, 1.5, 2600 / Math.max(w, h)); const W = Math.round(w * D), H = Math.round(h * D);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl?.viewport(0, 0, W, H); } if (!raf) draw(performance.now());
  };
  const long = () => Math.max(300, live.current.duration ?? 1700);
  function draw(now: number) {
    const A = new Float32Array(N * 4), C = new Float32Array(N * 4), T = long(), p = live.current;
    while (waves.length && now - waves[0].t0 >= T) base = waves.shift()!.to;
    if (!gl || !w || !h) return;
    waves.forEach((v, i) => {
      const k = Math.max(0, (now - v.t0) / T);
      A.set([v.x, v.y, (1 - Math.pow(1 - k, 2.1)) * v.reach, v.power], i * 4); C.set([v.to, Math.min(1, k * 14) * (1 - Math.pow(k, 5)), (k * T) / 1000, 0], i * 4);
    });
    if (bare) cv.style.display = waves.length ? "block" : "none";
    gl.uniform2f(U.u_s, w, cv.height / D); gl.uniform1f(U.u_d, D); gl.uniform1f(U.u_b, base); gl.uniform1f(U.u_bare, bare ? 1 : 0); gl.uniform1f(U.u_dots, p.dots === false ? 0 : 1);
    gl.uniform4fv(U.u_w, A); gl.uniform4fv(U.u_c, C); gl.uniform3fv(U.u_r, new Float32Array((p.colors || RING).flatMap(rgb)));
    gl.uniform3fv(U.u_l, rgb(p.light || "#f3f3f2")); gl.uniform3fv(U.u_k, rgb(p.dark || "#0a0a0c")); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now: number) {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
    if (still) sc = st = 1; else for (let i = 0; i < 4; i++) { sv += (((st - sc) * 300 - sv * 20) * dt) / 4; sc += (sv * dt) / 4; }
    draw(now); const on = waves.length > 0 || Math.abs(st - sc) > 0.0004 || Math.abs(sv) > 0.003;
    btn.style.transform = on || st !== 1 ? `scale(${sc})` : ""; if (!on) { sc = st; sv = 0; } raf = on ? requestAnimationFrame(loop) : 0;
  }
  const go = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  const fire = (x: number | null, y: number | null, power: number, person: boolean) => {
    const p = live.current, c = bare ? { left: 0, top: 0 } : root.getBoundingClientRect(), b = btn.getBoundingClientRect(), turns = p.turn !== false;
    x = x ?? b.left + b.width / 2; y = y ?? b.top + b.height / 2; own?.burst(x); x -= c.left; y -= c.top;
    if (turns) { to = to ? 0 : 1; setDark(!!to); }
    if (gl) {
      if (waves.length >= N) base = waves.shift()!.to;
      const X = x, Y = y, far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([i, j]) => Math.hypot(X - i, Y - j)));
      waves.push({ x, y, to, power: power * Math.max(0.3, p.strength ?? 1), reach: far * 1.38 + 80, t0: performance.now() });
    } else base = to;
    sv += 1.1 * power;
    if (person) { if (p.sound !== false) whoosh(power, turns ? !!to : true, p.volume ?? 0.6); if (p.haptics !== false) navigator.vibrate?.(Math.round(10 * power)); if (turns) p.onTurn?.(!!to); }
    go();
  };
  const press = (down: boolean, x?: number | null) => { st = down ? 0.965 : 1; own?.hold(down, x); go(); };
  /* every few seconds a small wave runs through its letters, so it reads as something to press */
  const invite = () => { nudge = window.setTimeout(invite, 3200); if (live.current.invite !== false && !live.current.disabled && seen && !document.hidden) own?.invite(); };
  if (own) nudge = window.setTimeout(invite, 700);

  /* the demo presses the button by itself, until someone is there */
  const auto = () => live.current.autoplay !== false && !live.current.disabled && !still;
  const clear = () => { clearTimeout(idle); clearTimeout(step); };
  const play = () => { if (!auto()) return; if (!seen || document.hidden) { step = window.setTimeout(play, 700); return; }
    press(true); step = window.setTimeout(() => { press(false); fire(null, null, 1, false); step = window.setTimeout(play, long() + 1000); }, 420); };
  const stir = () => { clear(); press(false); if (auto()) idle = window.setTimeout(play, live.current.idleDelay ?? 6000); };

  const lost = (e: Event) => { e.preventDefault(); gl = null; waves = []; base = to; cv.style.visibility = "hidden"; };
  const back = () => { setup(); cv.style.visibility = ""; size(); draw(performance.now()); };
  cv.addEventListener("webglcontextlost", lost); cv.addEventListener("webglcontextrestored", back);
  setup(); if (!gl) cv.style.visibility = "hidden"; size();
  const ro = new ResizeObserver(size); ro.observe(root); addEventListener("resize", size);
  const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; }); io.observe(root);
  if (auto()) step = window.setTimeout(play, 2300);
  return { fire, press, stir, hover: (x, on) => own?.hover(x, on && !live.current.disabled), repaint: () => { if (!raf) draw(performance.now()); clear(); if (auto()) step = window.setTimeout(play, 900); },
    stop: () => { dead = true; clear(); clearTimeout(nudge); own?.stop(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("resize", size); cv.removeEventListener("webglcontextlost", lost); cv.removeEventListener("webglcontextrestored", back); gl?.getExtension("WEBGL_lose_context")?.loseContext(); cv.remove(); btn.style.transform = ""; } };
}

/* ---------------------------------------------------------------- component */
export default function RadialCta(props: RadialCtaProps) {
  const { label = "Get started", hint = "Click me", onClick, defaultDark = false, light = "#f3f3f2", dark = "#0a0a0c", colors, accent = "#0071e3", dots = true, disabled = false, autoplay = true, idleDelay = 6000, loadFont = true, backdrop = true, className, style } = props;
  const root = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), eng = useRef<Engine | null>(null), downAt = useRef(0), live = useRef(props), side = useRef(defaultDark);
  const [isDark, setIsDark] = useState(defaultDark);
  live.current = props;

  useEffect(() => {
    if (!loadFont || document.querySelector("link[data-cue-inter]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; l.setAttribute("data-cue-inter", ""); document.head.appendChild(l);
  }, [loadFont]);
  useEffect(() => { const e = engine(root.current!, btn.current!, live, (d) => { side.current = d; setIsDark(d); }, side.current); eng.current = e; return () => { eng.current = null; e.stop(); }; }, [backdrop]);
  const first = useRef(true), ring = (colors || RING).join();
  useEffect(() => { if (first.current) { first.current = false; return; } eng.current?.repaint(); }, [light, dark, ring, dots, autoplay, idleDelay, disabled]);

  const text = typeof label === "string" || typeof label === "number" ? String(label) : null;
  const stir = () => eng.current?.stir(), up = () => eng.current?.press(false);
  return (
    <div ref={root} data-side={isDark ? "dark" : "light"} className={"rcta" + (backdrop ? " rcta-page" : "") + (className ? " " + className : "")}
      style={{ ["--rcta-accent" as any]: accent, ...(backdrop ? { background: isDark ? dark : light } : null), ...style }}
      onPointerMove={(e) => { if (e.movementX || e.movementY) stir(); }} onPointerDownCapture={stir} onKeyDownCapture={stir}>
      <button ref={btn} type="button" className="rcta-btn" disabled={disabled}
        onPointerDown={(e) => { downAt.current = performance.now(); eng.current?.press(true, e.clientX); }} onPointerUp={up} onPointerCancel={up}
        onPointerMove={(e) => { if (e.pointerType === "mouse") eng.current?.hover(e.clientX, true); }} onPointerLeave={() => { up(); eng.current?.hover(0, false); }}
        onClick={(e) => {
          const held = downAt.current ? performance.now() - downAt.current : 0, real = e.detail > 0; downAt.current = 0;
          eng.current?.fire(real ? e.clientX : null, real ? e.clientY : null, 1 + Math.min(0.7, Math.max(0, held - 180) / 900), true); onClick?.(e);
        }} aria-label={text ?? undefined}>
        <span className="rcta-lb" aria-hidden={text ? true : undefined}>{text && /^[\u0000-\u024f\u2010-\u2027]*$/.test(text) ? text.split("").map((ch, i) => <span key={i}>{ch}</span>) : label}</span>
      </button>
      {hint ? <div className="rcta-hint" aria-hidden="true">{hint}</div> : null}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </div>
  );
}

const CSS = `
/* kit-shield: a site's own resets must not change the component */
.rcta, .rcta * { box-sizing: border-box; }
.rcta button { border: 0; margin: 0; outline: 0; box-shadow: none; appearance: none; -webkit-appearance: none; text-transform: none; }

.rcta{position:relative;display:inline-flex;flex-direction:column;align-items:center;font:400 17px/22px Inter,system-ui,sans-serif;letter-spacing:-.022em;-webkit-font-smoothing:antialiased}
.rcta.rcta-page{display:flex;justify-content:center;width:100%;min-height:100vh;overflow:hidden;isolation:isolate;transition:background-color .4s ease}
.rcta .rcta-cv{position:absolute;inset:0;width:100%;height:100%;display:block;max-width:none;pointer-events:none;z-index:-1}
.rcta .rcta-btn{position:relative;display:block;min-height:54px;padding:16px 30px;border-radius:99px;background:var(--rcta-accent);color:#fff;font:inherit;letter-spacing:inherit;text-align:center;white-space:nowrap;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:filter .15s linear}
@media(hover:hover){.rcta .rcta-btn:hover:not(:disabled){filter:brightness(1.05)}}
.rcta .rcta-btn:disabled{opacity:.4;cursor:default}
.rcta .rcta-lb{position:relative;display:block;pointer-events:none}
.rcta .rcta-lb>span{display:inline-block;white-space:pre}
.rcta .rcta-btn:focus-visible{outline:4px solid color-mix(in srgb,var(--rcta-accent) 60%,transparent);outline-offset:3px}
.rcta .rcta-hint{margin-top:16px;font-size:14px;line-height:20px;letter-spacing:-.01em;color:#6e6e73;text-align:center;pointer-events:none;transition:color .25s .06s}
.rcta.rcta-page .rcta-hint{position:absolute;left:0;right:0;top:calc(50% + 43px);margin:0}
.rcta.rcta-page[data-side=dark] .rcta-hint{color:#a1a1a6}
@media(prefers-reduced-motion:reduce){.rcta .rcta-btn{transition:none}}
`;
```
