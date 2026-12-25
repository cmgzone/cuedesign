# Prompt: "Helix Ribbon Portfolio Scroll", a looping 3D ribbon of poster cards through giant type

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `HelixRibbon.tsx`, **exactly** as specified below. Do not restyle it, do not swap libraries, do not change copy, colours, fonts or motion. The complete file is in the last section. **Use it as is.**

## Read this first

- The text, photos and colours are example data. Ask the user for their own and pass them as props.
- **In the user's app, always pass `backdrop={false}`.** The grey page with the rounded screen is ONLY the demo backdrop; with `backdrop={false}` you get just the component as a full-height section.
- The demo tour (`autoplay`) is for the preview; it is off by default when `backdrop={false}`.
- Connect the `on*` callbacks to the user's app. The component never sends data anywhere.

## What it is

- A full-height WebGL scene (three): a twisting ribbon of 7 poster cards loops in front of and behind a giant black word ("PORTFOLIO") on a light grey page with 4 thin vertical grid lines.
- Scroll or drag up/down to make the ribbon flow faster; it eases back to a slow idle drift. Moving the pointer turns the whole helix (full turn left/right, small tilt up/down).
- The button top right switches to "Double Roller": two rolling cylinders of posters side by side, then back to the ribbon.
- The 7 posters are drawn in code (ORDER, Sunday Writers Club, gradient rings, Scroll/Explore, abstract circle, Caution Zone, 07 Pushing Forward). Pass \`images\` to use photos instead.
- Install: \`npm i three\` (and \`@types/three\` for TypeScript).

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| word | string | "PORTFOLIO" | Giant background word |
| hint | string | "Scroll or Drag to Explore" | Bottom label |
| toRollerLabel / toRibbonLabel | string | "Switch to Double Roller" / "Switch to Ribbon Mode" | Button text per mode |
| images | string[] | none | Photos for the cards instead of the drawn posters (must allow CORS) |
| initialMode | "ribbon" \| "roller" | "ribbon" | Starting view |
| idleSpeed | number | 0.002 | Idle drift per frame |
| colors | { bg, lines, word, hint, button, buttonText } | #e4e6e9, rgba(0,0,0,.2), #000, #888, rgba(0,0,0,.85), #fff | Colours |
| height | string | "100dvh" | Section height without backdrop |
| onModeChange | (mode) => void | | Toggle button clicked |
| onFlow | (delta, "wheel" \| "drag") => void | | User pushed the ribbon |
| backdrop | boolean | true | Demo grey page + rounded screen. Pass false in your app |
| frameColor / radius | string / number | "#f3f3f1" / 14 | Demo page grey, screen corner |
| autoplay / autoplayIdle | boolean / number | = backdrop / 6000 | Demo tour, restarts this many ms after the last touch |
| className / style | | | On the root |

## The code

```tsx
"use client";
/**
 * HelixRibbon (Helix Ribbon Portfolio Scroll): a looping, twisting 3D ribbon of poster cards threads in front of and
 * behind a giant "PORTFOLIO" word. Scroll or drag to make the ribbon flow, move the pointer to turn it, and switch to a
 * "Double Roller" view (two rolling cylinders of posters) with the button top right.
 * React 18/19 + TypeScript + three (WebGL). No other dependencies.
 *  - 7 poster designs are drawn in code (ORDER, Writers Club, gradient rings, UP/DWN, abstract, CAUTION, 07), or pass
 *    `images` to use your own photos on the cards.
 *  - 4 vertical grid lines behind, a hint at the bottom, a toggle button top right.
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page, and a short demo
 * tour (flow, turn, switch mode) runs by itself until you touch it. In your app pass backdrop={false}: it becomes a
 * full-height section (`height`, 100dvh by default) of your page; only the grey page goes away.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .hxr with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";

export type HelixMode = "ribbon" | "roller";

export type HelixRibbonProps = {
  word?: string;                          // giant background word ("PORTFOLIO")
  hint?: string;                          // bottom label ("Scroll or Drag to Explore")
  toRollerLabel?: string;                 // button text in ribbon mode
  toRibbonLabel?: string;                 // button text in roller mode
  images?: string[];                      // optional photos for the cards (replaces the 7 drawn posters)
  initialMode?: HelixMode;                // "ribbon"
  idleSpeed?: number;                     // idle drift per frame (0.002)
  colors?: Partial<{ bg: string; lines: string; word: string; hint: string; button: string; buttonText: string }>;
  height?: string;                        // section height without backdrop ("100dvh")
  onModeChange?: (mode: HelixMode) => void;              // toggle button clicked
  onFlow?: (delta: number, source: "wheel" | "drag") => void; // user pushed the ribbon
  backdrop?: boolean;                     // grey demo page + rounded screen (true). Pass false in your app.
  frameColor?: string;                    // demo page grey ("#f3f3f1")
  radius?: number;                        // demo screen corner (14)
  autoplay?: boolean;                     // demo tour (default: on with the backdrop)
  autoplayIdle?: number;                  // ms after the last touch before the tour restarts (6000)
  className?: string;
  style?: CSSProperties;
};

const CSS = `
:where(.hxr) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.hxr) :where(*), :where(.hxr) :where(*)::before, :where(.hxr) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.hxr) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.hxr) :where(img, svg, canvas) { display: block; max-width: none; }
.hxr { box-sizing: border-box; position: relative; width: 100%; font-family: 'Space Mono', monospace; }
.hxr.hxr-bd { min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.hxr .hxr-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.hxr .hxr-screen::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); pointer-events: none; z-index: 200; }
.hxr .hxr-own { position: relative; width: 100%; overflow: hidden; }
.hxr .hxr-stage { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; }
.hxr .hxr-stage.hxr-drag { cursor: grabbing; }
.hxr .hxr-grid { position: absolute; inset: 0; display: flex; justify-content: space-between; padding: 0 10%; z-index: 1; pointer-events: none; }
.hxr .hxr-line { width: 1px; height: 100%; }
.hxr .hxr-gl { position: absolute; inset: 0; z-index: 10; }
.hxr .hxr-gl canvas { width: 100% !important; height: 100% !important; }
.hxr .hxr-hint { position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); font-size: 14px; letter-spacing: 2px; text-transform: uppercase; z-index: 20; white-space: nowrap; pointer-events: none; }
.hxr .hxr-btn { position: absolute; top: 30px; right: 30px; padding: 12px 24px; border: 1px solid rgba(255,255,255,0.15); border-radius: 4px; font: 600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; text-transform: uppercase; letter-spacing: 1.5px; cursor: pointer; z-index: 100; transition: background .2s, color .2s; }
.hxr .hxr-btn:hover, .hxr .hxr-btn.hxr-hov { background: #fff !important; color: #000 !important; }
@media (max-width: 640px) {
  .hxr.hxr-bd { padding: 16px; }
  .hxr .hxr-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
  .hxr .hxr-btn { top: 16px; right: 16px; padding: 10px 14px; font-size: 11px; letter-spacing: 1px; }
  .hxr .hxr-hint { bottom: 18px; font-size: 11px; letter-spacing: 1.5px; }
}
`;

/* ---------- the 7 poster designs (drawn into a w x h region at 0,0) ---------- */
function drawDesign(ctx: CanvasRenderingContext2D, index: number, w: number, h: number) {
  ctx.save();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  switch (index) {
    case 0:
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
      ctx.font = "900 110px Arial";
      ["#fff", "#f04e23", "#fff"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillText("ORDER", w / 2, h * (0.25 + i * 0.25)); });
      break;
    case 1:
      ctx.fillStyle = "#3d5e38"; ctx.fillRect(0, 0, w, h);
      ctx.textAlign = "left";
      ctx.fillStyle = "#c9dec2"; ctx.font = "bold 36px monospace"; ctx.fillText("28 June 2024", 40, h * 0.2);
      ctx.fillStyle = "#fff"; ctx.font = "900 75px Arial";
      ctx.fillText("SUNDAY", 40, h * 0.45); ctx.fillText("WRITERS", 40, h * 0.65); ctx.fillText("CLUB", 40, h * 0.85);
      break;
    case 2: {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#ffcf33"); g.addColorStop(0.5, "#ff4b1f"); g.addColorStop(1, "#000");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 4;
      for (let i = 1; i <= 15; i++) { ctx.beginPath(); ctx.arc(w / 2, h / 2, i * 20, 0, Math.PI * 2); ctx.stroke(); }
      break;
    }
    case 3:
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(0,0,0,0.04)"; ctx.font = "900 280px Arial";
      ctx.fillText("UP", w / 2, h * 0.35); ctx.fillText("DWN", w / 2, h * 0.9);
      ctx.fillStyle = "#000"; ctx.font = "bold 45px Arial";
      ctx.fillText("SCROLL \u2193", w / 2, h * 0.4); ctx.fillText("EXPLORE \u2192", w / 2, h * 0.6);
      break;
    case 4: {
      ctx.fillStyle = "#111"; ctx.fillRect(0, 0, w, h);
      const r = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.4);
      r.addColorStop(0, "#555"); r.addColorStop(1, "#111");
      ctx.fillStyle = r; ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.3, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 5:
      ctx.fillStyle = "#fbd400"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#000"; ctx.font = "900 110px Arial";
      ctx.fillText("CAUTION", w / 2, h * 0.4); ctx.fillText("ZONE", w / 2, h * 0.65);
      ctx.strokeStyle = "#000"; ctx.lineWidth = 20; ctx.strokeRect(40, 40, w - 80, h - 80);
      break;
    default:
      ctx.fillStyle = "#111"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.font = "900 350px Arial"; ctx.fillText("07", w / 2, h * 0.6);
      ctx.fillStyle = "#fff"; ctx.font = "900 65px Arial";
      ctx.fillText("PUSHING", w / 2, h * 0.4); ctx.fillText("FORWARD", w / 2, h * 0.55);
  }
  ctx.restore();
}

