# Prompt: "GlassButterfly", a 3D glass butterfly that floats, beats its wings and answers your hand

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `GlassButterfly.tsx`, **exactly** as specified below. The complete file is in the last section: **use it as is**. Don't restyle or "improve" anything; only pass your own props. One dependency: `three` (`npm i three`).

> **What the user gets:** a 3D butterfly made of **clear glass on black**.
> - Its curved wings and thick rounded rims catch the light of a black studio with white strip lights: a soft white sheen across the faces, and red / blue / cyan / warm rainbow glints on the edges (real refraction and dispersion).
> - It floats, beats its wings, glides now and then, turns slowly, and answers your hand.
> - On **white** it stays **black**: glossy black glass with the same highlights.
>
> **Two ways to use it:**
> - With `backdrop` (default) it is the demo: a full-screen black page with a **Black / White** switch at the top. **The full-screen page and the switch are only the demo.**
> - In your page: `<div style={{ height: 480 }}><GlassButterfly backdrop={false} /></div>`. That gives just the butterfly, filling its parent, on a clear background (your page shows through).

## Behaviour
- **Flight:**
  - Quick, strong downstrokes and slower upstrokes. The wings close almost to touching above the body and open just past flat.
  - The hind wings trail the fore wings slightly.
  - **The flow:** the thin wings flex as they beat. The tip trails the stroke, and a soft wave runs from the body out to the tip, so the light ripples across the glass.
  - Its pace drifts between quick and lazy stretches. Now and then it **glides** with wings held half open, then beats again.
  - The body rises a little on each downstroke. It turns slowly all the time (`turn`).
- **Your hand** (mouse or touch, `interactive`):
  - **Move:** it leans and drifts toward the pointer, and settles back to the centre when you leave.
  - **Drag:** spin it. It keeps turning a little after you let go (inertia), then returns to its own slow turn.
  - **Tap:** a flutter, a burst of fast beats and a small hop. `onFlutter` fires.
- **Background:**
  - `"dark"`: clear glass on black.
  - `"light"`: black glass on white.
  - The switch calls `onBackgroundChange`.
- **Reduced motion** (and automated checks): a still butterfly, wings half open.
- **Performance:** it pauses while off screen, and everything is disposed on unmount.

## Look
- **Glass:** `MeshPhysicalMaterial` with transmission 1, IOR 1.6, dispersion 9, iridescence 0.35, clearcoat 1 and roughness 0.04, plus ACES tone mapping.
- **Studio:** pure black, with five white strip lights and four soft panels (white, white, cyan `#7fd8ff`, warm `#ffb070`), turned into the environment map.
- **Wings:**
  - Spline outlines (a pointed fore wing, a round hind wing), extruded thin (0.006) with a fine 0.018 rounded rim.
  - Split fine and bowed along the span, so the light sweeps smoothly across them.
  - Nine fine glass lines on each hind wing.
- **Body:** a slim glass capsule with two curling antennae.
- **Switch:** a pill at the top centre with a sliding thumb (white on black, black on white). Inter 500, 13px.

## Props
| Prop | Default | What it does |
|---|---|---|
| `background` | `"dark"` | `"dark"` (clear glass on black) or `"light"` (black glass on white) |
| `toggle` | on with backdrop | show the Black / White switch |
| `labels` | Black / White | the switch's two labels `{ dark, light }` |
| `onBackgroundChange` | — | `(bg)` when the switch changes |
| `interactive` | `true` | lean toward the pointer, drag to spin, tap to flutter |
| `speed` | `1` | wingbeat speed multiplier |
| `turn` | `0.45` | how fast it turns by itself (radians per second) |
| `size` | `1` | the butterfly's size |
| `onFlutter` | — | a tap made it flutter |
| `backdrop` | `true` | the demo page; `false` = just the butterfly, filling its parent, clear background |
| `className` / `style` | — | on the outer element |

