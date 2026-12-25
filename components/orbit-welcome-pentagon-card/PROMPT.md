# Prompt: "OrbIntroCard", a square welcome card: five painted orbs fly in from a corner, ride a big circle, spiral in to a pentagon

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `OrbIntroCard.tsx`, **pixel for pixel** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** a full-width section with one square card centred in it. The light grey around the card (`#f2f2f0`, one screen tall) is **only the demo backdrop**; `backdrop={false}` = transparent, just the card. No packages: the orbs are one WebGL2 shader (plain circles if WebGL is missing).
> - **Card:** 420 × 420 (shrinks to fit, stays square), white, radius 28, no shadow, no border. Along the bottom 36% a **progressive blur** (1 → 3 → 7 → 14px in four masked layers, plus a light white fade): orbs come out of it soft and sharpen as they rise.
> - **Intro (~3.5s, starts when the card comes into view):** five painted orbs (40px, a soft glow in each orb's own colour, paint flowing in long blurred streaks) fly in **one by one** from the card's **bottom-left corner** in a **dead straight line** that just touches a big circle (radius 112), slide onto it at its own speed (210°/s) and ride it **up the right side**. When all five are on it the circle **spirals in** (keeps turning while it shrinks, 1.2s) and settles as a **pentagon** (radius 54) that keeps turning slowly. No two orbs ever come closer than about 68px.
> - **After the intro:** the text **Welcome to Orbit, let's set up your space.** (18px / 400) and a dark **Get started** button (44 tall, radius 22, 15px / 500) rise in under the pentagon.
> - **Controls:** click an orb → it pops (`onOrbPress`); **Get started** → reads **Let's go** for 1.6s (`onStart`); click the empty card after the intro, or Enter on the focused card → the intro plays again (`onReplay`). `from="right"` flies in from the bottom-right and turns the other way.
> - **Demo (`simulate`, on by default):** the intro replays every few seconds; any click, tap or key inside the card stops it. With reduced motion the card shows the finished pentagon.
> - The orbs and the text are demo content: pass your own `orbs` and `labels`.

## Props
| prop | default | what |
|---|---|---|
| orbs | 5 demo orbs | `{ id, name, colors: [deep, mid, light, accent] }[]` (5 are shown) |
| size / radius | 420 / 28 | card size and corner radius |
| from | 'left' | bottom corner the orbs fly in from |
| speed | 210 | how fast the big circle turns, °/s |
| labels | see `LABELS` | title, cta, started |
| colors | see `COLORS` | page, card, text, ctaBg, ctaText |
| blur | true | the progressive blur along the bottom |
| autoplay | true | play the intro when the card comes into view (`false`: show it finished) |
| simulate | true | demo replays; any touch inside stops them |
| backdrop | true | the grey demo page (`false`: transparent) |
| fontFamily / loadFont | 'Inter' / true | loaded from Google Fonts |
| className / style | — | on the root |
| onStart, onOrbPress, onReplay, onIntroEnd | — | one callback per action |

## The code
```tsx
"use client";
/**
 * OrbIntroCard — a square welcome card whose five painted orbs fly in and form a pentagon (React 18/19, no packages;
 *  the orbs are one WebGL2 shader).
 *  The intro (about 3.5 s, starts when the card comes into view): one by one the orbs fly in from the card's
 *  bottom-left corner in a dead straight line that just touches a big circle, slide onto it at its own speed and ride it
 *  up the right side. When all five are on it the circle spirals in (it keeps turning while it shrinks) and settles as a
 *  pentagon that then turns slowly. The text and the "Get started" button rise in under it.
 *  Inside each orb the paint flows in long blurred streaks, with a soft glow in the orb's own colour. The bottom of the
 *  card has a progressive blur, so orbs come out of it soft and sharpen as they rise.
 *  - Click an orb: it pops (onOrbPress).  - "Get started": reads "Let's go" for a moment (onStart).
 *  - Click the empty card after the intro (or Enter on the focused card): the intro plays again (onReplay).
 * Demo (simulate, on by default): the intro replays every few seconds; any click, tap or key inside the card stops it.
 *  With reduced motion the card shows the finished pentagon.
 * What you get: a full-width section with the card centred. The light grey page colour around it is only the demo
 *  backdrop; backdrop={false} = transparent, just the card (size × size, radius 28, white).
 * Kit-ready: "use client", SSR-safe (WebGL and window work only inside effects), CSS scoped under .oic with a kit-shield.
 *
 *   <OrbIntroCard title="Welcome to Orbit, let's set up your space." simulate={false} onStart={() => router.push("/setup")} />
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent } from "react";

// ---------------------------------------------------------------- content
export type Orb = { id: string; name: string; colors: [string, string, string, string] };   // deep, mid, light, accent

const o = (id: string, name: string, a: string, b: string, c: string, d: string): Orb => ({ id, name, colors: [a, b, c, d] });
const ORBS: Orb[] = [
  o("ember", "Ember", "#9e1a0c", "#ee4a1c", "#ffc07a", "#ff8a3a"),
  o("tide", "Tide", "#0a2a78", "#2d6fd6", "#9fd4ff", "#38c2c8"),
  o("sun", "Sunfield", "#a3460c", "#f2a83a", "#fff0b0", "#9ad07a"),
  o("lilac", "Lilac", "#3a1a80", "#8a63f0", "#e6d6ff", "#ff9ad0"),
  o("meadow", "Meadow", "#4f9a43", "#7dbb5c", "#cfe08f", "#a8cfc3"),
];
const LABELS = { title: "Welcome to Orbit, let's set up your space.", cta: "Get started", started: "Let's go" };
const COLORS = { page: "#f2f2f0", card: "#ffffff", text: "#17181a", ctaBg: "#1d1c20", ctaText: "#ffffff" };

export type OrbIntroCardProps = {
  orbs?: Orb[];                          // five orbs (extra ones are left out; fewer are repeated)
  size?: number;                         // card width and height (420); it shrinks to fit narrow screens
  radius?: number;                       // card corner radius (28)
  from?: "left" | "right";               // the bottom corner the orbs fly in from ("left"; "right" turns the other way)
  speed?: number;                        // how fast the big circle turns, degrees per second (210)
  labels?: Partial<typeof LABELS>;
  colors?: Partial<typeof COLORS>;
  blur?: boolean;                        // the progressive blur along the bottom (true)
  autoplay?: boolean;                    // play the intro when the card comes into view (true); false = show it finished
  simulate?: boolean;                    // demo: replay the intro every few seconds; any touch inside stops it (true)
  backdrop?: boolean;                    // the grey demo page around the card (true)
  fontFamily?: string;                   // ("Inter")
  loadFont?: boolean;                    // load fontFamily from Google Fonts (true)
  className?: string;
  style?: CSSProperties;
  onStart?: () => void;                  // "Get started"
  onOrbPress?: (orb: Orb, index: number) => void;
  onReplay?: () => void;
  onIntroEnd?: () => void;
};

// ---------------------------------------------------------------- the shader and the motion (in a 420 × 420 card)
const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float;uniform vec2 res;uniform float t;uniform vec4 O[5];uniform vec3 P[20];out vec4 F;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,s=.5;for(int i=0;i<4;i++){v+=s*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(1.7,9.2);s*=.5;}return v;}
void main(){vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec4 acc=vec4(0);
 for(int i=0;i<5;i++){vec4 o=O[i];if(o.z<.5)continue;vec2 q=(fc-o.xy)/o.z;float d=length(q);
  vec3 D=P[i*4],B=P[i*4+1],L=P[i*4+2],A=P[i*4+3];
  // glow rim
  float g=exp(-max(d-1.,0.)*7.)*smoothstep(.9,1.02,d);vec3 gc=mix(L,A,.4);
  if(d<1.6){
   float sd=o.w*3.7;float an=.42+sin(sd)*.25;float ca=cos(an),sa=sin(an);vec2 r=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);
   vec2 w=vec2(fbm(r*1.1+vec2(t*.05+sd,0.)),fbm(r*1.1+vec2(5.2,t*.04+sd)))-.5;vec2 u=r+w*.18;
   float big=fbm(u*vec2(.8,1.3)+vec2(-t*.05+sd,.3)),streak=fbm(vec2(u.x*.5-t*.2+sd,u.y*3.4)),fine=fbm(vec2(u.x*.9-t*.3,u.y*6.)+3.1+sd);
   vec3 col=mix(A,B,smoothstep(.32,.62,big-r.y*.22));col=mix(col,D,smoothstep(.45,.78,streak)*.55);col=mix(col,L,smoothstep(.55,.8,fine)*.45);
   float dd=min(d,1.);float z=sqrt(max(0.,1.-dd*dd));float dif=clamp(dot(vec3(q,z),normalize(vec3(-.45,-.55,.7))),0.,1.);col*=mix(1.,.55+.6*dif,.35);
   float al=1.-smoothstep(1.-1.6/o.z,1.,d);
   vec3 c2=acc.a<.002?gc:acc.rgb;float ga=g*.85;acc.rgb=mix(c2,gc,ga*(1.-acc.a));acc.a=max(acc.a,ga);
   acc.rgb=acc.a<.002?col:mix(acc.rgb,col,al);acc.a=max(acc.a,al);
  }}
 F=vec4(acc.rgb*acc.a,acc.a);}`;
const hexRGB = (c: string) => { const m = c.replace("#", ""); const v = m.length === 3 ? m.split("").map((x) => x + x).join("") : m; return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255); };

