# Prompt: "NotificationStack", your notifications as one pile that drops open into a list

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `NotificationStack.tsx`, **pixel for pixel** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** a full-width section with the notification stack and its button centred in it. The light grey page (`#f5f5f5`, one screen tall) is **only the demo backdrop**; `backdrop={false}` = transparent, just the stack. No packages.
> - **Cards:** 480 wide (shrinks to fit), 92 tall, white, radius 24, a 1px `#e8e8e6` border, no shadow. Inside: a 56px avatar (radius 14, thin border), the title (16px / 500, `#18181a`), the detail under it (15px, grey `#77797e`) and the time on the right (15px, grey). Inter: 400 and 500 only.
> - **Folded:** only the newest card shows. The next two peek out under it, 10px apart, each 5% smaller and slightly blurred (0.7px, 1.4px), with their content hidden.
> - **Edges:** every card has a soft progressive blur on its edge (a 10px band, 3px blur) so the rims look gentle, not cut.
> - **Show all** (pill, 44 tall, white, thin border, chevron): the cards **drop down one by one** (45ms apart, 0.56s, a small bounce at the end) into a list 3px apart. Each card blurs a little while it falls and lands sharp. The chevron turns up and the label slides to **Show less**. Clicking the folded top card opens it too.
> - **Show less / Esc:** the list folds back into the pile, bottom card first, blurring as it tucks in.
> - **Open list:** clicking a notification calls `onSelect(item, index)`.
> - Below 420px the time hides so the text has room.
> - **Demo (`simulate`, on by default):** opens and folds every 2.6s. Any click, tap or key inside stops it. Reduced motion turns the animations off.
> - The names, messages and avatars are demo content: pass your own `items` and `labels`.

## Props
| prop | default | what |
|---|---|---|
| items | 4 demo notifications | `{ id, title, subtitle?, meta?, image? }[]`, newest first (`meta` = the time) |
| open / defaultOpen | — / false | controlled or starting state |
| width / cardHeight / gap / radius | 480 / 92 / 3 / 24 | card size, space between open cards, corner radius |
| peek | 2 | cards peeking under the top one when folded |
| edgeBlur / edgeWidth | 3 / 10 | edge blur strength and band width in px (`0` = off) |
| labels | Show all / Show less | `showAll`, `showLess` |
| colors | see `C` | page, card, border, title, text, button, buttonText, thumb |
| duration / stagger | 560 / 45 | drop time and the delay between cards (ms) |
| simulate / interval | true / 2600 | the demo loop; any touch inside stops it |
| backdrop | true | the grey demo page (`false`: transparent) |
| fontFamily / loadFont | 'Inter' / true | loaded from Google Fonts |
| className / style | — | on the root |
| onOpenChange, onSelect | — | open/fold, and a click on a notification |

