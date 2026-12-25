# Prompt: "DotMatrixReveal", a hero where a 3D metal charm on a chain is drawn in glowing digits, then turns real

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `DotMatrixReveal.tsx`, **pixel for pixel** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What you get is the whole hero section:** one screen tall, full width, black. Put it at the top of your page: `<DotMatrixReveal />`. With `backdrop={false}` the section is transparent and your page's own background shows behind the charm (the charm, chain, digits and horizon glow still draw). Change the height with `height` (for example `height={640}` or `"80vh"`).

## What it is

- **Dependencies:** React 18/19 and `three` (≥ 0.160; `npm i three`, types in `@types/three`). Nothing else.
- **The charm:** a real three.js model, not an image.
  - **Shape:** `shape="moon"` (a crescent) or `"star"` (five points).
  - **Build:** a gunmetal face sits inside a darker, polished metal rim. A small ring (the bail) on top holds it.
  - **Chain:** two strands of small oval links run up and out of the frame, one each side.
- **The reveal plays in four steps:**
  1. **Fill (2.1 s):** on black, the charm's shape (and the chain) fills with tiny grey digits (0–9), **from the bottom up**. A brighter band moves up at the front edge.
  2. **Glow (1.4 s):** the digits brighten to white. A soft purple bloom spreads around them, with a tight white core.
  3. **Reveal (1.7 s):** small **square** pixels (9 px) flip from top to bottom, a little scattered, and the real 3D charm shows through. They are hard-edged, not round or soft. The glow fades as they flip.
  4. **Recede (4.2 s):** the charm slowly drifts far back and gets smaller. A purple horizon glow rises at the bottom of the section.
- **The chain is real physics:**
  - It is a verlet rope: two strands of 40–170 nodes, gravity, and a little slack so it sags.
  - The charm swings under the bail like a pendulum.
  - It settles before the first frame, so it never starts as straight lines.
- **Interaction (gentle on purpose):**
  - **Hover:** the necklace tilts toward the cursor in 3D.
  - **Brush past the charm:** it gets a small push.
  - **Drag the charm:** pull it, let go, and it swings back. Only the charm itself can be grabbed, and it can't be pulled further than the chain reaches.
  - **Touch:** vertical scroll still works (`touch-action: pan-y`).
- **Text (both plain text, no box or pill):**
  - "Hover or drag the charm" is centred near the bottom. It fades after the first touch.
  - "Replay" sits bottom-left. It appears when the reveal ends and plays it again.
- **Starts** when the section is 35% in view (`trigger="view"`), on load (`"load"`), or when you change `play` (`"manual"`). `loop` plays it again 2.5 s after it ends.
- **`simulate`** (off by default): a demo push every 3.8 s until someone touches the charm.
- **Reduced motion:** the finished charm shows straight away. Nothing moves, and the pointer doesn't tilt it.
- **Off screen:** the frame loop pauses while the section is out of view.

## Colours (`colors`)

| key | default | used for |
|---|---|---|
| `background` | `#000000` | the section (only with `backdrop`) |
| `glyph` | `#ffffff` | the digits (78% brightness while filling, full at glow) |
| `glow` | `#aa78ff` | the purple bloom around the glowing digits |
| `horizon` | `#6e3cff` | the glow rising at the bottom while it recedes |
| `face` | `#7a808b` | the charm's face (gunmetal) |
| `rim` | `#62656e` | the rim and the bail |
| `chain` | `#4a4c55` | the chain links |
| `text` | `rgba(255,255,255,.62)` | "Replay" and the hint (Replay turns `#fff` on hover) |

## Layout

- **Section:** `.dmx`, `position: relative`, full width, `height: 100vh; height: 100svh` (or the `height` prop), `overflow: hidden`.
- **Canvas:** one 2D `<canvas>` covers the section. three.js renders off screen and is composited onto it.
  - Device pixel ratio is capped at 2.
  - A ResizeObserver resizes everything.
- **Camera:** 30° FOV, looking at (0, 0.35, 0), starting at z = 6.2.
  - On screens narrower than 1.2 : 1 it steps back by `1.2 / aspect`, so the charm keeps its size on phones.
- **Hint:** `bottom: 28px`, centred, Inter 13px / 400, letter-spacing −0.003em.
- **Replay:** `left: 24px; bottom: 24px`, Inter 13px / 500, no background or border, 2px white focus ring.
  - **≤ 640px:** Replay at 16 / 16px, hint at `bottom: 20px`.
- **Font:** `"Inter", ui-sans-serif, system-ui, …` (`fontFamily` prop). The digits use `ui-monospace, "SF Mono", Menlo, Consolas` at weight 600.

## The charm (three.js scene, exact)

- **Renderer:** `alpha`, `antialias`, `preserveDrawingBuffer`, sRGB output, ACES Filmic tone mapping with exposure 1.05.
- **Environment:**
  - `RoomEnvironment` through PMREM (blur 0.04).
  - On three r165 and later, `scene.environmentIntensity = 0.3`, because RoomEnvironment got much brighter in r165 and the face would turn white-silver.
- **Moon:** the crescent is circle R = 1 minus circle r = 0.86, offset (0.52, 0.34), rotated −0.38 rad.
  - **Rim:** extruded depth 0.12, bevel 0.035 / 0.04 (5 segments).
  - **Face:** crescent (0.915, 0.95, same offset), depth 0.04, bevel 0.03 / 0.035 (6 segments). Set at z 0.075 in front of the rim (rim at z −0.06).
