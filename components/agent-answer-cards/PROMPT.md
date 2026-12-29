# Prompt: "AgentAnswerCards", an AI chat answer that brings back photo cards, with a thinking mark, a verified tick and a hover peek list

Copy everything below the line into any AI coding agent.

---

> Kit-ready: the component file in this prompt is complete (CSS inside) and carries a small "kit-shield" block, so it renders the same on kit.cuedesign.space (Next.js + Tailwind) as on a plain page.

Build a React + TypeScript component, `AgentAnswerCards.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **For the agent:** in a real app render `<AgentAnswerCards backdrop={false} question="…" answer="…" steps={[…]} cards={[{ image, name, where, when }]} more={[{ name, where, when, image?, note? }]} onCardClick={(card, i) => …} onMoreClick={(item, i) => …} />`. `theme` is `"light" | "dark" | "auto"`. `labels` changes `thinking`, `thought` ("Thought for {n} seconds"), `more` ("Show {n} more"), `less`.

> **What the user gets:** the chat answer only. The white page round it is **only the demo backdrop**; `backdrop={false}` = just the answer. The places, months and notes in the demo are made up.
> - **Question:** right-aligned bubble, `#efefef`, radius 24, 12px / 18px padding, 17px / 1.3, −0.022em, max 400px, with a small tail at the bottom right.
> - **Mark:** a 34px white circle with a 1px `#e5e5e7` ring. Inside, four 3.4px circles in a flower. While thinking they turn 90° every 2.4s, drift out 1.6px and shrink to .7 at 55% ink; when done they settle (rotate −45° → 0 with a spring) and a small white dot shows in the middle. Hover gives it a 45° turn.
> - **Line:** a 1.5px `#e4e4e7` line runs from under the mark straight down, turns with a 14px radius and stops 8px before the first card. It draws in; while thinking a short grey pulse runs along it.
> - **Thinking row:** 16px grey. A spinner and a shimmering "Thinking", then "Thought for 4 seconds" with a blue verified tick (a 12-bump badge, `#3ea2ff` → `#0a78f0`, white check) and a chevron. Clicking it opens the reasons (14px grey, 1.5px left rule).
> - **Answer:** 17px / 1.35 / −0.022em, written in word by word (38ms a word).
> - **Cards:** 166×210, radius 18, photos covering. The chips (months, country: 11px white pills) and the name (14px white, 500, on a soft bottom shade) come in only on hover or keyboard focus; on touch they always show. Hover lifts the card 3px and zooms the photo 1.04.
> - **Show more:** a dashed 166×210 tile. It opens an aligned list (name / country 140px / months 96px right-aligned, 15px, hairline rows, rows tint on hover and the name moves 3px). Hovering a row brings a peek beside the list, level with the row, gliding from row to row: with a photo it is a 168×212 photo card with name and "country · months" on it; without one it is a soft 196px card with the name, "country · months" and the note.
> - **Dark:** page `#0e0e0f`, ink `#f5f5f7`, bubble `#1f1f21`.
> - **Access:** real buttons, focus ring 4px `rgba(0,125,250,.5)`, list rows focusable (Enter opens), the answer is a live region. Reduced motion: everything shows at once.
> - **Demo tour** (on with the backdrop): the answer plays, the reasons open and close, each card shows its hover, the list opens and the peek walks every row, then again. The first touch or key stops it; it starts again after `autoplayIdle` ms (6000).

## The code: `AgentAnswerCards.tsx`