## The component (complete file — paste as is)
```tsx
"use client";

/**
 * GlassButterfly — a 3D glass butterfly that floats, beats its wings and answers your hand (React 18/19 + three).
 *
 *  - Clear glass on black: the wings are thin curved glass with thick rounded rims; real refraction, rainbow
 *    dispersion and a soft iridescence, lit by a black studio with white strip lights, so only the curves and edges
 *    catch the light (white sheen, red / blue / cyan / warm glints).
 *  - On white (background="light"), the butterfly stays black: glossy black glass with the same highlights.
 *  - Flight: quick strong downstrokes and slower upstrokes, the wings closing almost to touching and opening just past
 *    flat, the hind wings trailing the fore wings. Its pace drifts between quick and lazy, and now and then it glides
 *    with wings held half open. The body bobs up on each downstroke; it turns slowly all the time.
 *  - Your hand: move the pointer and it leans and drifts toward it; drag to spin it (it keeps turning a little when you
 *    let go); tap to make it flutter (a burst of fast beats and a small hop). Touch works the same.
 *  - Reduced motion: a still butterfly, wings half open.
 *  - `backdrop` (default true) is ONLY the demo page: full-screen, its own black / white page, and a Black / White
 *    switch at the top (`toggle`). `backdrop={false}` = just the butterfly, filling its parent, on a clear background
 *    (the page behind shows through).
 *
 * Kit-ready: "use client"; three is only touched inside effects (SSR-safe); the loop pauses when off screen.
 * Dependency: three (npm i three).
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export type GlassButterflyBackground = "dark" | "light";
export type GlassButterflyProps = {
  background?: GlassButterflyBackground;   // "dark" (clear glass on black, default) or "light" (black glass on white)
  toggle?: boolean;                        // the Black / White switch at the top (default: on with backdrop)
  labels?: { dark?: string; light?: string };
  onBackgroundChange?: (bg: GlassButterflyBackground) => void;
  interactive?: boolean;                   // lean toward the pointer, drag to spin, tap to flutter (default true)
  speed?: number;                          // wingbeat speed multiplier (default 1)
  turn?: number;                           // how fast it turns by itself, radians per second (default 0.45)
  size?: number;                           // the butterfly's size (default 1)
  onFlutter?: () => void;                  // a tap made it flutter
  backdrop?: boolean;                      // the demo page (default true); false = just the butterfly, clear background
  className?: string;
  style?: CSSProperties;
};

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.gbf) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.gbf) :where(*), :where(.gbf) :where(*)::before, :where(.gbf) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.gbf) :where(ol, ul, menu) { list-style: revert; }
:where(.gbf) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.gbf) :where(a) { color: revert; text-decoration: revert; }
:where(.gbf) :where(b, strong) { font-weight: revert; }
:where(.gbf) :where(small, sub, sup) { font-size: revert; }
:where(.gbf) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.gbf) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.gbf) :where(img, video) { max-width: revert; height: revert; }
:where(.gbf) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.gbf) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.gbf) :where(textarea) { resize: revert; }
:where(.gbf) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.gbf) :where(summary) { display: revert; }
:where(.gbf) ::placeholder { color: revert; opacity: revert; }

.gbf { position: relative; width: 100%; height: 100%; overflow: hidden; font-family: Inter, system-ui, sans-serif; }
.gbf.is-page { position: fixed; inset: 0; height: 100vh; transition: background .4s; }
.gbf.is-page.dark { background: #000; }
.gbf.is-page.light { background: #fff; }
.gbf canvas { display: block; width: 100% !important; height: 100% !important; touch-action: none; cursor: grab; }
.gbf canvas.grab { cursor: grabbing; }
.gbf-tog { position: absolute; top: 18px; left: 50%; transform: translateX(-50%); z-index: 2; display: grid; grid-template-columns: 1fr 1fr;
  padding: 4px; border-radius: 999px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.14); isolation: isolate; transition: background .4s, border-color .4s; }
.gbf-tog button { position: relative; z-index: 1; border: 0; margin: 0; background: none; padding: 7px 18px; border-radius: 999px; color: rgba(255,255,255,.6);
  font: 500 13px Inter, system-ui, sans-serif; cursor: pointer; transition: color .3s; }
.gbf-tog button.on { color: #000; }
.gbf-tog i { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc(50% - 4px); border-radius: 999px; background: #fff; z-index: 0;
  transition: transform .35s cubic-bezier(.3,.7,.2,1), background .4s; }
.gbf.light .gbf-tog { background: rgba(0,0,0,.06); border-color: rgba(0,0,0,.1); }
.gbf.light .gbf-tog button { color: rgba(0,0,0,.55); }
.gbf.light .gbf-tog button.on { color: #fff; }
.gbf.light .gbf-tog i { transform: translateX(100%); background: #111; }
`;

type Scene3 = { setBg: (bg: GlassButterflyBackground) => void; dispose: () => void };