const D = 420, CX = D / 2, CY = 156, R = 54, SIZE = 20, RB = 112, SP = 1.2, SPIN = 0.14, TAU = 1.1, deg = Math.PI / 180;
const q5 = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
function motion(speedDeg: number) {
  const OM = speedDeg * deg, STAG = (72 * deg) / OM, V = OM * RB, PC = [-60, D + 60];
  // a straight line from the corner that just touches the big circle, flown at the circle's own speed
  const dC = Math.hypot(PC[0] - CX, PC[1] - CY), aP = Math.atan2(PC[1] - CY, PC[0] - CX), al = Math.acos(RB / dC);
  let TA = aP + al;
  { const T = [CX + Math.cos(TA) * RB, CY + Math.sin(TA) * RB], dir = [Math.sin(TA), -Math.cos(TA)]; if ((T[0] - PC[0]) * dir[0] + (T[1] - PC[1]) * dir[1] < 0) TA = aP - al; }
  const J = [CX + Math.cos(TA) * RB, CY + Math.sin(TA) * RB], FL = Math.hypot(J[0] - PC[0], J[1] - PC[1]) / V, TJ = FL + 4 * STAG, TEND = TJ + SP;
  const theta = (t: number) => { if (t <= TJ) return TA - OM * (t - FL); const d = t - TJ; return TA - OM * 4 * STAG - SPIN * d - ((OM - SPIN) / TAU) * (1 - Math.exp(-TAU * d)); };
  const rad = (t: number) => (t <= TJ ? RB : RB + (R - RB) * q5(Math.min(1, (t - TJ) / SP)));
  // where orb k is at time t (card units), or null before it appears
  const pos = (k: number, t: number): [number, number] | null => {
    const u = (t - k * STAG) / FL; if (u <= 0) return null;
    if (u < 1) return [PC[0] + (J[0] - PC[0]) * u, PC[1] + (J[1] - PC[1]) * u];
    const a = theta(t) + k * 72 * deg, r = rad(t); return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  };
  return { pos, TEND };
}

