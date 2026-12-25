# Prompt: "PortalCard", a card that is a window into a 3D world you can fly into

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `PortalCard.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** one card with a 3D world behind its glass. The white field around it (one screen tall, `height`, default `100vh`) is **only the demo backdrop**; `backdrop={false}` = transparent, just the component (it then fills its parent, min 420px tall). One package: `three`. No images: the whole world is drawn in code.
> - **Card:** portrait, 1.66 × 2.58 world units (about 75% of the screen height; on narrow screens the view widens so the card always fits), corner radius 0.15. A **thin soft frame** (0.042 wide, `frameColor` `#ececf0`, rounded bevel, matte, lit softly from the top left). No shadow.
> - **The world behind the glass** (real depth, not a picture): a sky gradient (orange at the horizon → hot magenta → purple → near black far up), a big white sun with a warm additive glow, 420 faint stars, and **five layers of soft hills** at depths 10, 7.5, 5.2, 2.6 and 1 behind the glass: cream peaks around the sun, a salmon ridge, a pink hill with a small tree, two big purple peaks left and right, and a dark band in front. Each hill has a gradient body and a feathered, misty top edge (no hard line). Each layer is scaled so it fills the window from the front, so when the card turns **the near hills slide past the far ones**.
> - **Text on the glass:** `title` "Dusk" bottom left (Inter 700, large, white `textColor`), `label` "portal" top right (Inter 500, small). They sit on the glass, not in the world.
> - **Mouse:** the card turns toward the pointer, up to 0.42 rad left-right (`turnX`) and 0.3 up-down (`turnY`), following smoothly.
> - **Click the card = fly in** (1700ms, `duration`, ease in-out cubic): the card squares up and the camera flies through the glass. Past the glass the frame and text disappear and the world fills the whole component. Inside, the mouse **looks around** (0.32 / 0.18 rad, `lookX` / `lookY`). Click again or press Esc = fly back out. Enter / Space work when the card has focus.
> - **Demo (`simulate`, on by default):** the card sways by itself until the pointer moves. Reduced motion turns off the sway and makes the fly-in instant.
> - The title, label and colours are demo content: pass your own (`palette` changes the sky, sun, glow, stars, hills and tree).

## How it works
- three.js `WebGLRenderer` with a **stencil buffer**. An invisible mask in the shape of the glass writes stencil 1; everything in the world draws only where the stencil is 1, so it only shows through the card. The world is a child of the card, so it turns with it.
- When the camera passes the glass (z < 0.02) every world material switches to "always draw", and the frame, mask and text hide: you are now inside.
- A layer at depth `z` behind the glass is scaled by `(6 - z) / 6` (the camera starts at z 6) so every hill fills the same part of the window from the front.

## Props
| prop | default | what |
|---|---|---|
| title / label | 'Dusk' / 'portal' | big text bottom left, small text top right |
| palette | dusk | `{ sky, sun, glow, stars, hills (5 layers, far to near), tree }`; sky / hills are `[height, colour]` stops |
| frameColor / background / textColor | '#ececf0' / '#ffffff' / '#ffffff' | the frame, the page, the text on the glass |
| open / defaultOpen | — / false | controlled or starting state (true = inside) |
| clickToEnter | true | click flies in and out |
| turnX / turnY | 0.42 / 0.3 | how far the card turns with the mouse (rad) |
| duration | 1700 | fly in / out (ms) |
| lookX / lookY | 0.32 / 0.18 | how far you look around inside (rad) |
| showStars / showTree | true / true | the stars and the tree |
| simulate | true | the demo sway; stops when the pointer moves |
| backdrop / height | true / '100vh' | the white demo field (`false`: just the component) and its height |
| fontFamily / loadFont | 'Inter' / true | loaded from Google Fonts |
| className / style | — | on the root |
| onToggle | — | `(open)` when a click or Esc asks to go in or out (use it with `open` to control it) |
| onEnter / onExit | — | when the camera has fully arrived inside / back outside |

## Install
```
npm i three
```