- **Star:** rim star R 1.08 / r 0.5, face star R 0.95 / r 0.43, rotated −0.1 rad. Same extrude settings as the moon.
- **Materials:**
  - **Face:** `MeshPhysicalMaterial`, metalness 0.9, roughness 0.2, clearcoat 1, clearcoat roughness 0.04, envMapIntensity 2.4.
  - **Rim and bail:** `MeshStandardMaterial`, metalness 1, roughness 0.22, envMapIntensity 1.4.
  - **Links:** metalness 1, roughness 0.18, envMapIntensity 1.6.
- **Bail:** torus 0.075 / 0.024, turned 90° on y. The charm's top tip hangs 0.07 below its centre.
  - The necklace is shifted so the charm's centre of mass (not its box centre) sits in the middle.
- **Links:** torus 0.042 / 0.0105, scaled 1.6 on y (oval). Each link turns 90° from the last (ZYX order), following the rope.
- **Lights:**
  - ambient 0.25;
  - white key light 2.2 at (−2, 3, 4);
  - lilac back light `#c9b8ff` 1.4 at (3, −1, −2);
  - white spot 22 (range 12, angle 0.45, penumbra 1) at (−2.5, 3.5, 3), aimed at (0.3, −0.6, 0).
- **Physics, at 60 steps per second:**
  - Link step 0.112. The strands spread at ±0.6 rad and are 1.5% short of taut.
  - Gravity −7 / 3600 per step; damping 0.985.
  - The bail is 8× heavier than a link; 24 constraint passes per step.
  - Chain length is chosen so both ends stay out of frame even fully receded.
  - Before the first frame it runs 240 steps to settle.
  - **Swing:** `v += −a·0.012 − v·0.06 − ax·0.7` (ax = the bail's sideways acceleration).
  - **Drag:** the bail is pulled 10% of the way to the cursor each step.
- **Pointer:**
  - **Tilt:** rotate y by `x·0.2` and x by `y·0.07` (pointer −1…1), smoothed at 0.035 per frame.
  - **Idle sway:** `sin(t·0.6)·0.12`, cut to 20% while the pointer is inside.
  - **Brush:** within 1.4 units of the charm, the push is `(1 − d/1.4)·0.014`.

## Motion

- **Easing:** smoothstep `t²(3 − 2t)` everywhere.
- **The digit matrix:**
  - Cells are 5px (`cellSize`). Each frame, a light grey copy of the charm (an override material, no environment) is rendered and sampled at cell size. That luminance decides where the digits go and how bright they are, so a dark metal still fills.
  - Cells darker than 0.035 stay empty.
  - **Filled cells:** alpha `0.32 + l·0.55`. **Not yet filled:** `0.07 + l·0.12`. The front edge adds up to +0.35 within 3 rows.
  - **During glow:** +0.6·glow, and colour 78% → 100%.
  - **Digits:** each cell picks a digit from its index. One cell in five changes 12 times a second.
- **Bloom:** drawn with the `lighter` blend.
  - purple at blur 26px, alpha 0.95·glow;
  - purple at blur 10px, alpha 0.45·glow;
  - white core at blur 3px, alpha 0.85·glow;
  - glow = `glowPhase · (1 − reveal)^1.5`.
- **Reveal pixels:** squares of 9px (`pixelSize`).
  - Each flips at `threshold = row/rows · 0.72 + random · 0.28`, hard on/off, with no smoothing.
  - A digit fades out over 0.05 just before its square flips.
- **Recede:**
  - It starts halfway through the reveal and lasts `recede` (4.2 s).
  - Camera z goes from 6.2 to `6.2 + 8.5·depth`; y rises 0.15.
- **Horizon:** a gradient over the bottom 38%, `lighter` blend.
  - transparent at the top → `horizon` at 0.42·s (70%) → horizon (+40 red, +30 green) at 0.8·s (bottom).
- **Text:** the hint fades in 0.6 s; Replay fades in 0.5 s.

## Props

| prop | default | what it does |
|---|---|---|
| `shape` | `"moon"` | `"moon"` or `"star"` |
| `glyphs` | `"0123456789"` | characters the matrix is drawn with |
| `cellSize` | `5` | digit cell size, px |
| `pixelSize` | `9` | reveal square size, px |
| `depth` | `1` | how far back it drifts (0 = stays, 1.5 = further) |
| `colors` | see above | any of the 8 colours |
| `timing` | `{ fill: 2.1, glow: 1.4, reveal: 1.7, recede: 4.2 }` | seconds per step |
| `labels` | `{ replay: "Replay", hint: "Hover or drag the charm", aria: "A metal charm on a chain, revealed from a matrix of glowing digits" }` | all text |
| `trigger` | `"view"` | `"view"` / `"load"` / `"manual"` |
| `play` | `0` | change it to play the reveal again |
| `loop` | `false` | replay 2.5 s after the end |
| `interactive` | `true` | hover, brush and drag |
| `showReplay` | `true` | the Replay link |
| `showHint` | `true` | the hint line |
| `simulate` | `false` | demo pushes until touched |
| `height` | one screen | section height |
| `backdrop` | `true` | paint the black background |
| `fontFamily` | Inter stack | text font |
| `onStart` · `onPhase(phase)` · `onComplete` · `onReplay` · `onGrab` · `onRelease` | | callbacks (`phase` = fill · glow · reveal · recede · done) |
| `className` · `style` | | on the section |

## Accessibility

- **Canvas:** `role="img"` with `labels.aria`.
- **Replay:** a real `<button>` with a visible focus ring. It is hidden from the pointer until the reveal ends.
- **Reduced motion:** honours `prefers-reduced-motion`. It shows the finished charm, still, with no animation or pointer movement.
- **Touch:** scrolling over the section works.

## Kit / SSR

- `"use client"` is the first line, and three.js only starts inside an effect, so it is SSR-safe.
- **CSS:** lives in the file, scoped under `.dmx`, with a small kit-shield block that undoes Tailwind preflight.
- **No WebGL:** the section stays black and nothing throws.

## The component (complete file — paste as is)

```tsx
"use client";
/**
 * DotMatrixReveal — a hero section where a 3D metal charm on a chain is first drawn as a matrix of tiny glowing digits,
 * then turns real (React 18/19 + three).
 *  1. Fill: on a black section, the charm's shape fills with tiny grey digits from the bottom up.
 *  2. Glow: the digits brighten to white with a soft purple bloom.
 *  3. Reveal: small square pixels flip from top to bottom, and the real 3D charm (gunmetal face, polished rim) shows through.
 *  4. Recede: the charm slowly drifts back and gets smaller while a purple horizon glow rises at the bottom.
 * The chain is real physics (two strands of oval links, gravity, a little sag). Hover tilts the charm toward the cursor in 3D
 *  and brushing past it gives it a small push; drag it and let go, and it swings back like a pendulum.
 * shape="moon" (crescent) or "star". A small "Replay" link plays the reveal again; a hint line says "Hover or drag the charm".
 * Starts when the section scrolls into view (trigger="view"), on load ("load"), or when you change `play` ("manual").
 * prefers-reduced-motion: the finished charm shows straight away, still and without the animation.
 * What you get: the whole hero section. backdrop={true} (default) paints it black; backdrop={false} = transparent, so your
 *  page's own background shows behind the charm. It is one screen tall by default (`height` prop).
 * Kit-ready: "use client", SSR-safe (three.js only starts in an effect), CSS in this file (scoped under .dmx) with a small
 *  kit-shield block. Needs `three` (npm i three).
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ---------------------------------------------------------------- types
export type DotMatrixPhase = "fill" | "glow" | "reveal" | "recede" | "done";
export type DotMatrixColors = {
  background: string; // the section (backdrop only)
  glyph: string;      // the digits
  glow: string;       // the bloom around the glowing digits
  horizon: string;    // the glow rising at the bottom
  face: string;       // the charm's face (gunmetal)
  rim: string;        // the polished rim and the bail
  chain: string;      // the chain links
  text: string;       // "Replay" and the hint
};
export type DotMatrixTiming = {
  fill: number;   // seconds the digits take to fill, bottom to top (2.1)
  glow: number;   // seconds of glow (1.4)
  reveal: number; // seconds for the pixels to flip to the real charm (1.7)
  recede: number; // seconds the charm takes to drift back (4.2)
};
export type DotMatrixLabels = { replay: string; hint: string; aria: string };
export type DotMatrixRevealProps = {
  shape?: "moon" | "star";
  glyphs?: string;                 // characters the matrix is drawn with ("0123456789")
  cellSize?: number;               // size of one digit cell, px (5)
  pixelSize?: number;              // size of the square pixels in the reveal, px (9)
  depth?: number;                  // how far back it drifts: 0 = stays, 1 = default, 1.5 = further (1)
  colors?: Partial<DotMatrixColors>;
  timing?: Partial<DotMatrixTiming>;
  labels?: Partial<DotMatrixLabels>;
  trigger?: "view" | "load" | "manual"; // when the reveal starts ("view")
  play?: number;                   // change this number to play the reveal again (any trigger)
  loop?: boolean;                  // play again 2.5 s after it ends (false)
  interactive?: boolean;           // hover / drag the charm (true)
  showReplay?: boolean;            // the "Replay" link (true)
  showHint?: boolean;              // "Hover or drag the charm" (true)
  simulate?: boolean;              // demo: the charm gets a gentle push every few seconds until someone touches it (false)
  height?: number | string;        // section height (default: one screen tall)
  backdrop?: boolean;              // paint the section background (true)
  fontFamily?: string;
  onStart?: () => void;
  onPhase?: (phase: DotMatrixPhase) => void;
  onComplete?: () => void;
  onReplay?: () => void;
  onGrab?: () => void;
  onRelease?: () => void;
  className?: string;
  style?: CSSProperties;
};

const DEF_COLORS: DotMatrixColors = {
  background: "#000000", glyph: "#ffffff", glow: "#aa78ff", horizon: "#6e3cff",
  face: "#7a808b", rim: "#62656e", chain: "#4a4c55", text: "rgba(255,255,255,.62)",
};
const DEF_TIMING: DotMatrixTiming = { fill: 2.1, glow: 1.4, reveal: 1.7, recede: 4.2 };
const DEF_LABELS: DotMatrixLabels = { replay: "Replay", hint: "Hover or drag the charm", aria: "A metal charm on a chain, revealed from a matrix of glowing digits" };

// ---------------------------------------------------------------- helpers
const hexRgb = (h: string): [number, number, number] => {
  const m = h.trim().replace("#", "");
  const v = m.length === 3 ? m.split("").map((c) => c + c).join("") : m.slice(0, 6);
  const n = parseInt(v, 16);
  return Number.isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function crescentShape(R: number, r: number, dx: number, dy: number) {
  const d = Math.hypot(dx, dy), a = (R * R - r * r + d * d) / (2 * d), hh = Math.sqrt(Math.max(R * R - a * a, 0));
  const ux = dx / d, uy = dy / d, px = a * ux, py = a * uy;
  const p1 = [px - hh * uy, py + hh * ux], p2 = [px + hh * uy, py - hh * ux];
  const s = new THREE.Shape();
  s.absarc(0, 0, R, Math.atan2(p1[1], p1[0]), Math.atan2(p2[1], p2[0]), false);
  s.absarc(dx, dy, r, Math.atan2(p2[1] - dy, p2[0] - dx), Math.atan2(p1[1] - dy, p1[0] - dx), true);
  return s;
}
function starShape(R: number, r: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r : R;
    if (i) s.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else s.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  s.closePath();
  return s;
}
function charmFor(shape: "moon" | "star") {
  if (shape === "star") return { rim: starShape(1.08, 0.5), face: starShape(0.95, 0.43), tip: [0, 1.08], tilt: -0.1 };
  const DX = 0.52, DY = 0.34, R = 1, r = 0.86, d = Math.hypot(DX, DY), a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a);
  const ux = DX / d, uy = DY / d, p1 = [a * ux - h * uy, a * uy + h * ux], p2 = [a * ux + h * uy, a * uy - h * ux];
  return { rim: crescentShape(1, 0.86, DX, DY), face: crescentShape(0.915, 0.95, DX, DY), tip: p1[1] > p2[1] ? p1 : p2, tilt: -0.38 };
}

type Node = { x: number; y: number; z: number; px: number; py: number; pz: number; fixed: boolean; w: number };

// ---------------------------------------------------------------- component
export default function DotMatrixReveal({
  shape = "moon", glyphs = "0123456789", cellSize = 5, pixelSize = 9, depth = 1,
  colors, timing, labels, trigger = "view", play = 0, loop = false, interactive = true,
  showReplay = true, showHint = true, simulate = false, height, backdrop = true,
  fontFamily = '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  onStart, onPhase, onComplete, onReplay, onGrab, onRelease, className, style,
}: DotMatrixRevealProps) {
  const C = { ...DEF_COLORS, ...colors };
  const T = { ...DEF_TIMING, ...timing };
  const L = { ...DEF_LABELS, ...labels };
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<{ restart: () => void } | null>(null);
  const [touched, setTouched] = useState(false);
  const [ended, setEnded] = useState(false);

  // latest values for the running loop, without restarting three.js
  const live = useRef({ C, T, glyphs, interactive, simulate, loop, onStart, onPhase, onComplete, onGrab, onRelease, setTouched, setEnded });
  live.current = { C, T, glyphs, interactive, simulate, loop, onStart, onPhase, onComplete, onGrab, onRelease, setTouched, setEnded };

  useEffect(() => {
    const wrap = wrapRef.current, out = canvasRef.current;
    if (!wrap || !out) return;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- three.js scene (rendered off screen, composited on the 2D canvas)
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); }
    catch { return; }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 200);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = ENV;
    // three r165+ made RoomEnvironment much brighter; dim it so the face stays gunmetal on every version
    if (parseInt(THREE.REVISION, 10) >= 165) (scene as any).environmentIntensity = 0.3;
    const shapeMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f4, metalness: 0, roughness: 0.45 });

    const hang = new THREE.Group(); scene.add(hang);     // whole necklace: tilts in 3D toward the cursor
    const pivot = new THREE.Group(); hang.add(pivot);   // sits on the bail and swings like a pendulum
    const pend = new THREE.Group(); pivot.add(pend);
    const c0 = live.current.C;
    const rimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(c0.rim), metalness: 1, roughness: 0.22, envMapIntensity: 1.4 });
    const faceMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c0.face), metalness: 0.9, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.4 });
    const linkMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(c0.chain), metalness: 1, roughness: 0.18, envMapIntensity: 1.6 });
    const charm = charmFor(shape);
    const rimGeo = new THREE.ExtrudeGeometry(charm.rim, { depth: 0.12, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 120 });
    const faceGeo = new THREE.ExtrudeGeometry(charm.face, { depth: 0.04, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 6, curveSegments: 120 });
    const rim = new THREE.Mesh(rimGeo, rimMat); rim.position.z = -0.06; pend.add(rim);
    const face = new THREE.Mesh(faceGeo, faceMat); face.position.z = 0.075; pend.add(face);
    pend.rotation.z = charm.tilt; pend.updateMatrix();
    const tipL = new THREE.Vector3(charm.tip[0], charm.tip[1], 0).applyMatrix4(pend.matrix);
    pend.position.set(-tipL.x, -tipL.y - 0.07, 0);    // the top of the charm hangs just under the bail
    pivot.updateMatrixWorld(true);
    // centre of mass of the charm, relative to the bail (a crescent's box centre would sit in its bite)
    const BODY = (() => {
      const p = rimGeo.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), c = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) c.add(v.fromBufferAttribute(p, i).applyMatrix4(rim.matrixWorld));
      return c.divideScalar(p.count);
    })();
    const bailGeo = new THREE.TorusGeometry(0.075, 0.024, 14, 36);
    const bail = new THREE.Mesh(bailGeo, rimMat); bail.rotation.y = Math.PI / 2; pivot.add(bail);
    const REST = new THREE.Vector3(tipL.x, tipL.y + 0.07, 0);
    hang.position.x = -(REST.x + BODY.x);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-2, 3, 4); scene.add(key);
    const back = new THREE.DirectionalLight(0xc9b8ff, 1.4); back.position.set(3, -1, -2); scene.add(back);
    const sheen = new THREE.SpotLight(0xffffff, 22, 12, 0.45, 1); sheen.position.set(-2.5, 3.5, 3); sheen.target.position.set(0.3, -0.6, 0);
    scene.add(sheen, sheen.target);

    // ---------- sizes
    let W = 0, H = 0, DPR = 1, FIT = 1, COLS = 0, ROWS = 0, CELL = 5, PIX = 9, PC = 0, PR = 0;
    let cThr = new Float32Array(0);
    const samp = document.createElement("canvas"), sctx = samp.getContext("2d", { willReadFrequently: true })!;
    const glow = document.createElement("canvas"), gctx = glow.getContext("2d")!;
    const core = document.createElement("canvas"), cctx = core.getContext("2d")!;
    const mask = document.createElement("canvas"), mctx = mask.getContext("2d")!;
    const real = document.createElement("canvas"), rctx = real.getContext("2d")!;
    function setup() {
      const r = wrap!.getBoundingClientRect();
      DPR = Math.min(typeof devicePixelRatio === "number" ? devicePixelRatio : 1, 2);
      W = Math.max(200, Math.round(r.width * DPR)); H = Math.max(200, Math.round(r.height * DPR));
      out!.width = W; out!.height = H;
      renderer.setPixelRatio(1); renderer.setSize(W, H, false);
      cam.aspect = W / H;
      FIT = W / H < 1.2 ? 1.2 / (W / H) : 1;          // narrow screens: step back so the charm keeps its size
      cam.updateProjectionMatrix();
      CELL = Math.max(3, cellSize * DPR); PIX = Math.max(3, pixelSize * DPR);
      COLS = Math.floor(W / CELL); ROWS = Math.floor(H / CELL);
      for (const c of [samp, glow, core]) { c.width = COLS; c.height = ROWS; }
      PC = Math.ceil(W / PIX); PR = Math.ceil(H / PIX);
      mask.width = PC; mask.height = PR; real.width = W; real.height = H;
      cThr = new Float32Array(PC * PR);   // each square flips at its own moment: top first, scattered
      for (let y = 0; y < PR; y++) for (let x = 0; x < PC; x++) cThr[y * PC + x] = (y / PR) * 0.72 + rnd(y * PC + x + 7) * 0.28;
    }
    setup();

    // ---------- chain physics: a verlet rope, two strands meeting at the bail
    const STEP = 0.112, SPREAD = 0.6, GRAV = -7, DAMP = 0.985, P_MASS = 8;
    const maxZ = (6.2 + 8.5 * Math.max(0, depth)) * FIT;
    const N = Math.min(170, Math.max(40, Math.ceil((Math.tan((15 * Math.PI) / 180) * maxZ + 1.2) / (STEP * Math.cos(SPREAD)))));
    const node = (x: number, y: number, fixed = false, w = 1): Node => ({ x, y, z: 0, px: x, py: y, pz: 0, fixed, w });
    const P = node(REST.x, REST.y, false, 1 / P_MASS);
    const linkGeo = new THREE.TorusGeometry(0.042, 0.0105, 12, 40);
    const ropes = [-1, 1].map((side) => {
      const dx = Math.sin(side * SPREAD), dy = Math.cos(side * SPREAD), pts: Node[] = [P];
      for (let k = 1; k <= N; k++) pts.push(node(P.x + dx * k * STEP * 0.985, P.y + dy * k * STEP * 0.985, k === N)); // a little slack: it sags
      const links: THREE.Mesh[] = [];
      for (let k = 1; k < N; k++) { const m = new THREE.Mesh(linkGeo, linkMat); m.scale.set(1, 1.6, 1); m.rotation.order = "ZYX"; hang.add(m); links.push(m); }
      return { pts, links };
    });
    const ALL = Array.from(new Set(ropes.flatMap((r) => r.pts)));
    const sw = { a: 0, v: 0, lastVx: 0 };
    const grab = { on: false, x: 0, y: 0, ox: 0, oy: 0 };
    function physics() {
      for (const n of ALL) {
        if (n.fixed) continue;
        const vx = (n.x - n.px) * DAMP, vy = (n.y - n.py) * DAMP, vz = (n.z - n.pz) * DAMP;
        n.px = n.x; n.py = n.y; n.pz = n.z;
        n.x += vx; n.y += vy + GRAV / 3600; n.z += vz - n.z * 0.02;
      }
      if (grab.on) {
        let gx = grab.x, gy = grab.y;
        for (let i = 0; i < 4; i++) for (const r of ropes) {   // it can't be pulled further than the chain reaches
          const A = r.pts[N], ddx = gx - A.x, ddy = gy - A.y, d = Math.hypot(ddx, ddy), max = N * STEP * 0.97;
          if (d > max) { gx = A.x + (ddx / d) * max; gy = A.y + (ddy / d) * max; }
        }
        P.x += (gx - P.x) * 0.1; P.y += (gy - P.y) * 0.1; P.z *= 0.9;
      }
      for (let it = 0; it < 24; it++) for (const r of ropes) for (let k = 0; k < N; k++) {
        const A = r.pts[k], B = r.pts[k + 1];
        const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, d = Math.hypot(dx, dy, dz) || 1e-6;
        const wa = A.fixed || (A === P && grab.on) ? 0 : A.w, wb = B.fixed ? 0 : B.w, sum = wa + wb;
        if (!sum) continue;
        const c = (d - STEP) / d / sum;
        A.x += dx * c * wa; A.y += dy * c * wa; A.z += dz * c * wa;
        B.x -= dx * c * wb; B.y -= dy * c * wb; B.z -= dz * c * wb;
      }
      const vx = P.x - P.px, ax = vx - sw.lastVx; sw.lastVx = vx;   // the charm swings under the bail
      sw.v += -sw.a * 0.012 - sw.v * 0.06 - ax * 0.7; sw.a += sw.v;
    }
    function placeChain() {
      pivot.position.set(P.x, P.y, P.z); pivot.rotation.z = sw.a;
      for (const r of ropes) for (let k = 1; k < N; k++) {
        const a = r.pts[k - 1], b = r.pts[k + 1], n = r.pts[k], m = r.links[k - 1];
        m.position.set(n.x, n.y, n.z);
        m.rotation.set(Math.atan2(b.z - a.z, Math.hypot(b.x - a.x, b.y - a.y)) * 0.5, k % 2 ? Math.PI / 2 : 0.18, -Math.atan2(b.x - a.x, b.y - a.y));
      }
    }
    for (let i = 0; i < 240; i++) physics();

    // ---------- pointer: hover tilts it, brushing past nudges it, drag pulls it
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, inside: false, lwx: null as number | null, lwy: 0 };
    const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
    const toHang = (e: PointerEvent) => {
      const r = out!.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      return ray.ray.intersectPlane(plane, hit) ? hang.worldToLocal(hit.clone()) : null;
    };
    const touch = () => { if (!touchedOnce) { touchedOnce = true; live.current.setTouched(true); } };
    let touchedOnce = false;
    const onMove = (e: PointerEvent) => {
      if (!live.current.interactive || reduced) return;   // reduced motion: the charm stays still
      const r = out!.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.ty = ((e.clientY - r.top) / r.height) * 2 - 1; ptr.inside = true;
      const h = toHang(e); if (!h) return;
      if (grab.on) { grab.x = h.x + grab.ox; grab.y = h.y + grab.oy; }
      else if (ptr.lwx != null) {
        const cx = P.x + BODY.x, cy = P.y + BODY.y, dist = Math.hypot(h.x - cx, h.y - cy);
        if (dist < 1.4) { const k = (1 - dist / 1.4) * 0.014; P.px -= (h.x - ptr.lwx) * k; P.py -= (h.y - ptr.lwy) * k * 0.5; P.pz += Math.abs(h.x - ptr.lwx) * k * 0.6; touch(); }
      }
      ptr.lwx = h.x; ptr.lwy = h.y;
    };
    const onLeave = () => { ptr.tx = 0; ptr.ty = 0; ptr.inside = false; ptr.lwx = null; };
    const onDown = (e: PointerEvent) => {
      if (!live.current.interactive || reduced) return;   // reduced motion: the charm stays still
      const h = toHang(e); if (!h) return;
      const cx = P.x + BODY.x, cy = P.y + BODY.y;
      if (Math.hypot(h.x - cx, h.y - cy) > 1.5) return;        // only the charm itself can be grabbed
      grab.on = true; grab.ox = P.x - h.x; grab.oy = P.y - h.y; grab.x = P.x; grab.y = P.y;
      try { out!.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      out!.style.cursor = "grabbing"; touch(); live.current.onGrab?.();
    };
    const onUp = () => { if (!grab.on) return; grab.on = false; out!.style.cursor = ""; live.current.onRelease?.(); };
    out.addEventListener("pointermove", onMove);
    out.addEventListener("pointerleave", onLeave);
    out.addEventListener("pointerdown", onDown);
    out.addEventListener("pointerup", onUp);
    out.addEventListener("pointercancel", onUp);

    // ---------- one frame
    const toV = new THREE.Vector3();
    const lum = (px: Uint8ClampedArray, i: number) => ((px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 765) * (px[i * 4 + 3] / 255);
    function frame(t: number) {
      const { C: cc, T: tt, glyphs: gl } = live.current;
      const f = ease(t / tt.fill);
      const g = ease((t - tt.fill) / tt.glow);
      const r = clamp01((t - tt.fill - tt.glow) / tt.reveal);
      const s = ease((t - tt.fill - tt.glow - tt.reveal * 0.5) / Math.max(0.01, tt.recede));
      ptr.x += (ptr.tx - ptr.x) * 0.035; ptr.y += (ptr.ty - ptr.y) * 0.035;
      hang.rotation.y = (reduced ? 0 : Math.sin(t * 0.6) * 0.12 * (ptr.inside ? 0.2 : 1)) + ptr.x * 0.2;   // reduced motion: no idle sway
      hang.rotation.x = ptr.y * 0.07;
      placeChain();
      const sb = s * s * (3 - 2 * s);
      cam.position.set(0, 0.5 + sb * 0.15, (6.2 + sb * 8.5 * Math.max(0, depth)) * FIT);
      cam.lookAt(0, 0.35 - sb * 0.05, 0);

      const glowAmt = g * Math.pow(1 - r, 1.5);
      const matrix = r < 1 || glowAmt > 0.005;
      let px: Uint8ClampedArray | null = null;
      if (matrix) {   // pass 1: a plain light copy of the charm, for the matrix (so a dark metal still fills with dots)
        scene.overrideMaterial = shapeMat; scene.environment = null; renderer.render(scene, cam);
        sctx.clearRect(0, 0, COLS, ROWS); sctx.drawImage(renderer.domElement, 0, 0, COLS, ROWS);
        px = sctx.getImageData(0, 0, COLS, ROWS).data;
      }
      scene.overrideMaterial = null; scene.environment = ENV; renderer.render(scene, cam);   // pass 2: the real charm

      ctx!.globalCompositeOperation = "source-over"; ctx!.globalAlpha = 1; ctx!.filter = "none";
      ctx!.clearRect(0, 0, W, H);
      if (backdrop) { ctx!.fillStyle = cc.background; ctx!.fillRect(0, 0, W, H); }

      if (px && glowAmt > 0.01) {     // bloom: wide purple + tight white core
        const [gr, gg, gb] = hexRgb(cc.glow);
        const gd = gctx.createImageData(COLS, ROWS), cd = cctx.createImageData(COLS, ROWS);
        for (let i = 0; i < COLS * ROWS; i++) {
          const l = lum(px, i);
          gd.data[i * 4] = gr; gd.data[i * 4 + 1] = gg; gd.data[i * 4 + 2] = gb; gd.data[i * 4 + 3] = Math.min(255, l * 420);
          cd.data[i * 4] = cd.data[i * 4 + 1] = cd.data[i * 4 + 2] = 255; cd.data[i * 4 + 3] = Math.min(255, l * 360);
        }
        gctx.putImageData(gd, 0, 0); cctx.putImageData(cd, 0, 0);
        ctx!.globalCompositeOperation = "lighter";
        ctx!.filter = `blur(${26 * DPR}px)`; ctx!.globalAlpha = glowAmt * 0.95; ctx!.drawImage(glow, 0, 0, W, H);
        ctx!.filter = `blur(${10 * DPR}px)`; ctx!.globalAlpha = glowAmt * 0.45; ctx!.drawImage(glow, 0, 0, W, H);
        ctx!.filter = `blur(${3 * DPR}px)`; ctx!.globalAlpha = glowAmt * 0.85; ctx!.drawImage(core, 0, 0, W, H);
        ctx!.filter = "none"; ctx!.globalAlpha = 1; ctx!.globalCompositeOperation = "source-over";
      }

      if (px && r < 1) {               // the digits
        const [qr, qg, qb] = hexRgb(cc.glyph);
        ctx!.font = `600 ${CELL}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
        ctx!.textAlign = "center"; ctx!.textBaseline = "middle";
        const front = (1 - f) * ROWS * 1.05, tick = Math.floor(t * 12), set = gl || "0";
        for (let y = 0; y < ROWS; y++) {
          const filled = y >= front, edge = Math.max(0, 1 - Math.abs(y - front) / 3);
          for (let x = 0; x < COLS; x++) {
            const i = y * COLS + x, l = lum(px, i);
            if (l < 0.035) continue;
            const cx = x * CELL + CELL / 2, cy = y * CELL + CELL / 2;
            const pi = ((cy / PIX) | 0) * PC + ((cx / PIX) | 0);
            const k = r > 0 ? clamp01((r - cThr[pi]) / 0.05) : 0;
            if (k >= 1) continue;
            let a = filled ? 0.32 + l * 0.55 : 0.07 + l * 0.12;
            a += edge * 0.35;
            a = Math.min(1, a + g * 0.6) * (1 - k) + (k > 0 ? Math.sin(k * Math.PI) * 0.6 : 0);
            const m = 0.78 + 0.22 * g;
            ctx!.fillStyle = `rgba(${Math.round(qr * m)},${Math.round(qg * m)},${Math.round(qb * m)},${a})`;
            ctx!.fillText(set[(i * 7 + ((rnd(i) * 10) | 0) + ((tick + i) % 5 === 0 ? tick : 0)) % set.length], cx, cy);
          }
        }
      }

      if (r >= 1) ctx!.drawImage(renderer.domElement, 0, 0);
      else if (r > 0) {                // the real charm through small square pixels, top to bottom
        const md = mctx.createImageData(PC, PR);
        for (let i = 0; i < PC * PR; i++) md.data[i * 4 + 3] = r > cThr[i] + 0.025 ? 255 : 0;
        mctx.putImageData(md, 0, 0);
        rctx.globalCompositeOperation = "copy"; rctx.drawImage(renderer.domElement, 0, 0);
        rctx.globalCompositeOperation = "destination-in"; rctx.imageSmoothingEnabled = false; rctx.drawImage(mask, 0, 0, W, H);
        ctx!.drawImage(real, 0, 0);
      }

      if (s > 0) {                     // horizon glow
        const [hr, hg, hb] = hexRgb(cc.horizon);
        const gr = ctx!.createLinearGradient(0, H * 0.62, 0, H);
        gr.addColorStop(0, `rgba(${hr},${hg},${hb},0)`);
        gr.addColorStop(0.7, `rgba(${hr},${hg},${hb},${0.42 * s})`);
        gr.addColorStop(1, `rgba(${Math.min(255, hr + 40)},${Math.min(255, hg + 30)},${hb},${0.8 * s})`);
        ctx!.globalCompositeOperation = "lighter"; ctx!.fillStyle = gr; ctx!.fillRect(0, H * 0.62, W, H * 0.38);
        ctx!.globalCompositeOperation = "source-over";
      }
      return { f, g, r, s };
    }

    // ---------- timeline
    const END = () => { const tt = live.current.T; return tt.fill + tt.glow + tt.reveal * 0.5 + tt.recede; };
    let started = false, t0 = 0, phase: DotMatrixPhase | null = null, doneAt = 0, raf = 0, acc = 0, last = 0, visible = true, nextPush = 0;
    const setPhase = (p: DotMatrixPhase) => { if (p !== phase) { phase = p; live.current.onPhase?.(p); if (p === "done") { live.current.onComplete?.(); live.current.setEnded(true); } } };
    const start = () => { started = true; t0 = performance.now(); phase = null; doneAt = 0; live.current.setEnded(false); live.current.onStart?.(); };
    if (reduced) { started = true; t0 = performance.now() - END() * 1000 - 1000; }

    function loopFn(now: number) {
      raf = requestAnimationFrame(loopFn);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
      if (!reduced) { acc += dt; while (acc >= 1 / 60) { physics(); acc -= 1 / 60; } }
      const t = started ? (now - t0) / 1000 : 0;
      const tt = live.current.T;
      const st = frame(started ? t : 0);
      if (started && !reduced) {
        if (t < tt.fill) setPhase("fill"); else if (t < tt.fill + tt.glow) setPhase("glow");
        else if (st.r < 1) setPhase("reveal"); else if (st.s < 1) setPhase("recede"); else setPhase("done");
        if (phase === "done") {
          if (!doneAt) doneAt = now;
          if (live.current.loop && now - doneAt > 2500) start();
        }
        if (live.current.simulate && !touchedOnce && st.r >= 1 && now > nextPush) {   // demo: a gentle push now and then
          P.px -= 0.035; P.pz += 0.01; nextPush = now + 3800;
        }
      }
    }
    raf = requestAnimationFrame(loopFn);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver((en) => {
        visible = en[0].isIntersecting;
        if (visible && !started && trigger === "view") start();
      }, { threshold: 0.35 });
      io.observe(wrap);
    }
    if (!reduced && (trigger === "load" || (trigger === "view" && !io))) start();
    engine.current = { restart: () => { if (reduced) return; start(); } };

    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => setup()) : null;
    ro?.observe(wrap);

    return () => {
      cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); engine.current = null;
      out.removeEventListener("pointermove", onMove); out.removeEventListener("pointerleave", onLeave);
      out.removeEventListener("pointerdown", onDown); out.removeEventListener("pointerup", onUp); out.removeEventListener("pointercancel", onUp);
      for (const g of [rimGeo, faceGeo, bailGeo, linkGeo]) g.dispose();
      for (const m of [rimMat, faceMat, linkMat, shapeMat]) m.dispose();
      ENV.dispose(); pmrem.dispose(); renderer.dispose();
    };
    // three.js is rebuilt only when the charm itself changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, cellSize, pixelSize, depth, backdrop, trigger]);

  // `play` changes: play again
  const firstPlay = useRef(true);
  useEffect(() => {
    if (firstPlay.current) { firstPlay.current = false; if (trigger !== "manual" || !play) return; }
    engine.current?.restart();
  }, [play, trigger]);

  const replay = () => { engine.current?.restart(); onReplay?.(); };

  return (
    <div
      ref={wrapRef}
      className={`dmx${className ? " " + className : ""}`}
      style={{ ...(height != null ? { height } : null), fontFamily, background: backdrop ? C.background : "transparent", ["--dmx-text" as string]: C.text, ...style } as CSSProperties}
    >
      <style>{CSS}</style>
      <canvas ref={canvasRef} className="dmx-canvas" role="img" aria-label={L.aria} />
      {showHint && interactive && <p className={`dmx-hint${touched ? " dmx-off" : ""}`}>{L.hint}</p>}
      {showReplay && <button type="button" className={`dmx-replay${ended ? " dmx-on" : ""}`} onClick={replay}>{L.replay}</button>}
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.dmx) { line-height: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.dmx) :where(*), :where(.dmx) :where(*)::before, :where(.dmx) :where(*)::after { box-sizing: border-box; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; }
:where(.dmx) :where(canvas) { display: block; max-width: none; }
:where(.dmx) :where(button) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; appearance: revert; }

