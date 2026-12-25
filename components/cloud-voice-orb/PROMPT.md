# Prompt: "VoiceOrb", a talk-to-AI voice card with a soft cloud orb

Copy everything below the line into any AI coding agent.

---

> Kit-ready: the component file in this prompt is complete (CSS inside) and carries a small "kit-shield" block, so it renders the same on kit.cuedesign.space (Next.js + Tailwind) as on a plain page.

Build a React + TypeScript component, `VoiceOrb.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides. No packages (plain React + WebGL2).

> **What the user gets:** one card, 400px wide, 4:5, white, corner radius 28. The grey page around it (`#f2f2f0`) is **only the demo backdrop** (a box `height` tall, default `100vh`, card centred); `backdrop={false}` = just the card, nothing around it.
> - **Text:** Inter. Title "Talk to Cue" 24px / 400 / -0.4px, `#17181a`, 28px from the top-left. Subtitle "Ask anything, out loud." 14px, `#8e8e94`, 8px under it. A call timer (`0:00`, 14px, tabular numbers) fades in top right while a call runs.
> - **The orb:** drawn with one WebGL2 shader on a square canvas centred at 45% of the card height. Radius = 20% of the card width (`orbSize` 0.2, so 160px across). A soft blue ball (`#5a86ee` deep, `#8fb3fb` mid) with **white clouds** (`#f7faff`) slowly flowing inside it: 3D noise on the sphere, domain-warped, turning around the ball like weather on a tiny planet, with a soft blue shade under each cloud. Soft cloud edges, no hard highlight, no glow, no shadow; a very faint pale-cyan rim (`#b5e6ff`) from below and a wide, diffuse lift of light from the top.
> - **States** (the label under the orb, 14px `#8e8e94` at 68% height, rolls up to each new word in 500ms):
>   - **Tap to talk** (idle): the orb breathes gently.
>   - **Listening:** the orb swells with your voice from the real microphone (level smoothed, rise fast / fall slow); the edge wobbles a little with the level.
>   - **Thinking:** the orb shrinks 12% and the clouds swirl 2.6x faster.
>   - **Speaking:** colours glide to lavender-blue (`#6178ec`, `#a0aefc`) and it breathes with a simulated voice.
>   - **Muted / Paused:** the orb goes still and calm; Paused slows the clouds to a quarter.
>   - On its own it takes turns: Listening 3.4s, Thinking 1.7s, Speaking 4.2s, repeat.
> - **Buttons** (bottom, 30px up, 56px tall): a black **Talk** pill (132px, mic icon + "Talk", 15px / 500). Tap it and it shrinks away while three round 56px buttons spring out to the sides (spring easing, 40ms apart): **Mute** (light `#f1f1ef`, turns black when on, icon swaps to a crossed mic), **Pause** (turns black with a play icon when on), **End** (`#e8462a` with an X). End folds them back into Talk.
> - **Demo autoplay:** after 1.4s it starts a pretend call (no mic), runs ~11s, ends, repeats. The first touch anywhere on the card stops the autoplay for good. Reduced motion: no autoplay, clouds very slow.
> - **No WebGL2:** a soft CSS radial-gradient circle in the same colours stands in for the orb.
> - **Drive it from your app:** pass `state` and it shows exactly that state (no self-running turns); pass `level` (0..1) to make the orb follow your own audio (for example the AI's voice while speaking).
> - **Callbacks:** `onStart()`, `onEnd(durationMs)`, `onMute(muted)`, `onPause(paused)`, `onStateChange(state)`, `onMicError(error)`.

## Using it

```tsx
// demo: runs a pretend call by itself
<VoiceOrb />

// in your app: you drive the state and the loudness
<VoiceOrb
  backdrop={false}
  autoplay={false}
  title="Talk to Nova"
  state={agentState}          // "idle" | "listening" | "thinking" | "speaking" | "muted" | "paused"
  level={audioLevel}          // 0..1 from your audio
  onStart={startSession}
  onEnd={(ms) => endSession(ms)}
  onMute={(m) => setMicMuted(m)}
/>
```

## Props

| Prop | Default | What it does |
|---|---|---|
| `title` / `subtitle` | "Talk to Cue" / "Ask anything, out loud." | Card heading and the line under it |
| `labels` | Tap to talk, Listening, Thinking, Speaking, Muted, Paused | Text under the orb per state (partial is fine) |
| `talkLabel` | "Talk" | Start button text |
| `listenColors` | `#5a86ee`, `#8fb3fb`, `#f7faff`, `#b5e6ff` | Orb colours [deep, mid, cloud white, rim] |
| `speakColors` | `#6178ec`, `#a0aefc`, `#f8f8ff`, `#c8dcff` | Orb colours while speaking |
| `orbSize` | `0.2` | Orb radius as a share of the card width |
| `flowSpeed` | `1` | Cloud speed |
| `turns` | `{ listening: 3.4, thinking: 1.7, speaking: 4.2 }` | Seconds per turn when it runs its own turns |
| `state` | (self-running) | Controlled state |
| `level` | (mic / simulated) | Controlled loudness 0..1 |
| `useMic` | `true` | Ask for the microphone on Talk; orb follows your voice while listening |
| `autoplay` | `true` | Demo: pretend call on a loop, first touch stops it |
| `showTimer` | `true` | Call timer top right |
| `width` / `radius` / `cardColor` | `400` / `28` / `#ffffff` | The card |
| `textColor` / `mutedColor` | `#17181a` / `#8e8e94` | Title / subtitle, label, timer |
| `buttonColor` / `buttonTextColor` | `#17181a` / `#ffffff` | Talk pill and active Mute/Pause |
| `softButtonColor` / `endColor` | `#f1f1ef` / `#e8462a` | Round buttons / End |
| `backdrop` / `background` / `height` | `true` / `#f2f2f0` / `"100vh"` | Demo page around it; `backdrop={false}` = just the card |
| `fontFamily` / `loadFont` | Inter / `true` | Font; loads Inter from Google Fonts |
| `className` / `style` | | On the root |
| `onStart()` | | Talk pressed |
| `onEnd(durationMs)` | | End pressed |
| `onMute(muted)` / `onPause(paused)` | | Toggles |
| `onStateChange(state)` | | The shown state changed |
| `onMicError(error)` | | Mic refused or missing (orb simulates the voice) |

## The complete file: `VoiceOrb.tsx`

```tsx
"use client"
/**
 * VoiceOrb: a "talk to the AI" voice card (React 18/19 + TypeScript, no dependencies, WebGL2).
 *
 * A soft blue orb with white clouds slowly flowing inside it, like a small sky in a ball. Tap "Talk" and the
 * button splits into three round buttons (Mute, Pause, End) with a little spring; End folds them back into Talk.
 * During a call the orb takes turns: Listening (it swells with your voice from the real microphone), Thinking
 * (it shrinks a little and the clouds swirl faster), Speaking (lavender-blue, it breathes with a simulated voice).
 * The label under the orb rolls to each new state; a timer shows top right while a call runs.
 *
 * What you get: the card (400px wide, 4:5). The grey page around it is ONLY the demo backdrop (a box `height`
 * tall, card centred); backdrop={false} = just the card, nothing around it.
 * Demo: with `autoplay` (default on) it starts a pretend call by itself, runs two turns, ends it and repeats;
 * the first touch anywhere on the card stops the autoplay for good.
 * Drive it from your app: pass `state` ("idle" | "listening" | "thinking" | "speaking" | "muted" | "paused")
 * and, if you have one, `level` (0..1, your audio loudness). Leave them out and it runs its own turns.
 * No WebGL2: the orb falls back to a soft CSS gradient circle. Reduced motion: the clouds move very slowly and there is no autoplay.
 */
import React, { useEffect, useRef } from "react"

export type VoiceState = "idle" | "listening" | "thinking" | "speaking" | "muted" | "paused"
export type OrbColors = [string, string, string, string]

export type VoiceOrbProps = {
  /** Card heading and the line under it. */
  title?: string
  subtitle?: string
  /** Text under the orb for each state. */
  labels?: Partial<Record<VoiceState, string>>
  /** Text on the start button. */
  talkLabel?: string
  /** Orb colours while listening / speaking: [deep, mid, cloud white, rim]. */
  listenColors?: OrbColors
  speakColors?: OrbColors
  /** Orb size as a share of the card width (0.2 = radius 20%, i.e. 160px across on a 400px card). */
  orbSize?: number
  /** Cloud speed (1 = default). */
  flowSpeed?: number
  /** Seconds per turn when it runs its own turns. */
  turns?: { listening?: number; thinking?: number; speaking?: number }
  /** Controlled: the state to show. Leave out to run its own turns. */
  state?: VoiceState
  /** Controlled: your audio loudness 0..1. Leave out for the microphone (listening) / simulated voice (speaking). */
  level?: number
  /** Ask for the microphone on Talk and let the orb follow your voice while listening. */
  useMic?: boolean
  /** Demo: start a pretend call by itself and loop; the first touch stops it. */
  autoplay?: boolean
  /** Show the call timer top right. */
  showTimer?: boolean
  /** Card. */
  width?: number
  cardColor?: string
  radius?: number
  textColor?: string
  mutedColor?: string
  /** Buttons: Talk / active toggle, the light round buttons, End. */
  buttonColor?: string
  buttonTextColor?: string
  softButtonColor?: string
  endColor?: string
  /** Grey page around the card (demo only). false = just the card. */
  backdrop?: boolean
  background?: string
  height?: string | number
  fontFamily?: string
  /** Load Inter from Google Fonts. */
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  /** Talk pressed (a call started). */
  onStart?: () => void
  /** End pressed; how long the call ran in ms. */
  onEnd?: (durationMs: number) => void
  onMute?: (muted: boolean) => void
  onPause?: (paused: boolean) => void
  /** The shown state changed. */
  onStateChange?: (state: VoiceState) => void
  /** The microphone was refused or is missing (the orb then simulates the voice). */
  onMicError?: (error: unknown) => void
}

const LABELS: Record<VoiceState, string> = { idle: "Tap to talk", listening: "Listening", thinking: "Thinking", speaking: "Speaking", muted: "Muted", paused: "Paused" }
const LISTEN: OrbColors = ["#5a86ee", "#8fb3fb", "#f7faff", "#b5e6ff"]
const SPEAK: OrbColors = ["#6178ec", "#a0aefc", "#f8f8ff", "#c8dcff"]
const NEXT = { listening: "thinking", thinking: "speaking", speaking: "listening" } as const
type Turn = keyof typeof NEXT

const hx = (h: string) => { const s = h.replace("#", ""), f = s.length === 3 ? s.split("").map((c) => c + c).join("") : s; return [0, 2, 4].map((i) => (parseInt(f.slice(i, i + 2), 16) || 0) / 255) }
// a made-up voice, slow on purpose so the orb moves like breath, not like a meter
const voice = (t: number) => Math.max(0, 0.55 + 0.3 * Math.sin(t * 2.3) + 0.18 * Math.sin(t * 3.7 + 1.3) - 0.12 * Math.sin(t * 0.9)) * (0.75 + 0.25 * Math.sin(t * 1.3))

const FS = `#version 300 es
precision highp float;
uniform vec2 res;uniform float t;uniform float lvl;uniform float swirl;uniform float shrink;uniform float rad;uniform vec3 P[4];out vec4 O;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float fbm3(vec3 p){float v=0.,s=.5;for(int i=0;i<3;i++){v+=s*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);s*=.5;}return v;}
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
// cloud density on a shell: rolls round the ball like weather on a tiny planet
float cloud(vec3 p,float T,float k){
  vec3 w=vec3(fbm3(p*1.4+vec3(T*.12,0,0)),fbm3(p*1.4+vec3(0,T*.1,5.2)),0.)-.5;
  float c=fbm3(p*2.1+w*1.6+vec3(0,0,T*.05));
  return smoothstep(.38-k,.74-k,c);
}
vec4 orb(vec2 p,float R){
  vec2 q=p/R;float d=length(q);
  float a=atan(q.y,q.x);vec2 ring=vec2(cos(a),sin(a));
  float wob=(fbm3(vec3(ring*1.3,t*.25))-.5)*.08*lvl+sin(a*3.+t*1.3)*.01*lvl;
  d/=1.+wob;
  if(d>1.06) return vec4(0.);
  float dd=min(d,.999);float z=sqrt(1.-dd*dd);
  vec2 qq=q/max(d/dd,1.);
  float T=t*swirl;
  vec3 nrm=vec3(qq,z);
  mat3 M=rotY(T*.08)*rotX(.4+sin(T*.09)*.2);
  // body: one rich blue, a touch lighter toward the bottom right
  vec3 col=mix(P[0],P[1],smoothstep(-.9,.9,dot(qq,normalize(vec2(.6,-.8))))*.45);
  // slow liquid flow inside: soft lighter bands that never stop moving
  vec3 pp=M*(nrm*.9);
  vec3 w=vec3(fbm3(pp*1.1+vec3(T*.09,0,0)),fbm3(pp*1.1+vec3(0,T*.08,4.1)),fbm3(pp*1.1+vec3(7.3,0,T*.07)))-.5;
  float f1=fbm3(pp*1.3+w*(2.2+lvl*.8));
  float f2=fbm3(pp*.9-w*1.6+vec3(2.,T*.05,1.));
  float band=smoothstep(.45,.62,f1)*(1.-smoothstep(.62,.8,f1));
  col=mix(col,P[1],smoothstep(.3,.8,f2)*.4);
  col=mix(col,mix(P[1],P[2],.45),band*(.14+lvl*.1));
  // white clouds flowing inside: soft, puffy, two depths
  vec3 pc=M*(nrm*.95);
  float c1=fbm3(pc*1.25+w*1.8+vec3(0,0,T*.07));
  float c2=fbm3(pc*1.9-w*1.4+vec3(3.,-T*.05,0));
  float cl=smoothstep(.34,.74,c1)*.8+smoothstep(.44,.8,c2)*.25;
  float sh=smoothstep(.42,.72,fbm3((pc+vec3(.06,.08,0))*1.25+w*1.8+vec3(0,0,T*.07)));
  vec3 cw=mix(mix(P[1],P[2],.75),P[2],smoothstep(-.3,.5,c1-sh+.25));
  col=mix(col,cw,clamp(cl,0.,1.)*(.62+lvl*.12));
  // glow at the centre that breathes with the voice
  col+=mix(P[1],P[2],.5)*exp(-dot(qq,qq)*2.6)*(.04+lvl*.12);
  float fr=pow(1.-z,1.8);
  // soft daylight from the top: a wide, diffuse lift, no hard highlight
  col=mix(col,P[2],smoothstep(1.3,.0,length(qq-vec2(-.25,.55)))*.2);
  col=mix(col,P[0],smoothstep(.0,1.2,dot(qq,normalize(vec2(.3,-1.))))*.16);
  // cyan rim from below, thin bright rim all round
  col=mix(col,P[3],smoothstep(.1,1.,dot(qq,vec2(.15,-1.)))*pow(1.-z,2.2)*.35);
  col=mix(col,mix(P[3],P[2],.5),pow(1.-z,4.)*.45);
  // gentle shade so it reads round
  col*=.95+.07*clamp(dot(nrm,normalize(vec3(-.5,.4,.8))),0.,1.);
  float al=1.-smoothstep(1.-1.6/R,1.+.6/R,d);
  return vec4(clamp(col,0.,1.),al);
}
void main(){vec2 fc=gl_FragCoord.xy-res*.5;float R=res.x*(rad+lvl*rad*.125)*(1.-shrink*.12);
  vec4 o=orb(fc,R);
  O=vec4(o.rgb*o.a,o.a);
}`
const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.vorb) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.vorb) :where(*), :where(.vorb) :where(*)::before, :where(.vorb) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.vorb) :where(ol, ul, menu) { list-style: revert; }
:where(.vorb) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.vorb) :where(a) { color: revert; text-decoration: revert; }
:where(.vorb) :where(b, strong) { font-weight: revert; }
:where(.vorb) :where(small, sub, sup) { font-size: revert; }
:where(.vorb) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.vorb) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.vorb) :where(img, video) { max-width: revert; height: revert; }
:where(.vorb) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.vorb) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.vorb) :where(textarea) { resize: revert; }
:where(.vorb) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.vorb) :where(summary) { display: revert; }
:where(.vorb) ::placeholder { color: revert; opacity: revert; }
.vorb{-webkit-font-smoothing:antialiased;box-sizing:border-box}
.vorb *{box-sizing:border-box}
.vorb-card{position:relative;aspect-ratio:4/5;overflow:hidden;user-select:none}
.vorb canvas{position:absolute;left:0;right:0;top:45%;transform:translateY(-50%);width:100%;aspect-ratio:1;display:block}
.vorb-fb{position:absolute;left:50%;top:45%;border-radius:50%;transform:translate(-50%,-50%);display:none}
.vorb-card.nogl .vorb-fb{display:block}.vorb-card.nogl canvas{display:none}
.vorb-top{position:absolute;left:28px;right:28px;top:28px;display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.vorb-top h3{margin:0;font-size:24px;font-weight:400;letter-spacing:-.4px;line-height:1.15}
.vorb-top p{margin:8px 0 0;font-size:14px;line-height:1.45}
.vorb-tm{font-size:14px;font-variant-numeric:tabular-nums;opacity:0;transition:opacity .4s}
.vorb-card.call .vorb-tm{opacity:1}
.vorb-st{position:absolute;left:0;right:0;top:68%;text-align:center;font-size:14px;line-height:20px;height:20px;overflow:hidden}
.vorb-st span{display:block;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .5s}
.vorb-ctl{position:absolute;left:0;right:0;bottom:30px;height:56px}
.vorb-ctl button{position:absolute;left:50%;top:0;height:56px;padding:0;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:500;font-size:15px;outline:none;
  transition:transform .55s cubic-bezier(.3,1.35,.45,1),opacity .35s,background .2s,color .2s,filter .2s}
.vorb-ctl button:focus-visible{box-shadow:0 0 0 2px #fff,0 0 0 4px currentColor}
.vorb-ctl button:hover{filter:brightness(.94)}
.vorb-ctl svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}
.vorb-talk{width:132px;margin-left:-66px;border-radius:28px}
.vorb-opt{width:56px;margin-left:-28px;border-radius:50%;opacity:0;transform:scale(.5);pointer-events:none}
.vorb-card.call .vorb-talk{transform:scale(.4);opacity:0;pointer-events:none}
.vorb-card.call .vorb-opt{opacity:1;pointer-events:auto}
.vorb-card.call .vorb-mute{transform:translateX(-76px)}
.vorb-card.call .vorb-pause{transform:translateX(0);transition-delay:.04s}
.vorb-card.call .vorb-end{transform:translateX(76px);transition-delay:.08s}
.vorb-opt .off{display:none}.vorb-opt.on .off{display:block}.vorb-opt.on .onl{display:none}`

