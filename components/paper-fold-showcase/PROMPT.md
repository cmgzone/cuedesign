# Prompt: "Paper Fold Showcase", a poster that bends under the pointer and folds like cloth into the next chapter

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `PaperFold.tsx`, **exactly** as specified below. It needs `three` (`npm i three`, built on 0.160). Don't restyle or "improve" anything. The complete file is in the last section. **Use it as is.**

## Read this first

- **The chapters (images, titles, credits), the brand and the meta words are demo content.** Ask the user for theirs and pass `chapters`, `brandMark`, `brand`, `meta`.
- **In the user's app, always pass `backdrop={false}`.** It then fills its container, so give the parent a height (for example `100vh`). With the backdrop (default) it plays in a rounded screen on a grey demo page. That grey page is ONLY the demo backdrop.
- The images load through images.weserv.nl so WebGL gets CORS headers (`proxy`). If the user's images already send CORS headers, pass `proxy={false}`.
- Connect `onFold` and `onChapterChange`.

## What it is

- **A black stage** with one 3:4 poster in the middle: the brand top-left (with a warm dot), meta words top-right, the chapter and the credit on the sides, a pulsing "Click the poster to fold" hint, and a "01 of 07" counter.
- **The poster is a WebGL mesh** (90×90 plane, custom shaders) that always breathes a little. It has paper grain.
- **Hover:** the paper bends toward the pointer and a halftone print shows through around it, with a warm paper tint.
- **Click (or Enter):** a 1.8s diagonal fold from the bottom-left corner, with cloth-like ripples and halftone dots that pop and then go back to the photo. It ends in a full flip, and the next chapter swaps in. Overlays fade out while it folds.
- **Demo** (only with the backdrop): a pointer drifts over the poster, then it folds, and this loops. It stops on the first touch, starts again after `autoplayIdle` ms, and never calls your callbacks.

## Props

| prop | default | what it does |
|---|---|---|
| `chapters` | 7 demo chapters | `{ img, title, credit }[]` |
| `brandMark`, `brand` | `"Cue"`, `"Exhibit"` | top-left words (accent dot between) |
| `meta` | `["Vol. 001","Paper Fold Studies","2026"]` | top-right words |
| `eyebrow` | `"Featured Edition"` | small line on the poster |
| `labels` | | `{ chapter, photo, hint, of }` |
| `accent` | `#d97757` | the warm dot |
| `proxy` | `true` | load images through images.weserv.nl |
| `grain` | `true` | film grain over the stage |
| `onFold` | | `(fromIndex) => void` |
| `onChapterChange` | | `(index, chapter) => void` |
| `backdrop` | `true` | the grey demo page + rounded screen. Pass `false` in your app |
| `frameColor`, `radius` | `#f3f3f1`, `14` | the demo page and screen corner |
| `autoplay`, `autoplayIdle` | on with backdrop, `6000` | the demo |
| `className`, `style` | | on the outer element |

## The code

