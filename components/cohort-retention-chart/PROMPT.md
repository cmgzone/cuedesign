# Prompt: "CohortRetention", a cohort retention chart: retention curve above a triangle grid, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `CohortRetention.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **For the agent:** in a real app render `<CohortRetention backdrop={false} theme="auto" data={[{ label: "Jan", name: "January", size: 1240, kept: [672, 557, 477] }, …]} onSelect={ids => …} />`. `kept[k]` = people still here after k+1 months. Pass `"light"` or `"dark"` to match your site's own switch.

> **What the user gets:** the chart card only. The light grey (`#f3f3f1`) / near-black (`#111110`) page round it and the Light / Dark switch are only the demo backdrop; `backdrop={false}` = just the card, as tall as its content (or `height`). The numbers in the demo are made up.
> - **When to use it:** SaaS and app dashboards, investor updates, growth reports, any "are people staying?" view.
> - **Card:** white (`#fff` / dark `#191918`), radius 18, padding 28, max width 920, no shadow, no border. Inter: 400 for the 28px heading, 500 for labels.
> - **Grid:** one row per signup month (name, people), one column per month since joining. Cells radius 6, 2px gaps, colour from a 5-step blue ramp (light `#e6f0fc → #1c5cab`, dark `#1b2a3d → #9cc6f8`), text white or near-black by contrast. Percent or People switch.
> - **Curve:** above the grid, in the same columns: every cohort as a thin grey line, the average as a 2px ink line named "Average".
> - **Heading reads the chart in words** and changes with the pointer: rest = the main story ("Newer signups stay longer"); hover a cell = that cohort lights up in blue against the average ("42% of April signups stayed"); hover a column = everyone at that age; click two months = blue vs orange compare ("August kept 14 points more"). Others fade to 45%.
> - **Keys:** arrows move through the grid, Enter picks a month, Esc clears.
> - **Fits its height:** rows (15–30px) and curve (64–190px) share the space the card has, so it never needs a page scroll; under 640px tall it tightens, under 640px wide it hides the People column and shortens "Month" to "Mo".
> - **Demo tour** (on with the backdrop): while nobody touches it, it hovers January, then June, then a column, then compares January and June, and repeats. The first hover, touch, click or key stops it; it starts again after `autoplayIdle` ms (6000). Reduced motion: no tour, no fades.

## Props

| Prop | Default | What it does |
|---|---|---|
| `data` | 11 demo months | `{ label, name?, size, kept[] }[]`, oldest first |
| `title` | `"Cohort retention"` | Small title top left |
| `headline` / `summary` | worked out | Heading and line at rest |
| `theme` / `defaultTheme` | — / `"light"` | `"light"`, `"dark"` or `"auto"` (system) |
| `themeSwitch` | on with `backdrop` | The Light / Dark switch |
| `mode` / `defaultMode` | — / `"pct"` | `"pct"` percent or `"num"` people in the cells |
| `height` | `"100vh"` with backdrop, else `"auto"` | Card area height, px or CSS length |
| `maxWidth` | `920` | Card max width, px |
| `ramp` | blue | `{ light?: 5 hex, dark?: 5 hex }` cell colours |
| `compare` | blue / orange | `{ light?: [a, b], dark?: [a, b] }` the two picked months |
| `colors` | | `{ light?: { page, card, ink, muted, line, ghost, ring }, dark?: … }` |
| `labels` | English | Every word (`joined, people, month, mo, percent, peopleMode, light, dark, hint, stayed, average`) |
| `autoplay` | on with `backdrop` | Demo tour |
| `autoplayIdle` | `6000` | ms without a touch before the tour comes back (`0` = never) |
| `backdrop` | `true` | Demo page and switch; `false` = just the card |
| `fontFamily` / `loadFont` | Inter / `true` | Font, and whether to load Inter from Google Fonts |
| `className` / `style` | | On the root |
| `onFocusChange(at)` | | Pointer or keys on a cell / column (`{ cohort, month }`) or off (`null`) |
| `onSelect(cohorts)` | | The picked months changed (0–2 indexes) |
| `onModeChange(mode)` | | Percent / People switched |
| `onThemeChange(theme)` | | The demo switch was used |

## The code: `CohortRetention.tsx`