const Mic = ({ cls }: { cls?: string }) => (
  <svg className={cls} viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
)

export default function VoiceOrb({
  title = "Talk to Cue",
  subtitle = "Ask anything, out loud.",
  labels,
  talkLabel = "Talk",
  listenColors = LISTEN,
  speakColors = SPEAK,
  orbSize = 0.2,
  flowSpeed = 1,
  turns,
  state,
  level,
  useMic = true,
  autoplay = true,
  showTimer = true,
  width = 400,
  cardColor = "#ffffff",
  radius = 28,
  textColor = "#17181a",
  mutedColor = "#8e8e94",
  buttonColor = "#17181a",
  buttonTextColor = "#ffffff",
  softButtonColor = "#f1f1ef",
  endColor = "#e8462a",
  backdrop = true,
  background = "#f2f2f0",
  height = "100vh",
  fontFamily = "Inter, system-ui, sans-serif",
  loadFont = true,
  className,
  style,
  onStart,
  onEnd,
  onMute,
  onPause,
  onStateChange,
  onMicError,
}: VoiceOrbProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stRef = useRef<HTMLDivElement>(null)
  const tmRef = useRef<HTMLSpanElement>(null)
  const muteRef = useRef<HTMLButtonElement>(null)
  const pauseRef = useRef<HTMLButtonElement>(null)
  // live props for the animation loop (it runs once and reads these every frame)
  const P = useRef({ labels: { ...LABELS, ...labels }, listenColors, speakColors, orbSize, flowSpeed, turns, state, level, useMic, onStart, onEnd, onMute, onPause, onStateChange, onMicError })
  P.current = { labels: { ...LABELS, ...labels }, listenColors, speakColors, orbSize, flowSpeed, turns, state, level, useMic, onStart, onEnd, onMute, onPause, onStateChange, onMicError }
  const api = useRef<{ talk: () => void; end: () => void; mute: () => void; pause: () => void; touch: () => void } | null>(null)

  useEffect(() => {
    if (!loadFont || typeof document === "undefined") return
    const id = "vorb-inter"
    if (document.getElementById(id)) return
    const l = document.createElement("link")
    l.id = id; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"
    document.head.appendChild(l)
  }, [loadFont])

  useEffect(() => {
    const card = cardRef.current!, c = canvasRef.current!, stEl = stRef.current!, tm = tmRef.current!
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    let gl: WebGL2RenderingContext | null = null, pr: WebGLProgram | null = null
    const U: Record<string, WebGLUniformLocation | null> = {}
    try {
      gl = c.getContext("webgl2", { premultipliedAlpha: true, alpha: true })
      if (gl) {
        const sh = (t: number, s: string) => { const x = gl!.createShader(t)!; gl!.shaderSource(x, s); gl!.compileShader(x); if (!gl!.getShaderParameter(x, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(x) || "shader"); return x }
        pr = gl.createProgram()!
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr)
        const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
        for (const n of ["res", "t", "lvl", "swirl", "shrink", "rad", "P"]) U[n] = gl.getUniformLocation(pr, n)
      }
    } catch { gl = null }
    if (!gl) card.classList.add("nogl")

    let shown: VoiceState | "" = "", lvl = 0, swirl = 1, shrink = 0, auto = autoplay && !reduce, inCall = false, muted = false, paused = false
    let turn: Turn = "listening", turnT = 0, callMs = 0, autoT = 0, last = performance.now(), t0 = last, raf = 0, alive = true
    let mic: MediaStream | null = null, ac: AudioContext | null = null, an: AnalyserNode | null = null, buf: Uint8Array | null = null
    const cur = [...P.current.listenColors.map(hx).flat()]

    const label = (k: VoiceState) => {
      if (k === shown) return
      const first = shown === ""
      shown = k
      P.current.onStateChange?.(k)
      const text = P.current.labels[k]
      const old = stEl.lastElementChild as HTMLElement | null
      if (first || !old || reduce) { stEl.innerHTML = ""; const s = document.createElement("span"); s.textContent = text; stEl.appendChild(s); return }
      const nw = document.createElement("span"); nw.textContent = text; nw.style.transform = "translateY(100%)"; nw.style.opacity = "0"; old.after(nw)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        old.style.transform = "translateY(-100%)"; old.style.opacity = "0"; nw.style.transform = "translateY(-100%)"; nw.style.opacity = "1"
        setTimeout(() => { old.remove(); nw.style.transition = "none"; nw.style.transform = "none" }, 520)
      }))
    }
    const openMic = async () => {
      try {
        mic = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (!alive || !inCall) { mic.getTracks().forEach((t) => t.stop()); mic = null; return }
        ac = new AudioContext(); an = ac.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.85
        buf = new Uint8Array(an.fftSize); ac.createMediaStreamSource(mic).connect(an)
      } catch (e) { P.current.onMicError?.(e) }
    }
    const closeMic = () => { mic?.getTracks().forEach((t) => t.stop()); mic = null; an = null; ac?.close().catch(() => {}); ac = null }
    const setBtn = () => { muteRef.current?.classList.toggle("on", muted); pauseRef.current?.classList.toggle("on", paused) }
    const begin = (real: boolean) => {
      inCall = true; muted = paused = false; turn = "listening"; turnT = 0; callMs = 0
      card.classList.add("call"); setBtn()
      if (real) { P.current.onStart?.(); if (P.current.useMic && P.current.level == null && typeof navigator.mediaDevices?.getUserMedia === "function") openMic() }
    }
    const finish = (real: boolean) => { if (real) P.current.onEnd?.(Math.round(callMs)); inCall = false; card.classList.remove("call"); closeMic() }
    api.current = {
      talk: () => { auto = false; begin(true) },
      end: () => { auto = false; finish(true) },
      mute: () => { auto = false; muted = !muted; setBtn(); P.current.onMute?.(muted); if (an && mic) mic.getAudioTracks().forEach((t) => (t.enabled = !muted)) },
      pause: () => { auto = false; paused = !paused; setBtn(); P.current.onPause?.(paused) },
      touch: () => { auto = false },
    }

    const frame = (now: number) => {
      if (!alive) return
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const s = (now - t0) / 1000 + 8, p = P.current
      const T = p.turns || {}, dur: Record<Turn, number> = { listening: T.listening ?? 3.4, thinking: T.thinking ?? 1.7, speaking: T.speaking ?? 4.2 }
      if (auto) { autoT += dt; if (!inCall && autoT > 1.4) { begin(false); autoT = 0 } else if (inCall && autoT > 11) { finish(false); autoT = 0 } }
      if (inCall && !paused) { callMs += dt * 1000; turnT += dt; if (p.state == null && turnT > dur[turn]) { turnT = 0; turn = NEXT[turn] } }
      const st: VoiceState = p.state ?? (!inCall ? "idle" : paused ? "paused" : turn === "listening" && muted ? "muted" : turn)
      if (p.state != null) card.classList.toggle("call", p.state !== "idle" || inCall)
      label(st)

      let target = 0.07 + 0.04 * Math.sin(s * 1.3)
      if (p.level != null && st !== "idle" && st !== "muted" && st !== "paused") target = Math.max(0, Math.min(1, p.level))
      else if (st === "listening") {
        if (an && buf) { (an.getByteTimeDomainData as (a: Uint8Array) => void).call(an, buf); let m = 0; for (let i = 0; i < buf.length; i++) m += Math.abs(buf[i] - 128); target = Math.min(1, m / buf.length / 9) }
        else target = voice(s * 0.9) * 0.8
      } else if (st === "speaking") target = voice(s)
      else if (st === "thinking") target = 0.18
      else if (st === "muted" || st === "paused") target = 0.03
      lvl += (target - lvl) * (1 - Math.exp(-dt * (target > lvl ? 5 : 3)))
      const e = 1 - Math.exp(-dt * 1.6)
      swirl += ((st === "thinking" ? 2.6 : st === "speaking" ? 1.5 : st === "paused" ? 0.25 : 1) * (reduce ? 0.3 : 1) * p.flowSpeed - swirl) * e
      shrink += ((st === "thinking" ? 1 : 0) - shrink) * e
      const tg = (st === "speaking" ? p.speakColors : p.listenColors).map(hx).flat()
      for (let i = 0; i < 12; i++) cur[i] += (tg[i] - cur[i]) * (1 - Math.exp(-dt * 1.8))

      if (gl && pr) {
        const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(c.clientWidth * dpr)
        if (W > 0 && c.width !== W) { c.width = c.height = W }
        gl.viewport(0, 0, c.width, c.height)
        gl.uniform2f(U.res, c.width, c.height); gl.uniform1f(U.t, s); gl.uniform1f(U.lvl, lvl); gl.uniform1f(U.swirl, swirl)
        gl.uniform1f(U.shrink, shrink); gl.uniform1f(U.rad, p.orbSize); gl.uniform3fv(U.P, new Float32Array(cur))
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      } else {
        const fb = card.querySelector(".vorb-fb") as HTMLElement
        const css = (i: number) => `rgb(${cur.slice(i * 3, i * 3 + 3).map((v) => Math.round(v * 255)).join(",")})`
        const d = c.clientWidth * p.orbSize * 2 * (1 + lvl * 0.12) * (1 - shrink * 0.12)
        fb.style.width = fb.style.height = d + "px"
        fb.style.background = `radial-gradient(circle at 38% 30%, ${css(2)} 0%, ${css(1)} 45%, ${css(0)} 100%)`
      }
      if (showTimer) { const el = Math.floor(callMs / 1000); tm.textContent = Math.floor(el / 60) + ":" + String(el % 60).padStart(2, "0") }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { alive = false; cancelAnimationFrame(raf); closeMic() }
    // the loop reads live props from P; it only restarts if autoplay or the timer setting changes
  }, [autoplay, showTimer])

  const card = (
    <div
      ref={cardRef}
      className="vorb-card"
      style={{ width, maxWidth: "100%", background: cardColor, borderRadius: radius, color: textColor }}
      onPointerDown={() => api.current?.touch()}
    >
      <div className="vorb-top">
        <div><h3>{title}</h3>{subtitle ? <p style={{ color: mutedColor }}>{subtitle}</p> : null}</div>
        <span ref={tmRef} className="vorb-tm" style={{ color: mutedColor, display: showTimer ? undefined : "none" }}>0:00</span>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="vorb-fb" aria-hidden="true" />
      <div ref={stRef} className="vorb-st" role="status" aria-live="polite" style={{ color: mutedColor }}><span>{{ ...LABELS, ...labels }.idle}</span></div>
      <div className="vorb-ctl">
        <button type="button" className="vorb-talk" style={{ background: buttonColor, color: buttonTextColor }} onClick={() => api.current?.talk()}>
          <Mic />{talkLabel}
        </button>
        <button type="button" ref={muteRef} className="vorb-opt vorb-mute" aria-label="Mute" style={{ background: softButtonColor, color: textColor }} onClick={() => api.current?.mute()}>
          <Mic cls="onl" />
          <svg className="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 9.5V6a3 3 0 0 0-5.6-1.5M9 9v2a3 3 0 0 0 4.7 2.5M5.5 11a6.5 6.5 0 0 0 10.4 5.2M18.4 12.5c.1-.5.1-1 .1-1.5M12 17.5V21M4 4l16 16" /></svg>
        </button>
        <button type="button" ref={pauseRef} className="vorb-opt vorb-pause" aria-label="Pause" style={{ background: softButtonColor, color: textColor }} onClick={() => api.current?.pause()}>
          <svg className="onl" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>
          <svg className="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        </button>
        <button type="button" className="vorb-opt vorb-end" aria-label="End call" style={{ background: endColor, color: "#fff" }} onClick={() => api.current?.end()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <style>{`.vorb .vorb-opt.on{background:${buttonColor}!important;color:${buttonTextColor}!important}`}</style>
    </div>
  )

  if (!backdrop) {
    return (
      <div className={["vorb", className].filter(Boolean).join(" ")} style={{ fontFamily, display: "inline-block", ...style }}>
        <style>{CSS}</style>
        {card}
      </div>
    )
  }
  return (
    <div className={["vorb", className].filter(Boolean).join(" ")} style={{ fontFamily, width: "100%", height, background, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, ...style }}>
      <style>{CSS}</style>
      {card}
    </div>
  )
}
```