```tsx
"use client";
/**
 * PaperFold (Paper Fold Showcase): one poster on a black stage. Hover and the paper bends toward the pointer with a
 * halftone print showing through; click and it folds diagonally from the bottom-left corner like cloth, flips over and
 * hands you the next chapter (React 18/19 + TypeScript + three).
 *
 * What you get: with backdrop (default) the exhibit plays inside a rounded screen on Cue's grey demo page and folds
 * by itself every few seconds until you touch it. In your app pass backdrop={false}: it fills its container (give the
 * parent a height, e.g. 100vh).
 * Kit-ready: "use client", SSR-safe (WebGL starts in an effect), CSS scoped under .pfs with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";

export type PaperFoldChapter = { img: string; title: string; credit: string };
export type PaperFoldProps = {
  chapters?: PaperFoldChapter[];
  brand?: string;                        // top-left word after the accent dot ("Exhibit")
  brandMark?: string;                    // the word before the dot ("Cue")
  meta?: string[];                       // top-right words
  eyebrow?: string;                      // small line above the title on the poster
  labels?: Partial<{ chapter: string; photo: string; hint: string; of: string }>;
  accent?: string;                       // the warm dot (#d97757)
  proxy?: boolean;                       // load images through images.weserv.nl so WebGL gets CORS (true)
  grain?: boolean;
  onFold?: (from: number) => void;       // a fold started (real click only)
  onChapterChange?: (index: number, chapter: PaperFoldChapter) => void;
  backdrop?: boolean;                    // the grey demo page + rounded screen (true). Pass false in your app.
  frameColor?: string;
  radius?: number;
  autoplay?: boolean;                    // demo: hover + fold by itself (default: on with the backdrop)
  autoplayIdle?: number;
  className?: string;
  style?: CSSProperties;
};

const PIN = (p: string) => "https://i.pinimg.com/" + p;
const DEMO: PaperFoldChapter[] = [
  { img: PIN("1200x/0b/36/f8/0b36f83f83bee29f5d9089c6caffa996.jpg"), title: "Icons of Style", credit: "Cue Studio" },
  { img: PIN("1200x/27/e8/f7/27e8f7e5cde73cef92f561051b72101a.jpg"), title: "Ochre & Static", credit: "Ines Marin" },
  { img: PIN("1200x/01/5e/65/015e65a2bbc2e4f6f02c6046803225cb.jpg"), title: "Long Shadow", credit: "Reza Bakr" },
  { img: PIN("736x/b0/25/d1/b025d110515212a551e28278dd5f3728.jpg"), title: "Room Nº 4", credit: "Cue Studio" },
  { img: PIN("736x/d5/0f/a7/d50fa79f58489d451cd884f1135163c9.jpg"), title: "North Wind", credit: "Kaia Ono" },
  { img: PIN("736x/d0/69/85/d069851b172378f6a0e8d95da4ffeab8.jpg"), title: "Slow Burn", credit: "Reza Bakr" },
  { img: PIN("736x/2f/61/90/2f6190000beb64bec84f9e0156c0c9b2.jpg"), title: "Salt & Copper", credit: "Ines Marin" },
];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@400;500;700&display=swap";

const VERT = `varying vec2 vUv;
uniform float uTime, uAmplitude, uFoldProgress, uPointerStrength, uPointerAmplitude, uHalftoneDotSize, uHalftoneStrength, uMorphProgress, uDistortionStrength, uPointerActive;
uniform vec2 uFoldOrigin, uPointer, uHalftoneSize;
mat4 rotation3d(vec3 axis, float angle) {
  axis = normalize(axis); float s = sin(angle), c = cos(angle), oc = 1.0 - c;
  return mat4(oc*axis.x*axis.x + c, oc*axis.x*axis.y - axis.z*s, oc*axis.z*axis.x + axis.y*s, 0.0,
    oc*axis.x*axis.y + axis.z*s, oc*axis.y*axis.y + c, oc*axis.y*axis.z - axis.x*s, 0.0,
    oc*axis.z*axis.x - axis.y*s, oc*axis.y*axis.z + axis.x*s, oc*axis.z*axis.z + c, 0.0, 0.0, 0.0, 0.0, 1.0);
}
void main() {
  vUv = uv; vec3 p = position;
  float cornerDist = length(uv - uFoldOrigin), cornerAnchor = smoothstep(0.0, 0.35, cornerDist);
  float distFromFold = cornerDist - uFoldProgress * 2.2, fw = 0.85;
  float inFold = smoothstep(-fw, 0.0, distFromFold) * (1.0 - smoothstep(0.0, fw * 0.7, distFromFold));
  float foldAngle = 0.0;
  if (distFromFold < 0.0) foldAngle = smoothstep(-fw * 1.2, 0.0, distFromFold) * uFoldProgress * 0.7;
  float crease = inFold * cornerAnchor * uAmplitude * 0.7 * (1.0 + sin(distFromFold * 4.0 + uTime * 2.0) * 0.1);
  float fr = foldAngle * uAmplitude * 0.5; mat2 R = mat2(cos(fr), -sin(fr), sin(fr), cos(fr));
  float rotMask = smoothstep(0.0, -fw * 1.5, distFromFold);
  vec2 rp = mix(position.xy, (R * (position.xy - vec2(0.5)) + vec2(0.5)), rotMask * cornerAnchor);
  p.xy = mix(position.xy, rp, uFoldProgress * 0.35);
  float r1 = smoothstep(-fw*2.5, -fw*0.9, distFromFold) * (1.0 - smoothstep(-fw*0.9, 0.0, distFromFold));
  float r2 = smoothstep(-fw*4.0, -fw*2.2, distFromFold) * (1.0 - smoothstep(-fw*2.2, -fw*1.3, distFromFold));
  float r3 = smoothstep(-fw*6.0, -fw*3.5, distFromFold) * (1.0 - smoothstep(-fw*3.5, -fw*2.5, distFromFold));
  float settle = (r1 * 0.18 * sin(distFromFold * 7.5 + uTime * 2.0) + r2 * 0.12 * sin(distFromFold * 6.0 + uTime * 1.5 + 1.2) + r3 * 0.08 * sin(distFromFold * 4.5 + uTime * 1.1 + 2.3)) * uAmplitude * cornerAnchor;
  float pdist = length(uv - uPointer);
  float pd = pow(smoothstep(0.35, 0.0, pdist), 2.0) * (sin(pdist * 12.0 - uTime * 0.3) * 0.5 + 0.5) * uDistortionStrength * uPointerActive * 0.08;
  float bend = pow(smoothstep(0.6, 0.0, pdist), 1.8);
  float pr = bend * uPointerStrength * uPointerAmplitude * 0.7 + bend * uPointerStrength * uPointerAmplitude * 0.2 * sin(pdist * 12.0 + uTime * 3.0);
  pr *= uPointerActive;
  float w1 = sin(uv.x * 10.05 + uTime * 1.1) * sin(uv.y * 8.8 + uTime * 0.9) * uAmplitude * 0.06 * (1.0 - uFoldProgress * 0.5);
  float w2 = sin((uv.x + uv.y) * 6.28 + uTime * 0.7) * sin((uv.x - uv.y) * 5.65 + uTime * 0.5) * uAmplitude * 0.04 * (1.0 - uFoldProgress * 0.4);
  float drape = sin(uv.y * 4.71) * uAmplitude * 0.03 * (1.0 - uFoldProgress * 0.7);
  float ha = 0.35; mat2 HR = mat2(cos(ha), -sin(ha), sin(ha), cos(ha));
  vec2 hu = (HR * ((uv - 0.5) * uHalftoneSize) + 0.5 * uHalftoneSize) / uHalftoneDotSize;
  float hdot = smoothstep(0.48, 0.2, length(fract(hu) - 0.5));
  float hdisp = uMorphProgress * uHalftoneStrength * (hdot - 0.5) * 0.08;
  p.z = pr + pd + hdisp + drape + settle + w1 + w2 + crease;
  float fp2 = smoothstep(0.0 + uv.x * 0.3, 0.8 + uv.x * 0.2, uFoldProgress);
  p = (rotation3d(vec3(0.5 * (1.0 - fp2), 1.0, 0.0), 3.14 * fp2) * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FRAG = `uniform sampler2D uTexture; uniform vec2 vUvScale, uPointer, uHalftoneSize; uniform float uOpacity, uHalftoneDotSize, uHalftoneStrength, uMorphProgress, uTime; uniform vec3 uHalftoneColor;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv2 = vUv; if (!gl_FrontFacing) uv2.x = 1.0 - uv2.x;
  vec2 uv = (uv2 - 0.5) * vUvScale + 0.5;
  vec4 color = texture2D(uTexture, uv);
  float luma = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
  float ha = 0.35; mat2 HR = mat2(cos(ha), -sin(ha), sin(ha), cos(ha));
  vec2 hu = (HR * ((uv - 0.5) * uHalftoneSize) + 0.5 * uHalftoneSize) / uHalftoneDotSize;
  float d = length(fract(hu) - 0.5), dr = mix(0.26, 0.68, 1.0 - luma), dotMask = smoothstep(dr, dr - 0.02, d);
  float s = uHalftoneStrength, e = s < 0.5 ? 2.0 * s * s : 1.0 - 2.0 * (1.0 - s) * (1.0 - s);
  float noise = (hash((uv - uPointer) * 60.0) - 0.5) * 0.04;
  float reveal = 1.0 - smoothstep(e * 1.4 - 0.4, e * 1.4, distance(uv, uPointer) + noise);
  float blend = clamp(smoothstep(0.0, 1.0, s) * (1.0 - uMorphProgress) * 1.2, 0.0, 1.0) * reveal;
  vec3 paper = mix(color.rgb, uHalftoneColor, 0.85), dots = mix(paper, color.rgb, dotMask);
  vec3 c = mix(mix(color.rgb, dots, blend), color.rgb, uMorphProgress);
  c += (hash(uv * 900.0) - 0.5) * 0.06 + (hash(uv * 240.0 + 5.7) - 0.5) * 0.035 + (hash(vec2(floor(uv.y * 600.0), 3.1)) - 0.5) * 0.02;
  c = mix(c, c * vec3(1.02, 0.98, 0.92), blend * 0.4);
  gl_FragColor = vec4(c, color.a * uOpacity);
}`;

export default function PaperFold({
  chapters = DEMO, brand = "Exhibit", brandMark = "Cue", meta = ["Vol. 001", "Paper Fold Studies", "2026"], eyebrow = "Featured Edition",
  labels, accent = "#d97757", proxy = true, grain = true, onFold, onChapterChange,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: PaperFoldProps) {
  const L = { chapter: "Chapter", photo: "Photograph", hint: "Click the poster to fold", of: "of", ...labels };
  const [idx, setIdx] = useState(0);
  const [folding, setFolding] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null), posterRef = useRef<HTMLDivElement>(null), canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ fold: () => void; hover: (on: boolean, u?: number, v?: number) => void } | null>(null);
  const touring = useRef(false);
  const cfg = useRef({ chapters, proxy, onFold, onChapterChange }); cfg.current = { chapters, proxy, onFold, onChapterChange };

  useEffect(() => {
    if (typeof document === "undefined" || document.querySelector("link[data-pfs-fonts]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS; l.setAttribute("data-pfs-fonts", ""); document.head.appendChild(l);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current, stage = stageRef.current, poster = posterRef.current;
    if (!canvas || !stage || !poster) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000); camera.position.z = 5;
    const U: Record<string, { value: any }> = {
      uTime: { value: 0 }, uAmplitude: { value: 0 }, uFoldProgress: { value: 0 }, uFoldOrigin: { value: new THREE.Vector2(0, 0) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) }, uPointerStrength: { value: 1 }, uPointerAmplitude: { value: 0.6 },
      uHalftoneSize: { value: new THREE.Vector2(1, 1) }, uHalftoneDotSize: { value: 6.5 }, uHalftoneStrength: { value: 0 },
      uHalftoneColor: { value: new THREE.Vector3(0.95, 0.92, 0.88) }, uMorphProgress: { value: 1 }, uTexture: { value: null },
      vUvScale: { value: new THREE.Vector2(1, 1) }, uOpacity: { value: 0 }, uDistortionStrength: { value: 0.6 }, uPointerActive: { value: 0 },
    };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 90, 90), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: THREE.DoubleSide }));
    scene.add(mesh);
    const loader = new THREE.TextureLoader(); loader.setCrossOrigin("anonymous");
    let cur = 0, folding = false, foldStart = 0, alive = true;
    const url = (u: string) => cfg.current.proxy ? "https://images.weserv.nl/?url=" + encodeURIComponent(u.replace(/^https?:\/\//, "")) : u;
    const cover = (tex: THREE.Texture) => {
      const im = tex.image as HTMLImageElement, r = poster.getBoundingClientRect();
      const ia = im.width / im.height, pa = r.width / r.height;
      U.vUvScale.value.set(ia > pa ? pa / ia : 1, ia > pa ? 1 : ia / pa);
    };
    const load = (i: number) => {
      const list = cfg.current.chapters; if (!list.length) return;
      loader.load(url(list[i % list.length].img), (tex) => {
        if (!alive) return; tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter;
        const old = U.uTexture.value as THREE.Texture | null; U.uTexture.value = tex; cover(tex); U.uOpacity.value = 1; old?.dispose();
      });
    };
    load(0);
    const place = () => {
      const c = canvas.getBoundingClientRect(), r = poster.getBoundingClientRect();
      if (!c.width || !c.height) return;
      renderer.setSize(c.width, c.height, false); camera.aspect = c.width / c.height; camera.updateProjectionMatrix();
      const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z, vw = vh * camera.aspect;
      mesh.scale.set((r.width / c.width) * vw, (r.height / c.height) * vh, 1);
      mesh.position.set(((r.left + r.width / 2 - c.left) / c.width - 0.5) * vw, -((r.top + r.height / 2 - c.top) / c.height - 0.5) * vh, 0);
      U.uHalftoneSize.value.set(r.width * 0.06, r.height * 0.06);
    };
    let ht = 0, pt = 0.6;
    const pTarget = new THREE.Vector2(0.5, 0.5);
    const hover = (on: boolean, u?: number, v?: number) => {
      if (u !== undefined && v !== undefined) pTarget.set(u, v);
      U.uPointerActive.value = on ? 1 : 0; ht = on ? 0.7 : 0; pt = on ? 0.9 : 0.6;
    };
    const fold = () => {
      if (folding) return; folding = true; setFolding(true); foldStart = performance.now();
      U.uFoldOrigin.value.set(0, 0); U.uMorphProgress.value = 0; U.uHalftoneStrength.value = 1;
    };
    api.current = { fold, hover };
    const bell = (f: number) => f < 0.4 ? 1 - Math.pow(1 - f / 0.4, 4) : f <= 0.6 ? 1 : Math.pow((1 - f) / 0.4, 4);
    const t0 = performance.now(); let raf = 0;
    const tick = (now: number) => {
      const t = (now - t0) / 1000; U.uTime.value = t; place();
      U.uPointer.value.lerp(pTarget, 0.08);
      if (folding) {
        const f = Math.min(1, (now - foldStart) / 1800);
        U.uFoldProgress.value = -(Math.cos(Math.PI * f) - 1) / 2; U.uAmplitude.value = 0.5 * bell(f);
        const k = Math.min(1, f / 0.35); U.uHalftoneStrength.value = 1 - k; U.uMorphProgress.value = k;
        if (f >= 1) {
          folding = false; const n = cfg.current.chapters.length || 1; cur = (cur + 1) % n;
          setIdx(cur); setFolding(false); load(cur);
          U.uFoldProgress.value = 0; U.uMorphProgress.value = 1; U.uHalftoneStrength.value = 0;
          if (!touring.current) cfg.current.onChapterChange?.(cur, cfg.current.chapters[cur]);
        }
      } else {
        U.uHalftoneStrength.value += (ht - U.uHalftoneStrength.value) * 0.06;
        U.uPointerAmplitude.value += (pt - U.uPointerAmplitude.value) * 0.08;
        const wake = Math.min(1, Math.max(0, (t - 4) / 2)); // still for the first 4s (Kit takes its thumbnail then)
        U.uAmplitude.value += ((0.08 + Math.sin(t * 0.6) * 0.02) * wake - U.uAmplitude.value) * 0.05;
      }
      renderer.render(scene, camera); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const uvOf = (e: PointerEvent) => { const r = poster.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height] as const; };
    const enter = (e: PointerEvent) => { if (!e.isTrusted) return; const [u, v] = uvOf(e); hover(true, u, v); };
    const move = (e: PointerEvent) => { if (!e.isTrusted) return; const [u, v] = uvOf(e); pTarget.set(u, v); };
    const leave = (e: PointerEvent) => { if (e.isTrusted) hover(false); };
    poster.addEventListener("pointerenter", enter); poster.addEventListener("pointermove", move); poster.addEventListener("pointerleave", leave);
    return () => {
      alive = false; cancelAnimationFrame(raf); api.current = null;
      poster.removeEventListener("pointerenter", enter); poster.removeEventListener("pointermove", move); poster.removeEventListener("pointerleave", leave);
      (U.uTexture.value as THREE.Texture | null)?.dispose(); mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); renderer.dispose();
    };
  }, []);

  const click = () => { if (folding) return; if (!touring.current) onFold?.(idx); api.current?.fold(); };

  // demo: the pointer drifts over the poster, then it folds; first real touch stops it
  const play = autoplay ?? backdrop;
  useEffect(() => {
    const stage = stageRef.current;
    if (!play || !stage || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let run = 0, idle = 0, raf = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(2500, me);
        for (;;) {
          const t0 = performance.now();
          api.current?.hover(true, 0.3, 0.6);
          await new Promise<void>((ok, no) => { const s = (n: number) => { if (me !== run) return no(); const k = (n - t0) / 1600; api.current?.hover(true, 0.3 + 0.4 * k, 0.6 - 0.25 * Math.sin(k * 3)); if (k < 1) raf = requestAnimationFrame(s); else ok(); }; raf = requestAnimationFrame(s); });
          api.current?.hover(false); await wait(400, me);
          api.current?.fold(); await wait(3000, me);
        }
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; run++; cancelAnimationFrame(raf); touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "pointermove", "touchstart", "wheel"] as const;
    evs.forEach((ev) => stage.addEventListener(ev, stop, { passive: true }));
    return () => { run++; cancelAnimationFrame(raf); touring.current = false; clearTimeout(idle); evs.forEach((ev) => stage.removeEventListener(ev, stop)); };
  }, [play, autoplayIdle]);

  const n = chapters.length, ch = chapters[idx % Math.max(1, n)];
  const pad = (k: number) => String(k).padStart(2, "0");
  const inner = (
    <div ref={stageRef} className={"pfs-stage" + (folding ? " folding" : "")}>
      <canvas ref={canvasRef} className="pfs-canvas" aria-hidden="true" />
      <div className="pfs-top">
        <div className="pfs-brand">{brandMark}<span style={{ color: accent }}>.</span> {brand}</div>
        <div className="pfs-meta">{meta.map((m) => <span key={m}>{m}</span>)}</div>
      </div>
      <div className="pfs-side pfs-l"><span>{L.chapter}</span><b>{ch?.title}</b></div>
      <div ref={posterRef} className="pfs-poster" role="button" tabIndex={0} aria-label={`${ch?.title}. ${L.hint}`} onClick={click} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); click(); } }}>
        <div className="pfs-idx">{ROMAN[idx] ?? idx + 1}</div>
        <div className="pfs-label">{eyebrow}<span className="pfs-title">{ch?.title}</span></div>
      </div>
      <div className="pfs-side pfs-r"><span>{L.photo}</span><b>{ch?.credit}</b></div>
      <div className="pfs-hint"><i style={{ background: accent }} />{L.hint}</div>
      <div className="pfs-count"><b>{pad(idx + 1)}</b><span>{L.of} {pad(n)}</span></div>
      {grain && <div className="pfs-grain" aria-hidden="true" />}
    </div>
  );
  return (
    <div className={"pfs" + (backdrop ? " pfs-demo" : "") + (className ? " " + className : "")} style={{ ...(backdrop ? { background: frameColor } : null), ...style }}>
      {backdrop ? <div className="pfs-screen" style={{ borderRadius: radius }}>{inner}</div> : inner}
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.pfs) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.pfs) :where(*), :where(.pfs) :where(*)::before, :where(.pfs) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.pfs) :where(canvas) { display: block; max-width: none; }

