# Prompt: "ClothCard", a picture on a hanging piece of woven cloth

Copy everything below the line into any AI coding agent. Add your own pictures to the end of it ("use these pictures: ...").

---

Build a React + TypeScript component, `ClothCard.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** one box `height` tall (default `100vh`), full width, with a picture printed on a piece of cloth hanging in the middle from two small pins, and a light "Tap" hint at the bottom. The white fill is **only the demo backdrop**; `backdrop={false}` = transparent, just the component. One package: `three` (`npm i three`).
> - **The cloth** is a real simulation (WebGL, three.js, Verlet): a 34 x 44 grid of points with structural, shear and bend links (16 passes a frame). Gravity 1500 px/s². It hangs from **two pins pulled in 20% from the corners** (`pinInset` 0.2), so the top sags between them and the sides fall in soft folds. Bend stiffness 0.12 (`stiffness`).
> - **Size:** width = 40% of the box (`widthShare`; under 700px wide 70%, `narrowWidthShare`), capped so its height is at most 58% of the box (`heightShare`). Shape 0.78 wide : 1 tall (`aspect`). Centred; the cloth and its folds together sit in the middle.
> - **Fabric:** MeshPhysicalMaterial, roughness 0.86, sheen 0.85 (white, sheen roughness 0.45), both sides. A fine **plain weave** (threads over and under, a seeded 128px normal map, one repeat every 12px of cloth, depth 0.22: `weave`, `weaveSize`). Light: soft sky light (white over #e9e4dc, 1.05), a warm key light from the upper left (#fff6ec, 3.0) and a weak fill from the lower right (0.55). No shadow on the page, no border, no frame.
> - **Pins:** small round dots, 5px (`pinSize`), #141414 (`pinColor`).
> - **Wind:** a soft constant wind (380) plus slow gusts (900). Sweeping the mouse across pushes the cloth near the pointer (within 140px, `mouseWind`).
> - **Grab:** press within 38px of the cloth (`grabRadius`) and drag; the nearest point follows the pointer, the rest of the cloth hangs off it. Let go and it swings back.
> - **Tap the cloth** (press and release within 320ms, moved less than 6px): **the pins let go, the cloth falls away**, and the next picture drops in on new pins from above (`dropDuration` 900ms, ease-out). Taps on the empty page do nothing. Keys: Right arrow, Space or Enter also drop to the next picture.
> - **Hint:** "Tap" (`hint`), Inter 500, 13px, #b9b9b5 (`hintColor`), 28px from the bottom, centred. `hint=""` hides it.
> - **Demo (`simulate`, off by default):** drops to the next picture by itself every 4200ms until any touch. With the system's reduced-motion setting: no wind, the cloth hangs still until touched.
> - **Callbacks:** `onChange(index)`, `onTap(index)`, `onGrab()`, `onRelease()`.
> - The demo pictures are only examples: pass your own `items`.

## Using your own pictures

```tsx
<ClothCard
  items={[
    { src: "/cloth/one.jpg", alt: "Linen shirt" },
    { src: "/cloth/two.jpg", alt: "Canvas tote" },
  ]}
  onChange={(i) => console.log("showing", i)}