```tsx
"use client"
// Cue: Agent Answer Cards, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * AgentAnswerCards: an AI chat answer that brings back cards. The question sits in a soft grey bubble; the answer
 * starts with a small geometric mark (four circles that drift and turn while it thinks, then settle into one flower),
 * a "Thinking" shimmer that becomes "Thought for 4 seconds" with a blue verified tick, the reasons folded under it,
 * the reply written in word by word, and a row of photo cards. A thin line runs from the mark down into the cards.
 * (React 18/19 + TypeScript, no dependencies.)
 *
 *   Cards       photos; the chips (months, country) and the name come in on hover (always shown on touch)
 *   Show more   opens a plain aligned list (name, country, months); hovering a row brings a small photo card
 *               beside the list that glides from row to row
 *
 * What you get: the answer block. The white page round it is ONLY the demo backdrop (backdrop prop, on by default).
 * In your app use <AgentAnswerCards backdrop={false} … /> and you get just the chat answer.
 *
 * Demo tour (autoplay, on with the backdrop): the answer plays, the reasons open, Show more opens and the peek walks
 * the list, then it plays again. The first touch or key stops it; it starts again after `autoplayIdle` ms.
 * Reduced motion: no tour, everything shows at once.
 */
import React, { useEffect, useRef, useState } from "react"

export type AnswerCard = { image: string; name: string; where: string; when: string }
export type AnswerMore = { name: string; where: string; when: string; image?: string; note?: string }
export type AgentAnswerTheme = "light" | "dark" | "auto"

export type AgentAnswerCardsProps = {
  question?: string
  answer?: string
  /** The reasons folded under "Thought for…". */
  steps?: string[]
  /** Seconds shown in "Thought for N seconds". */
  thoughtSeconds?: number
  cards?: AnswerCard[]
  more?: AnswerMore[]
  labels?: Partial<typeof LABELS>
  onCardClick?: (card: AnswerCard, index: number) => void
  onMoreClick?: (item: AnswerMore, index: number) => void
  onToggleMore?: (open: boolean) => void
  onToggleSteps?: (open: boolean) => void
  theme?: AgentAnswerTheme
  /** The demo page round the answer. false = just the answer. */
  backdrop?: boolean
  autoplay?: boolean
  autoplayIdle?: number
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

const LABELS = { thinking: "Thinking", thought: "Thought for {n} seconds", more: "Show {n} more", less: "Show less" }

export const DEMO_CARDS: AnswerCard[] = [
  { image: "https://i.pinimg.com/1200x/1c/ee/87/1cee87bc40caa8251d3396629a0825bd.jpg", name: "Nilgiri Hills", where: "India", when: "Oct – Feb" },
  { image: "https://i.pinimg.com/1200x/d3/c0/8b/d3c08bbff3f0a273f485bb2a5c1f8d3d.jpg", name: "Wadi Rum", where: "Jordan", when: "Nov – Mar" },
  { image: "https://i.pinimg.com/736x/72/53/db/7253dbde00963d44e0adb492b2043de3.jpg", name: "Naxos", where: "Greece", when: "Oct – Nov" },
]
export const DEMO_MORE: AnswerMore[] = [
  { name: "Aruba", where: "Caribbean", when: "Jan – Apr", image: "https://i.pinimg.com/1200x/08/44/37/084437fc34f7f1ae6823dbd56b3299cb.jpg", note: "Divi-divi trees bent by the trade winds, a calm west coast." },
  { name: "Curaçao", where: "Caribbean", when: "Jan – Apr", image: "https://i.pinimg.com/1200x/79/b4/f2/79b4f222c2a218239190edf980d034b3.jpg", note: "Old country houses with red roofs, warm and slow." },
  { name: "Erg Chebbi", where: "Morocco", when: "Oct – Apr", image: "https://i.pinimg.com/736x/86/48/70/864870fc3a2ee73f8d8ac4ae7d9a0660.jpg", note: "Soft dunes at the edge of the Sahara, cool mornings." },
  { name: "Mamoiada", where: "Sardinia", when: "Jan – Feb", image: "https://i.pinimg.com/1200x/8c/1d/ff/8c1dffb44b023134c104e832a6b0460e.jpg", note: "A mountain village with an old winter carnival of masks." },
]
const DEMO_Q = "What are the best places to visit this winter that feel calm, a little unreal, and not crowded?"
const DEMO_A = "Here are three calm places that look almost painted in winter. Each one is quiet in these months and easy to reach:"
const DEMO_STEPS = ["Looked at 60 places people saved for winter", "Kept the quiet ones, away from big crowds", "Picked the best months for each"]

const esc = (s: string) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.aac) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.aac) :where(*), :where(.aac) :where(*)::before, :where(.aac) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.aac) :where(ol, ul, menu) { list-style: revert; }
:where(.aac) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.aac) :where(a) { color: revert; text-decoration: revert; }
:where(.aac) :where(b, strong) { font-weight: revert; }
:where(.aac) :where(small, sub, sup) { font-size: revert; }
:where(.aac) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.aac) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.aac) :where(img, video) { max-width: revert; height: revert; }
:where(.aac) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.aac) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.aac) :where(textarea) { resize: revert; }
:where(.aac) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.aac) :where(summary) { display: revert; }
:where(.aac) ::placeholder { color: revert; opacity: revert; }
.aac { box-sizing: border-box; width: 100%; color: var(--ink); font-family: var(--font); line-height: normal; -webkit-font-smoothing: antialiased; --ease: cubic-bezier(.32,.08,.24,1); --pop: cubic-bezier(.34,1.56,.64,1); }
.aac.bd { min-height: 100vh; background: var(--page); display: grid; place-items: center; padding: 40px 24px; }
.aac *, .aac *::before, .aac *::after { box-sizing: border-box; margin: 0; }
.aac button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; letter-spacing: inherit; text-align: inherit; }
.aac :focus-visible { outline: 4px solid rgba(0,125,250,.5); outline-offset: 2px; border-radius: 8px; }
.aac .chat { width: min(760px, 100%); margin: 0 auto; }
.aac .q { display: flex; justify-content: flex-end; padding-right: 180px; opacity: 0; transform: translateY(8px); transition: opacity .5s, transform .6s var(--ease); }
.aac .q p { position: relative; background: var(--bub); border-radius: 24px; padding: 12px 18px; font-size: 17px; line-height: 1.3; letter-spacing: -.022em; max-width: 400px; }
.aac .q p::after { content: ""; position: absolute; right: -5px; bottom: 0; width: 16px; height: 14px; background: var(--bub); clip-path: path("M0 0 C2 8 8 13 16 14 C9 14 4 13 0 10 Z"); }
.aac .on .q { opacity: 1; transform: none; }
.aac .a { position: relative; display: grid; grid-template-columns: 34px minmax(0,1fr); column-gap: 16px; margin-top: 34px; }
.aac .av { grid-row: 1 / 3; display: flex; flex-direction: column; align-items: center; }
.aac .av i { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--ring); display: grid; place-items: center; background: var(--page); opacity: 0; transform: scale(.6); transition: opacity .35s, transform .5s var(--pop); }
.aac .on .av i { opacity: 1; transform: none; }
.aac .av i svg { width: 20px; height: 20px; overflow: visible; display: block; }
.aac .mg { transform-origin: 10px 10px; transition: transform .6s var(--ease); }
.aac .mg circle { fill: var(--ink); fill-opacity: 1; transform-origin: 10px 10px; transition: transform .6s var(--ease), fill-opacity .4s; }
.aac .core { fill: var(--page); transform-origin: 10px 10px; transition: transform .5s var(--pop); }
.aac .on:not(.done) .mg { animation: aac-turn 2.4s cubic-bezier(.6,0,.3,1) infinite; }
.aac .on:not(.done) .mg circle { fill-opacity: .55; }
.aac .on:not(.done) .mg circle:nth-child(1) { animation: aac-o1 1.2s ease-in-out infinite alternate; }
.aac .on:not(.done) .mg circle:nth-child(2) { animation: aac-o2 1.2s ease-in-out infinite alternate; }
.aac .on:not(.done) .mg circle:nth-child(3) { animation: aac-o3 1.2s ease-in-out infinite alternate; }
.aac .on:not(.done) .mg circle:nth-child(4) { animation: aac-o4 1.2s ease-in-out infinite alternate; }
.aac .on:not(.done) .core { transform: scale(0); }
@keyframes aac-turn { 0% { transform: rotate(0) } 50%, 100% { transform: rotate(90deg) } }
@keyframes aac-o1 { to { transform: translate(0,-1.6px) scale(.7) } }
@keyframes aac-o2 { to { transform: translate(1.6px,0) scale(.7) } }
@keyframes aac-o3 { to { transform: translate(0,1.6px) scale(.7) } }
@keyframes aac-o4 { to { transform: translate(-1.6px,0) scale(.7) } }
.aac .done .mg { animation: aac-settle .7s var(--pop); }
@keyframes aac-settle { from { transform: rotate(-45deg) scale(.85) } }
@media (hover: hover) { .aac .av i:hover .mg { transform: rotate(45deg); } }
.aac .wire { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; display: block; }
.aac .wire path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.aac .w1 { stroke: var(--wire); stroke-width: 1.5; stroke-dasharray: 1 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1.4s var(--ease) .25s; }
.aac .on .w1 { stroke-dashoffset: 0; }
.aac .w2 { stroke: var(--soft); stroke-width: 1.5; stroke-dasharray: .08 .92; stroke-dashoffset: .08; opacity: 0; transition: opacity .4s; }
.aac .on:not(.done) .w2 { opacity: 1; animation: aac-flow 1.1s linear infinite .9s; }
@keyframes aac-flow { from { stroke-dashoffset: .08 } to { stroke-dashoffset: -.6 } }
.aac .think { display: flex; align-items: center; gap: 7px; height: 34px; font-size: 16px; letter-spacing: -.018em; color: var(--soft); justify-self: start; opacity: 0; transition: opacity .4s; }
.aac .on .think { opacity: 1; }
.aac .tk { position: relative; width: 20px; height: 20px; display: grid; place-items: center; }
.aac .tk svg { width: 19px; height: 19px; overflow: visible; display: block; transform: scale(0); transition: transform .5s var(--pop); }
.aac .done .tk svg { transform: none; }
.aac .sp { position: absolute; width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid var(--track); border-top-color: var(--soft); animation: aac-sp .8s linear infinite; transition: opacity .2s; }
.aac .done .sp { opacity: 0; }
@keyframes aac-sp { to { transform: rotate(360deg) } }
.aac .lb { background: linear-gradient(90deg, var(--soft) 0 40%, var(--shine) 50%, var(--soft) 60% 100%) 0 0 / 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: aac-sh 1.4s linear infinite; }
.aac .done .lb { animation: none; background: none; color: var(--soft); }
@keyframes aac-sh { from { background-position: 100% 0 } to { background-position: -50% 0 } }
.aac .cv { width: 14px; height: 14px; display: block; transition: transform .3s var(--ease); opacity: 0; }
.aac .done .cv { opacity: 1; }
.aac .think[aria-expanded="true"] .cv { transform: rotate(180deg); }
@media (hover: hover) { .aac .done .think:hover .lb { color: var(--ink2); } .aac .done .think:hover { color: var(--ink2); } }
.aac .body { min-width: 0; position: relative; }
.aac .steps { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .45s var(--ease); }
.aac .steps > div { overflow: hidden; }
.aac .steps.open { grid-template-rows: 1fr; }
.aac .steps ol { list-style: none; padding: 4px 0 10px 14px; margin: 0 0 0 2px; border-left: 1.5px solid var(--track); display: flex; flex-direction: column; gap: 6px; font-size: 14px; line-height: 1.4; color: var(--soft); letter-spacing: -.01em; }
.aac .txt { font-size: 17px; line-height: 1.35; letter-spacing: -.022em; color: var(--ink); max-width: 500px; min-height: 69px; }
.aac .txt span { opacity: 0; transition: opacity .25s; }
.aac .txt span.in { opacity: 1; }
.aac .cards { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 22px; }
.aac .card { position: relative; display: block; width: 166px; height: 210px; border-radius: 18px; overflow: hidden; background: var(--tile); opacity: 0; transform: translateY(14px) scale(.97); transition: opacity .5s, transform .7s var(--ease); }
.aac .card.in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .aac .card { transform: none; } }
@media (hover: hover) { .aac .card.in:hover { transform: translateY(-3px); } }
.aac .card img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; display: block; opacity: 0; transition: opacity .5s, transform .6s var(--ease); }
.aac .card img.ok { opacity: 1; }
@media (hover: hover) { .aac .card:hover img { transform: scale(1.04); } }
.aac .card::after { content: ""; position: absolute; inset: auto 0 0 0; height: 80px; background: linear-gradient(to top, rgba(0,0,0,.55), transparent); pointer-events: none; transition: opacity .4s; }
.aac .chips { position: absolute; left: 8px; top: 8px; display: flex; gap: 4px; z-index: 2; transition: opacity .35s, transform .45s var(--ease); }
.aac .chips span { font-size: 11px; font-weight: 500; letter-spacing: -.005em; padding: 4px 8px; border-radius: 980px; background: rgba(255,255,255,.88); color: #1d1d1f; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }
.aac .card h5 { position: absolute; left: 10px; bottom: 10px; z-index: 2; font-size: 14px; font-weight: 500; letter-spacing: -.012em; color: #fff; transition: opacity .35s, transform .45s var(--ease); }
@media (hover: hover) {
  .aac .card .chips { opacity: 0; transform: translateY(-6px); }
  .aac .card h5 { opacity: 0; transform: translateY(6px); }
  .aac .card::after { opacity: 0; }
  .aac .card:hover .chips, .aac .card:focus-visible .chips, .aac .card.hv .chips { opacity: 1; transform: none; }
  .aac .card:hover h5, .aac .card:focus-visible h5, .aac .card.hv h5 { opacity: 1; transform: none; transition-delay: .04s; }
  .aac .card:hover::after, .aac .card:focus-visible::after, .aac .card.hv::after { opacity: 1; }
}
.aac .more { width: 166px; height: 210px; border-radius: 18px; border: 1.5px dashed var(--dash); color: var(--soft); font-size: 14px; font-weight: 500; letter-spacing: -.01em; display: grid; place-items: center; text-align: center; opacity: 0; transition: opacity .5s, border-color .2s, color .2s, background-color .2s; }
.aac .more.in { opacity: 1; }
@media (hover: hover) { .aac .more:hover { border-color: var(--dashH); color: var(--ink2); background: var(--row); } }
.aac .list { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .5s var(--ease); }
.aac .list > div { overflow: hidden; }
.aac .list.open { grid-template-rows: 1fr; }
.aac .lw { position: relative; margin-top: 18px; }
.aac .list ul { list-style: none; padding: 0; margin: 0; max-width: 540px; }
.aac .list li { display: grid; grid-template-columns: minmax(0,1fr) 140px 96px; gap: 12px; align-items: baseline; padding: 12px 10px; margin: 0 -10px; border-radius: 10px; font-size: 15px; letter-spacing: -.012em; cursor: pointer; opacity: 0; transform: translateY(4px); transition: opacity .4s, transform .5s var(--ease), background-color .2s; }
.aac .list li + li { box-shadow: 0 -1px 0 var(--sep); }
.aac .list li span { transition: transform .35s var(--ease); }
.aac .list li.hv { background: var(--row); box-shadow: none; }
.aac .list li.hv + li { box-shadow: none; }
.aac .list li.hv span { transform: translateX(3px); }
.aac .list li:focus-visible { outline: none; background: var(--row); }
.aac .list li i, .aac .list li em { font-style: normal; color: var(--soft); }
.aac .list li em { text-align: right; font-variant-numeric: tabular-nums; }
.aac .list.open li { opacity: 1; transform: none; }
.aac .list li:nth-child(2) { transition-delay: .04s } .aac .list li:nth-child(3) { transition-delay: .08s } .aac .list li:nth-child(4) { transition-delay: .12s } .aac .list li:nth-child(5) { transition-delay: .16s } .aac .list li:nth-child(6) { transition-delay: .2s }
.aac .peek { position: absolute; left: 0; top: 0; width: 196px; min-height: 118px; border-radius: 16px; padding: 14px; overflow: hidden; pointer-events: none; display: flex; flex-direction: column; justify-content: flex-start; background: var(--bub); opacity: 0; scale: .92; transition: opacity .25s, scale .35s var(--ease); will-change: transform; z-index: 5; }
.aac .peek.in { opacity: 1; scale: 1; }
.aac .peek img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; display: block; opacity: 0; transition: opacity .35s; }
.aac .peek img.ok { opacity: 1; }
.aac .peek b { position: relative; font-weight: 500; font-size: 14px; letter-spacing: -.012em; color: var(--ink); }
.aac .peek small { position: relative; font-size: 12px; color: var(--ink3); margin-top: 2px; }
.aac .peek p { position: relative; margin-top: 10px; font-size: 13px; line-height: 1.4; letter-spacing: -.008em; color: var(--ink2); }
.aac .peek.ph { width: 168px; height: 212px; min-height: 0; justify-content: flex-end; }
.aac .peek.ph p { display: none; }
.aac .peek.ph::after { content: ""; position: absolute; inset: auto 0 0 0; height: 60%; background: linear-gradient(to top, rgba(0,0,0,.5), transparent); }
.aac .peek.ph b, .aac .peek.ph small { z-index: 1; color: #fff; }
.aac .peek.ph small { color: rgba(255,255,255,.8); }
.aac .peek.swap b, .aac .peek.swap small { animation: aac-sw .35s var(--ease); }
.aac .peek.swap p { animation: aac-sw .35s var(--ease) .03s backwards; }
@keyframes aac-sw { from { opacity: 0; transform: translateY(4px) } }
@media (max-width: 700px) { .aac .q { padding-right: 0; } .aac .list li { grid-template-columns: minmax(0,1fr) auto; } .aac .list li i { display: none; } .aac .peek { display: none; } }
@media (prefers-reduced-motion: reduce) { .aac *, .aac *::before, .aac *::after { transition: none !important; animation: none !important; } }`

