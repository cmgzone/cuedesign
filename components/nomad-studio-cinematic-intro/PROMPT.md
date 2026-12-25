# Prompt: "Nomad Studio Cinematic Intro", a hand-drawn mark, a draggable 3D iPod and a camera dive into an infinite canvas of work

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `NomadIntro.tsx`, **exactly** as specified below. React 18/19 + `three` (npm i three). No other dependencies; the iPod is built in code, no .glb files. The complete file is in the last section. **Use it as is.**

## Read this first

- All demo content (text, photos, items) is example data. Ask the user for their own and pass it in through the props.
- **In the user's app, always pass `backdrop={false}`.** The grey page and the rounded screen are ONLY the demo backdrop. Without it you get a full-height (100dvh) section that plays the intro once and stays on the canvas.
- Connect the `on*` callbacks to the user's own logic. The component never sends data anywhere.
- `autoplay` runs a short demo tour (only with the backdrop); the first real touch stops it.

## What it is

- Stage 1: a black-ink asterisk draws itself on white paper, then fades out (620ms). "skip intro" lights up bottom-right.
- Stage 2: the room turns black (800ms) and a 3D iPod flies in with a vignette. Drag to turn it (it settles back to the front); press the play glyph on the click wheel.
- Stage 3: the iPod turns to face you and the camera dives into its screen until the screen is the viewport, then the canvas of work takes over.
- Canvas of work: an infinite, draggable 6 x 4 repeating grid of photo tiles with captions plus "about us" / "contact us" cards, with inertia, wheel and shift-wheel panning. "drag to explore" hint fades in and goes after 7.5s or the first drag.
- About and contact pages cross-fade in over 620ms, with a back button. Touch screens (pointer: coarse) take the lite path: mark, then the canvas, no WebGL.
- Optional looping audio (audioSrc), muted until the first real gesture, then a 1400ms cubic ramp to audioVolume. prefers-reduced-motion collapses the transitions.

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `works` | `NomadWork[]` | 8 demo tiles | { id, title, image } |
| `cards` | `NomadCard[]` | about us, contact us | { id, label, route: "about" | "contact" } |
| `name / screenLines` | `string / string[]` | "nomad" / iPod menu | Text on the iPod screen |
| `skipLabel / hint` | `string` | "skip intro" / "drag to explore" | UI text |
| `about / contact` | `object` | placeholder copy | Page text; contact has cta + href |
| `paper / ink / ink2 / room` | `string` | #ffffff / #111014 / #5d5b63 / #08080a | Colours |
| `markDuration` | `number` | 5600 | Mark stage length in ms |
| `mode` | `"auto" | "full" | "lite"` | "auto" | auto = lite on touch screens |
| `corsImages` | `boolean` | false | Set true if your images send CORS headers: then the iPod screen shows the live canvas during the dive (otherwise it turns to paper and the canvas fades in) |
| `audioSrc / audioVolume` | `string / number` | none / 0.42 | Optional music |
| `onStageChange` | `(stage) => void` |  | mark, ipod, camera, work |
| `onPlay / onSkip` | `() => void` |  | Play glyph pressed / skip |
| `onTileClick` | `(work) => void` |  | Photo tile tapped |
| `onRoute` | `(route) => void` |  | Page opened / closed (null) |
| `onContact` | `(href) => void` |  | CTA clicked |
| `backdrop` | `boolean` | true | Demo grey page + rounded screen; pass false in your app |
| `frameColor / radius` | `` | "#f3f3f1" / 14 | Demo page colour and screen radius |
| `autoplay / autoplayIdle` | `` | = backdrop / 6000 | Demo tour |
| `className / style` | `` |  | On the root |

## The code