/>
```

- **CORS:** WebGL reads the picture's pixels, so links must allow CORS: your own site (`/public`), a CDN, R2/S3 with CORS on. Links without it go through `imageProxy` (default: Pinterest links go through images.weserv.nl). For other hosts pass your own, for example `imageProxy={(s) => "https://images.weserv.nl/?url=" + encodeURIComponent(s.replace(/^https?:\/\//, ""))}`.
- **Pictures that work best:** portrait (about 3:4), one clear subject, colours that read well with folds over them. 2 to 6 items. Faces sit in the folds, so product shots work better than portraits.
- **Only use pictures you have the rights to.** For photos of people, have their consent for this use.

## Props

| Prop | Default | What it does |
|---|---|---|
| `items` | 2 demo pictures | `{ src, alt? }[]`: the pictures, in order |
| `startIndex` | `0` | Picture shown first |
| `hint` / `hintColor` | `"Tap"` / `#b9b9b5` | Hint at the bottom (`""` hides it) |
| `widthShare` / `narrowWidthShare` | `0.4` / `0.7` | Cloth width as a share of the box (under 700px: narrow value) |
| `heightShare` | `0.58` | Cloth height cap as a share of the box height |
| `aspect` | `0.78` | Cloth width / height |
| `pinInset` | `0.2` | How far the pins sit in from the corners (0 = at the corners) |
| `stiffness` | `0.12` | Bend stiffness (0 = silk, 0.3 = canvas) |
| `gravity` | `1500` | px/s² |
| `wind` / `gusts` | `380` / `900` | Soft wind and slow gusts (0 = still) |
| `mouseWind` | `1` | How much a mouse sweep pushes the cloth |
| `grabRadius` | `38` | px from the cloth a press may be to grab it |
| `weave` / `weaveSize` | `0.22` / `12` | Weave depth (0 = smooth) and px per repeat |
| `sheen` / `roughness` | `0.85` / `0.86` | Fabric sheen and roughness |
| `showPins` / `pinColor` / `pinSize` | `true` / `#141414` / `5` | The pins |
| `dropDuration` | `900` | ms for a new cloth to drop onto its pins |
| `simulate` / `simulateInterval` | `false` / `4200` | Demo: drop the next picture by itself until touched |
| `imageProxy` | Pinterest → weserv | Rewrites picture links before WebGL loads them |
| `backdrop` / `background` | `true` / `#ffffff` | Demo fill; `false` = transparent |
| `height` | `"100vh"` | Box height |
| `fontFamily` / `loadFont` | Inter / `true` | Hint font; loads Inter from Google Fonts |
| `className` / `style` | | On the root |
| `onChange(index)` | | A new picture is showing |
| `onTap(index)` | | The cloth was tapped (index of the one that falls) |
| `onGrab()` / `onRelease()` | | The cloth was grabbed / let go |

Without WebGL (very old browsers) the cloth is not drawn.

## The complete file: `ClothCard.tsx`

```tsx
"use client"
/**
 * ClothCard: a picture printed on a piece of woven cloth, hanging from two
 * pins. It is a real cloth simulation (WebGL, three.js): the cloth sags
 * between the pins, sways in a soft wind, ripples when the mouse sweeps
 * across it and stretches when you grab and drag it. Tap it and the pins let
 * go: the cloth falls away and the next picture drops in on new pins.
 * The fabric has a fine plain weave (a tiled normal map) and a soft sheen
 * that catches the light on the folds.
 *
 * What you get: the cloth in the middle of a box `height` tall (default
 * 100vh) and a small light "Tap" hint at the bottom. The white fill is only
 * the demo backdrop; backdrop={false} = transparent, just the component.
 * Reduced motion (system setting): no wind; the cloth hangs still until touched.
 */
import React, { useEffect, useRef } from "react"
import * as THREE from "three"

export type ClothItem = {
  /** The picture. Must allow CORS (WebGL reads its pixels); other links go through `imageProxy`. */
  src: string
  alt?: string
}

export type ClothCardProps = {
  items?: ClothItem[]
  /** Item shown first. */
  startIndex?: number
  /** Small hint at the bottom ("" hides it). */
  hint?: string
  hintColor?: string
  /** Cloth width as a share of the box width (wide boxes) and of a narrow box (under 700px). */
  widthShare?: number
  narrowWidthShare?: number
  /** Cloth height cap as a share of the box height. */
  heightShare?: number
  /** Cloth shape (width / height). */
  aspect?: number
  /** How far the pins sit in from the corners (0 = at the corners, 0.2 = pulled in 20%, so the top sags). */
  pinInset?: number
  /** How stiff the cloth is against bending (0 = silk, 0.3 = canvas). */
  stiffness?: number
  /** Gravity (px/s²). */
  gravity?: number
  /** Soft wind (0 = none). */
  wind?: number
  /** Extra wind in the slow gusts. */
  gusts?: number
  /** How much a mouse sweep pushes the cloth (0 = not at all). */
  mouseWind?: number
  /** How close (px) to the cloth a press must be to grab it. */
  grabRadius?: number
  /** Fabric: weave depth (0 = smooth), weave size (px per repeat), sheen (0-1), roughness (0-1). */
  weave?: number
  weaveSize?: number
  sheen?: number
  roughness?: number
  /** Pins. */
  showPins?: boolean
  pinColor?: string
  pinSize?: number
  /** Time the new cloth takes to drop onto its pins (ms). */
  dropDuration?: number
  /** Demo: drops the next picture by itself every `simulateInterval` ms until touched. Off by default. */
  simulate?: boolean
  simulateInterval?: number
  /** Rewrites picture links before WebGL loads them (CORS). Default: Pinterest links go through images.weserv.nl. */
  imageProxy?: (src: string) => string
  /** White fill. false = transparent, just the component. */
  backdrop?: boolean
  background?: string
  height?: string | number
  fontFamily?: string
  /** Load Inter from Google Fonts (for the hint). */
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  /** A new picture is showing (index). */
  onChange?: (index: number) => void
  /** The cloth was tapped (index of the picture that falls). */
  onTap?: (index: number) => void
  /** The cloth was grabbed / let go. */
  onGrab?: () => void
  onRelease?: () => void
}

const DEMO: ClothItem[] = [
  { src: "https://i.pinimg.com/1200x/8d/d9/56/8dd956db860e0ce776701cec072eba55.jpg", alt: "Red bottle in warm light" },
  { src: "https://i.pinimg.com/1200x/66/d9/d5/66d9d594cfe0933820fa63d40afa4f7b.jpg", alt: "Hand holding a tube" },
]
const PROXY = (s: string) => (/pinimg\.com/.test(s) ? "https://images.weserv.nl/?url=" + encodeURIComponent(s.replace(/^https?:\/\//, "")) : s)

const NX = 34, NY = 44, DT = 1 / 60
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/** Plain weave normal map: threads go over and under. Seeded, so it is the same every time. */
function makeWeave(): THREE.CanvasTexture {
  const N = 128, T = 8, cell = N / T
  const c = document.createElement("canvas")
  c.width = c.height = N
  const x = c.getContext("2d")!
  const im = x.createImageData(N, N), h = new Float32Array(N * N)
  let seed = 7
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const ci = Math.floor(i / cell), cj = Math.floor(j / cell), u = (i % cell) / cell, v = (j % cell) / cell
    const over = (ci + cj) % 2 === 0
    const along = over ? Math.sin(Math.PI * v) : Math.sin(Math.PI * u)
    h[j * N + i] = over ? Math.sin(Math.PI * u) * (0.55 + 0.45 * along) : Math.sin(Math.PI * v) * (0.55 + 0.45 * along) + (rnd() - 0.5) * 0.06
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = h[j * N + ((i + 1) % N)] - h[j * N + ((i - 1 + N) % N)]
    const dy = h[((j + 1) % N) * N + i] - h[((j - 1 + N) % N) * N + i]
    const nx = -dx * 2.2, ny = -dy * 2.2, nz = 1, l = Math.hypot(nx, ny, nz), k = (j * N + i) * 4
    im.data[k] = (nx / l * 0.5 + 0.5) * 255; im.data[k + 1] = (ny / l * 0.5 + 0.5) * 255; im.data[k + 2] = (nz / l * 0.5 + 0.5) * 255; im.data[k + 3] = 255
  }
  x.putImageData(im, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

type Cloth = {
  P: THREE.Vector3[]; O: THREE.Vector3[]; pin: boolean[]; home: (THREE.Vector3 | null)[]
  C: [number, number, number, number][]; g: THREE.PlaneGeometry; mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial
  normal: THREE.Texture; pins: { s: THREE.Mesh; k: number }[]; t0: number; off: number; falling: boolean; pinScale: number; tex: THREE.Texture
}

export default function ClothCard({
  items = DEMO,
  startIndex = 0,
  hint = "Tap",
  hintColor = "#b9b9b5",
  widthShare = 0.4,
  narrowWidthShare = 0.7,
  heightShare = 0.58,
  aspect = 0.78,
  pinInset = 0.2,
  stiffness = 0.12,
  gravity = 1500,
  wind = 380,
  gusts = 900,
  mouseWind = 1,
  grabRadius = 38,
  weave = 0.22,
  weaveSize = 12,
  sheen = 0.85,
  roughness = 0.86,
  showPins = true,
  pinColor = "#141414",
  pinSize = 5,
  dropDuration = 900,
  simulate = false,
  simulateInterval = 4200,
  imageProxy = PROXY,
  backdrop = true,
  background = "#ffffff",
  height = "100vh",
  fontFamily = "Inter, ui-sans-serif, system-ui, sans-serif",
  loadFont = true,
  className,
  style,
  onChange,
  onTap,
  onGrab,
  onRelease,
}: ClothCardProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const live = useRef<any>({})
  live.current = { widthShare, narrowWidthShare, heightShare, aspect, pinInset, stiffness, gravity, wind, gusts, mouseWind, grabRadius, weave, weaveSize, sheen, roughness, showPins, pinColor, pinSize, dropDuration, simulate, simulateInterval, imageProxy, onChange, onTap, onGrab, onRelease }
  const list = items && items.length ? items : DEMO
  const first = Math.max(0, Math.min(list.length - 1, Math.floor(startIndex) || 0))
  const key = list.map((i) => i.src).join("|")

  useEffect(() => {
    if (!loadFont || !hint || typeof document === "undefined") return
    if (!/Inter/.test(fontFamily) || document.querySelector("link[data-cloth-font]")) return
    const l = document.createElement("link")
    l.rel = "stylesheet"
    l.setAttribute("data-cloth-font", "")
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@500&display=swap"
    document.head.appendChild(l)
  }, [fontFamily, loadFont, hint])

  useEffect(() => {
    const root = rootRef.current, canvas = canvasRef.current
    if (!root || !canvas) return
    let R: THREE.WebGLRenderer
    try { R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }) } catch { return }
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    R.setClearColor(0x000000, 0)
    const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
    const L0 = live.current
    const its: ClothItem[] = list
    const N = its.length
    let dead = false
    const scene = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(30, 1, 1, 20000)
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe9e4dc, 1.05))
    const key1 = new THREE.DirectionalLight(0xfff6ec, 3.0); key1.position.set(-700, 420, 420); scene.add(key1)
    const fill1 = new THREE.DirectionalLight(0xffffff, 0.55); fill1.position.set(500, -200, 300); scene.add(fill1)
    const WEAVE = makeWeave()
    const TL = new THREE.TextureLoader()
    TL.setCrossOrigin("anonymous")
    const texCache: Promise<THREE.Texture | null>[] = its.map((it) => new Promise((res) => {
      const src = L0.imageProxy ? L0.imageProxy(it.src) : it.src
      TL.load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t) }, undefined, () => res(null))
    }))
    const pinGeo = new THREE.CircleGeometry(1, 24)
    const pinMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(L0.pinColor) })
    const tmp = new THREE.Vector3()
    let W = 1, H = 1, Z = 1

    const layout = () => {
      const P = live.current
      const cw = Math.min(W * (W < 700 ? P.narrowWidthShare : P.widthShare), H * P.heightShare * P.aspect), ch = cw / P.aspect
      return { cw, ch, top: H * 0.5 - Math.max(H * 0.1, (H - ch * 1.18) / 2) }
    }
    const makeCloth = (t: THREE.Texture, fromAbove: boolean): Cloth => {
      const P0 = live.current
      const { cw, ch, top } = layout(), dx = cw / (NX - 1), dy = ch / (NY - 1), off = fromAbove ? H * 1.1 : 0
      const P: THREE.Vector3[] = [], O: THREE.Vector3[] = [], pin: boolean[] = [], home: (THREE.Vector3 | null)[] = []
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const x = -cw / 2 + i * dx, y = top - j * dy + off
        P.push(new THREE.Vector3(x, y, 0)); O.push(new THREE.Vector3(x, y, 0))
        const pn = j === 0 && (i === 2 || i === NX - 3)
        pin.push(pn)
        home.push(pn ? new THREE.Vector3(x * (1 - P0.pinInset), top, 0) : null)
      }
      const C: [number, number, number, number][] = []
      const add = (a: number, b: number, s = 1) => C.push([a, b, P[a].distanceTo(P[b]), s])
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i
        if (i < NX - 1) add(k, k + 1)
        if (j < NY - 1) add(k, k + NX)
        if (i < NX - 1 && j < NY - 1) { add(k, k + NX + 1); add(k + 1, k + NX) }
        if (i < NX - 2) add(k, k + 2, P0.stiffness)
        if (j < NY - 2) add(k, k + 2 * NX, P0.stiffness)
      }
      const g = new THREE.PlaneGeometry(cw, ch, NX - 1, NY - 1), uv = g.attributes.uv
      const img = t.image as { width: number; height: number }
      const ar = img.width / img.height
      let su = 1, sv = 1
      if (ar > P0.aspect) su = P0.aspect / ar; else sv = ar / P0.aspect
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) - 0.5) * su + 0.5, (uv.getY(k) - 0.5) * sv + 0.5)
      const normal = WEAVE.clone()
      normal.needsUpdate = true
      normal.repeat.set(cw / Math.max(2, P0.weaveSize), ch / Math.max(2, P0.weaveSize))
      const mat = new THREE.MeshPhysicalMaterial({
        map: t, roughness: P0.roughness, metalness: 0, sheen: P0.sheen, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xffffff),
        normalMap: normal, normalScale: new THREE.Vector2(P0.weave, P0.weave), side: THREE.DoubleSide,
      })
      const mesh = new THREE.Mesh(g, mat)
      mesh.frustumCulled = false
      scene.add(mesh)
      const pins = pin.map((p, k) => (p ? k : -1)).filter((k) => k >= 0).map((k) => { const s = new THREE.Mesh(pinGeo, pinMat); s.visible = P0.showPins; scene.add(s); return { s, k } })
      if (!fromAbove) for (const { k } of pins) { P[k].copy(home[k]!); O[k].copy(home[k]!) }
      return { P, O, pin, home, C, g, mesh, mat, normal, pins, t0: performance.now(), off, falling: false, pinScale: 1, tex: t }
    }
    const dispose = (c: Cloth) => { scene.remove(c.mesh); c.g.dispose(); c.normal.dispose(); c.mat.dispose(); for (const { s } of c.pins) scene.remove(s) }

    let cloths: Cloth[] = [], cur: Cloth | null = null, idx = first, t = 0, gust = 0
    let grab = -1, gz = 0, down: { x: number; y: number; t: number } | null = null, px = 0, py = 0, lx = 0, ly = 0
    const proj = (p: THREE.Vector3): [number, number] => { const f = Z / (Z - p.z); return [W / 2 + p.x * f, H / 2 - p.y * f] }
    const unproj = (sx: number, sy: number, z: number) => { const f = (Z - z) / Z; return new THREE.Vector3((sx - W / 2) * f, (H / 2 - sy) * f, z) }
    const nearest = (sx: number, sy: number) => {
      if (!cur || cur.falling) return -1
      let best = -1, bd = 1e9
      for (let k = 0; k < cur.P.length; k++) { const [x, y] = proj(cur.P[k]); const d = (x - sx) ** 2 + (y - sy) ** 2; if (d < bd) { bd = d; best = k } }
      const r = live.current.grabRadius
      return bd < r * r ? best : -1
    }

    const step = (c: Cloth, now: number) => {
      const P = live.current
      const drop = c.off > 0 ? easeOut(Math.min(1, (now - c.t0) / Math.max(100, P.dropDuration))) : 1
      const windA = still ? 0 : P.wind, gustA = still ? 0 : P.gusts, g = -P.gravity
      for (let k = 0; k < c.P.length; k++) {
        if (c.pin[k]) { const h = c.home[k]!; c.P[k].set(h.x, h.y + c.off * (1 - drop), h.z); c.O[k].copy(c.P[k]); continue }
        if (c === cur && k === grab) { c.P[k].lerp(unproj(px, py, gz), 0.6); c.O[k].copy(c.P[k]); continue }
        const p = c.P[k], o = c.O[k], j = Math.floor(k / NX), i = k % NX
        const amb = windA === 0 && gustA === 0 ? 0 : (Math.sin(t * 1.5 + i * 0.31 + j * 0.17) * 0.5 + 0.55) * (windA + gust * gustA) * (0.25 + j / NY) + Math.sin(t * 2.7 + i * 0.5) * windA * 0.32
        const wx = windA === 0 ? 0 : Math.sin(t * 0.8 + j * 0.15) * windA * 0.37 * (j / NY)
        tmp.copy(p).sub(o).multiplyScalar(c.falling ? 0.995 : 0.985)
        o.copy(p)
        p.x += tmp.x + wx * DT * DT; p.y += tmp.y + g * DT * DT; p.z += tmp.z + (c.falling ? 0 : amb) * DT * DT
      }
      for (let it = 0; it < 16; it++) for (const [a, b, r, s] of c.C) {
        const pa = c.P[a], pb = c.P[b]
        tmp.copy(pb).sub(pa)
        const d = tmp.length()
        if (!d) continue
        tmp.multiplyScalar(((d - r) / d) * 0.5 * s)
        const la = c.pin[a] || (c === cur && a === grab), lb = c.pin[b] || (c === cur && b === grab)
        if (la && lb) continue
        if (la) pb.sub(tmp.multiplyScalar(2)); else if (lb) pa.add(tmp.multiplyScalar(2)); else { pa.add(tmp); pb.sub(tmp) }
      }
    }
    const draw = (c: Cloth) => {
      const P = live.current
      const pos = c.g.attributes.position
      for (let k = 0; k < c.P.length; k++) pos.setXYZ(k, c.P[k].x, c.P[k].y, c.P[k].z)
      pos.needsUpdate = true
      c.g.computeVertexNormals()
      c.mat.normalScale.set(P.weave, P.weave); c.mat.sheen = P.sheen; c.mat.roughness = P.roughness
      if (c.falling) c.pinScale = Math.max(0, c.pinScale - 0.12)
      pinMat.color.set(P.pinColor)
      for (const { s, k } of c.pins) {
        const q = c.falling ? c.home[k]! : c.P[k]
        s.position.set(q.x, q.y + 2, q.z + 2)
        s.scale.setScalar(Math.max(0.001, c.pinScale * P.pinSize))
        s.visible = P.showPins
      }
    }

    const next = async () => {
      if (!cur || cur.falling || cloths.length > 1) return
      const old = cur
      live.current.onTap?.(idx)
      old.falling = true
      for (let k = 0; k < old.pin.length; k++) old.pin[k] = false
      for (let k = 0; k < old.P.length; k++) { const j = Math.floor(k / NX); old.O[k].y -= 2; old.O[k].z -= (j / NY) * 6 }
      idx = (idx + 1) % N
      const tx = await texCache[idx]
      if (!tx || dead) return
      setTimeout(() => { if (dead) return; cur = makeCloth(tx, true); cloths.push(cur); live.current.onChange?.(idx) }, 300)
    }

    let sim = !!L0.simulate && !still, simT: any = 0
    const stopSim = () => { sim = false; clearTimeout(simT) }
    const local = (e: PointerEvent) => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    const onDown = (e: PointerEvent) => {
      stopSim()
      ;[px, py] = local(e)
      down = { x: px, y: py, t: performance.now() }
      const k = nearest(px, py)
      if (k >= 0 && cur) { grab = k; gz = cur.P[k].z; root.style.cursor = "grabbing"; try { root.setPointerCapture(e.pointerId) } catch {} ; live.current.onGrab?.() }
    }
    const onMove = (e: PointerEvent) => {
      lx = px; ly = py
      ;[px, py] = local(e)
      const P = live.current
      if (grab >= 0 || !cur || cur.falling || !P.mouseWind) return
      const vx = px - lx, vy = py - ly, sp = Math.min(60, Math.hypot(vx, vy))
      if (sp <= 0.5) return
      for (let k = 0; k < cur.P.length; k++) {
        if (cur.pin[k]) continue
        const [x, y] = proj(cur.P[k]), d2 = (x - px) ** 2 + (y - py) ** 2
        if (d2 < 140 * 140) { const f = (1 - Math.sqrt(d2) / 140) * P.mouseWind; const p = cur.P[k]; p.z -= sp * 0.55 * f; p.x += vx * 0.18 * f; p.y -= vy * 0.12 * f }
      }
    }
    const onUp = () => {
      if (!down) return
      const moved = Math.hypot(px - down.x, py - down.y), quick = performance.now() - down.t < 320, was = grab >= 0
      grab = -1
      root.style.cursor = "grab"
      if (was) live.current.onRelease?.()
      if (moved < 6 && quick && was) next()
      down = null
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") { e.preventDefault(); stopSim(); next() } }
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointercancel", onUp)
    root.addEventListener("keydown", onKey)
    root.addEventListener("wheel", stopSim, { passive: true })

    const size = () => {
      W = root.clientWidth; H = root.clientHeight
      if (!W || !H) return
      R.setSize(W, H, false)
      cam.aspect = W / H
      Z = H / 2 / Math.tan((15 * Math.PI) / 180)
      cam.position.set(0, 0, Z); cam.lookAt(0, 0, 0); cam.far = Z * 4
      cam.updateProjectionMatrix()
    }
    let rt: any = 0
    const ro = new ResizeObserver(() => {
      const w = W, h = H
      size()
      if (cur && (Math.abs(w - W) > 2 || Math.abs(h - H) > 2)) {
        clearTimeout(rt)
        rt = setTimeout(() => {
          if (dead || !cur || !W || !H) return
          const tx = cur.tex
          cloths.forEach(dispose)
          cur = makeCloth(tx, false); cloths = [cur]; grab = -1
          for (let n = 0; n < (still ? 900 : 120); n++) { t += DT; step(cur, performance.now()) }
        }, 90)
      }
    })
    ro.observe(root)
    size()

    let raf = 0
    const loop = () => {
      const now = performance.now()
      t += DT
      gust += ((Math.sin(t * 0.37) > 0.6 ? 1 : 0) - gust) * 0.02
      for (const c of cloths) step(c, now)
      cloths = cloths.filter((c) => { if (c.falling && c.P.every((p) => p.y < -H * 0.75)) { dispose(c); return false } return true })
      for (const c of cloths) draw(c)
      R.render(scene, cam)
      raf = requestAnimationFrame(loop)
    }
    texCache[first].then((tx) => {
      if (dead || !tx) return
      cur = makeCloth(tx, false); cloths = [cur]
      for (let n = 0; n < (still ? 900 : 240); n++) { t += DT; step(cur, performance.now()) }
      live.current.onChange?.(first)
      raf = requestAnimationFrame(loop)
      if (sim && N > 1) {
        const tick = () => { if (!sim || dead) return; next(); simT = setTimeout(tick, Math.max(1500, live.current.simulateInterval)) }
        simT = setTimeout(tick, Math.max(1500, live.current.simulateInterval))
      }
    })

    return () => {
      dead = true
      clearTimeout(simT); clearTimeout(rt)
      cancelAnimationFrame(raf)
      ro.disconnect()
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerup", onUp)
      root.removeEventListener("pointercancel", onUp)
      root.removeEventListener("keydown", onKey)
      root.removeEventListener("wheel", stopSim)
      cloths.forEach(dispose)
      texCache.forEach((p) => p.then((t) => t && t.dispose()))
      WEAVE.dispose(); pinGeo.dispose(); pinMat.dispose()
      R.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, first])

  const h = typeof height === "number" ? `${height}px` : height
  return (
    <div
      ref={rootRef}
      className={className}
      tabIndex={0}
      role="img"
      aria-label={`${list[first]?.alt || "Picture"} printed on a hanging cloth. Drag it; tap or press Enter for the next picture.`}
      style={{
        position: "relative", width: "100%", height: h, overflow: "hidden", touchAction: "none", cursor: "grab", outline: "none",
        background: backdrop ? background : "transparent", fontFamily, ...style,
      }}
    >
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      {hint ? (
        <div style={{ position: "absolute", left: "50%", bottom: 28, transform: "translateX(-50%)", fontWeight: 500, fontSize: 13, lineHeight: "18px", color: hintColor, letterSpacing: "-0.005em", pointerEvents: "none", whiteSpace: "nowrap" }}>{hint}</div>
      ) : null}
    </div>
  )
}

```