## The complete file: `PortalCard.tsx`
```tsx
"use client"
/**
 * PortalCard: a card that is a window into a 3D world. Behind the glass sits
 * a dusk landscape (sky, sun, stars, five layers of hills and a tree) at real
 * depth, so when the card turns with the mouse the near hills slide past the
 * far ones. Click the card and the camera flies through the glass into the
 * world, full screen; move the mouse to look around. Click again (or Esc) to
 * fly back out.
 *
 * Plain three.js, no other packages, no images: the whole world is drawn in
 * code. The window is a stencil mask, so the world only shows through the
 * card until the camera passes the glass.
 *
 * What you get: the card and its world. The white field around it is only the
 * demo backdrop; backdrop={false} = transparent, just the component.
 */
import React, { useEffect, useRef } from "react"
import * as THREE from "three"

type Stop = [number, string]

export type PortalPalette = {
  /** Sky, bottom to top: [height, colour]. Height is in world units (0 = horizon). */
  sky?: Stop[]
  sun?: string
  /** The glow around the sun, from the centre out. */
  glow?: string[]
  stars?: string
  /** Five hill layers, far to near; each is [height in window halves, colour] from bottom to top. */
  hills?: Stop[][]
  tree?: string
}

export type PortalCardProps = {
  /** Big title on the card, bottom left. */
  title?: string
  /** Small label, top right. */
  label?: string
  palette?: PortalPalette
  /** The card's frame and the page around it. */
  frameColor?: string
  background?: string
  textColor?: string
  /** Controlled: true = inside the world. Leave out to let a click toggle it. */
  open?: boolean
  defaultOpen?: boolean
  /** Click the card to fly in and out. */
  clickToEnter?: boolean
  /** How far the card turns with the mouse (radians, left-right / up-down). */
  turnX?: number
  turnY?: number
  /** Fly in / out length (ms). */
  duration?: number
  /** How far you can look around inside (radians, left-right / up-down). */
  lookX?: number
  lookY?: number
  showStars?: boolean
  showTree?: boolean
  /** Demo: the card sways by itself until the pointer moves over it. */
  simulate?: boolean
  backdrop?: boolean
  /** Height of the field when backdrop is on. */
  height?: number | string
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  onEnter?: () => void
  onExit?: () => void
  onToggle?: (open: boolean) => void
}

const PAL: Required<PortalPalette> = {
  sky: [[-4, "#ff8a1e"], [-0.6, "#ff5b2e"], [2.6, "#ff1fe0"], [7, "#e010f0"], [12, "#4a0a6a"], [20, "#0a0212"]],
  sun: "#ffffff",
  glow: ["rgba(255,170,60,.85)", "rgba(255,150,40,.6)", "rgba(255,100,60,.28)", "rgba(255,50,150,.08)", "rgba(255,40,200,0)"],
  stars: "#ffffff",
  hills: [
    [[-1.4, "#ff86c0"], [-0.5, "#ffb2a6"], [-0.1, "#fff0d8"]],
    [[-1.4, "#ff5fc8"], [-0.6, "#ff86b4"], [-0.3, "#ffa0a8"]],
    [[-1.4, "#d24ee0"], [-0.75, "#f070d8"], [-0.45, "#ff8fd0"]],
    [[-1.3, "#6a12b8"], [-0.75, "#8a2fd0"], [-0.4, "#b257e8"]],
    [[-1.3, "#4a0a96"], [-0.95, "#6a18b8"]],
  ],
  tree: "#c75be0",
}

const CSS = `
.ptc-root{box-sizing:border-box;position:relative;width:100%;overflow:hidden;line-height:1.2;outline:none;-webkit-tap-highlight-color:transparent}
.ptc-root.is-backdrop{height:var(--ptc-h);background:var(--ptc-bg)}
.ptc-root:not(.is-backdrop){height:100%;min-height:420px}
.ptc-root canvas{display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.ptc-root.is-click canvas{cursor:pointer}
.ptc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`

// fixed seed so the stars sit in the same place on every load
function rnd(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default function PortalCard({
  title = "Dusk",
  label = "portal",
  palette,
  frameColor = "#ececf0",
  background = "#ffffff",
  textColor = "#ffffff",
  open,
  defaultOpen = false,
  clickToEnter = true,
  turnX = 0.42,
  turnY = 0.3,
  duration = 1700,
  lookX = 0.32,
  lookY = 0.18,
  showStars = true,
  showTree = true,
  simulate = true,
  backdrop = true,
  height = "100vh",
  fontFamily = "Inter",
  loadFont = true,
  className,
  style,
  onEnter,
  onExit,
  onToggle,
}: PortalCardProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const target = useRef(open ?? defaultOpen ? 1 : 0)
  const live = useRef({ open, clickToEnter, turnX, turnY, duration, lookX, lookY, simulate, onEnter, onExit, onToggle })
  live.current = { open, clickToEnter, turnX, turnY, duration, lookX, lookY, simulate, onEnter, onExit, onToggle }

  // controlled
  useEffect(() => {
    if (open !== undefined) target.current = open ? 1 : 0
  }, [open])

  useEffect(() => {
    if (!loadFont || typeof document === "undefined") return
    const fam = fontFamily.split(",")[0].replace(/['"]/g, "").trim()
    if (fam !== "Inter") return
    const id = "ptc-font-inter"
    if (document.getElementById(id)) return
    const l = document.createElement("link")
    l.id = id
    l.rel = "stylesheet"
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@500;700&display=swap"
    document.head.appendChild(l)
  }, [fontFamily, loadFont])

  const P = {
    sky: palette?.sky ?? PAL.sky,
    sun: palette?.sun ?? PAL.sun,
    glow: palette?.glow ?? PAL.glow,
    stars: palette?.stars ?? PAL.stars,
    hills: palette?.hills ?? PAL.hills,
    tree: palette?.tree ?? PAL.tree,
  }
  const sceneKey = JSON.stringify([P, frameColor, background, backdrop, textColor, title, label, fontFamily, showStars, showTree])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches

    let R: THREE.WebGLRenderer
    try {
      R = new THREE.WebGLRenderer({ antialias: true, stencil: true, alpha: !backdrop })
    } catch {
      return
    }
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    if (backdrop) R.setClearColor(new THREE.Color(background), 1)
    else R.setClearColor(0x000000, 0)
    root.appendChild(R.domElement)

    const scene = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(32, 1, 0.01, 100)
    cam.position.set(0, 0, 6)
    const disposables: { dispose: () => void }[] = []
    const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x)

    // ---- card ----
    const CW = 1.66, CH = 2.58, CR = 0.15, BW = 0.042
    const rr = (w: number, h: number, r: number) => {
      const s = new THREE.Shape(), x = -w / 2, y = -h / 2
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
      return s
    }
    const card = new THREE.Group()
    scene.add(card)
    const inner = rr(CW - BW * 2, CH - BW * 2, CR - BW * 0.8)
    const mask = new THREE.Mesh(
      keep(new THREE.ShapeGeometry(inner, 24)),
      keep(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp })),
    )
    mask.renderOrder = -10
    card.add(mask)
    const ring = rr(CW, CH, CR)
    ring.holes.push(inner)
    const frame = new THREE.Mesh(
      keep(new THREE.ExtrudeGeometry(ring, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.016, bevelSegments: 8, curveSegments: 32 })),
      keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(frameColor), roughness: 0.85, metalness: 0 })),
    )
    frame.position.z = -0.012
    card.add(frame)
    scene.add(new THREE.AmbientLight(0xffffff, 1.6))
    const dl = new THREE.DirectionalLight(0xffffff, 2.2)
    dl.position.set(-2, 3, 5)
    scene.add(dl)

    // ---- the world behind the glass (lives in the card, so it turns with it) ----
    const world = new THREE.Group()
    card.add(world)
    const inMats: THREE.Material[] = []
    const stencil = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc }
    const reg = <T extends THREE.Material>(m: T) => (inMats.push(m), keep(m))
    const C = (h: string) => new THREE.Color(h)
    const colAt = (stops: Stop[], y: number) => {
      let k = 0
      while (k < stops.length - 2 && y > stops[k + 1][0]) k++
      const [y0, c0] = stops[k], [y1, c1] = stops[Math.min(k + 1, stops.length - 1)]
      const t = y1 === y0 ? 0 : Math.min(1, Math.max(0, (y - y0) / (y1 - y0)))
      return C(c0).lerp(C(c1), t * t * (3 - 2 * t))
    }
    // window half-size; a layer at depth z must be (6-z)/6 times bigger to fill the same part of the window
    const HW = (CW - BW * 2) / 2, HH = (CH - BW * 2) / 2, F = (z: number) => (6 - z) / 6

    // sky
    {
      const g = keep(new THREE.PlaneGeometry(80, 60, 1, 120))
      const p = g.attributes.position, c = new Float32Array(p.count * 3)
      for (let i = 0; i < p.count; i++) { const col = colAt(P.sky, p.getY(i)); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b }
      g.setAttribute("color", new THREE.BufferAttribute(c, 3))
      const sky = new THREE.Mesh(g, reg(new THREE.MeshBasicMaterial({ vertexColors: true, ...stencil })))
      sky.position.set(0, 0, -18)
      world.add(sky)
    }
    // sun + glow
    const SZ = -12, sunY = -0.05 * HH * F(SZ)
    const sun = new THREE.Mesh(keep(new THREE.CircleGeometry(0.36 * F(SZ) * HH * 0.75, 96)), reg(new THREE.MeshBasicMaterial({ color: C(P.sun), ...stencil })))
    sun.position.set(0.12 * HW * F(SZ), sunY, SZ)
    world.add(sun)
    {
      const gc = document.createElement("canvas")
      gc.width = gc.height = 512
      const x = gc.getContext("2d")
      if (x) {
        const g = x.createRadialGradient(256, 256, 0, 256, 256, 256)
        P.glow.forEach((c, i) => g.addColorStop(P.glow.length > 1 ? i / (P.glow.length - 1) : 0, c))
        x.fillStyle = g
        x.fillRect(0, 0, 512, 512)
      }
      const glow = new THREE.Mesh(
        keep(new THREE.PlaneGeometry(10, 10)),
        reg(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(gc)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...stencil })),
      )
      glow.position.set(sun.position.x, sunY, SZ + 0.05)
      world.add(glow)
    }
    // stars
    if (showStars) {
      const r = rnd(7), n = 420, p = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * 44; p[i * 3 + 1] = -1 + r() * 26; p[i * 3 + 2] = -17.5 }
      const g = keep(new THREE.BufferGeometry())
      g.setAttribute("position", new THREE.BufferAttribute(p, 3))
      world.add(new THREE.Points(g, reg(new THREE.PointsMaterial({ color: C(P.stars), size: 0.045, transparent: true, opacity: 0.8, depthWrite: false, ...stencil }))))
    }
    // soft hills: gradient body + a feathered top edge (misty, no hard line)
    const RV = "attribute vec4 col;varying vec4 vc;void main(){vc=col;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    const RF = "varying vec4 vc;void main(){gl_FragColor=vc;}"
    let ro = 0
    const ridge = (z: number, top: (u: number) => number, stops: Stop[], feather: number) => {
      const f = F(z), N = 220, pos: number[] = [], col: number[] = [], idx: number[] = []
      for (let i = 0; i <= N; i++) {
        const u = -3 + (6 * i) / N, x = u * HW * f, ty = top(u) * HH * f, fe = feather * f
        for (const [y, a] of [[-HH * f * 2.2, 1], [ty - fe, 1], [ty + fe * 0.35, 0]]) {
          pos.push(x, y, 0)
          const c = colAt(stops, y / (HH * f))
          col.push(c.r, c.g, c.b, a)
        }
      }
      for (let i = 0; i < N; i++) for (let r = 0; r < 2; r++) { const a = i * 3 + r, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1) }
      const g = keep(new THREE.BufferGeometry())
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute("col", new THREE.Float32BufferAttribute(col, 4))
      g.setIndex(idx)
      const me = new THREE.Mesh(g, reg(new THREE.ShaderMaterial({ vertexShader: RV, fragmentShader: RF, transparent: true, depthWrite: false, ...stencil })))
      me.position.z = z
      me.renderOrder = ++ro
      world.add(me)
    }
    const bump = (u: number, c: number, h: number, w: number) => h * Math.exp(-(((u - c) / w) ** 2))
    const H = P.hills
    // far: cream peaks around the sun
    if (H[0]) ridge(-10, (u) => -0.4 + bump(u, -0.55, 0.4, 0.3) + bump(u, -0.15, 0.14, 0.2) + bump(u, 0.42, 0.26, 0.24) + bump(u, 1.0, 0.2, 0.35) + bump(u, -1.3, 0.25, 0.4), H[0], 0.035)
    // salmon ridge
    if (H[1]) ridge(-7.5, (u) => -0.5 + bump(u, 0.1, 0.08, 0.5) + bump(u, 0.95, 0.12, 0.35) + bump(u, -1.1, 0.1, 0.4) + Math.sin(u * 3.1) * 0.015, H[1], 0.045)
    // pink hill with the tree
    if (H[2]) ridge(-5.2, (u) => -0.6 + bump(u, -0.25, 0.13, 0.55) + bump(u, 1.1, 0.08, 0.4), H[2], 0.045)
    // big near peaks left and right
    if (H[3]) ridge(-2.6, (u) => -1.05 + bump(u, -0.55, 0.66, 0.46) + bump(u, 0.68, 0.6, 0.42) + bump(u, -1.6, 0.4, 0.4) + bump(u, 1.7, 0.45, 0.4), H[3], 0.03)
    // nearest dark band
    if (H[4]) ridge(-1.0, (u) => -1.02 + bump(u, 0.05, 0.06, 0.6), H[4], 0.06)
    // tree on the pink hill
    if (showTree) {
      const t = new THREE.Group()
      const tm = reg(new THREE.MeshBasicMaterial({ color: C(P.tree), transparent: true, opacity: 0.9, depthWrite: false, ...stencil }))
      const trunk = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.06, 0.5)), tm)
      trunk.position.y = 0.25
      t.add(trunk)
      for (const [x, y, r] of [[0, 0.66, 0.27], [-0.22, 0.56, 0.2], [0.24, 0.58, 0.21], [-0.06, 0.84, 0.2], [0.15, 0.8, 0.19]]) {
        const c = new THREE.Mesh(keep(new THREE.CircleGeometry(r, 32)), tm)
        c.position.set(x, y, 0.001)
        t.add(c)
      }
      const f = F(-5.25)
      t.scale.setScalar(0.42 * f * 0.6)
      t.position.set(-0.28 * HW * f, -0.47 * HH * f, -5.25)
      t.renderOrder = ++ro
      t.children.forEach((c) => (c.renderOrder = ro))
      world.add(t)
    }
    // labels on the glass
    const lc = document.createElement("canvas")
    lc.width = 712
    lc.height = 1140
    const lt = keep(new THREE.CanvasTexture(lc))
    lt.colorSpace = THREE.SRGBColorSpace
    const lab = new THREE.Mesh(keep(new THREE.PlaneGeometry(CW - BW * 2, CH - BW * 2)), keep(new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, ...stencil })))
    lab.position.z = 0.002
    lab.renderOrder = 5
    card.add(lab)
    const fam = fontFamily.includes(",") ? fontFamily : `"${fontFamily}", system-ui, sans-serif`
    const draw = () => {
      const x = lc.getContext("2d")
      if (!x) return
      x.clearRect(0, 0, 712, 1140)
      x.fillStyle = textColor
      x.textAlign = "left"
      x.font = `700 120px ${fam}`
      x.fillText(title, 46, 1068, 620)
      x.font = `500 34px ${fam}`
      x.textAlign = "right"
      x.fillText(label, 660, 70)
      lt.needsUpdate = true
    }
    draw()
    let alive = true
    if (document.fonts?.load) {
      const f0 = fontFamily.split(",")[0].replace(/['"]/g, "").trim()
      Promise.all([document.fonts.load(`700 120px "${f0}"`), document.fonts.load(`500 34px "${f0}"`)])
        .catch(() => {})
        .finally(() => alive && draw())
    }

    // ---- size: keep the card inside narrow screens ----
    const size = () => {
      const w = root.clientWidth || 1, h = root.clientHeight || 1, a = w / h
      R.setSize(w, h, false)
      cam.aspect = a
      const t = Math.max(Math.tan((16 * Math.PI) / 180), CW / 0.8 / (12 * a))
      cam.fov = (Math.atan(t) * 360) / Math.PI
      cam.updateProjectionMatrix()
    }
    size()
    const ro2 = new ResizeObserver(size)
    ro2.observe(root)

    // ---- interaction ----
    let gx = 0, gy = 0, touched = false, t0 = 0, inside = target.current, wasIn = inside > 0.5
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      gx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
      gy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
      touched = true
    }
    const set = (v: boolean) => {
      const L = live.current
      L.onToggle?.(v)
      if (L.open === undefined) target.current = v ? 1 : 0
    }
    const onClick = () => {
      touched = true
      if (!live.current.clickToEnter) return
      set(target.current < 0.5)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && target.current > 0.5) set(false)
      if ((e.key === "Enter" || e.key === " ") && document.activeElement === root) {
        e.preventDefault()
        onClick()
      }
    }
    window.addEventListener("pointermove", onMove)
    R.domElement.addEventListener("click", onClick)
    window.addEventListener("keydown", onKey)

    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
    let tx = 0, ty = 0, last = performance.now(), through = false, raf = 0
    const setThrough = (v: boolean) => {
      if (v === through) return
      through = v
      inMats.forEach((m) => {
        m.stencilFunc = v ? THREE.AlwaysStencilFunc : THREE.EqualStencilFunc
      })
      frame.visible = lab.visible = mask.visible = !v
    }
    const loop = (now: number) => {
      const L = live.current
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t0 += dt
      let ax = gx, ay = gy
      if (!touched && L.simulate && !reduce) { ax = Math.sin(t0 * 0.8) * 0.85; ay = Math.sin(t0 * 0.55) * 0.45 }
      else if (!touched) { ax = 0; ay = 0 }
      const k = 1 - Math.pow(0.02, dt)
      tx += (ax - tx) * k
      ty += (ay - ty) * k
      const sp = reduce ? 1 : dt / Math.max(0.05, L.duration / 1000)
      const tg = target.current
      inside = tg > inside ? Math.min(tg, inside + sp) : Math.max(tg, inside - sp)
      const isIn = inside > 0.999, isOut = inside < 0.001
      if (isIn && !wasIn) { wasIn = true; L.onEnter?.() }
      if (isOut && wasIn) { wasIn = false; L.onExit?.() }
      const e = ease(inside)
      // outside the card turns; going in it squares up and the camera flies through the glass
      const turn = 1 - Math.min(1, e * 2.2)
      card.rotation.y = tx * L.turnX * turn
      card.rotation.x = ty * L.turnY * turn
      cam.position.z = 6 + (-0.55 - 6) * e
      setThrough(cam.position.z < 0.02)
      // inside: look around with the mouse
      const look = Math.max(0, (e - 0.7) / 0.3)
      cam.rotation.y = -tx * L.lookX * look
      cam.rotation.x = -ty * L.lookY * look
      R.render(scene, cam)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro2.disconnect()
      window.removeEventListener("pointermove", onMove)
      R.domElement.removeEventListener("click", onClick)
      window.removeEventListener("keydown", onKey)
      disposables.forEach((d) => d.dispose())
      R.dispose()
      R.domElement.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey])

  const vars = {
    "--ptc-h": typeof height === "number" ? `${height}px` : height,
    "--ptc-bg": background,
  } as React.CSSProperties

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="button"
      aria-label={`${title}: click to enter`}
      className={`ptc-root${backdrop ? " is-backdrop" : ""}${clickToEnter ? " is-click" : ""}${className ? " " + className : ""}`}
      style={{ ...vars, ...style }}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="ptc-sr">{title}</span>
    </div>
  )
}

```