```tsx
"use client";
/**
 * NomadIntro (Nomad Studio Cinematic Intro): a three-stage studio intro on white paper and black ink. 1) a hand-drawn
 * asterisk mark draws itself, 2) a 3D iPod flies in inside a dark room (drag to turn it, press the play glyph on the
 * wheel), 3) the camera dives into the iPod screen, and the screen IS the next page: an infinite, draggable canvas of
 * work tiles with "about us" / "contact us" cards that open simple pages (React 18/19 + TypeScript + three).
 *  - The iPod is built in code (no .glb), the mark is an SVG, the work tiles are photos (pass your own; a tile can be
 *    any image URL). Touch screens (pointer: coarse) take the lite path: mark, then straight to the canvas, no WebGL.
 *  - Nothing is sent anywhere: onPlay, onSkip, onTileClick, onRoute, onContact give you every action.
 *
 * What you get: with backdrop (default) the whole intro plays inside a rounded screen on Cue's grey demo page (the
 * mark waits 5s drawn, then a demo tour runs the intro and the canvas until you touch it). In your app pass
 * backdrop={false}: it is a full-height section (100dvh) that plays the intro once and stays on the canvas.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .nmd with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";

export type NomadWork = { id: string; title: string; image: string };
export type NomadCard = { id: string; label: string; route: "about" | "contact" };
export type NomadStage = "mark" | "ipod" | "camera" | "work";

export type NomadIntroProps = {
  works?: NomadWork[];
  cards?: NomadCard[];
  name?: string;
  skipLabel?: string;
  hint?: string;
  screenLines?: string[];
  about?: { title: string; body: string; back: string };
  contact?: { title: string; body: string; cta: string; href: string; back: string };
  paper?: string; ink?: string; ink2?: string; room?: string;
  markDuration?: number;
  mode?: "auto" | "full" | "lite";
  audioSrc?: string;
  corsImages?: boolean;
  audioVolume?: number;
  onStageChange?: (s: NomadStage) => void;
  onPlay?: () => void;
  onSkip?: () => void;
  onTileClick?: (w: NomadWork) => void;
  onRoute?: (r: "about" | "contact" | null) => void;
  onContact?: (href: string) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

const IMG = [
  "https://i.pinimg.com/1200x/15/95/71/159571380542d3dbe3673b28a8c6362d.jpg",
  "https://i.pinimg.com/736x/c9/32/c8/c932c843b28e2f41fbf5781ba712e916.jpg",
  "https://i.pinimg.com/1200x/d3/3e/6e/d33e6e52b012123400520837b38ea888.jpg",
  "https://i.pinimg.com/736x/05/3b/ea/053beadbd69b6577342b4cd87865627f.jpg",
  "https://i.pinimg.com/736x/80/1d/e8/801de85e8d59ca7a6a55836d0feabe04.jpg",
  "https://i.pinimg.com/736x/7c/47/bb/7c47bb90f6f9491c2a57033616bf5640.jpg",
];
export const NOMAD_WORKS: NomadWork[] = [
  { id: "scape-final", title: "scape final", image: IMG[0] }, { id: "bubu-bar", title: "bubu bar, directed", image: IMG[1] },
  { id: "hyde-park", title: "hyde park", image: IMG[2] }, { id: "video-2", title: "video 2", image: IMG[3] },
  { id: "bubu-promo", title: "bubu promo", image: IMG[4] }, { id: "nomad-mograph", title: "nomad mograph", image: IMG[5] },
  { id: "scape-loop", title: "scape loop", image: IMG[2] }, { id: "bububar", title: "bububar", image: IMG[0] },
];
export const NOMAD_CARDS: NomadCard[] = [{ id: "about", label: "about us", route: "about" }, { id: "contact", label: "contact us", route: "contact" }];
const ABOUT = { title: "about", body: "[ PLACEHOLDER: a short paragraph about the studio: what nomad makes, who it makes it for, and how it works. Replace this text. ]", back: "back" };
const CONTACT = { title: "contact", body: "[ PLACEHOLDER: one line on what to get in touch about. ]", cta: "write to us", href: "mailto:hello@example.com", back: "back" };
const FONT = "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
// 6 x 4 repeating pattern of item indexes (works 0-3, about card 4, works 5-8, contact card 9)
const GRID = [0, 5, 2, 7, 4, 1, 6, 9, 3, 8, 0, 5, 7, 2, 4, 1, 9, 6, 8, 3, 0, 5, 2, 7];
const ease = (p: number) => 1 - Math.pow(1 - p, 4);
const inOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/* ---------------- the work canvas: infinite drag grid, drawn in 2D ---------------- */
type Work = { tainted: boolean; cv: HTMLCanvasElement; resize: (w: number, h: number) => void; draw: () => void; step: () => void; nudge: (vx: number, vy: number) => void; hit: (x: number, y: number) => number; dpr: number; vx: number; vy: number; ox: number; oy: number; dispose: () => void };
function makeWork(cv: HTMLCanvasElement, items: (NomadWork | NomadCard)[], col: { paper: string; ink: string; ink2: string }, cors: boolean): Work {
  const ctx = cv.getContext("2d")!;
  const imgs = new Map<string, HTMLImageElement>();
  const W: Work = {
    tainted: false, cv, dpr: 1, vx: 0, vy: 0, ox: 0, oy: 0,
    resize(w, h) { const d = Math.min(2, window.devicePixelRatio || 1); W.dpr = d; cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); },
    step() { W.ox += W.vx; W.oy += W.vy; W.vx *= 0.94; W.vy *= 0.94; if (Math.abs(W.vx) < 0.01) W.vx = 0; if (Math.abs(W.vy) < 0.01) W.vy = 0; },
    nudge(vx, vy) { W.vx = vx; W.vy = vy; },
    hit(x, y) { return cell(x, y); },
    draw() {
      const d = W.dpr, w = cv.width / d, h = cv.height / d;
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.fillStyle = col.paper; ctx.fillRect(0, 0, w, h);
      const { tw, th, gx, gy, px, py } = geo(w, h);
      const sx = Math.floor((-W.ox) / gx) - 1, sy = Math.floor((-W.oy - th) / gy) - 1;
      for (let c = sx; c < sx + Math.ceil(w / gx) + 3; c++) for (let r = sy; r < sy + Math.ceil(h / gy) + 3; r++) {
        const x = c * gx + W.ox + px, y = r * gy + W.oy + py + ((c % 2 + 2) % 2) * th * 0.5;
        if (x > w || y > h || x + tw < 0 || y + th < 0) continue;
        const it = items[idx(c, r)];
        if ("image" in it) {
          const im = imgs.get(it.image);
          if (im && im.complete && im.naturalWidth) {
            const s = Math.max(tw / im.naturalWidth, th / im.naturalHeight), iw = tw / s, ih = th / s;
            ctx.drawImage(im, (im.naturalWidth - iw) / 2, (im.naturalHeight - ih) / 2, iw, ih, x, y, tw, th);
          } else { ctx.fillStyle = "#efeef1"; ctx.fillRect(x, y, tw, th); }
          ctx.fillStyle = col.ink2; ctx.font = `500 11px ${FONT}`; ctx.textBaseline = "top"; ctx.textAlign = "left";
          ctx.fillText(it.title.toUpperCase(), x, y + th + 9);
        } else {
          ctx.fillStyle = col.ink; ctx.font = `500 ${Math.round(tw * 0.085)}px ${FONT}`; ctx.textBaseline = "middle"; ctx.textAlign = "center";
          ctx.fillText(it.label.toUpperCase(), x + tw / 2, y + th / 2);
        }
      }
    },
    dispose() { imgs.forEach((im) => { im.onerror = null; im.src = ""; }); },
  };
  items.forEach((it) => {
    if (!("image" in it) || imgs.has(it.image)) return;
    const im = new Image(); if (cors) im.crossOrigin = "anonymous"; else W.tainted = true; im.decoding = "async";
    im.onerror = () => { if (im.crossOrigin) { W.tainted = true; im.crossOrigin = null as any; im.removeAttribute("crossorigin"); im.src = it.image + (it.image.includes("?") ? "&" : "?") + "nc"; } };
    im.src = it.image; imgs.set(it.image, im);
  });
  const geo = (w: number, h: number) => { const tw = Math.max(150, Math.min(300, Math.max(w, h * 0.9) * 0.2)), th = tw * 0.625; return { tw, th, gx: tw + tw * 0.32, gy: th + tw * 0.34, px: tw * 0.2, py: th * 0.3 }; };
  const idx = (c: number, r: number) => { const cc = ((c % 6) + 6) % 6, rr = ((r % 4) + 4) % 4; return GRID[rr * 6 + cc] % items.length; };
  const cell = (x: number, y: number) => {
    const d = W.dpr, { tw, th, gx, gy, px, py } = geo(cv.width / d, cv.height / d);
    const c = Math.floor((x - W.ox - px) / gx); const lx = x - W.ox - px - c * gx; if (lx < 0 || lx > tw) return -1;
    const yy = y - W.oy - py - ((c % 2 + 2) % 2) * th * 0.5; const r = Math.floor(yy / gy); const ly = yy - r * gy; if (ly < 0 || ly > th) return -1;
    return idx(c, r);
  };
  return W;
}

/* ---------------- the 3D acts: iPod built in code, camera dive into its screen ---------------- */
type GL = { press: (x: number, y: number) => boolean; hover: (x: number, y: number) => boolean; grab: (x: number, y: number) => void; move: (x: number, y: number) => void; release: () => number; spin: (v: number) => void; toCamera: (onReveal: () => void) => void; resize: (w: number, h: number) => void; dispose: () => void };
function makeGL(canvas: HTMLCanvasElement, work: Work, o: { paper: string; lines: string[]; name: string; onVig: (v: number) => void; reduced: boolean }): GL | null {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
  // soft studio environment from a tiny room (paper warm / cool rims)
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color("#2a2a2e");
  const lightBox = (c: string, x: number, y: number, z: number, s: [number, number, number]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); envScene.add(m); };
  lightBox("#f6f4ea", 0, 6, 0, [10, 0.2, 10]); lightBox("#c9dbe2", -6, 1, 0, [0.2, 6, 8]); lightBox("#f6f4ea", 6, 1, 2, [0.2, 5, 6]); lightBox("#ffffff", 0, 1, 7, [6, 4, 0.2]);
  const env = pm.fromScene(envScene, 0.04).texture; scene.environment = env;
  const rims: [string, number, number, number][] = [["#f6f4ea", 4, 1, 2], ["#c9dbe2", -4, 0.5, 2], ["#f6f4ea", 0, 4, 1], ["#c9dbe2", 0, -4, 1], ["#ffffff", 0, 0, 5]];
  rims.forEach(([c, x, y, z]) => { const l = new THREE.PointLight(c, 14, 20, 2); l.position.set(x, y, z); scene.add(l); });

  // iPod: rounded slab, screen, click wheel
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); scene.add(g);
  const W = 1.6, H = 2.62, D = 0.3, R = 0.2;
  const sh = new THREE.Shape(); const x0 = -W / 2 + R, y0 = -H / 2 + R;
  sh.moveTo(x0, -H / 2); sh.lineTo(W / 2 - R, -H / 2); sh.quadraticCurveTo(W / 2, -H / 2, W / 2, y0); sh.lineTo(W / 2, H / 2 - R); sh.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2);
  sh.lineTo(x0, H / 2); sh.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R); sh.lineTo(-W / 2, y0); sh.quadraticCurveTo(-W / 2, -H / 2, x0, -H / 2);
  const bodyGeo = new THREE.ExtrudeGeometry(sh, { depth: D - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 6, curveSegments: 18 });
  bodyGeo.translate(0, 0, -(D - 0.08) / 2);
  const shell = new THREE.Mesh(bodyGeo, new THREE.MeshPhysicalMaterial({ color: "#f1f1f3", roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15 }));
  body.add(shell);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, H - 0.12), new THREE.MeshStandardMaterial({ color: "#c9c9ce", metalness: 1, roughness: 0.34 }));
  back.position.z = -D / 2 - 0.001; back.rotation.y = Math.PI; body.add(back);
  const SW = 1.3, SH = 0.98, SY = 0.6, FZ = D / 2 + 0.008;
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.08, SH + 0.08), new THREE.MeshBasicMaterial({ color: "#1b1b1f" })); bezel.position.set(0, SY, FZ - 0.003); body.add(bezel);
  const lcd = document.createElement("canvas"); lcd.width = 520; lcd.height = 392;
  const lctx = lcd.getContext("2d")!;
  const drawLcd = (t: number) => {
    lctx.fillStyle = "#cfd8dc"; lctx.fillRect(0, 0, 520, 392);
    const gr = lctx.createLinearGradient(0, 0, 0, 392); gr.addColorStop(0, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(0,0,0,.08)"); lctx.fillStyle = gr; lctx.fillRect(0, 0, 520, 392);
    lctx.fillStyle = "#111014"; lctx.font = "40px VT323, 'VCR OSD Mono', monospace"; lctx.textBaseline = "top";
    lctx.fillText(o.name, 26, 22); lctx.fillRect(26, 70, 468, 3);
    o.lines.forEach((ln, i) => {
      const y = 96 + i * 54;
      if (i === 0) { lctx.fillStyle = "#111014"; lctx.fillRect(18, y - 6, 484, 50); lctx.fillStyle = "#cfd8dc"; } else lctx.fillStyle = "#111014";
      lctx.fillText(ln, 34, y); if (i === 0) lctx.fillText(Math.floor(t / 500) % 2 ? ">" : " ", 470, y);
    });
  };
  drawLcd(0);
  const lcdTex = new THREE.CanvasTexture(lcd); lcdTex.colorSpace = THREE.SRGBColorSpace;
  const workTex = new THREE.CanvasTexture(work.cv); workTex.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: lcdTex, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMat); screen.position.set(0, SY, FZ); body.add(screen);
  const wc = document.createElement("canvas"); wc.width = 512; wc.height = 512; const wx = wc.getContext("2d")!;
  wx.fillStyle = "#e9e9ec"; wx.beginPath(); wx.arc(256, 256, 256, 0, Math.PI * 2); wx.fill();
  wx.fillStyle = "#8d8b94"; wx.font = "600 44px " + FONT; wx.textAlign = "center"; wx.textBaseline = "middle"; wx.fillText("MENU", 256, 66);
  const tri = (cx: number, cy: number, s: number, dir: number) => { wx.beginPath(); wx.moveTo(cx - s * dir, cy - s); wx.lineTo(cx + s * dir, cy); wx.lineTo(cx - s * dir, cy + s); wx.closePath(); wx.fill(); };
  tri(54, 256, 14, -1); tri(80, 256, 14, -1); wx.fillRect(36, 242, 5, 28); tri(432, 256, 14, 1); tri(458, 256, 14, 1); wx.fillRect(471, 242, 5, 28);
  wx.fillStyle = "#111014"; tri(236, 446, 17, 1); wx.fillRect(262, 430, 7, 32); wx.fillRect(276, 430, 7, 32);
  const wheelTex = new THREE.CanvasTexture(wc); wheelTex.colorSpace = THREE.SRGBColorSpace;
  const WR = 0.5, WY = -0.62;
  const wheel = new THREE.Mesh(new THREE.CircleGeometry(WR, 64), new THREE.MeshStandardMaterial({ map: wheelTex, roughness: 0.55 })); wheel.position.set(0, WY, FZ); body.add(wheel);
  const btn = new THREE.Mesh(new THREE.CircleGeometry(0.17, 48), new THREE.MeshPhysicalMaterial({ color: "#f4f4f6", roughness: 0.3, clearcoat: 1 })); btn.position.set(0, WY, FZ + 0.003); body.add(btn);

  let w = 1, h = 1, rest = 6;
  const fitDist = () => { const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); return Math.max(1.75 / t, 1.15 / (t * cam.aspect)); };
  const resize = (nw: number, nh: number) => { w = Math.max(1, nw); h = Math.max(1, nh); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); rest = fitDist(); };

  // state
  const t0 = performance.now(); let fly = 0, tilt = THREE.MathUtils.degToRad(-6);
  let rx = 0.08, ry = -0.5, vx = 0, vy = 0.012, dragging = false, lx = 0, ly = 0, travel = 0;
  let swapped = false;
  let camAct: { t: number; onReveal: () => void; q0: THREE.Quaternion; revealed: boolean } | null = null;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const glyphAt = (x: number, y: number) => {
    v2.set((x / w) * 2 - 1, -(y / h) * 2 + 1); ray.setFromCamera(v2, cam);
    const hit = ray.intersectObject(wheel)[0]; if (!hit || !hit.uv) return false;
    return Math.abs(hit.uv.x - 0.5) < 0.17 && hit.uv.y < 0.24;
  };
  let raf = 0, alive = true;
  const loop = (now: number) => {
    if (!alive) return; raf = requestAnimationFrame(loop);
    const el = now - t0; fly = ease(Math.min(1, Math.max(0, el / (o.reduced ? 60 : 1100))));
    if (!camAct) {
      if (!dragging) {
        ry += vy; rx += vx; vx *= 0.93; vy *= 0.97; rx += (0.08 - rx) * 0.03;
        // settle back to the front (nearest full turn) with a slow idle sway
        if (Math.abs(vy) < 0.004) { const front = Math.round(ry / (Math.PI * 2)) * Math.PI * 2 - 0.22 + Math.sin(el / 1400) * 0.12; ry += (front - ry) * 0.035; }
      }
      g.position.set(0, 0, -2.6 * (1 - fly)); body.rotation.set(rx, ry, tilt * (1 - Math.min(1, Math.abs(ry) * 0.2)));
      cam.position.set(0, 0, rest); cam.lookAt(0, 0, 0);
      o.onVig(fly);
      if (Math.floor(el / 500) !== Math.floor((el - 16) / 500)) { drawLcd(el); lcdTex.needsUpdate = true; }
    } else {
      const p = Math.min(1, (now - camAct.t) / (o.reduced ? 400 : 2600));
      const a = inOut(Math.min(1, p / 0.32)), b = inOut(Math.max(0, (p - 0.28) / 0.72));
      body.quaternion.copy(camAct.q0).slerp(new THREE.Quaternion(), a);
      g.position.set(0, 0, 0);
      // screen texture becomes the work canvas once the dive starts
      // (photos without CORS cannot be uploaded to WebGL: then the screen turns to plain paper and the canvas fades in)
      if (b > 0 && !swapped) { swapped = true; if (work.tainted) { screenMat.map = null; screenMat.color.set(o.paper); } else screenMat.map = workTex; screenMat.needsUpdate = true; }
      if (screenMat.map === workTex) {
        const sa = SW / SH, va = w / h; const rxp = va >= sa ? 1 : sa / va, ryp = va >= sa ? va / sa : 1;
        workTex.repeat.set(1 / rxp, 1 / ryp); workTex.offset.set((1 - 1 / rxp) / 2, (1 - 1 / ryp) / 2);
        if (!work.tainted) workTex.needsUpdate = true; else { screenMat.map = null; screenMat.color.set(o.paper); screenMat.needsUpdate = true; }
      }
      const tn = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), sa = SW / SH, va = w / h;
      const dEnd = va >= sa ? (SW / 2) / (tn * va) : (SH / 2) / tn;
      const z = THREE.MathUtils.lerp(rest, FZ + dEnd, b), yy = THREE.MathUtils.lerp(0, SY, b);
      cam.position.set(0, yy, z); cam.lookAt(0, yy, 0);
      o.onVig(1 - b);
      if (p >= 1 && !camAct.revealed) { camAct.revealed = true; camAct.onReveal(); }
    }
    try { renderer.render(scene, cam); } catch { /* tainted texture: keep going */ }
  };
  raf = requestAnimationFrame(loop);
  return {
    resize,
    hover: (x, y) => glyphAt(x, y),
    press: (x, y) => glyphAt(x, y),
    grab: (x, y) => { dragging = true; lx = x; ly = y; travel = 0; vx = vy = 0; },
    move: (x, y) => { if (!dragging) return; const dx = x - lx, dy = y - ly; lx = x; ly = y; travel += Math.abs(dx) + Math.abs(dy); ry += dx * 0.01; rx = Math.max(-0.9, Math.min(0.9, rx + dy * 0.01)); vy = dx * 0.01; vx = dy * 0.004; },
    release: () => { dragging = false; return travel; },
    spin: (v) => { vy = v; },
    toCamera: (onReveal) => { if (camAct) return; camAct = { t: performance.now(), onReveal, q0: body.quaternion.clone(), revealed: false }; },
    dispose: () => {
      alive = false; cancelAnimationFrame(raf);
      scene.traverse((ob) => { const m = ob as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mt = m.material as THREE.Material | undefined; if (mt) mt.dispose(); });
      [lcdTex, workTex, wheelTex, env].forEach((t) => t.dispose()); pm.dispose(); renderer.dispose();
    },
  };
}

/* ---------------- the component ---------------- */
export default function NomadIntro({
  works = NOMAD_WORKS, cards = NOMAD_CARDS, name = "nomad", skipLabel = "skip intro", hint = "drag to explore",
  screenLines = ["play reel", "works", "about", "contact"], about = ABOUT, contact = CONTACT,
  paper = "#ffffff", ink = "#111014", ink2 = "#5d5b63", room = "#08080a", markDuration = 5600, mode = "auto",
  audioSrc, audioVolume = 0.42, corsImages = false,
  onStageChange, onPlay, onSkip, onTileClick, onRoute, onContact,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: NomadIntroProps) {
  const [stage, setStageS] = useState<NomadStage>("mark");
  const [run, setRun] = useState(0); // bumps to replay the intro
  const [drawn, setDrawn] = useState(backdrop); // demo: the mark waits fully drawn (like the video poster)
  const [markOut, setMarkOut] = useState(false);
  const [skipLit, setSkipLit] = useState(false);
  const [hintOn, setHintOn] = useState<"off" | "on" | "gone">("off");
  const [page, setPageS] = useState<"about" | "contact" | null>(null);
  const [hot, setHot] = useState<"" | "hot" | "turn">("");
  const stageRef = useRef<HTMLDivElement>(null), glRef = useRef<HTMLCanvasElement>(null), cvRef = useRef<HTMLCanvasElement>(null), vigRef = useRef<HTMLDivElement>(null);
  const work = useRef<Work | null>(null), gl = useRef<GL | null>(null), stageNow = useRef<NomadStage>("mark");
  const touring = useRef(false), firstDrag = useRef(false), audio = useRef<HTMLAudioElement | null>(null), audible = useRef(false);
  const items = useRef<(NomadWork | NomadCard)[]>([]); items.current = [...works.slice(0, 4), cards[0], ...works.slice(4), cards[1]].filter(Boolean) as (NomadWork | NomadCard)[];
  const q = () => touring.current;
  const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const lite = () => mode === "lite" || (mode === "auto" && !!window.matchMedia?.("(pointer: coarse)").matches);

  const setStage = (s: NomadStage) => { stageNow.current = s; setStageS(s); if (!q()) onStageChange?.(s); };
  const setPage = (p: "about" | "contact" | null) => { setPageS(p); if (!q()) onRoute?.(p); };

  useEffect(() => {
    if (document.querySelector("link[data-nmd-fonts]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-nmd-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=VT323&display=block"; document.head.appendChild(l);
  }, []);

  // audio (optional): muted until the first real gesture, then a 1400ms cubic ramp
  useEffect(() => {
    if (!audioSrc) return;
    const a = new Audio(audioSrc); a.loop = true; a.muted = true; a.preload = "auto"; audio.current = a;
    return () => { a.pause(); a.src = ""; audio.current = null; };
  }, [audioSrc]);
  const goAudible = () => {
    const a = audio.current; if (!a || audible.current) return; audible.current = true;
    a.muted = false; a.volume = 0; a.play().then(() => {
      const s = performance.now(); const tick = (n: number) => { const p = Math.min(1, Math.max(0, (n - s) / 1400)); a.volume = audioVolume * (1 - Math.pow(1 - p, 3)); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }).catch(() => { audible.current = false; });
  };

  // the work canvas engine: lives for the whole component, draws while needed
  useEffect(() => {
    const cv = cvRef.current, st = stageRef.current; if (!cv || !st) return;
    const W = makeWork(cv, items.current, { paper, ink, ink2 }, corsImages); work.current = W;
    const size = () => W.resize(st.clientWidth, st.clientHeight);
    size(); let pend = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(pend); pend = requestAnimationFrame(() => { size(); gl.current?.resize(st.clientWidth, st.clientHeight); }); }); ro.observe(st);
    let raf = 0; const loop = () => { raf = requestAnimationFrame(loop); if (stageNow.current === "camera" || stageNow.current === "work") { W.step(); W.draw(); } };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(pend); ro.disconnect(); W.dispose(); work.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper, ink, ink2, works, cards, corsImages]);

  // stage 1: the mark
  useEffect(() => {
    if (stage !== "mark") return;
    setMarkOut(false); setSkipLit(false); setHintOn("off"); setPageS(null); firstDrag.current = false;
    if (work.current) { work.current.ox = 0; work.current.oy = 0; work.current.vx = work.current.vy = 0; }
    const hold = drawn ? (backdrop && run === 0 ? 5000 : 1200) : reduced() ? 900 : markDuration;
    const t1 = window.setTimeout(() => { setMarkOut(true); setSkipLit(true); }, hold);
    const t2 = window.setTimeout(() => stageNow.current === "mark" && setStage(lite() || !webglOk() ? "work" : "ipod"), hold + 480);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, run]);

  // stages 2 + 3: one GL for the iPod and the camera dive
  useEffect(() => {
    if (stage !== "ipod") return;
    const c = glRef.current, st = stageRef.current, W = work.current; if (!c || !st || !W) return;
    const G = makeGL(c, W, { paper, lines: screenLines, name, reduced: reduced(), onVig: (v) => { const el = vigRef.current; if (!el) return; el.style.opacity = String(v); el.hidden = v < 0.002; } });
    if (!G) { setStage("work"); return; }
    gl.current = G; G.resize(st.clientWidth, st.clientHeight);
    return () => { /* disposed by the camera act or unmount */ };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);
  useEffect(() => () => { gl.current?.dispose(); gl.current = null; }, []);

  const toCamera = () => {
    const G = gl.current; if (!G || stageNow.current !== "ipod") return;
    if (!q()) { onPlay?.(); goAudible(); }
    setStage("camera"); setHot("");
    G.toCamera(() => { setSkipLit(false); showWork(); window.setTimeout(() => { G.dispose(); if (gl.current === G) gl.current = null; }, 60); });
  };
  const showWork = () => { setStage("work"); if (vigRef.current) { vigRef.current.style.opacity = "0"; vigRef.current.hidden = true; } };
  const skip = () => { if (!skipLit) return; if (!q()) onSkip?.(); gl.current?.dispose(); gl.current = null; setSkipLit(false); setMarkOut(true); showWork(); };

  // hint timing once the canvas is resident
  useEffect(() => {
    if (stage !== "work") return;
    const a = window.setTimeout(() => setHintOn((h) => (h === "off" ? "on" : h)), 500), b = window.setTimeout(() => setHintOn("gone"), 7500);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [stage]);

  // pointer on the iPod
  const gp = useRef({ down: false, id: -1 });
  const pt = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return [(e.clientX - r.left) * (e.currentTarget.clientWidth / r.width || 1), (e.clientY - r.top) * (e.currentTarget.clientHeight / r.height || 1)] as const; };
  const glDown = (e: React.PointerEvent<HTMLCanvasElement>) => { const G = gl.current; if (!G || stageNow.current !== "ipod") return; e.currentTarget.setPointerCapture(e.pointerId); gp.current = { down: true, id: e.pointerId }; const [x, y] = pt(e); G.grab(x, y); setHot("turn"); };
  const glMove = (e: React.PointerEvent<HTMLCanvasElement>) => { const G = gl.current; if (!G || stageNow.current !== "ipod") return; const [x, y] = pt(e); if (gp.current.down) G.move(x, y); else setHot(G.hover(x, y) ? "hot" : ""); };
  const glUp = (e: React.PointerEvent<HTMLCanvasElement>) => { const G = gl.current; if (!G || !gp.current.down) return; gp.current.down = false; const tr = G.release(); const [x, y] = pt(e); setHot(G.hover(x, y) ? "hot" : ""); if (tr <= 7 && G.press(x, y)) toCamera(); };

  // pointer on the work canvas
  const wp = useRef({ down: false, x: 0, y: 0, lx: 0, ly: 0, lt: 0, travel: 0, vx: 0, vy: 0 });
  const cvDown = (e: React.PointerEvent<HTMLCanvasElement>) => { if (stageNow.current !== "work") return; e.currentTarget.setPointerCapture(e.pointerId); const [x, y] = pt(e); const W = work.current; if (W) { W.vx = W.vy = 0; } wp.current = { down: true, x, y, lx: x, ly: y, lt: performance.now(), travel: 0, vx: 0, vy: 0 }; goAudible(); };
  const cvMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const W = work.current; if (!W || stageNow.current !== "work") return; const [x, y] = pt(e); const s = wp.current;
    if (!s.down) { const i = W.hit(x, y); setHot(i >= 0 ? "hot" : ""); return; }
    const dx = x - s.lx, dy = y - s.ly; W.ox += dx; W.oy += dy; s.travel += Math.abs(dx) + Math.abs(dy); s.vx = dx; s.vy = dy; s.lx = x; s.ly = y; setHot("turn");
    if (s.travel > 7 && !firstDrag.current) { firstDrag.current = true; setHintOn("gone"); }
  };
  const cvUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const W = work.current, s = wp.current; if (!W || !s.down) return; s.down = false; setHot("");
    if (s.travel > 7) { W.nudge(s.vx, s.vy); return; }
    const [x, y] = pt(e); const i = W.hit(x, y); if (i < 0) return; const it = items.current[i];
    if ("route" in it) setPage(it.route); else if (!q()) onTileClick?.(it);
  };
  const cvWheel = (e: React.WheelEvent) => { const W = work.current; if (!W || stageNow.current !== "work") return; let dx = e.deltaX, dy = e.deltaY; if (e.shiftKey) [dx, dy] = [dy, dx]; W.ox -= dx; W.oy -= dy; if (!firstDrag.current) { firstDrag.current = true; setHintOn("gone"); } };

  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") setPageS(null); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, []);

  // demo tour: spin + press play on the iPod, drift the canvas, open about, back, replay; first real touch stops it
  const play = (autoplay ?? backdrop) && backdrop;
  useEffect(() => {
    if (!play || reduced()) return;
    const root = stageRef.current; if (!root) return;
    let gen = 0, idle = 0, rafp = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === gen ? ok() : no()), ms));
    const drift = (ms: number, me: number, vx: number, vy: number) => new Promise<void>((ok, no) => { const s = performance.now(); const f = (n: number) => { if (me !== gen) return no(); const W = work.current; if (W) { W.ox += vx; W.oy += vy; } if (n - s < ms) rafp = requestAnimationFrame(f); else ok(); }; rafp = requestAnimationFrame(f); });
    const until = async (s: NomadStage, me: number) => { while (stageNow.current !== s) await wait(150, me); };
    const tour = async () => {
      const me = ++gen; touring.current = true;
      try {
        if (stageNow.current === "mark") await until("ipod", me);
        if (stageNow.current === "ipod") { await wait(1500, me); gl.current?.spin(0.09); await wait(1500, me); toCamera(); }
        await until("work", me); await wait(900, me);
        await drift(2600, me, -1.4, -0.6); await wait(400, me);
        setPageS("about"); await wait(2200, me); setPageS(null); await wait(700, me);
        await drift(2000, me, 1.0, -0.9); await wait(1200, me);
        setDrawn(false); stageNow.current = "mark"; setStageS("mark"); setRun((r) => r + 1);
        touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; gen++; cancelAnimationFrame(rafp); touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => root.addEventListener(ev, stop, { passive: true, capture: true }));
    return () => { gen++; cancelAnimationFrame(rafp); touring.current = false; clearTimeout(idle); evs.forEach((ev) => root.removeEventListener(ev, stop, { capture: true })); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, autoplayIdle]);

  const dark = stage === "ipod";
  const vars = { "--paper": paper, "--ink": ink, "--ink-2": dark ? "#8e8c96" : ink2, "--room": room, "--nmd-frame": frameColor, "--nmd-rad": radius + "px" } as CSSProperties;
  const S = 100, arms = [0, 60, 120];
  const inner = (
    <div ref={stageRef} className={"nmd-stage" + (dark ? " is-dark" : "")} data-stage={page ? "page" : stage}>
      <canvas ref={cvRef} className={"nmd-cv" + (stage === "work" ? " is-on" : "") + (hot === "turn" && stage === "work" ? " is-drag" : hot === "hot" && stage === "work" ? " is-hot" : "")}
        onPointerDown={cvDown} onPointerMove={cvMove} onPointerUp={cvUp} onPointerCancel={cvUp} onWheel={cvWheel} aria-label="Canvas of work, drag to explore" />
      {(stage === "ipod" || stage === "camera") && (
        <canvas ref={glRef} className={"nmd-gl is-lit" + (stage === "ipod" ? " is-live" : "") + (hot === "hot" ? " is-hot" : hot === "turn" ? " is-turning" : "")}
          onPointerDown={glDown} onPointerMove={glMove} onPointerUp={glUp} onPointerCancel={glUp} aria-label="iPod: drag to turn, press play" />
      )}
      {stage === "mark" && (
        <div className={"nmd-mark" + (markOut ? " is-out" : "")} key={run}>
          <svg viewBox={`0 0 ${S} ${S}`} className={drawn ? "is-drawn" : "is-drawing"} style={{ ["--nmd-dur" as string]: Math.min(2600, markDuration * 0.5) + "ms" }}>
            {arms.map((a, i) => (
              <path key={a} pathLength={1} style={{ animationDelay: i * (Math.min(2600, markDuration * 0.5) / 3.2) + 200 + "ms" }} transform={`rotate(${a} 50 50)`}
                d={i === 0 ? "M50 12 C48.6 28 51.4 40 50 50 C48.8 61 51.2 74 50.4 88" : i === 1 ? "M50.6 13 C49 30 51.6 41 49.8 50 C48.6 62 51 73 49.6 87" : "M49.4 12.5 C51 27 48.8 39 50.2 50 C51.4 60 48.9 72 50.5 88.5"} />
            ))}
          </svg>
        </div>
      )}
      <div ref={vigRef} className="nmd-vig" hidden style={{ opacity: 0 }} />
      <div className={"nmd-hint" + (hintOn === "on" ? " is-on" : hintOn === "gone" ? " is-gone" : "")}>{hint}</div>
      <button type="button" className={"nmd-skip" + (skipLit && stage !== "work" ? " is-lit" : "")} onClick={skip} tabIndex={skipLit ? 0 : -1}>{skipLabel}</button>
      {(["about", "contact"] as const).map((p) => (
        <section key={p} className={"nmd-page" + (page === p ? " is-lit" : "")} aria-hidden={page !== p}>
          <div className="nmd-pin">
            <h1 className="nmd-pt">{p === "about" ? about.title : contact.title}</h1>
            <p className="nmd-pp">{p === "about" ? about.body : contact.body}</p>
            {p === "contact" && <a className="nmd-cta" href={contact.href} onClick={(e) => { if (q()) { e.preventDefault(); return; } onContact?.(contact.href); }}>{contact.cta}</a>}
            <button type="button" className="nmd-back" onClick={() => setPage(null)}>{p === "about" ? about.back : contact.back}</button>
          </div>
        </section>
      ))}
    </div>
  );
  return (
    <div className={"nmd" + (backdrop ? " nmd-bd" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="nmd-screen">{inner}</div> : inner}
    </div>
  );
}

function webglOk() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } }

const CSS = `
:where(.nmd) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.nmd) :where(*), :where(.nmd) :where(*)::before, :where(.nmd) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.nmd) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.nmd) :where(img, svg, canvas) { display: block; max-width: none; }
.nmd { box-sizing: border-box; font-family: ${FONT}; -webkit-font-smoothing: antialiased; color: var(--ink); width: 100%;
  --ease-out: cubic-bezier(.16,1,.3,1); --ease-in-out: cubic-bezier(.65,0,.35,1); }