function build(host: HTMLDivElement, opts: { bg: GlassButterflyBackground; clear: boolean; interactive: () => boolean; speed: () => number; turn: () => number; size: () => number; onFlutter: () => void }): Scene3 {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: opts.clear });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);
  const el = renderer.domElement;
  const scene = new THREE.Scene();
  if (!opts.clear) scene.background = new THREE.Color("#000");
  // the studio: pure black with white strip lights and soft panels (two tinted: cyan and warm) — what the glass reflects
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene(); studio.background = new THREE.Color("#000");
  const light = (w: number, h: number, x: number, y: number, z: number, rx: number, ry: number, col: string, k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); studio.add(m);
  };
  light(8, 6, -2, 4, 6, -0.5, -0.3, "#ffffff", 1.6); light(1.2, 8, 7, 0, 2, 0, -1.3, "#7fd8ff", 2.2); light(1.2, 6, -7, -2, 2, 0, 1.3, "#ffb070", 2.0); light(10, 4, 0, -6, -2, 1.2, 0, "#ffffff", 0.8);
  light(14, 0.5, 0, 5, -3, 0.6, 0, "#ffffff", 6); light(0.5, 12, -6, 0, 1, 0, 1.2, "#ffffff", 5); light(0.4, 12, 6, 1, -2, 0, -1.1, "#ffffff", 4); light(12, 0.35, 0, -5, 3, -0.9, 0, "#ffffff", 3); light(3, 3, 3, 4, 5, -0.6, 0.4, "#ffffff", 2.5);
  const env = pmrem.fromScene(studio, 0).texture;
  scene.environment = env;
  studio.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50); camera.position.set(0, 0.2, 6); camera.lookAt(0, 0, 0);

  const glass = new THREE.MeshPhysicalMaterial({
    color: "#ffffff", metalness: 0.1, roughness: 0.04, transmission: 1, thickness: 0.22, ior: 1.6, dispersion: 9,
    iridescence: 0.35, iridescenceIOR: 1.3, iridescenceThicknessRange: [180, 620], clearcoat: 1, clearcoatRoughness: 0.03,
    envMapIntensity: 3, specularIntensity: 1, side: THREE.DoubleSide,
  });
  // wings: an outline from a few points, extruded thin with thick rounded rims, split fine, then bowed like a real wing
  const shape = (pts: [number, number][]) => {
    const sh = new THREE.Shape();
    const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)).concat([new THREE.Vector2(pts[0][0], pts[0][1])]));
    c.getPoints(120).forEach((p, i) => (i ? sh.lineTo(p.x, p.y) : sh.moveTo(p.x, p.y)));
    return sh;
  };
  const FORE = shape([[0, 0.05], [0.2, 0.5], [0.45, 1.0], [0.62, 1.42], [0.78, 1.2], [0.98, 0.72], [0.9, 0.32], [0.55, 0.08], [0.25, 0.0]]);
  const HIND = shape([[0, -0.02], [0.4, -0.06], [0.78, -0.3], [0.82, -0.7], [0.62, -1.05], [0.36, -1.0], [0.12, -0.55]]);
  const ext = { depth: 0.006, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.016, bevelSegments: 6, curveSegments: 120 };
  const fine = (g: THREE.BufferGeometry) => { const t = new TessellateModifier(0.04, 8).modify(g.toNonIndexed()); g.dispose(); t.deleteAttribute("normal"); t.deleteAttribute("uv"); return mergeVertices(t, 1e-4); };
  const bow = (g: THREE.BufferGeometry, k: number) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, a.getZ(i) + k * (x * x + 0.35 * y * y)); } g.computeVertexNormals(); return g; };
  const foreGeo = bow(fine(new THREE.ExtrudeGeometry(FORE, ext)), 0.32), hindGeo = bow(fine(new THREE.ExtrudeGeometry(HIND, ext)), 0.28);
  const geos: THREE.BufferGeometry[] = [foreGeo, hindGeo];
  const ribs = () => {   // fine glass lines on the hind wing
    const g = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.12, -0.12, 0.04), new THREE.Vector3(0.45 + k * 0.2, -0.3 - k * 0.2, 0.05), new THREE.Vector3(0.92 + (0.45 - 0.92) * k, -0.55 + (-0.95 + 0.55) * k, 0.04));
      const tg = new THREE.TubeGeometry(curve, 40, 0.006, 6, false); geos.push(tg); g.add(new THREE.Mesh(tg, glass));
    }
    return g;
  };
  const butterfly = new THREE.Group(); scene.add(butterfly);
  const wings: { hinge: THREE.Group; side: number; lag: number; geo: THREE.BufferGeometry; base: Float32Array; give: number }[] = [];
  const own = (g: THREE.BufferGeometry) => { const c = g.clone(); geos.push(c); return c; };
  for (const side of [-1, 1]) {
    const fore = new THREE.Group(); fore.scale.x = side; butterfly.add(fore);
    const fg = own(foreGeo); const f = new THREE.Mesh(fg, glass); f.position.z = -0.03; fore.add(f);
    const hind = new THREE.Group(); hind.scale.x = side; butterfly.add(hind);
    const hg = own(hindGeo); const h = new THREE.Mesh(hg, glass); h.position.z = -0.03; h.rotation.z = 0.08; hind.add(h);
    hind.add(ribs());
    wings.push({ hinge: fore, side, lag: 0, geo: fg, base: Float32Array.from(fg.attributes.position.array as Float32Array), give: 1 },
               { hinge: hind, side, lag: 0.38, geo: hg, base: Float32Array.from(hg.attributes.position.array as Float32Array), give: 0.8 });
  }
  const bodyGeo = new THREE.CapsuleGeometry(0.05, 0.85, 8, 24); geos.push(bodyGeo);
  const body = new THREE.Mesh(bodyGeo, glass); body.position.y = -0.08; butterfly.add(body);
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.38, 0), new THREE.Vector3(s * 0.12, 0.75, 0.05), new THREE.Vector3(s * 0.32, 1.05, 0.08), new THREE.Vector3(s * 0.5, 1.12, 0.06)]);
    const ag = new THREE.TubeGeometry(c, 40, 0.008, 6, false); geos.push(ag); butterfly.add(new THREE.Mesh(ag, glass));
  }

  const setBg = (bg: GlassButterflyBackground) => {
    const lightBg = bg === "light";
    if (!opts.clear) (scene.background as THREE.Color).set(lightBg ? "#ffffff" : "#000000");
    // on white it stays black: glossy black glass with the same studio highlights
    glass.transmission = lightBg ? 0 : 1; glass.color.set(lightBg ? "#08080a" : "#ffffff"); glass.needsUpdate = true;
  };
  setBg(opts.bg);

  // the hand: lean toward the pointer, drag to spin (with inertia), tap to flutter
  const hand = { x: 0, y: 0, lx: 0, ly: 0, down: false, lastX: 0, downAt: 0, spin: 0, yaw: 0, flutter: 0, phase: 0 };
  const move = (e: PointerEvent) => {
    if (!opts.interactive()) return;
    const r = el.getBoundingClientRect();
    hand.x = ((e.clientX - r.left) / r.width) * 2 - 1; hand.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    if (hand.down) { const dx = e.clientX - hand.lastX; hand.lastX = e.clientX; hand.yaw += dx * 0.012; hand.spin = dx * 0.012 * 60; }
  };
  const down = (e: PointerEvent) => { if (!opts.interactive()) return; hand.down = true; hand.lastX = e.clientX; hand.downAt = performance.now(); hand.spin = 0; try { el.setPointerCapture(e.pointerId); } catch { /* not capturable */ } el.classList.add("grab"); };
  const up = () => { if (!hand.down) return; hand.down = false; el.classList.remove("grab"); if (performance.now() - hand.downAt < 220 && Math.abs(hand.spin) < 2) { hand.flutter = 1; opts.onFlutter(); } };
  const leave = () => { if (!hand.down) { hand.x = 0; hand.y = 0; } };
  el.addEventListener("pointermove", move); el.addEventListener("pointerdown", down);
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("pointerleave", leave);
  window.addEventListener("pointerup", up);

  const resize = () => { const w = host.clientWidth || 1, h = host.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }); io.observe(host);

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let t = reduced ? 1.2 : 0, last = performance.now(), raf = 0;
  if (reduced) hand.phase = 2.1;
  const stroke = (ph: number) => { const p = ph + 0.42 * Math.sin(ph); return 0.5 - 0.5 * Math.cos(p); };   // quick downstroke, slower upstroke
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt0 = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    const dt = reduced ? 0 : dt0;   // reduced motion (and automated checks): a still butterfly, wings half open
    t += dt;
    hand.lx += (hand.x - hand.lx) * Math.min(1, dt * 3); hand.ly += (hand.y - hand.ly) * Math.min(1, dt * 3);
    if (!hand.down) { hand.yaw += hand.spin * dt; hand.spin *= Math.pow(0.04, dt); }
    hand.yaw += dt * opts.turn();
    hand.flutter = Math.max(0, hand.flutter - dt * 0.9);
    const glide = hand.flutter > 0 ? 0 : Math.max(0, Math.min(1, (Math.sin(t * 0.42 + 1.2) - 0.55) / 0.3));   // now and then it glides
    const pace = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.23 + 0.7) * Math.cos(t * 0.37));                     // its pace drifts
    hand.phase += dt * 6.2 * opts.speed() * pace * (1 - 0.85 * glide) * (1 + hand.flutter * 1.6);
    const amp = 1 - 0.75 * glide;
    for (const w of wings) {
      const ph = hand.phase - w.lag, k = stroke(ph);
      w.hinge.rotation.y = w.side * (0.55 + (-0.22 + 1.6 * k - 0.55) * amp);
      // the flow: thin wings flex — the tip trails the stroke (bends against the way it moves) and a soft wave runs out
      // along the wing, so the light ripples across the glass as it beats
      const vel = Math.sin(ph + 0.42 * Math.sin(ph)) * amp;                       // + going up, - coming down
      const pos = w.geo.attributes.position as THREE.BufferAttribute, a = pos.array as Float32Array, b = w.base;
      for (let i = 0; i < a.length; i += 3) {
        const x = Math.max(0, b[i]), y = b[i + 1];
        const reach = x * x * 0.9 + Math.abs(y) * 0.12;
        a[i + 2] = b[i + 2] + reach * w.give * (-0.2 * vel + 0.07 * amp * Math.sin(ph * 1.0 - x * 3.2 - y * 1.1) + 0.03 * Math.sin(t * 1.7 + y * 4.0));
      }
      pos.needsUpdate = true; w.geo.computeVertexNormals();
    }
    const lift = -Math.cos(hand.phase + 0.42 * Math.sin(hand.phase)) * 0.07 * amp;
    butterfly.rotation.set(-0.35 + Math.sin(t * 0.7) * 0.15 - hand.ly * 0.45, hand.yaw + hand.lx * 0.8, 0.25 + Math.sin(t * 0.9) * 0.1 - hand.lx * 0.25);
    butterfly.position.set(hand.lx * 0.35, Math.sin(t * 1.3) * 0.08 + lift + hand.ly * 0.25 + Math.sin(hand.flutter * Math.PI) * 0.25, 0);
    butterfly.scale.setScalar(0.95 * opts.size());
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    setBg,
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerup", up);
      geos.forEach((g) => g.dispose()); glass.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose();
      el.remove();
    },
  };
}