// ---------------------------------------------------------------- component
export default function OrbIntroCard({
  orbs = ORBS, size = 420, radius = 28, from = "left", speed = 210, labels, colors, blur = true, autoplay = true, simulate = true,
  backdrop = true, fontFamily = "Inter", loadFont = true, className, style, onStart, onOrbPress, onReplay, onIntroEnd,
}: OrbIntroCardProps) {
  const L = { ...LABELS, ...labels }, C = { ...COLORS, ...colors };
  const list = useMemo(() => Array.from({ length: 5 }, (_, i) => (orbs.length ? orbs : ORBS)[i % (orbs.length || ORBS.length)]), [orbs]);
  const M = useMemo(() => motion(Math.max(60, speed)), [speed]);
  const cardRef = useRef<HTMLDivElement>(null), canvasRef = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(!autoplay);
  const [started, setStarted] = useState(false);
  const [sim, setSim] = useState(simulate);
  useEffect(() => setSim(simulate), [simulate]);

  // one clock for everything; t = time since the intro started (it keeps running after the end, so the pentagon turns)
  const S = useRef({ clock: 0, t0: -1, t: -1, ended: false, pop: [-1, -1, -1, -1, -1] as number[], reduced: false, visible: false });
  const P = useRef({ M, list, from, autoplay, sim, onIntroEnd });
  P.current = { M, list, from, autoplay, sim, onIntroEnd };
  const mx = (x: number) => (from === "right" ? 2 * CX - x : x);
  const play = () => { const s = S.current; if (s.reduced) return; s.t0 = s.clock; s.ended = false; setDone(false); };
  const showFinished = () => { const s = S.current; s.t0 = s.clock - (P.current.M.TEND + 1.5); s.ended = true; setDone(true); };

  // font
  useEffect(() => {
    if (!loadFont || !fontFamily || typeof document === "undefined") return;
    const id = "oic-font-" + fontFamily.replace(/\s+/g, "-");
    if (document.getElementById(id)) return;
    const l = document.createElement("link"); l.id = id; l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily)}:wght@400;500&display=swap`;
    document.head.appendChild(l);
  }, [fontFamily, loadFont]);

  // render loop
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const s = S.current;
    s.reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (s.reduced || !P.current.autoplay) showFinished();
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
    const ctx2d = gl ? null : cv.getContext("2d");
    let prog: WebGLProgram | null = null; const U: Record<string, WebGLUniformLocation | null> = {};
    if (gl) {
      const sh = (ty: number, src: string) => { const x = gl.createShader(ty)!; gl.shaderSource(x, src); gl.compileShader(x); return x; };
      prog = gl.createProgram()!; gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(prog, 0, "p"); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) prog = null;
      else {
        gl.useProgram(prog);
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        for (const k of ["res", "t", "O", "P"]) U[k] = gl.getUniformLocation(prog, k);
      }
    }
    // the intro starts the first time the card is on screen
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; if (s.visible && s.t0 < 0) play(); }) : null;
    if (io) io.observe(cv); else { s.visible = true; if (s.t0 < 0) play(); }
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!s.visible) return;
      const p = P.current, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      s.clock += dt;
      s.t = s.t0 < 0 ? -1 : s.clock - s.t0;
      if (!s.ended && s.t > p.M.TEND - 0.3) { s.ended = true; setDone(true); p.onIntroEnd?.(); }
      if (p.sim && !s.reduced && s.t > p.M.TEND + 3.6) play();       // demo: again
      // draw
      const dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(W * dpr), ch = Math.round(H * dpr), k = (W / D) * dpr;
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      const O = new Float32Array(20), PP = new Float32Array(60); let n = 0;
      for (let i = 0; i < 5 && s.t >= 0; i++) {
        const q = p.M.pos(i, s.t); if (!q) continue;
        let pop = 1; if (s.pop[i] >= 0) { const a = (s.clock - s.pop[i]) / 0.38; if (a >= 1) s.pop[i] = -1; else pop = 1 + 0.28 * Math.sin(Math.PI * a); }
        O.set([mx(q[0]) * k, q[1] * k, SIZE * k * pop, i], n * 4);
        const c = p.list[i].colors; for (let j = 0; j < 4; j++) PP.set(hexRGB(c[j]), n * 12 + j * 3);
        n++;
      }
      if (gl && prog) {
        gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(U.res, cw, ch); gl.uniform1f(U.t, s.clock); gl.uniform4fv(U.O, O); gl.uniform3fv(U.P, PP);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (ctx2d) {                                     // no WebGL: plain soft circles
        ctx2d.setTransform(1, 0, 0, 1, 0, 0); ctx2d.clearRect(0, 0, cw, ch);
        for (let i = 0; i < n; i++) { const x = O[i * 4], y = O[i * 4 + 1], r = O[i * 4 + 2], c = p.list[O[i * 4 + 3]].colors; const g = ctx2d.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, c[3]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[0]); ctx2d.fillStyle = g; ctx2d.beginPath(); ctx2d.arc(x, y, r, 0, Math.PI * 2); ctx2d.fill(); }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const stopSim = () => setSim(false);
  // a click on an orb pops it; on the empty card after the intro, the intro plays again
  const onCardClick = (e: RMouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const cv = canvasRef.current, s = S.current; if (!cv || s.t < 0) return;
    const r = cv.getBoundingClientRect(), k = r.width / D, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
    for (let i = 0; i < 5; i++) {
      const q = M.pos(i, s.t); if (!q) continue;
      if (Math.hypot(mx(q[0]) - x, q[1] - y) <= SIZE + 8) { s.pop[i] = s.clock; onOrbPress?.(list[i], i); return; }
    }
    if (s.ended) { play(); onReplay?.(); }
  };
  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => { if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget && S.current.ended) { e.preventDefault(); play(); onReplay?.(); } };

  const ff = `${fontFamily ? `"${fontFamily}", ` : ""}InterVariable, system-ui, -apple-system, sans-serif`;
  const vars = { "--oic-page": backdrop ? C.page : "transparent", "--oic-card": C.card, "--oic-text": C.text, "--oic-cta": C.ctaBg, "--oic-cta-text": C.ctaText,
    "--oic-size": `${size}px`, "--oic-r": `${radius}px`, fontFamily: ff } as CSSProperties;

  return (
    <div className={`oic${backdrop ? " oic-bd" : ""}${className ? " " + className : ""}`} style={{ ...vars, ...style }} onPointerDownCapture={stopSim} onKeyDownCapture={stopSim}>
      <style>{CSS}</style>
      <div ref={cardRef} className={`oic-card${done ? " is-in" : ""}`} tabIndex={0} role="group" aria-label={L.title} onClick={onCardClick} onKeyDown={onKey}>
        <canvas ref={canvasRef} className="oic-canvas" aria-hidden="true" />
        {blur && <div className="oic-blur" aria-hidden="true"><i /><i /><i /><i /><b /></div>}
        <p className="oic-copy">{L.title}</p>
        <button type="button" className="oic-cta" tabIndex={done ? 0 : -1}
          onClick={() => { setStarted(true); onStart?.(); window.setTimeout(() => setStarted(false), 1600); }}>
          {started ? L.started : L.cta}
        </button>
      </div>
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.oic) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.oic) :where(*), :where(.oic) :where(*)::before, :where(.oic) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.oic) :where(ol, ul, menu) { list-style: revert; }
:where(.oic) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.oic) :where(a) { color: revert; text-decoration: revert; }
:where(.oic) :where(b, strong) { font-weight: revert; }
:where(.oic) :where(small, sub, sup) { font-size: revert; }
:where(.oic) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.oic) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.oic) :where(img, video) { max-width: revert; height: revert; }
:where(.oic) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.oic) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.oic) :where(textarea) { resize: revert; }
:where(.oic) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.oic) :where(summary) { display: revert; }
:where(.oic) ::placeholder { color: revert; opacity: revert; }

.oic { position: relative; box-sizing: border-box; width: 100%; display: flex; align-items: center; justify-content: center; background: var(--oic-page);
  -webkit-font-smoothing: antialiased; }
.oic.oic-bd { padding: 64px 16px; min-height: 100vh; }
.oic * { box-sizing: border-box; margin: 0; }
.oic-card { position: relative; width: min(var(--oic-size), 100%); aspect-ratio: 1 / 1; border-radius: var(--oic-r); background: var(--oic-card); overflow: hidden;
  clip-path: inset(0 round var(--oic-r)); container-type: inline-size; cursor: default; outline: none; user-select: none; -webkit-user-select: none; }
.oic-card:focus-visible { box-shadow: inset 0 0 0 2px rgba(23,24,26,.3); }
.oic-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.oic-blur { position: absolute; left: 0; right: 0; bottom: 0; height: 35.7%; pointer-events: none; }
.oic-blur i { position: absolute; inset: 0; }
.oic-blur i:nth-child(1) { backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px); -webkit-mask: linear-gradient(to bottom, transparent 0%, #000 20%, #000 40%, transparent 60%); mask: linear-gradient(to bottom, transparent 0%, #000 20%, #000 40%, transparent 60%); }
.oic-blur i:nth-child(2) { backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px); -webkit-mask: linear-gradient(to bottom, transparent 20%, #000 40%, #000 60%, transparent 80%); mask: linear-gradient(to bottom, transparent 20%, #000 40%, #000 60%, transparent 80%); }
.oic-blur i:nth-child(3) { backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px); -webkit-mask: linear-gradient(to bottom, transparent 40%, #000 60%, #000 80%, transparent 100%); mask: linear-gradient(to bottom, transparent 40%, #000 60%, #000 80%, transparent 100%); }
.oic-blur i:nth-child(4) { backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); -webkit-mask: linear-gradient(to bottom, transparent 60%, #000 80%); mask: linear-gradient(to bottom, transparent 60%, #000 80%); }
.oic-blur b { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,.35)); }
.oic-copy { position: absolute; left: 9.5%; right: 9.5%; top: 62.4%; z-index: 2; text-align: center; font-size: 18px; font-weight: 400; line-height: 1.35; letter-spacing: -0.2px;
  color: var(--oic-text); text-wrap: balance; opacity: 0; transform: translateY(8px); transition: opacity .6s, transform .6s; pointer-events: none; }
.oic-cta { position: absolute; left: 50%; top: 78.6%; z-index: 2; transform: translate(-50%, 8px); height: 44px; padding: 0 22px; border: 0; border-radius: 22px;
  background: var(--oic-cta); color: var(--oic-cta-text); font: inherit; font-size: 15px; font-weight: 500; line-height: 1; white-space: nowrap; cursor: pointer;
  opacity: 0; pointer-events: none; transition: opacity .6s .15s, transform .6s .15s, background-color .2s; -webkit-tap-highlight-color: transparent; }
.oic-card.is-in .oic-copy { opacity: 1; transform: none; }
.oic-card.is-in .oic-cta { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
.oic-cta:hover { background: color-mix(in srgb, var(--oic-cta) 82%, #fff); }
.oic-cta:active { transform: translate(-50%, 0) scale(.97); }
.oic-cta:focus-visible { outline: 2px solid rgba(23,24,26,.35); outline-offset: 3px; }
@container (max-width: 360px) { .oic-copy { font-size: 16px; left: 7%; right: 7%; top: 61%; } .oic-cta { height: 40px; font-size: 14px; } }
`;
```