.nmd.nmd-bd { display: grid; place-items: center; min-height: 100dvh; padding: 32px; background: var(--nmd-frame); }
.nmd .nmd-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; border-radius: var(--nmd-rad); box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.nmd .nmd-screen .nmd-stage { position: absolute; inset: 0; height: auto; }
@media (max-width: 640px) {
  .nmd.nmd-bd { padding: 16px; }
  .nmd .nmd-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
}
.nmd .nmd-stage { position: relative; width: 100%; height: 100dvh; overflow: hidden; overscroll-behavior: none; background: var(--paper); container-type: size;
  transition: background-color 800ms var(--ease-in-out); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.nmd .nmd-stage.is-dark { background: var(--room); }
.nmd .nmd-cv { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 10; touch-action: none; cursor: grab; opacity: 0; pointer-events: none; -webkit-touch-callout: none; }
.nmd .nmd-cv.is-on { opacity: 1; pointer-events: auto; transition: opacity 700ms var(--ease-out); }
.nmd .nmd-cv.is-drag { cursor: grabbing; }
.nmd .nmd-cv.is-hot { cursor: pointer; }
.nmd .nmd-gl { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 20; pointer-events: none; touch-action: none; }
.nmd .nmd-gl.is-live { pointer-events: auto; cursor: grab; }
.nmd .nmd-gl.is-hot { cursor: pointer; }
.nmd .nmd-gl.is-turning { cursor: grabbing; }
.nmd .nmd-mark { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; background: var(--paper); transition: opacity 620ms var(--ease-in-out); }
.nmd .nmd-mark.is-out { opacity: 0; pointer-events: none; }
.nmd .nmd-mark svg { width: min(42cqh, 42cqw); height: min(42cqh, 42cqw); overflow: visible; }
.nmd .nmd-mark path { fill: none; stroke: var(--ink); stroke-width: 7.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 0; }
.nmd .nmd-mark .is-drawing path { stroke-dashoffset: 1; animation: nmdDraw calc(var(--nmd-dur) / 3) cubic-bezier(.55,.1,.3,1) forwards; }
@keyframes nmdDraw { to { stroke-dashoffset: 0; } }
@media (pointer: coarse) { .nmd .nmd-mark svg { width: min(58cqw, 44cqh); height: min(58cqw, 44cqh); } }
.nmd .nmd-vig { position: absolute; inset: 0; z-index: 50; pointer-events: none; background: radial-gradient(120% 88% at 50% 50%, rgba(8,8,10,0) 30%, rgba(8,8,10,.10) 55%, rgba(8,8,10,.30) 78%, rgba(8,8,10,.62) 100%); }
.nmd .nmd-vig[hidden] { display: none; }
.nmd .nmd-hint { position: absolute; left: 50%; transform: translateX(-50%); bottom: calc(clamp(18px, 3.4cqh, 34px) + env(safe-area-inset-bottom, 0px)); z-index: 40; pointer-events: none;
  font-size: .6875rem; font-weight: 500; text-transform: uppercase; letter-spacing: .16em; color: var(--ink-2); opacity: 0; transition: opacity 900ms var(--ease-out); white-space: nowrap; }
.nmd .nmd-hint.is-on { opacity: .75; }
.nmd .nmd-hint.is-gone { opacity: 0; }
.nmd .nmd-skip { position: absolute; right: calc(18px + env(safe-area-inset-right, 0px)); bottom: calc(14px + env(safe-area-inset-bottom, 0px)); z-index: 60; min-height: 44px; padding: .6rem .9rem;
  font-size: .6875rem; font-weight: 500; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-2); cursor: pointer; opacity: 0; pointer-events: none; transition: opacity 620ms var(--ease-out), color .2s; }