## The code
```tsx
"use client"
/**
 * NotificationStack: your notifications as one pile. Only the newest shows,
 * with the next two peeking out underneath. "Show all" spreads the pile into
 * a full list, card by card; "Show less" folds it back.
 *
 * What you get: the notification stack + the button. The white page around it is only
 * the demo backdrop; pass backdrop={false} to get just the component.
 */
import React, { useEffect, useRef, useState } from "react"

export type NotificationItem = { id: string; title: string; subtitle?: string; meta?: string; image?: string }

export type NotificationStackProps = {
  items?: NotificationItem[]
  /** Controlled open state. Leave out to let the component hold it. */
  open?: boolean
  defaultOpen?: boolean
  width?: number
  cardHeight?: number
  gap?: number
  radius?: number
  /** Soft blur on every card's edge: strength and band width in px (0 = off). */
  edgeBlur?: number
  edgeWidth?: number
  /** How many cards peek out under the top one when folded. */
  peek?: number
  labels?: { showAll?: string; showLess?: string }
  colors?: {
    page?: string; card?: string; border?: string; title?: string; text?: string
    button?: string; buttonText?: string; thumb?: string
  }
  /** Spread time in ms and the delay between cards. */
  duration?: number
  stagger?: number
  /** Demo: opens and folds by itself until someone touches it. */
  simulate?: boolean
  interval?: number
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  onOpenChange?: (open: boolean) => void
  onSelect?: (item: NotificationItem, index: number) => void
}

const ITEMS: NotificationItem[] = [
  { id: "n1", title: "Kabir sent a file", subtitle: "Launch deck v3.pdf", meta: "2m", image: "https://i.pinimg.com/1200x/11/d2/71/11d271057d7aa92e44bcd133754ead0a.jpg" },
  { id: "n2", title: "Tara left a comment", subtitle: "Can we try the blue one?", meta: "14m", image: "https://i.pinimg.com/1200x/23/25/e5/2325e553ce868f505b75a74dc07dc8fe.jpg" },
  { id: "n3", title: "Arjun invited you", subtitle: "Design crit, Friday 4 pm", meta: "1h", image: "https://i.pinimg.com/1200x/97/74/a2/9774a25474053d6bd67379e12230762c.jpg" },
  { id: "n4", title: "Noor liked your shot", subtitle: "Orb carousel, take 2", meta: "3h", image: "https://i.pinimg.com/1200x/be/cb/d6/becbd63ef8b2c8d75c5784f9aa063957.jpg" },
]

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.nst-root) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.nst-root) :where(*), :where(.nst-root) :where(*)::before, :where(.nst-root) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.nst-root) :where(ol, ul, menu) { list-style: revert; }
:where(.nst-root) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.nst-root) :where(a) { color: revert; text-decoration: revert; }
:where(.nst-root) :where(b, strong) { font-weight: revert; }
:where(.nst-root) :where(small, sub, sup) { font-size: revert; }
:where(.nst-root) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.nst-root) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.nst-root) :where(img, video) { max-width: revert; height: revert; }
:where(.nst-root) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.nst-root) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.nst-root) :where(textarea) { resize: revert; }
:where(.nst-root) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.nst-root) :where(summary) { display: revert; }
:where(.nst-root) ::placeholder { color: revert; opacity: revert; }

.nst-root{width:100%;display:flex;justify-content:center;font-family:var(--nst-font);-webkit-font-smoothing:antialiased;box-sizing:border-box}
.nst-root.is-backdrop{min-height:100vh;background:var(--nst-page);padding:96px 16px;align-items:flex-start}
.nst{width:min(var(--nst-w),100%);display:flex;flex-direction:column;align-items:center}
.nst-stack{position:relative;width:100%;transition:height var(--nst-d) cubic-bezier(.32,.72,0,1)}
.nst-card{position:absolute;left:0;right:0;top:0;height:var(--nst-h);box-sizing:border-box;display:flex;align-items:center;gap:16px;padding:0 20px 0 14px;
  background:var(--nst-card);border:1px solid var(--nst-border);border-radius:var(--nst-r);cursor:pointer;text-align:left;font:inherit;color:inherit;
  transform-origin:50% 100%;transition:transform var(--nst-d) var(--nst-ease),opacity calc(var(--nst-d) * .6) ease,filter var(--nst-d) ease;will-change:transform,filter}
.nst-stack.is-open .nst-card{--nst-ease:cubic-bezier(.3,1.35,.5,1);animation:nst-drop var(--nst-d) ease-out both;animation-delay:inherit}
.nst-stack.is-shut .nst-card{--nst-ease:cubic-bezier(.32,.72,0,1);animation:nst-lift calc(var(--nst-d) * .8) ease-out both;animation-delay:inherit}
.nst-stack.is-still .nst-card{animation:none}
@keyframes nst-drop{0%{filter:blur(var(--nst-b0))}35%{filter:blur(3px)}100%{filter:blur(0)}}
@keyframes nst-lift{0%{filter:blur(0)}45%{filter:blur(2.5px)}100%{filter:blur(var(--nst-b0))}}
.nst-card::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;backdrop-filter:blur(var(--nst-eb));-webkit-backdrop-filter:blur(var(--nst-eb));-webkit-mask:linear-gradient(90deg,#000,transparent var(--nst-ew),transparent calc(100% - var(--nst-ew)),#000),linear-gradient(#000,transparent var(--nst-ew),transparent calc(100% - var(--nst-ew)),#000);mask:linear-gradient(90deg,#000,transparent var(--nst-ew),transparent calc(100% - var(--nst-ew)),#000),linear-gradient(#000,transparent var(--nst-ew),transparent calc(100% - var(--nst-ew)),#000)}
.nst-stack .nst-card:first-child{animation:none}
.nst-card:focus-visible{outline:2px solid var(--nst-title);outline-offset:2px}
.nst-card:active .nst-body{transform:scale(.985)}
.nst-body{display:flex;align-items:center;gap:16px;flex:1;min-width:0;transition:opacity .3s ease,transform .2s ease}
.nst-thumb{width:56px;height:56px;border-radius:14px;flex:none;object-fit:cover;background:var(--nst-thumb);display:block;box-sizing:border-box;border:1px solid var(--nst-border)}
.nst-tx{flex:1;min-width:0}
.nst-tx b{display:block;font-weight:500;font-size:16px;color:var(--nst-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nst-tx span{display:block;font-size:15px;color:var(--nst-text);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nst-meta{flex:none;align-self:flex-end;margin-bottom:22px;font-size:15px;color:var(--nst-text)}
.nst-btn{margin-top:18px;height:44px;padding:0 18px 0 22px;border-radius:999px;border:1px solid var(--nst-border);background:var(--nst-button);color:var(--nst-buttonText);
  font:500 15px/1 var(--nst-font);display:inline-flex;align-items:center;gap:8px;cursor:pointer;transition:transform .2s ease,background .2s}
.nst-btn:active{transform:scale(.96)}
.nst-btn:focus-visible{outline:2px solid var(--nst-title);outline-offset:2px}
.nst-btn svg{transition:transform var(--nst-d) cubic-bezier(.32,.72,0,1)}
.nst-btn.is-open svg{transform:rotate(180deg)}
.nst-lbl{display:grid}.nst-lbl>span{grid-area:1/1;transition:opacity .25s,transform .3s}
.nst-lbl>span[aria-hidden="true"]{opacity:0;transform:translateY(6px)}
@media (prefers-reduced-motion:reduce){.nst-card,.nst-stack,.nst-btn svg{transition:none;animation:none!important}}
@media (max-width:420px){.nst-meta{display:none}.nst-tx b{font-size:15px}.nst-tx span{font-size:14px}}
`