export default function HelixRibbon({
  word = "PORTFOLIO",
  hint = "Scroll or Drag to Explore",
  toRollerLabel = "Switch to Double Roller",
  toRibbonLabel = "Switch to Ribbon Mode",
  images,
  initialMode = "ribbon",
  idleSpeed = 0.002,
  colors,
  height = "100dvh",
  onModeChange,
  onFlow,
  backdrop = true,
  frameColor = "#f3f3f1",
  radius = 14,
  autoplay,
  autoplayIdle = 6000,
  className,
  style,
}: HelixRibbonProps) {
  const c = { bg: "#e4e6e9", lines: "rgba(0,0,0,0.2)", word: "#000000", hint: "#888", button: "rgba(0,0,0,0.85)", buttonText: "#fff", ...colors };
  const stageRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<HelixMode>(initialMode);
  const [hov, setHov] = useState(false);
  const [drag, setDrag] = useState(false);
  const modeRef = useRef(mode); modeRef.current = mode;
  const touring = useRef(false);
  const cb = useRef({ onModeChange, onFlow }); cb.current = { onModeChange, onFlow };
  const api = useRef<{ push: (v: number) => void; look: (x: number, y: number) => void } | null>(null);
  const tour = autoplay ?? backdrop;
  const imgKey = (images || []).join("|");

  const toggle = (byUser: boolean) => {
    const next: HelixMode = modeRef.current === "ribbon" ? "roller" : "ribbon";
    setMode(next);
    if (byUser && !touring.current) cb.current.onModeChange?.(next);
  };

  /* fonts */
  useEffect(() => {
    if (document.querySelector("link[data-hxr-fonts]")) return;
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.setAttribute("data-hxr-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap";
    document.head.appendChild(l);
  }, []);

  /* three.js scene */
  useEffect(() => {
    const stage = stageRef.current, host = glRef.current;
    if (!stage || !host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    const born = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const helix = new THREE.Group(); scene.add(helix);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 8000);
    camera.position.set(0, 0, 1500);

    /* background word */
    const wc = document.createElement("canvas"); wc.width = 4096; wc.height = 1024;
    const wx = wc.getContext("2d")!;
    wx.fillStyle = c.word; wx.font = '900 600px "Arial Black", Impact, sans-serif'; wx.textAlign = "center"; wx.textBaseline = "middle";
    wx.fillText(word, 2048, 512);
    const wordTex = new THREE.CanvasTexture(wc); wordTex.colorSpace = THREE.SRGBColorSpace;
    const wordMesh = new THREE.Mesh(new THREE.PlaneGeometry(4096, 1200), new THREE.MeshBasicMaterial({ map: wordTex, transparent: true, alphaTest: 0.1 }));
    scene.add(wordMesh);

    /* lights (x PI: three r155+ dropped the legacy light scale that r128 used) */
    const P = Math.PI;
    scene.add(new THREE.AmbientLight(0xffffff, 0.2 * P));
    const key = new THREE.DirectionalLight(0xffffff, 2.0 * P); key.position.set(200, 400, 400); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.001; scene.add(key);
    const fill = new THREE.DirectionalLight(0xabc3eb, 0.3 * P); fill.position.set(-300, -200, -200); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 1.2 * P); rim.position.set(0, 500, -600); scene.add(rim);

    /* atlases */
    const ribbonCv = document.createElement("canvas"); ribbonCv.width = 512; ribbonCv.height = 512 * 7;
    const rollerCv = document.createElement("canvas"); rollerCv.width = 1024; rollerCv.height = 2048;
    const pics: (HTMLImageElement | null)[] = [];
    const tile = (ctx: CanvasRenderingContext2D, i: number, x: number, y: number, w: number, h: number) => {
      ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
      const im = images && images.length ? pics[i % images.length] : null;
      if (im && im.naturalWidth) {
        const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
        ctx.fillStyle = "#111"; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(im, (w - im.naturalWidth * s) / 2, (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
      } else if (!(images && images.length)) drawDesign(ctx, i % 7, w, h);
      else { ctx.fillStyle = "#111"; ctx.fillRect(0, 0, w, h); }
      ctx.restore();
    };
    const paint = () => {
      const a = ribbonCv.getContext("2d")!;
      for (let i = 0; i < 7; i++) {
        tile(a, i, 0, i * 512, 512, 512);
        a.strokeStyle = "rgba(255,255,255,0.3)"; a.lineWidth = 8; a.strokeRect(4, i * 512 + 4, 504, 504);
      }
      const b = rollerCv.getContext("2d")!;
      b.fillStyle = c.bg; b.fillRect(0, 0, 1024, 2048);
      const pad = 12, cw = 512, ch = 512;
      [0, 1, 2, 3].forEach((d, r) => tile(b, d, pad, r * ch + pad, cw - pad * 2, ch - pad * 2));
      [4, 5, 6, 2, 4].forEach((d, r) => tile(b, d, cw + pad, -ch / 2 + r * ch + pad, cw - pad * 2, ch - pad * 2));
    };
    paint();
    const mkTex = (cv: HTMLCanvasElement) => {
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const texRibbon = mkTex(ribbonCv);
    const texR1 = mkTex(rollerCv), texR2 = mkTex(rollerCv);
    texR1.repeat.set(0.5, 1); texR1.offset.set(0, 0);
    texR2.repeat.set(0.5, 1); texR2.offset.set(0.5, 0);
    const matRibbon = new THREE.MeshStandardMaterial({ map: texRibbon, side: THREE.DoubleSide, transparent: true, roughness: 0.3, metalness: 0.1 });
    const matR1 = new THREE.MeshStandardMaterial({ map: texR1, side: THREE.DoubleSide, transparent: false, roughness: 0.3, metalness: 0.1 });
    const matR2 = new THREE.MeshStandardMaterial({ map: texR2, side: THREE.DoubleSide, transparent: false, roughness: 0.3, metalness: 0.1 });

    if (images && images.length) {
      let left = images.length;
      images.forEach((src, i) => {
        const im = new Image(); im.crossOrigin = "anonymous";
        im.onload = im.onerror = () => { pics[i] = im; if (--left === 0) { try { paint(); texRibbon.needsUpdate = texR1.needsUpdate = texR2.needsUpdate = true; } catch { /* tainted */ } } };
        im.src = src;
      });
    }

    /* ribbon geometry */
    const SEG = 600, W = 280;
    const verts: number[] = [], uvs: number[] = [], idx: number[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= SEG; i++) {
      const t = (i / SEG) * Math.PI * 2;
      const p = new THREE.Vector3(Math.sin(t * 2) * 100, Math.cos(t) * 380, Math.sin(t) * 300);
      const tan = new THREE.Vector3(Math.cos(t * 2) * 200, -Math.sin(t) * 380, Math.cos(t) * 300).normalize();
      let bin = new THREE.Vector3().crossVectors(tan, up).normalize();
      if (bin.lengthSq() < 0.001) bin = new THREE.Vector3(1, 0, 0);
      bin.applyAxisAngle(tan, Math.sin(t) * (Math.PI / 2));
      const v1 = p.clone().add(bin.clone().multiplyScalar(W / 2)), v2 = p.clone().add(bin.clone().multiplyScalar(-W / 2));
      verts.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
      uvs.push(0, (i / SEG) * 2, 1, (i / SEG) * 2);
    }
    for (let i = 0; i < SEG; i++) { const a = 2 * i, b = a + 1, cc = 2 * (i + 1), d = cc + 1; idx.push(a, b, cc, b, d, cc); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const ribbon = new THREE.Mesh(geo, matRibbon); ribbon.castShadow = ribbon.receiveShadow = true;
    helix.add(ribbon);

    /* double roller */
    const RAD = 400, CIRC = 2 * Math.PI * RAD;
    const rg = new THREE.PlaneGeometry(650, CIRC, 8, 128);
    const pos = rg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const th = (pos.getY(i) / CIRC) * Math.PI * 2; pos.setY(i, Math.sin(th) * RAD); pos.setZ(i, Math.cos(th) * RAD); }
    rg.computeVertexNormals();
    const roller = new THREE.Object3D();
    const r1 = new THREE.Mesh(rg, matR1); r1.position.x = -350;
    const r2 = new THREE.Mesh(rg, matR2); r2.position.x = 350;
    roller.add(r1, r2); helix.add(roller);

    /* state */
    let tx = 0, ty = 0, cx = 0, cy = 0, vel = 0, baseZ = -0.15, baseY = 0;
    api.current = {
      push: (v) => { vel += v; },
      look: (x, y) => { ty = (x - 0.5) * Math.PI * 2; tx = (y - 0.5) * 0.6; },
    };

    const size = () => {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1, asp = w / h;
      camera.aspect = asp;
      camera.position.z = Math.max(1500, 1250 / (0.8284 * asp));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(stage);

    let raf = 0;
    const loop = () => {
      const m = modeRef.current;
      ribbon.visible = m === "ribbon"; roller.visible = m === "roller";
      baseZ = m === "ribbon" ? -0.15 : -0.05; baseY = m === "ribbon" ? 0 : 0.2;
      // hold still for the first 5s (Kit takes its still then), then drift
      const live = performance.now() - born > 5000 && !reduce;
      if (live) {
        if (m === "ribbon") texRibbon.offset.y -= vel;
        else { texR1.offset.y -= vel; texR2.offset.y -= vel; }
        vel += (idleSpeed - vel) * 0.05;
      }
      cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05;
      helix.rotation.x = cx; helix.rotation.y = cy + baseY; helix.rotation.z = baseZ;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); api.current = null;
      [geo, rg, wordMesh.geometry].forEach((g) => g.dispose());
      [texRibbon, texR1, texR2, wordTex].forEach((t) => t.dispose());
      [matRibbon, matR1, matR2, wordMesh.material as THREE.Material].forEach((mm) => mm.dispose());
      renderer.dispose(); renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word, imgKey, idleSpeed, c.word, c.bg]);

  /* pointer, drag, wheel */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let down = false, lastY = 0;
    const move = (e: PointerEvent) => {
      if (touring.current && e.isTrusted) return;
      const r = stage.getBoundingClientRect();
      api.current?.look((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      if (down) {
        const d = (e.clientY - lastY) * 0.001; lastY = e.clientY;
        api.current?.push(d);
        if (!touring.current && d) cb.current.onFlow?.(d, "drag");
      }
    };
    const pd = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest(".hxr-btn")) return;
      down = true; lastY = e.clientY; setDrag(true);
    };
    const pu = () => { down = false; setDrag(false); };
    const wheel = (e: WheelEvent) => {
      if (backdrop) e.preventDefault();
      const d = e.deltaY * 0.0001;
      api.current?.push(d);
      if (!touring.current) cb.current.onFlow?.(d, "wheel");
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", pd);
    window.addEventListener("pointerup", pu);
    stage.addEventListener("pointerleave", pu);
    stage.addEventListener("wheel", wheel, { passive: false });
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointerup", pu);
      stage.removeEventListener("pointerleave", pu);
      stage.removeEventListener("wheel", wheel);
    };
  }, [backdrop]);

  /* autoplay tour */
  useEffect(() => {
    const stage = stageRef.current;
    if (!tour || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [], raf = 0, idleT = 0;
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); touring.current = false; setHov(false); };
    const sweep = (ms: number, from: [number, number], to: [number, number]) => {
      const t0 = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / ms), e = 0.5 - Math.cos(k * Math.PI) / 2;
        api.current?.look(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
    };
    const run = (delay: number) => {
      stop(); touring.current = true;
      at(delay, () => api.current?.push(0.05));
      at(delay + 200, () => sweep(2600, [0.5, 0.5], [0.66, 0.38]));
      at(delay + 3200, () => sweep(2400, [0.66, 0.38], [0.36, 0.6]));
      at(delay + 5800, () => setHov(true));
      at(delay + 6400, () => { setHov(false); toggle(false); });
      at(delay + 7000, () => api.current?.push(0.04));
      at(delay + 7400, () => sweep(2600, [0.36, 0.6], [0.55, 0.45]));
      at(delay + 11000, () => setHov(true));
      at(delay + 11600, () => { setHov(false); toggle(false); });
      at(delay + 12000, () => sweep(2000, [0.55, 0.45], [0.5, 0.5]));
      at(delay + 14500, () => run(0));
    };
    const user = (e: Event) => {
      if (!e.isTrusted) return;
      stop(); clearTimeout(idleT);
      idleT = window.setTimeout(() => run(0), autoplayIdle);
    };
    run(5500);
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"];
    evs.forEach((n) => window.addEventListener(n, user, { passive: true }));
    return () => { stop(); clearTimeout(idleT); evs.forEach((n) => window.removeEventListener(n, user)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour, autoplayIdle]);

  const section = (
    <div ref={stageRef} className={"hxr-stage" + (drag ? " hxr-drag" : "")} style={{ background: c.bg }}>
      <div className="hxr-grid">{[0, 1, 2, 3].map((i) => <div key={i} className="hxr-line" style={{ background: c.lines }} />)}</div>
      <div ref={glRef} className="hxr-gl" />
      <div className="hxr-hint" style={{ color: c.hint }}>{hint}</div>
      <button type="button" className={"hxr-btn" + (hov ? " hxr-hov" : "")} style={{ background: c.button, color: c.buttonText }} onClick={() => toggle(true)}>
        {mode === "ribbon" ? toRollerLabel : toRibbonLabel}
      </button>
    </div>
  );

  return (
    <div className={"hxr" + (backdrop ? " hxr-bd" : "") + (className ? " " + className : "")} style={{ ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      {backdrop
        ? <div className="hxr-screen" style={{ borderRadius: radius }}>{section}</div>
        : <div className="hxr-own" style={{ height }}>{section}</div>}
    </div>
  );
}
```