type Tone = Record<"page" | "ink" | "ink2" | "ink3" | "soft" | "bub" | "ring" | "wire" | "track" | "shine" | "tile" | "dash" | "dashH" | "row" | "sep", string>
const LIGHT: Tone = { page: "#ffffff", ink: "#1d1d1f", ink2: "#424245", ink3: "#6e6e73", soft: "#8a8a8e", bub: "#efefef", ring: "#e5e5e7", wire: "#e4e4e7", track: "#ececee", shine: "#d2d2d6", tile: "#ececee", dash: "#dcdce0", dashH: "#bdbdc2", row: "#f7f7f8", sep: "#f2f2f4" }
const DARK: Tone = { page: "#0e0e0f", ink: "#f5f5f7", ink2: "#d2d2d7", ink3: "#a1a1a6", soft: "#86868b", bub: "#1f1f21", ring: "#2a2a2d", wire: "#2c2c2f", track: "#262629", shine: "#4a4a4e", tile: "#1c1c1e", dash: "#3a3a3d", dashH: "#55555a", row: "#18181a", sep: "#1c1c1e" }

type Opts = {
  q: string; a: string; steps: string[]; secs: number; cards: AnswerCard[]; more: AnswerMore[]; L: typeof LABELS
  autoplay: boolean; idle: number; uid: string
  cb: { card: (i: number) => void; item: (i: number) => void; more: (o: boolean) => void; steps: (o: boolean) => void }
}