```tsx
"use client"
/**
 * CohortRetention: a cohort retention chart, a retention curve above a triangle grid (React 18/19 + TypeScript, no dependencies).
 *
 * Each row is a signup month (a cohort), each column is how many months since they joined, and each cell says how many
 * of them are still here: a deeper blue means more stayed. The curve above uses the same columns, so a cell and its
 * point on the curve line up. The heading reads the chart out in words and changes with what you point at:
 *   - rest: the main story ("Newer signups stay longer");
 *   - hover a cell: that cohort's curve lights up against the average ("42% of April signups stayed");
 *   - hover a column: every cohort at that age ("48% stay 3 months, best Sep, lowest Jan");
 *   - click two months: their curves are compared ("August kept 14 points more").
 * Percent / People switch, arrow keys move through the grid, Enter picks a month, Esc clears.
 *
 * When to use it: SaaS and app dashboards, investor updates, growth reports, any "are people staying?" view.
 *
 * Demo tour (autoplay, on by default with the backdrop): while nobody touches it, it hovers a cohort, then a column,
 * then compares two months, and repeats. The first hover, touch, click or key stops it; it starts again after
 * `autoplayIdle` ms.
 *
 * What you get: the chart card. The light grey (#f3f3f1) / near-black page round it and the Light / Dark switch are only
 * the demo backdrop; backdrop={false} = just the card, as tall as its content (or `height`), in the theme you pass.
 * It fits its height: rows and curve shrink with the space so it never needs a scroll. Reduced motion: no tour, no fades.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

export type Cohort = {
  /** Short name in the grid, e.g. "Jan". */
  label: string
  /** Full name in sentences, e.g. "January". Default: label. */
  name?: string
  /** People who signed up in this cohort. */
  size: number
  /** People still here at month 1, 2, 3… (as many as this cohort is old). */
  kept: number[]
}
export type CohortTheme = "light" | "dark" | "auto"
export type CohortMode = "pct" | "num"
type Tone = { page: string; card: string; ink: string; muted: string; line: string; ghost: string; ring: string }

export type CohortRetentionProps = {
  /** The cohorts, oldest first. */
  data?: Cohort[]
  /** Small title top left. */
  title?: string
  /** Heading and line under it at rest. Default: worked out from the data. */
  headline?: string
  summary?: string
  /** "light", "dark" or "auto" (follows the system). Controlled. */
  theme?: CohortTheme
  defaultTheme?: CohortTheme
  /** Show the Light / Dark switch. Default: on with the backdrop. */
  themeSwitch?: boolean
  /** "pct" = percent in the cells, "num" = people. Controlled. */
  mode?: CohortMode
  defaultMode?: CohortMode
  /** Card height: px or CSS length. Default "100vh" with the backdrop (it fills the screen), "auto" without. */
  height?: number | string
  /** Max width of the card, px. */
  maxWidth?: number
  /** Cell colour ramp, light to deep, 5 hex stops per theme. */
  ramp?: { light?: string[]; dark?: string[] }
  /** The two compare colours (first and second picked month). */
  compare?: { light?: [string, string]; dark?: [string, string] }
  /** Surface colours per theme. */
  colors?: { light?: Partial<Tone>; dark?: Partial<Tone> }
  /** All the words. */
  labels?: Partial<typeof LABELS>
  /** Demo tour. Default: on with the backdrop. */
  autoplay?: boolean
  /** ms without a touch before the tour comes back (0 = never). */
  autoplayIdle?: number
  /** Demo page round the card and the theme switch. false = just the card. */
  backdrop?: boolean
  fontFamily?: string
  /** Load Inter from Google Fonts. */
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  /** Pointer or keys moved to a cell (index of cohort, month index) or a column (cohort null), or off (null). */
  onFocusChange?: (at: { cohort: number | null; month: number | null } | null) => void
  /** The picked months changed (0, 1 or 2 cohort indexes). */
  onSelect?: (cohorts: number[]) => void
  onModeChange?: (mode: CohortMode) => void
  onThemeChange?: (theme: "light" | "dark") => void
}

const LABELS = {
  joined: "Joined", people: "People", month: "Month", mo: "Mo",
  percent: "Percent", peopleMode: "People", light: "Light", dark: "Dark",
  hint: "Click two months to compare them", stayed: "stayed", average: "Average",
}
const TONES: Record<"light" | "dark", Tone> = {
  light: { page: "#f3f3f1", card: "#ffffff", ink: "#17181a", muted: "#6b6b68", line: "#efefec", ghost: "#d3d3ce", ring: "rgba(42,120,214,.55)" },
  dark: { page: "#111110", card: "#191918", ink: "#f2f2ef", muted: "#a5a5a0", line: "#272725", ghost: "#464642", ring: "rgba(91,157,240,.6)" },
}
const RAMP = { light: ["#e6f0fc", "#b7d3f6", "#7fb0ee", "#3f86dc", "#1c5cab"], dark: ["#1b2a3d", "#1f416b", "#285f9e", "#4a8ddb", "#9cc6f8"] }
const CMP: Record<"light" | "dark", [string, string]> = { light: ["#2a78d6", "#d9541e"], dark: ["#5b9df0", "#f08a5d"] }

const MONTHS: [string, string][] = [["Jan", "January"], ["Feb", "February"], ["Mar", "March"], ["Apr", "April"], ["May", "May"], ["Jun", "June"], ["Jul", "July"], ["Aug", "August"], ["Sep", "September"], ["Oct", "October"], ["Nov", "November"]]
const SIZES = [1240, 1410, 1385, 1602, 1544, 1718, 1893, 1836, 2041, 2210, 2164]
/** Demo numbers: made up, newer cohorts keep a little more. */
export const DEMO_COHORTS: Cohort[] = SIZES.map((u, i) => {
  const q = i < 5 ? i * 0.012 : 0.13 + (i - 5) * 0.012
  let p = u
  const kept = Array.from({ length: SIZES.length - i }, (_, k) => {
    const r = 0.25 + q * 0.9 + (0.3 + q * 0.1) * Math.exp(-k / 2.7) + (((i * 7 + k * 5) % 5) - 2) * 0.004
    p = Math.min(p - 3, Math.round(u * r)); return p
  })
  return { label: MONTHS[i][0], name: MONTHS[i][1], size: u, kept }
})

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const reduced = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
const fmt = (n: number) => n.toLocaleString("en-US")
const P = (v: number) => Math.round(v * 100)
const hex = (h: string) => [1, 3, 5].map(o => parseInt(h.slice(o, o + 2), 16))
const lum = (c: number[]) => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const pts = (n: number) => `${n} point${n === 1 ? "" : "s"}`
const mo = (k: number) => `${k + 1} month${k ? "s" : ""}`
/** A smooth curve through the points that never overshoots them. */
function curve(p: [number, number][]) {
  const n = p.length
  if (n < 2) return ""
  const m = p.map((_, i) => i && i < n - 1 ? (p[i + 1][1] - p[i - 1][1]) / (p[i + 1][0] - p[i - 1][0]) : i ? (p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0]) : (p[1][1] - p[0][1]) / (p[1][0] - p[0][0]))
  let s = `M${p[0][0]},${p[0][1]}`
  for (let i = 1; i < n; i++) { const h = (p[i][0] - p[i - 1][0]) / 3; s += `C${p[i - 1][0] + h},${p[i - 1][1] + m[i - 1] * h} ${p[i][0] - h},${p[i][1] - m[i] * h} ${p[i][0]},${p[i][1]}` }
  return s
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.crt) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.crt) :where(*), :where(.crt) :where(*)::before, :where(.crt) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.crt) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.crt) :where(p) { margin: revert; }
:where(.crt) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.crt) :where(button) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; appearance: revert; }
.crt, .crt * { box-sizing: border-box; margin: 0; }
.crt { width: 100%; color: var(--crt-ink); font-family: var(--crt-font); -webkit-font-smoothing: antialiased; scrollbar-width: none; }
.crt.crt-bd { background: var(--crt-page); display: grid; place-items: center; padding: 14px 16px; }
.crt button { all: unset; cursor: pointer; }
.crt :focus-visible { outline: 4px solid var(--crt-ring); outline-offset: 2px; border-radius: 6px; }
.crt-card { --l: 52px; --u: 62px; width: 100%; max-width: var(--crt-mw); background: var(--crt-card); border-radius: 18px; padding: 28px 28px 24px; }
.crt-top { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; }
.crt-top h2 { font-size: 14px; font-weight: 500; letter-spacing: -.011em; color: var(--crt-muted); }
.crt-sw { display: flex; gap: 4px; font-size: 13px; letter-spacing: -.006em; line-height: 1.18; color: var(--crt-muted); margin: -12px -8px -12px 0; }
.crt-sw button { padding: 14px 8px; }
.crt-sw button:active { opacity: .6; }
.crt-sw [aria-pressed="true"] { color: var(--crt-ink); font-weight: 500; }
.crt-sw [aria-pressed="true"]::before { content: ""; display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: currentColor; margin-right: 6px; vertical-align: 2px; }
.crt-sw .crt-th { margin-left: 16px; }
@media (hover: hover) { .crt-sw button:hover, .crt-nm:hover { color: var(--crt-ink); } }
.crt-say { margin-top: 10px; min-height: 66px; }
.crt-say b { display: block; font-weight: 400; font-size: 28px; letter-spacing: -.022em; line-height: 1.15; }
.crt-say p { margin-top: 8px; font-size: 14px; letter-spacing: -.011em; color: var(--crt-muted); line-height: 1.43; font-variant-numeric: tabular-nums; }
.crt-say i { display: inline-block; width: 14px; height: 2px; border-radius: 2px; vertical-align: 4px; margin-right: 6px; }
.crt-plot { position: relative; height: var(--crt-ph); margin-top: 14px; }
.crt-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.crt-plot text { font-size: 12px; letter-spacing: -.006em; fill: var(--crt-muted); font-variant-numeric: tabular-nums; }
.crt-plot path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.crt-row { display: grid; grid-template-columns: var(--l) var(--u) repeat(var(--crt-n), minmax(0, 1fr)); gap: 2px; align-items: center; }
.crt-row + .crt-row { margin-top: 2px; }
.crt-hd { margin-bottom: 4px; font-size: 12px; letter-spacing: -.006em; color: var(--crt-muted); }
.crt-hd > * { text-align: center; padding: 5px 0; white-space: nowrap; }
.crt-hd > :first-child { text-align: left; }
.crt-hd > :nth-child(2) { text-align: right; padding-right: 14px; }
.crt-hd .crt-on { color: var(--crt-ink); }
.crt-nm { text-align: left; font-size: 13px; height: var(--crt-rh); line-height: 1; display: flex; align-items: center; color: var(--crt-muted); white-space: nowrap; }
.crt-nm i { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 6px; }
.crt-row.crt-on .crt-nm { color: var(--crt-ink); font-weight: 500; }
.crt-n { font-size: 12px; color: var(--crt-muted); text-align: right; padding-right: 14px; font-variant-numeric: tabular-nums; }
.crt-c { height: var(--crt-rh); line-height: 1; border-radius: 6px; letter-spacing: -.006em; display: grid; place-items: center; font-size: 12px; font-variant-numeric: tabular-nums; cursor: pointer; }
.crt-c.crt-dim { opacity: .45; }
.crt-c.crt-hit { box-shadow: inset 0 0 0 2px var(--crt-ink); }
.crt-ft { display: flex; justify-content: space-between; gap: 16px; margin-top: 16px; font-size: 12px; color: var(--crt-muted); }
.crt-key { display: flex; align-items: center; gap: 8px; white-space: nowrap; margin-left: auto; }
.crt-key span { width: 96px; height: 6px; border-radius: 6px; }
.crt .crt-s { display: none; }
.crt-narrow .crt-card { --l: 38px; --u: 0px; padding: 22px 14px 18px; }
.crt-narrow .crt-n, .crt-narrow .crt-hd > :nth-child(2) { visibility: hidden; padding: 0 !important; width: 0; overflow: hidden; }
.crt-narrow .crt-row { gap: 1px; }
.crt-narrow .crt-c { border-radius: 5px; letter-spacing: -.02em; }
.crt-narrow.crt-num .crt-c { font-size: 11px; letter-spacing: -.03em; }
.crt-narrow .crt-say b { font-size: 21px; }
.crt-narrow .crt-say { min-height: 84px; }
.crt-narrow .crt-hd { font-size: 11px; }
.crt-narrow .crt-nm { font-size: 12px; }
.crt-narrow .crt-nm i { margin-right: 3px; width: 5px; height: 5px; }
.crt-narrow .crt-tip { display: none; }
.crt-narrow .crt-sw { gap: 0; }
.crt-narrow .crt-sw .crt-th { margin-left: 4px; }
.crt-narrow .crt-w { display: none; }
.crt-narrow .crt-s { display: inline; }
.crt-short .crt-card { padding-top: 18px; padding-bottom: 14px; }
.crt-short .crt-say { min-height: 56px; margin-top: 6px; }
.crt-short .crt-say b { font-size: 22px; }
.crt-short .crt-say p { margin-top: 4px; }
.crt-short .crt-plot { margin-top: 8px; }
.crt-short .crt-ft { margin-top: 8px; }
.crt-short .crt-hd > * { padding: 2px 0; }
.crt-short .crt-c, .crt-short .crt-n, .crt-short .crt-nm { font-size: 11px; }
.crt-short.crt-narrow .crt-say { min-height: 78px; }
.crt-in .crt-c { animation: crt-in .36s cubic-bezier(.4,0,.6,1) backwards; }
@keyframes crt-in { from { opacity: 0; } }
`