.nmd .nmd-skip.is-lit { opacity: .6; pointer-events: auto; }
@media (hover: hover) and (pointer: fine) { .nmd .nmd-skip.is-lit:hover { opacity: 1; } .nmd .nmd-back:hover, .nmd .nmd-cta:hover { opacity: .6; } }
.nmd .nmd-page { position: absolute; inset: 0; z-index: 70; background: var(--paper); opacity: 0; visibility: hidden; transition: opacity 620ms var(--ease-out), visibility 0s linear 620ms; overflow-y: auto; scrollbar-width: none; }
.nmd .nmd-page::-webkit-scrollbar { display: none; }
.nmd .nmd-page.is-lit { opacity: 1; visibility: visible; transition: opacity 620ms var(--ease-out), visibility 0s; }
.nmd .nmd-pin { min-height: 100%; display: flex; flex-direction: column; justify-content: center; padding: clamp(28px, 6cqw, 80px); max-width: 46rem; }
.nmd .nmd-pt { font-size: clamp(2.4rem, 9cqw, 5.5rem); font-weight: 400; letter-spacing: -.035em; line-height: 1; margin-bottom: 1.6rem; color: var(--ink); }
.nmd .nmd-pp { font-size: 1.125rem; line-height: 1.55; color: var(--ink-2); max-width: 34rem; }
.nmd .nmd-cta { display: inline-block; margin-top: 2rem; font-size: 1rem; font-weight: 500; color: var(--ink); text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; transition: opacity .2s; align-self: flex-start; }
.nmd .nmd-back { align-self: flex-start; margin-top: 2.4rem; min-height: 44px; font-size: .6875rem; font-weight: 500; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-2); cursor: pointer; transition: opacity .2s; }
@media (max-width: 640px) { .nmd .nmd-pp { font-size: 1rem; line-height: 1.6; } .nmd .nmd-hint { font-size: .75rem; letter-spacing: .14em; } .nmd .nmd-skip { padding: .7rem 1rem; } }
@media (prefers-reduced-motion: reduce) { .nmd .nmd-mark, .nmd .nmd-gl, .nmd .nmd-page, .nmd .nmd-hint, .nmd .nmd-skip, .nmd .nmd-stage { transition-duration: 1ms !important; } .nmd .nmd-mark .is-drawing path { animation-duration: 1ms; } }
`;
```