function createEngine(host: HTMLElement, o: Opts) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const gid = "aac-g" + o.uid
  host.innerHTML = `<div class="chat">
  <div class="q"><p>${esc(o.q)}</p></div>
  <div class="a"><svg class="wire" aria-hidden="true"><path class="w1" pathLength="1"/><path class="w2" pathLength="1"/></svg>
    <div class="av"><i aria-hidden="true"><svg viewBox="0 0 20 20"><g class="mg"><circle cx="10" cy="6.6" r="3.4"/><circle cx="13.4" cy="10" r="3.4"/><circle cx="10" cy="13.4" r="3.4"/><circle cx="6.6" cy="10" r="3.4"/></g><circle class="core" cx="10" cy="10" r="1.6"/></svg></i></div>
    <button type="button" class="think" aria-expanded="false"><span class="tk"><span class="sp"></span><svg viewBox="0 0 20 20" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ea2ff"/><stop offset="1" stop-color="#0a78f0"/></linearGradient></defs><path class="badge" fill="url(#${gid})" stroke="url(#${gid})" stroke-width="2.2" stroke-linejoin="round"/><path d="m6.6 10.3 2.3 2.2 4.5-4.9" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="lb">${esc(o.L.thinking)}</span><svg class="cv" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 5.5 3.5 3.5 3.5-3.5"/></svg></button>
    <div class="body">
      <div class="steps"><div><ol>${o.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div></div>
      <p class="txt" aria-live="polite"></p>
      <div class="cards"></div>
      <div class="list"><div><div class="lw"><ul>${o.more.map((m, i) => `<li data-i="${i}" tabindex="0"><span>${esc(m.name)}</span><i>${esc(m.where)}</i><em>${esc(m.when)}</em></li>`).join("")}</ul></div></div></div>
      <div class="peek" aria-hidden="true"><img alt=""><b></b><small></small><p></p></div>
    </div>
  </div>
</div>`
  const $ = <T extends Element = HTMLElement>(s: string) => host.querySelector(s) as unknown as T
  const chat = $(".chat"), aEl = $(".a"), think = $<HTMLButtonElement>(".think"), lb = $(".lb"), stepsEl = $(".steps"), txt = $(".txt")
  const cardsEl = $(".cards"), list = $(".list"), ul = $("ul"), peek = $(".peek"), body = $(".body"), w1 = $(".w1"), w2 = $(".w2")
  const pimg = peek.querySelector("img") as HTMLImageElement, pb = peek.querySelector("b")!, psm = peek.querySelector("small")!, pp = peek.querySelector("p")!
  let dead = false, timers: number[] = [], moreBtn: HTMLButtonElement | null = null

  // the verified tick: a soft 12-bump badge whose corners are rounded by its own stroke
  let d = ""; for (let i = 0; i < 24; i++) { const r = i % 2 ? 7.4 : 9, a = i / 24 * Math.PI * 2 - Math.PI / 2; d += (i ? "L" : "M") + (10 + Math.cos(a) * r * .86).toFixed(2) + " " + (10 + Math.sin(a) * r * .86).toFixed(2) }
  $(".badge").setAttribute("d", d + "Z")

  const later = (f: () => void, ms: number) => { timers.push(window.setTimeout(() => { if (!dead) f() }, reduce ? 0 : ms)) }
  const moreLabel = (open: boolean) => open ? o.L.less : o.L.more.replace("{n}", String(o.more.length))

  function setSteps(open: boolean) { think.setAttribute("aria-expanded", String(open)); stepsEl.classList.toggle("open", open) }
  function setList(open: boolean) { list.classList.toggle("open", open); if (moreBtn) { moreBtn.textContent = moreLabel(open); moreBtn.setAttribute("aria-expanded", String(open)) } if (!open) hidePeek() }

  function makeCard(c: AnswerCard, i: number) {
    const el = document.createElement("button"); el.type = "button"; el.className = "card"; el.setAttribute("aria-label", c.name + ", " + c.where + ", " + c.when)
    el.innerHTML = `<img alt="" src="${esc(c.image)}" decoding="async"><div class="chips"><span>${esc(c.when)}</span><span>${esc(c.where)}</span></div><h5>${esc(c.name)}</h5>`
    const img = el.querySelector("img")!; const ok = () => img.classList.add("ok"); if (img.complete && img.naturalWidth) ok(); else img.onload = ok
    el.onclick = () => o.cb.card(i); return el
  }

  // the wire: from under the mark straight down, then a soft turn into the first card
  function wire() {
    const first = cardsEl.firstElementChild; if (!first) return
    const A = aEl.getBoundingClientRect(), av = $(".av i").getBoundingClientRect(), c = first.getBoundingClientRect()
    const x = av.left + av.width / 2 - A.left, y0 = av.bottom - A.top + 6, yc = c.top - A.top + Math.min(c.height / 2, 110), r = 14, x2 = c.left - A.left - 8
    const p = yc - r > y0 && x2 > x + r ? `M${x} ${y0} V${yc - r} Q${x} ${yc} ${x + r} ${yc} H${x2}` : ""
    w1.setAttribute("d", p); w2.setAttribute("d", p)
  }
  const ro = new ResizeObserver(() => wire()); ro.observe(aEl)

  function play() {
    timers.forEach(clearTimeout); timers = []
    chat.className = "chat"; setList(false); setSteps(false); lb.textContent = o.L.thinking; cardsEl.innerHTML = ""
    const words = o.a.split(" "); txt.innerHTML = words.map(w => `<span>${esc(w)} </span>`).join("")
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!dead) chat.classList.add("on") }))
    later(() => { chat.classList.add("done"); lb.textContent = o.L.thought.replace("{n}", String(o.secs)) }, 2600)
    const spans = Array.from(txt.children); spans.forEach((sp, i) => later(() => sp.classList.add("in"), 2900 + i * 38))
    const t0 = 2900 + spans.length * 38 + 150
    o.cards.forEach((c, i) => { const el = makeCard(c, i); cardsEl.appendChild(el); later(() => el.classList.add("in"), t0 + i * 110) })
    if (o.more.length) {
      const m = document.createElement("button"); m.type = "button"; m.className = "more"; m.setAttribute("aria-expanded", "false"); m.textContent = moreLabel(false)
      m.onclick = () => { const open = !list.classList.contains("open"); setList(open); o.cb.more(open) }
      moreBtn = m; cardsEl.appendChild(m); later(() => m.classList.add("in"), t0 + o.cards.length * 110)
    }
    // the wire follows the first card once it has landed
    later(wire, t0 + 760); requestAnimationFrame(wire)
    return t0 + o.cards.length * 110 + 600
  }

  think.onclick = () => { if (!chat.classList.contains("done")) return; const open = think.getAttribute("aria-expanded") !== "true"; setSteps(open); o.cb.steps(open) }

  // the peek: a small card beside the list, level with the row, gliding from row to row
  let px = 0, py = 0, tx = 0, ty = 0, raf = 0, cur = -1, hvLi: Element | null = null
  function loop() { px += (tx - px) * .18; py += (ty - py) * .18; peek.style.transform = `translate(${px}px,${py}px)`; raf = Math.abs(tx - px) + Math.abs(ty - py) > .3 && !dead ? requestAnimationFrame(loop) : 0 }
  function aim(li: Element) { const B = body.getBoundingClientRect(), r = ul.getBoundingClientRect(), l = li.getBoundingClientRect(); tx = r.right - B.left + 20; ty = Math.max(r.top - B.top, l.top - B.top + l.height / 2 - peek.offsetHeight / 2) }
  function showPeek(li: Element) {
    const i = Number((li as HTMLElement).dataset.i), m = o.more[i]
    if (hvLi !== li) { hvLi?.classList.remove("hv"); li.classList.add("hv"); hvLi = li }
    if (cur !== i) {
      cur = i; pb.textContent = m.name; psm.textContent = m.where + " · " + m.when; pp.textContent = m.note || ""
      if (m.image) { pimg.classList.remove("ok"); pimg.onload = () => pimg.classList.add("ok"); pimg.src = m.image; if (pimg.complete && pimg.naturalWidth) pimg.classList.add("ok"); peek.classList.add("ph") }
      else { pimg.removeAttribute("src"); pimg.classList.remove("ok"); peek.classList.remove("ph") }
      peek.classList.remove("swap"); void peek.offsetWidth; peek.classList.add("swap")
    }
    const first = !peek.classList.contains("in"); aim(li); if (first) { px = tx; py = ty + 8 }
    peek.classList.add("in"); if (!raf) raf = requestAnimationFrame(loop)
  }
  function hidePeek() { peek.classList.remove("in"); hvLi?.classList.remove("hv"); hvLi = null; cur = -1 }
  const liOf = (e: Event) => (e.target as Element).closest?.("li")
  const onMove = (e: PointerEvent) => { if (e.pointerType === "touch") return; const li = liOf(e); if (li) showPeek(li) }
  const onClick = (e: Event) => { const li = liOf(e); if (li) o.cb.item(Number((li as HTMLElement).dataset.i)) }
  const onKeyLi = (e: KeyboardEvent) => { if (e.key !== "Enter" && e.key !== " ") return; const li = liOf(e); if (li) { e.preventDefault(); o.cb.item(Number((li as HTMLElement).dataset.i)) } }
  const onFocus = (e: Event) => { const li = liOf(e); if (li) showPeek(li) }
  ul.addEventListener("pointermove", onMove); ul.addEventListener("pointerleave", hidePeek); ul.addEventListener("click", onClick)
  ul.addEventListener("keydown", onKeyLi); ul.addEventListener("focusin", onFocus); ul.addEventListener("focusout", hidePeek)

  // demo tour: play, open the reasons, show a card's hover, open the list and walk the peek, then again
  let touring = o.autoplay && !reduce, idleT = 0, tourT: number[] = []
  const tl = (f: () => void, ms: number) => { tourT.push(window.setTimeout(() => { if (!dead && touring) f() }, ms)) }
  function tour() {
    tourT.forEach(clearTimeout); tourT = []
    const end = play(); let t = end + 900
    tl(() => { setSteps(true) }, t); t += 1900
    tl(() => { setSteps(false) }, t); t += 700
    const cs = Array.from(cardsEl.querySelectorAll(".card"))
    cs.forEach((c, i) => { tl(() => { cs.forEach(x => x.classList.remove("hv")); c.classList.add("hv") }, t + i * 900) }); t += cs.length * 900
    tl(() => { cs.forEach(x => x.classList.remove("hv")) }, t); t += 400
    if (o.more.length) {
      tl(() => setList(true), t); t += 900
      const lis = Array.from(ul.children)
      lis.forEach((li, i) => tl(() => showPeek(li), t + i * 1300)); t += lis.length * 1300
      tl(() => hidePeek(), t); t += 600
      tl(() => setList(false), t); t += 1200
    } else t += 1500
    tl(tour, t)
  }
  const quiet = (e: Event) => {
    if (!e.isTrusted || !o.autoplay || reduce) return
    if (touring) { touring = false; tourT.forEach(clearTimeout); tourT = []; Array.from(cardsEl.querySelectorAll(".hv")).forEach(x => x.classList.remove("hv")); if (!chat.classList.contains("done")) { timers.forEach(clearTimeout); timers = []; finish() } }
    clearTimeout(idleT); idleT = window.setTimeout(() => { touring = true; tour() }, o.idle)
  }
  // when a touch stops the tour mid-answer, show the whole answer at once
  function finish() {
    chat.classList.add("on", "done"); lb.textContent = o.L.thought.replace("{n}", String(o.secs))
    Array.from(txt.children).forEach(s => s.classList.add("in")); Array.from(cardsEl.children).forEach(c => c.classList.add("in")); wire()
  }
  host.addEventListener("pointerdown", quiet, true); host.addEventListener("keydown", quiet, true)
  if (touring) tour(); else play()

  return {
    destroy() {
      dead = true; timers.forEach(clearTimeout); tourT.forEach(clearTimeout); clearTimeout(idleT); cancelAnimationFrame(raf); ro.disconnect()
      ul.removeEventListener("pointermove", onMove); ul.removeEventListener("pointerleave", hidePeek); ul.removeEventListener("click", onClick)
      ul.removeEventListener("keydown", onKeyLi); ul.removeEventListener("focusin", onFocus); ul.removeEventListener("focusout", hidePeek)
      host.removeEventListener("pointerdown", quiet, true); host.removeEventListener("keydown", quiet, true); host.innerHTML = ""
    },
  }
}