.dmx { position: relative; box-sizing: border-box; width: 100%; height: 100vh; height: 100svh; overflow: hidden; -webkit-font-smoothing: antialiased; }
.dmx .dmx-canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; cursor: grab; }
.dmx .dmx-hint { position: absolute; left: 0; right: 0; bottom: 28px; margin: 0; text-align: center; font-size: 13px; font-weight: 400; letter-spacing: -.003em; color: var(--dmx-text); pointer-events: none; transition: opacity .6s ease; }
.dmx .dmx-hint.dmx-off { opacity: 0; }
.dmx .dmx-replay { position: absolute; left: 24px; bottom: 24px; margin: 0; padding: 6px 0; border: 0; background: none; font: inherit; font-size: 13px; font-weight: 500; letter-spacing: -.003em; color: var(--dmx-text); cursor: pointer; opacity: 0; pointer-events: none; transition: opacity .5s ease, color .2s ease; }
.dmx .dmx-replay.dmx-on { opacity: 1; pointer-events: auto; }
.dmx .dmx-replay:hover { color: #fff; }
.dmx .dmx-replay:focus-visible { outline: 2px solid rgba(255,255,255,.7); outline-offset: 4px; border-radius: 4px; }
@media (max-width: 640px) { .dmx .dmx-replay { left: 16px; bottom: 16px; } .dmx .dmx-hint { bottom: 20px; } }
`;
```