.pfs { box-sizing: border-box; position: relative; width: 100%; height: 100%; color: #fff; font-family: Inter, -apple-system, sans-serif; }
.pfs.pfs-demo { height: auto; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.pfs .pfs-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16 / 10; max-height: calc(100dvh - 160px); overflow: hidden; background: #000; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); isolation: isolate; }
@media (max-width: 640px) { .pfs.pfs-demo { padding: 16px; } .pfs .pfs-screen { width: 100%; aspect-ratio: 9 / 16; max-height: calc(100dvh - 32px); } }
.pfs .pfs-stage { position: relative; width: 100%; height: 100%; min-height: 420px; background: #000; display: flex; align-items: center; justify-content: center; overflow: hidden; container-type: size; }
.pfs.pfs-demo .pfs-stage { min-height: 0; }
.pfs .pfs-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 15; }
.pfs .pfs-top { position: absolute; top: 0; left: 0; right: 0; z-index: 30; display: flex; justify-content: space-between; align-items: center; padding: 24px 32px; }
.pfs .pfs-brand { font: 500 20px/1 'Playfair Display', Georgia, serif; letter-spacing: -.01em; }
.pfs .pfs-meta { display: flex; gap: 22px; font-size: 10px; letter-spacing: .22em; text-transform: uppercase; opacity: .7; }
.pfs .pfs-poster { position: relative; width: min(24cqw, 300px, 46cqh); aspect-ratio: 3 / 4; cursor: pointer; outline: none; }
.pfs .pfs-poster:focus-visible { outline: 2px solid rgba(255,255,255,.7); outline-offset: 8px; }
.pfs .pfs-label { position: absolute; left: 14px; bottom: 12px; z-index: 20; font-size: 9px; letter-spacing: .24em; text-transform: uppercase; text-shadow: 0 2px 8px rgba(0,0,0,.5); transition: opacity .3s ease; }
.pfs .pfs-title { display: block; margin-top: 2px; font: 400 15px/1.2 'Playfair Display', Georgia, serif; letter-spacing: 0; text-transform: none; }
.pfs .pfs-idx { position: absolute; right: 14px; top: 12px; z-index: 20; font: 400 24px/1 'Playfair Display', Georgia, serif; text-shadow: 0 2px 8px rgba(0,0,0,.5); transition: opacity .3s ease; }
.pfs .folding .pfs-label, .pfs .folding .pfs-idx { opacity: 0; }
.pfs .pfs-side { position: absolute; top: 50%; transform: translateY(-50%); z-index: 20; display: flex; flex-direction: column; gap: 6px; transition: opacity .4s ease; }
.pfs .pfs-side span { font-size: 10px; letter-spacing: .28em; text-transform: uppercase; color: rgba(255,255,255,.4); }
.pfs .pfs-side b { font: 400 18px/1.2 'Playfair Display', Georgia, serif; }
.pfs .pfs-l { left: 48px; }
.pfs .pfs-r { right: 48px; text-align: right; }
.pfs .pfs-hint { position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); z-index: 20; display: flex; align-items: center; gap: 10px; white-space: nowrap; font-size: 10px; letter-spacing: .4em; text-transform: uppercase; color: rgba(255,255,255,.55); transition: opacity .4s ease; }
.pfs .pfs-hint i { width: 6px; height: 6px; border-radius: 50%; animation: pfs-pulse 2s ease-in-out infinite; }
@keyframes pfs-pulse { 0%, 100% { opacity: .3; transform: scale(1); } 50% { opacity: 1; transform: scale(1.4); } }
.pfs .folding .pfs-side, .pfs .folding .pfs-hint { opacity: .25; }
.pfs .pfs-count { position: absolute; right: 32px; bottom: 26px; z-index: 20; text-align: right; }
.pfs .pfs-count b { display: block; font: 400 36px/1 'Playfair Display', Georgia, serif; }
.pfs .pfs-count span { font-size: 10px; letter-spacing: .22em; text-transform: uppercase; opacity: .7; }
.pfs .pfs-grain { position: absolute; inset: 0; z-index: 200; pointer-events: none; mix-blend-mode: screen; opacity: .5; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .04 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); }
@container (max-width: 700px) {
  .pfs .pfs-meta span:not(:first-child) { display: none; }
  .pfs .pfs-side { display: none; }
  .pfs .pfs-poster { width: min(62cqw, 60cqh * .75); }
  .pfs .pfs-top { padding: 20px; }
  .pfs .pfs-count { right: 20px; bottom: 20px; }
  .pfs .pfs-count b { font-size: 28px; }
  .pfs .pfs-hint { bottom: 90px; letter-spacing: .25em; }
}
@media (prefers-reduced-motion: reduce) { .pfs .pfs-hint i { animation: none; } }
`;
```