export default function CohortRetention({
  data = DEMO_COHORTS,
  title = "Cohort retention",
  headline, summary,
  theme: themeProp, defaultTheme = "light", themeSwitch,
  mode: modeProp, defaultMode = "pct",
  height, maxWidth = 920,
  ramp, compare, colors, labels,
  autoplay, autoplayIdle = 6000,
  backdrop = true,
  fontFamily = "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif",
  loadFont = true,
  className, style,
  onFocusChange, onSelect, onModeChange, onThemeChange,
}: CohortRetentionProps) {
  const L = { ...LABELS, ...labels }
  const N = Math.max(1, ...data.map(d => d.kept.length))
  const tour = autoplay ?? backdrop
  const showSwitch = themeSwitch ?? backdrop
  const h = height ?? (backdrop ? "100vh" : "auto")

  // theme
  const [ownTheme, setOwnTheme] = useState<CohortTheme>(defaultTheme)
  const want = themeProp ?? ownTheme
  const [sysDark, setSysDark] = useState(false)
  useEffect(() => {
    if (want !== "auto" || !window.matchMedia) return
    const q = window.matchMedia("(prefers-color-scheme: dark)"); setSysDark(q.matches)
    const f = () => setSysDark(q.matches); q.addEventListener?.("change", f); return () => q.removeEventListener?.("change", f)
  }, [want])
  const T: "light" | "dark" = want === "auto" ? (sysDark ? "dark" : "light") : want
  const tone = { ...TONES[T], ...colors?.[T] }
  const R = (T === "dark" ? ramp?.dark : ramp?.light) ?? RAMP[T]
  const C = (T === "dark" ? compare?.dark : compare?.light) ?? CMP[T]

  const [ownMode, setOwnMode] = useState<CohortMode>(defaultMode)
  const mode = modeProp ?? ownMode

  const [cur, setCur] = useState<{ i: number | null; k: number | null } | null>(null)
  const [pins, setPins] = useState<number[]>([])
  const touched = useRef(0)
  const [still, setStill] = useState(false)
  const [entering, setEntering] = useState(true)
  useEffect(() => { setStill(reduced()); const t = setTimeout(() => setEntering(false), 900); return () => clearTimeout(t) }, [])

  useEffect(() => {
    if (!loadFont || typeof document === "undefined" || !/Inter/.test(fontFamily)) return
    if (document.querySelector("link[data-crt-font]")) return
    const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.crtFont = "1"
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l)
  }, [loadFont, fontFamily])

  // numbers
  const pc = useCallback((i: number, k: number) => data[i].kept[k] / data[i].size, [data])
  const avg = useMemo(() => Array.from({ length: N }, (_, k) => {
    let a = 0, b = 0; data.forEach(d => { if (k < d.kept.length) { a += d.kept[k]; b += d.size } }); return b ? a / b : 0
  }), [data, N])
  const all = data.flatMap((d, i) => d.kept.map((_, k) => pc(i, k)))
  const lo = Math.min(...all), hi = Math.max(...all)
  const shade = (v: number): [string, string] => {
    const t = hi > lo ? (v - lo) / (hi - lo) * (R.length - 1) : 0, j = Math.min(R.length - 2, Math.floor(t)), f = t - j
    const a = hex(R[j]), b = hex(R[j + 1]), c = a.map((x, n) => Math.round(x + (b[n] - x) * f)), Lm = lum(c)
    return [`rgb(${c.join(",")})`, 1.05 / (Lm + 0.05) > (Lm + 0.05) / 0.0585 ? "#fff" : "#101113"]
  }
  const nm = (i: number) => data[i].name ?? data[i].label

  // size: rows and curve share the height the card has; narrow cards get the compact grid
  const rootRef = useRef<HTMLDivElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const headRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [box, setBox] = useState({ w: 920, H: 0, pw: 0, ph: 0, xs: [] as number[] })
  const narrow = box.w > 0 && box.w <= 640
  const auto = h === "auto"
  const short = !auto && box.H > 0 && box.H < 640
  const fix = narrow ? (short ? 262 : 300) : short ? 226 : 272
  const avail = auto ? 9999 : box.H - fix
  const rh = Math.max(15, Math.min(30, avail * 0.064))
  const plotH = Math.max(64, Math.min(190, avail * 0.29))
  const measure = useCallback(() => {
    const r = rootRef.current, p = plotRef.current; if (!r || !p) return
    const pr = p.getBoundingClientRect()
    const xs = headRefs.current.map(el => { if (!el) return 0; const b = el.getBoundingClientRect(); return b.left + b.width / 2 - pr.left })
    setBox(o => {
      const n = { w: r.clientWidth, H: r.clientHeight, pw: pr.width, ph: pr.height, xs }
      return o.w === n.w && o.H === n.H && o.pw === n.pw && o.ph === n.ph && o.xs.join() === n.xs.join() ? o : n
    })
  }, [])
  useIso(() => { measure() })
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => measure()); if (rootRef.current) ro.observe(rootRef.current); return () => ro.disconnect()
  }, [measure])

  // who is lit
  const act = pins.length ? [...pins] : cur && cur.i != null ? [cur.i] : []
  if (pins.length === 1 && cur && cur.i != null && cur.i !== pins[0]) act.push(cur.i)
  let k: number | null = cur ? cur.k : null
  if (act.length === 2) k = Math.min(k ?? 99, ...act.map(i => data[i].kept.length - 1))

  // heading
  let big: string, sub: React.ReactNode
  if (act.length === 2) {
    const [x, y] = act, j = Math.min(k ?? 99, data[x].kept.length - 1, data[y].kept.length - 1)
    const a = P(pc(x, j)), c = P(pc(y, j)), g = Math.abs(a - c), w = a >= c ? x : y
    big = g ? `${nm(w)} kept ${pts(g)} more` : "No difference"
    sub = <>After {mo(j)}: <i style={{ background: C[0] }} />{data[x].label} {a}%, &nbsp;<i style={{ background: C[1] }} />{data[y].label} {c}%</>
  } else if (act.length) {
    const i = act[0], j = Math.min(k ?? 99, data[i].kept.length - 1), d = P(pc(i, j)) - P(avg[j])
    big = `${P(pc(i, j))}% of ${nm(i)} signups stayed`
    sub = `${fmt(data[i].kept[j])} of ${fmt(data[i].size)} people after ${mo(j)}, ${d ? pts(Math.abs(d)) + (d > 0 ? " above" : " below") : "level with"} average`
  } else if (k != null) {
    const v = data.map((d, i) => k! < d.kept.length ? [pc(i, k!), i] : null).filter(Boolean).sort((a, b) => b![0] - a![0]) as number[][]
    big = `${P(avg[k])}% stay ${mo(k)}`
    sub = v.length > 1 ? `Best ${data[v[0][1]].label} at ${P(v[0][0])}%, lowest ${data[v[v.length - 1][1]].label} at ${P(v[v.length - 1][0])}%` : `Only ${nm(v[0][1])} signups are this old`
  } else {
    const j = Math.min(2, N - 1), news = data.map((d, i) => d.kept.length > j ? i : -1).filter(i => i >= 0)
    const a = news[news.length - 1], o = news[0]
    big = headline ?? (news.length > 1 && pc(a, j) > pc(o, j) ? "Newer signups stay longer" : `${P(avg[j])}% stay ${mo(j)}`)
    sub = summary ?? (news.length > 1 ? `After ${mo(j)}, ${P(pc(a, j))}% of ${nm(a)} signups are still here. For ${nm(o)} it was ${P(pc(o, j))}%.` : "")
  }

  // curve
  const X = box.xs, W = box.pw, H = box.ph
  const y1 = Math.ceil(hi * 10) / 10, y0 = Math.max(0, Math.floor(lo * 5) / 5)
  const Y = (v: number) => H - 8 - (v - y0) / (y1 - y0 || 1) * (H - 22)
  const line = (i: number) => data[i].kept.map((_, j) => [X[j] ?? 0, Y(pc(i, j))] as [number, number])
  const ready = X.length === N && W > 0

  // interaction
  const touch = () => {
    if (!touched.current) { setPins([]); setCur(null) }
    touched.current = Date.now()
  }
  const point = (c: { i: number | null; k: number | null } | null) => { setCur(c); onFocusChange?.(c ? { cohort: c.i, month: c.k } : null) }
  const pin = (i: number) => setPins(p => {
    const n = p.includes(i) ? p.filter(x => x !== i) : p.length > 1 ? [i] : [...p, i]
    onSelect?.(n); return n
  })
  const onKey = (e: React.KeyboardEvent) => {
    const d = ({ ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] } as Record<string, number[]>)[e.key]
    if (d) {
      e.preventDefault(); touch()
      let i = cur?.i ?? 0, j = cur?.k ?? 0
      if (cur) { i = Math.max(0, Math.min(data.length - 1, i + d[0])); j = Math.max(0, Math.min(data[i].kept.length - 1, j + d[1])) }
      point({ i, k: j })
    } else if (e.key === "Enter" && cur?.i != null) { e.preventDefault(); touch(); pin(cur.i) }
    else if (e.key === "Escape") { touch(); setPins([]); onSelect?.([]); point(null) }
  }
  const setMode = (m: CohortMode) => { touch(); if (modeProp === undefined) setOwnMode(m); onModeChange?.(m) }
  const flipTheme = () => { touch(); const n = T === "dark" ? "light" : "dark"; if (themeProp === undefined) setOwnTheme(n); onThemeChange?.(n) }

  // demo tour
  useEffect(() => {
    if (!tour || still) return
    let dead = false
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
    const idle = () => touched.current === 0 || (autoplayIdle > 0 && Date.now() - touched.current > autoplayIdle)
    const last = data.length - 1, mid = Math.min(5, last), j = Math.min(2, N - 1)
    const steps: [() => void, number][] = [
      [() => { setPins([]); setCur({ i: 0, k: j }) }, 1900],
      [() => setCur({ i: mid, k: j }), 1900],
      [() => setCur({ i: null, k: j }), 2200],
      [() => { setPins(last > 0 ? [0, mid] : [0]); setCur({ i: null, k: Math.min(4, N - 1) }) }, 3200],
      [() => { setPins([]); setCur(null) }, 3000],
    ]
    ;(async () => {
      await wait(3000)
      while (!dead) {
        for (const [f, t] of steps) {
          if (dead) return
          if (!idle()) { await wait(500); continue }
          if (touched.current) { touched.current = 0 }
          f(); await wait(t)
        }
      }
    })()
    return () => { dead = true }
  }, [tour, still, autoplayIdle, data, N])

  const cs = {
    "--crt-page": tone.page, "--crt-card": tone.card, "--crt-ink": tone.ink, "--crt-muted": tone.muted, "--crt-line": tone.line,
    "--crt-ghost": tone.ghost, "--crt-ring": tone.ring, "--crt-font": fontFamily, "--crt-mw": `${maxWidth}px`, "--crt-n": N,
    "--crt-rh": `${rh}px`, "--crt-ph": `${plotH}px`, height: typeof h === "number" ? `${h}px` : h, colorScheme: T,
    ...style,
  } as React.CSSProperties

  const dimAny = act.length > 0 || k != null
  return (
    <div ref={rootRef} className={["crt", backdrop && "crt-bd", narrow && "crt-narrow", short && "crt-short", mode === "num" && "crt-num", entering && !still && "crt-in", className].filter(Boolean).join(" ")} style={cs}>
      <style>{CSS}</style>
      <section className="crt-card" aria-label={title}>
        <div className="crt-top">
          <h2>{title}</h2>
          <div className="crt-sw">
            <button type="button" aria-pressed={mode === "pct"} onClick={() => setMode("pct")}>{L.percent}</button>
            <button type="button" aria-pressed={mode === "num"} onClick={() => setMode("num")}>{L.peopleMode}</button>
            {showSwitch && <button type="button" className="crt-th" aria-label="Switch theme" onClick={flipTheme}>{T === "dark" ? L.light : L.dark}</button>}
          </div>
        </div>
        <div className="crt-say" aria-live="polite"><b>{big}</b>{sub ? <p>{sub}</p> : null}</div>
        <div className="crt-plot" ref={plotRef}>
          {ready && <svg aria-hidden="true">
            {Array.from({ length: Math.round((y1 - y0) / 0.2) + 1 }, (_, n) => y0 + n * 0.2).map(v => (
              <g key={v}><line x1={X[0] - 18} x2={W} y1={Y(v)} y2={Y(v)} stroke="var(--crt-line)" /><text x={X[0] - 26} y={Y(v) + 4} textAnchor="end">{P(v)}%</text></g>
            ))}
            {k != null && <line x1={X[k]} x2={X[k]} y1={4} y2={H} stroke="var(--crt-ghost)" />}
            {data.map((_, i) => act.includes(i) ? null : <path key={i} d={curve(line(i))} stroke="var(--crt-ghost)" strokeWidth={1.25} opacity={act.length ? 0.6 : 1} />)}
            <path d={curve(avg.map((v, j) => [X[j], Y(v)]))} stroke={act.length ? "var(--crt-muted)" : "var(--crt-ink)"} strokeWidth={act.length ? 1.5 : 2} />
            {k != null && !act.length && data.map((d, i) => k! < d.kept.length ? <circle key={i} cx={X[k!]} cy={Y(pc(i, k!))} r={3} fill="var(--crt-muted)" stroke="var(--crt-card)" /> : null)}
            {act.map((i, n) => { const p = line(i), j = k != null && k < p.length ? k : p.length - 1; return (
              <g key={i}><path d={curve(p)} stroke={C[n]} strokeWidth={2.5} /><circle cx={p[j][0]} cy={p[j][1]} r={4.5} fill={C[n]} stroke="var(--crt-card)" strokeWidth={2} /></g>) })}
            {!act.length && <circle cx={X[k ?? N - 1]} cy={Y(avg[k ?? N - 1])} r={4.5} fill="var(--crt-ink)" stroke="var(--crt-card)" strokeWidth={2} />}
            <text x={W} y={Y(avg[N - 1]) - 12} textAnchor="end" style={{ fill: act.length ? "var(--crt-muted)" : "var(--crt-ink)" }}>{L.average}</text>
          </svg>}
        </div>
        <div tabIndex={0} role="group" aria-label="Retention by signup month. Use the arrow keys to move, Enter to compare." onKeyDown={onKey}
          onPointerLeave={() => { if (touched.current) point(null) }}>
          <div className="crt-row crt-hd">
            <span>{L.joined}</span><span>{L.people}</span>
            {avg.map((_, j) => (
              <span key={j} ref={el => { headRefs.current[j] = el }} className={j === k ? "crt-on" : undefined}
                onPointerEnter={e => { if (e.pointerType === "touch") return; touch(); point({ i: null, k: j }) }}>
                {j ? j + 1 : <><span className="crt-w">{L.month}</span><span className="crt-s">{L.mo}</span> 1</>}
              </span>
            ))}
          </div>
          {data.map((d, i) => { const on = act.indexOf(i); return (
            <div key={i} className={"crt-row" + (on >= 0 ? " crt-on" : "")}>
              <button type="button" tabIndex={-1} className="crt-nm" onClick={() => { touch(); pin(i) }}
                onPointerEnter={e => { if (e.pointerType === "touch") return; touch(); point({ i, k: null }) }}>
                {on >= 0 && <i style={{ background: C[on] }} />}{d.label}
              </button>
              <span className="crt-n">{fmt(d.size)}</span>
              {d.kept.map((v, j) => {
                const [bg, fg] = shade(pc(i, j))
                const dim = dimAny && !(act.includes(i) || j === k)
                const num = mode === "pct" ? P(pc(i, j)) : v >= 1000 && narrow ? (v / 1000).toFixed(1) + "k" : fmt(v)
                return (
                  <div key={j} className={"crt-c" + (dim ? " crt-dim" : "") + (cur && cur.i === i && k === j ? " crt-hit" : "")}
                    style={{ background: bg, color: fg, animationDelay: `${j * 24}ms` }}
                    onPointerEnter={e => { if (e.pointerType === "touch") return; touch(); point({ i, k: j }) }}
                    onClick={() => { touch(); point({ i, k: j }); pin(i) }}>{num}</div>
                )
              })}
            </div>) })}
        </div>
        <div className="crt-ft">
          <span className="crt-tip">{L.hint}</span>
          <div className="crt-key">{P(lo)}%<span style={{ background: `linear-gradient(90deg,${R.join(",")})` }} />{P(hi)}% {L.stayed}</div>
        </div>
      </section>
    </div>
  )
}

```