let seq = 0
export default function AgentAnswerCards(props: AgentAnswerCardsProps) {
  const {
    question = DEMO_Q, answer = DEMO_A, steps = DEMO_STEPS, thoughtSeconds = 4, cards = DEMO_CARDS, more = DEMO_MORE, labels,
    theme = "light", backdrop = true, autoplay, autoplayIdle = 6000, fontFamily = "Inter, system-ui, -apple-system, sans-serif", loadFont = true, className, style,
  } = props
  const hostRef = useRef<HTMLDivElement>(null)
  const uid = useRef(""); if (!uid.current) uid.current = String(++seq)
  const cb = useRef(props); cb.current = props
  const [dark, setDark] = useState(theme === "dark")
  const tour = autoplay ?? backdrop
  const key = JSON.stringify([question, answer, steps, thoughtSeconds, cards, more, labels, tour, autoplayIdle])

  useEffect(() => {
    if (!loadFont || document.querySelector("link[data-aac-font]")) return
    const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.aacFont = ""
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l)
  }, [loadFont])
  useEffect(() => {
    if (theme !== "auto") { setDark(theme === "dark"); return }
    const mq = window.matchMedia("(prefers-color-scheme: dark)"); const on = () => setDark(mq.matches); on()
    mq.addEventListener("change", on); return () => mq.removeEventListener("change", on)
  }, [theme])
  useEffect(() => {
    const host = hostRef.current; if (!host) return
    const e = createEngine(host, {
      q: question, a: answer, steps, secs: thoughtSeconds, cards, more, L: { ...LABELS, ...labels }, autoplay: tour, idle: autoplayIdle, uid: uid.current,
      cb: {
        card: i => cb.current.onCardClick?.(cards[i], i), item: i => cb.current.onMoreClick?.(more[i], i),
        more: op => cb.current.onToggleMore?.(op), steps: op => cb.current.onToggleSteps?.(op),
      },
    })
    return () => e.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const T = dark ? DARK : LIGHT
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => ["--" + k, v])) as React.CSSProperties
  return (
    <div className={"aac" + (backdrop ? " bd" : "") + (className ? " " + className : "")} style={{ ...vars, ["--font" as string]: fontFamily, colorScheme: dark ? "dark" : "light", ...style }}>
      <style>{CSS}</style>
      <div ref={hostRef} style={{ display: "contents" }} />
    </div>
  )
}
```