export default function NotificationStack({
  items = ITEMS,
  open,
  defaultOpen = false,
  width = 480,
  cardHeight = 92,
  gap = 3,
  radius = 24,
  peek = 2,
  edgeBlur = 3,
  edgeWidth = 10,
  labels = {},
  colors = {},
  duration = 560,
  stagger = 45,
  simulate = true,
  interval = 2600,
  backdrop = true,
  fontFamily = "Inter, ui-sans-serif, system-ui, sans-serif",
  loadFont = true,
  className,
  style,
  onOpenChange,
  onSelect,
}: NotificationStackProps) {
  const L = { showAll: "Show all", showLess: "Show less", ...labels }
  const C = {
    page: "#f5f5f5", card: "#ffffff", border: "#e8e8e6", title: "#18181a", text: "#77797e",
    button: "#ffffff", buttonText: "#3a3b3f", thumb: "#ededeb", ...colors,
  }
  const [inner, setInner] = useState(defaultOpen)
  const isOpen = open ?? inner
  const [demo, setDemo] = useState(simulate)
  const openRef = useRef(isOpen)
  const moved = useRef(false)
  const firstOpen = useRef(isOpen)
  if (isOpen !== firstOpen.current) moved.current = true
  openRef.current = isOpen

  const set = (v: boolean) => {
    if (v === openRef.current) return
    if (open === undefined) setInner(v)
    onOpenChange?.(v)
  }

  useEffect(() => {
    if (!loadFont || typeof document === "undefined" || document.getElementById("nst-inter")) return
    const l = document.createElement("link")
    l.id = "nst-inter"; l.rel = "stylesheet"
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"
    document.head.appendChild(l)
  }, [loadFont])

  useEffect(() => {
    if (!demo) return
    const t = window.setInterval(() => set(!openRef.current), interval)
    return () => window.clearInterval(t)
  }, [demo, interval])

  const stop = () => { if (demo) setDemo(false) }
  const n = items.length
  const shownPeek = Math.min(peek, n - 1)
  const stackH = isOpen ? n * cardHeight + (n - 1) * gap : cardHeight + shownPeek * 10

  const vars = {
    "--nst-font": fontFamily, "--nst-page": C.page, "--nst-card": C.card, "--nst-border": C.border,
    "--nst-title": C.title, "--nst-text": C.text, "--nst-button": C.button, "--nst-buttonText": C.buttonText,
    "--nst-thumb": C.thumb, "--nst-w": `${width}px`, "--nst-h": `${cardHeight}px`, "--nst-r": `${radius}px`,
    "--nst-d": `${duration}ms`, "--nst-eb": `${edgeBlur}px`, "--nst-ew": `${edgeWidth}px`,
  } as React.CSSProperties

  return (
    <div
      className={`nst-root${backdrop ? " is-backdrop" : ""}${className ? " " + className : ""}`}
      style={{ ...vars, ...style }}
      onPointerDownCapture={stop}
      onKeyDownCapture={(e) => { stop(); if (e.key === "Escape") set(false) }}
    >
      <style>{CSS}</style>
      <div className="nst">
        <div className={`nst-stack ${!moved.current ? "is-still" : isOpen ? "is-open" : "is-shut"}`} style={{ height: stackH }}>
          {items.map((it, i) => {
            const hidden = !isOpen && i > shownPeek
            const y = isOpen ? i * (cardHeight + gap) : Math.min(i, shownPeek) * 10
            const sc = isOpen ? 1 : 1 - Math.min(i, shownPeek + 1) * 0.05
            const delay = isOpen ? i * stagger : (n - 1 - i) * (stagger * 0.6)
            return (
              <button
                key={it.id}
                type="button"
                className="nst-card"
                tabIndex={isOpen || i === 0 ? 0 : -1}
                aria-hidden={!isOpen && i > 0 ? true : undefined}
                onClick={() => (isOpen ? onSelect?.(it, i) : set(true))}
                style={{
                  zIndex: n - i,
                  transform: `translateY(${y}px) scale(${sc})`,
                  opacity: hidden ? 0 : 1,
                  transitionDelay: `${delay}ms`,
                  animationDelay: `${delay}ms`,
                  filter: !isOpen && i > 0 ? `blur(${i * 0.7}px)` : "none",
                  ["--nst-b0" as string]: !isOpen && i > 0 ? `${i * 0.7}px` : "0px",
                }}
              >
                <span className="nst-body" style={{ opacity: isOpen || i === 0 ? 1 : 0, transitionDelay: isOpen ? `${delay + 80}ms` : "0ms" }}>
                  {it.image ? <img className="nst-thumb" src={it.image} alt="" loading="lazy" decoding="async" draggable={false} /> : <span className="nst-thumb" />}
                  <span className="nst-tx"><b>{it.title}</b>{it.subtitle && <span>{it.subtitle}</span>}</span>
                  {it.meta && <span className="nst-meta">{it.meta}</span>}
                </span>
              </button>
            )
          })}
        </div>
        {n > 1 && (
          <button type="button" className={`nst-btn${isOpen ? " is-open" : ""}`} aria-expanded={isOpen} onClick={() => set(!isOpen)}>
            <span className="nst-lbl">
              <span aria-hidden={isOpen}>{L.showAll}</span>
              <span aria-hidden={!isOpen}>{L.showLess}</span>
            </span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M3 5.25 7 9.25l4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
```