export default function GlassButterfly({
  background = "dark",
  toggle,
  labels,
  onBackgroundChange,
  interactive = true,
  speed = 1,
  turn = 0.45,
  size = 1,
  onFlutter,
  backdrop = true,
  className,
  style,
}: GlassButterflyProps) {
  const host = useRef<HTMLDivElement>(null);
  const three = useRef<Scene3 | null>(null);
  const [bg, setBgState] = useState<GlassButterflyBackground>(background);
  useEffect(() => { setBgState(background); }, [background]);
  // live props, read by the running loop
  const live = useRef({ interactive, speed, turn, size, onFlutter });
  live.current = { interactive, speed, turn, size, onFlutter };
  const showToggle = toggle ?? backdrop;
  const L = { dark: "Black", light: "White", ...labels };

  useEffect(() => {
    if (!host.current) return;
    three.current = build(host.current, {
      bg, clear: !backdrop,
      interactive: () => live.current.interactive, speed: () => live.current.speed, turn: () => live.current.turn,
      size: () => live.current.size, onFlutter: () => live.current.onFlutter?.(),
    });
    return () => { three.current?.dispose(); three.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backdrop]);
  useEffect(() => { three.current?.setBg(bg); }, [bg]);

  const pick = (b: GlassButterflyBackground) => { setBgState(b); onBackgroundChange?.(b); };

  return (
    <div className={"gbf " + bg + (backdrop ? " is-page" : "") + (className ? " " + className : "")} style={style}>
      <style>{CSS}</style>
      <div ref={host} style={{ position: "absolute", inset: 0 }} />
      {showToggle && (
        <div className="gbf-tog" role="radiogroup" aria-label="Background">
          <i aria-hidden="true" />
          {(["dark", "light"] as const).map((b) => (
            <button key={b} type="button" role="radio" aria-checked={bg === b} className={bg === b ? "on" : ""} onClick={() => pick(b)}>{L[b]}</button>
          ))}
        </div>
      )}
    </div>
  );
}
```
