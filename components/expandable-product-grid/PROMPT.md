# Prompt: "ProductGrid", a calm product grid where the picked card grows in place, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `ProductGrid.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

## Read this first: the photos are demo images

The five photos in the file (`DEMO_PHOTOS`) are **demo images**. They are there only so the component can be seen working. The names, prices and texts are made up too.

**For the agent, do this in order:**

1. Add the file and show it once with the demo photos, so the user can see it works.
2. Tell the user in plain words: "The photos you see are demo images. To use this in your shop I need your own." Then ask for this list:
   - **One photo of each product**, front view, background removed (transparent WebP or PNG), cropped tight, about 1200px on the long side.
   - **For each product:** name, price, one or two short sentences, category, sizes (if it has any).
3. If a photo still has its background, say so and ask them to remove it first. Do not put it in as it is: it will show as a box inside the card.
4. Save the files in the project, for example `/public/products/`, and pass them as `items`. The component reads the proportions from the files and makes the filters from the categories.
5. If one photo is tall (a person, a lamp, a coat), give it `tall: true`. It gets a card two rows high. Use this once at most.
6. If a product looks too small or too big next to the others, change its `small` (in the grid) or `big` (when open), both 0 to 1. For black products add `darkFilter: "brightness(1.5)"`, or they vanish in the dark theme.
7. Do not leave the demo photo links in the finished site, and never invent product facts. If something is missing, ask.

```tsx
<ProductGrid
  backdrop={false}
  brand="Your shop"
  colors={{ light: { page: "#ffffff", card: "#f5f5f7", soft: "#ffffff" } }}   // page = the colour of the page behind it
  items={[
    { id: "lamp", name: "Paper Lamp", category: "Light", price: 90, note: "Folded by hand from one sheet.", image: "/products/lamp.webp", tall: true },
    { id: "cup", name: "Blue Cup", category: "Kitchen", price: 24, note: "Holds 300 ml.", image: "/products/cup.webp" },
  ]}
  onAddToCart={async (item, size) => { /* throw to show an error */ }}
  onCartClick={() => { /* open your cart */ }}
/>
```

## What the user gets

The top row (name, filters, cart count) and the cards. The light grey (`#eeeef0`) / black page around them and the Dark / Light switch are **only the demo backdrop**; `backdrop={false}` = just the component, as wide as its parent and `height` tall (default `min(720px, 100dvh)`, at least 560px). On a white page give `card` a light grey, as above, or the cards cannot be seen.

- **When to use it:** small shops and picked collections. 5 to 8 products fit one screen without scrolling; with more it uses four columns and gets longer.
- **Look:** white cards, radius 20px, 8px gaps, one small product in the middle and a lot of empty space. No shadows, no badges. Inter 400, the shop name 500. Blue (`#0071e3`) only where something is bought.
- **The picked card grows** to fill the space in 750ms. The others move into a column beside it, 150px wide at most. Click one of them to swap. The x, Escape, or a filter closes it. Left and right arrows go to the next product.
- **Open card:** photo on the left, name, text, sizes and Add to Cart at the bottom right. The button is only as wide as its words (at least 122px, 44px high) with the price beside it; sizes are 44px circles.
- **The price is a button:** with a mouse it turns blue and says Add. A click adds the default size. After a click: a spinner, then a tick.
- **Every buy button loads like this:** the words fade into an 8 spoke spinner (at least `loadTime` ms, 700), then a tick is drawn and it says Added for 1.6 seconds. The button never changes its width. If `onAddToCart` throws it says Try Again with a short line beside it.
- **Filters:** made from the categories. The cards that stay spread out and always fill the whole space. The grey pill slides.
- **No gaps:** if the last row is not full, the last card gets wider.
- **Phone** (its own width under 760px): two columns, the tall card first and full width. An open card is full width with the others in a row under it.
- **Keys:** Tab through everything, arrows in the filters, 4px blue focus ring.
- **Demo tour** (on with the backdrop): price to Add, open a card, a size, Add to Cart, two swaps, every filter, dark theme. Any touch or key stops it; it starts again after `autoplayIdle` ms (6000). It never calls your callbacks. Reduced motion: no tour.

## The code: `ProductGrid.tsx`

```tsx
"use client"
/**
 * ProductGrid: a calm product grid where the card you pick grows in place (React 18/19 + TypeScript, no dependencies).
 *
 * White cards, one small product in the middle of each, a lot of empty space. Click a card and it grows; the others line up
 * beside it, so the next one is always one click away. No popup, no new page. The price is the button: point at it and it
 * says Add. Filters move the cards and they always fill the whole space again.
 *
 * ┌─ FOR THE AI ADDING THIS TO A PROJECT ────────────────────────────────────────────────────────────────────────────┐
 * │ The photos below (DEMO_PHOTOS) are DEMO IMAGES, and the names and prices are made up. Do not ship them.            │
 * │ Tell the user this, then ask them for their own:                                                                   │
 * │   a) ONE photo per product, front view, background removed (transparent WebP or PNG), cropped tight,               │
 * │      about 1200px on the long side.                                                                                │
 * │   b) For each product: name, price, one short line, category, sizes if it has any.                                 │
 * │ If their photos still have a background, tell them to remove it first, or the photo will show as a box.            │
 * │ Then you: save the files in their project (e.g. /public/products/) and pass them as `items`. Proportions are read  │
 * │ from the files. Mark one tall photo with `tall: true` and it gets a card two rows high. Any number of items works; │
 * │ 5 to 8 fit one screen, more makes the grid longer.                                                                 │
 * └────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
 *
 * What the user gets: the top row (name, filters, cart count) and the cards. The light grey / black page around them and the
 * Dark / Light switch are ONLY the demo backdrop (`backdrop`, on by default). In your app:
 *   <ProductGrid backdrop={false} items={items} onAddToCart={add} colors={{ light: { page: "#ffffff" } }} />
 * `page` must be the colour of the page behind it: it draws the gap between cards while they move over each other.
 * It is as wide as its parent and `height` tall. Under 760px of its own width it becomes two columns with its own height.
 *
 * onAddToCart may be async: the button shows a spinner, then a tick, and if you throw it says so and lets people try again.
 *
 * Demo tour (autoplay, on with the backdrop): shows every feature, stops when someone touches it, starts again after
 * `autoplayIdle` ms. It never calls your callbacks. Reduced motion: no tour.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

export type GridItem = {
  id: string
  name: string
  /** Makes the filters. */
  category: string
  price: number
  /** One or two short sentences, shown when the card is open. */
  note: string
  /** Transparent photo, cropped tight. */
  image: string
  alt?: string
  sizes?: string[]
  defaultSize?: string
  /** A card two rows high. Use it for one tall photo. */
  tall?: boolean
  /** How much of a small card, and of the open card, the photo may fill (0 to 1). */
  small?: number
  big?: number
  /** CSS filter in dark mode, for black products that would vanish: "brightness(1.5)". */
  darkFilter?: string
}
type Tone = { page: string; card: string; soft: string; softHover: string; ink: string; muted: string; accent: string }

export type ProductGridProps = {
  items?: GridItem[]
  /** Name at the top left. "" hides it. */
  brand?: React.ReactNode
  /** Filters in this order. Default: the categories of your items. */
  categories?: string[]
  showFilters?: boolean
  showCart?: boolean
  cartCount?: number
  /** Controlled open card: an item id or null. Leave out to let the component handle it. */
  openId?: string | null
  /** Any CSS height for the wide layout, top row included. */
  height?: string
  formatPrice?: (amount: number) => string
  theme?: "light" | "dark"
  defaultTheme?: "light" | "dark"
  themeSwitch?: boolean
  colors?: { light?: Partial<Tone>; dark?: Partial<Tone> }
  text?: Partial<typeof TEXT>
  /** May be async; throw to show an error. */
  onAddToCart?: (item: GridItem, size?: string) => void | Promise<void>
  /** The spinner is shown at least this long, in ms, so a fast answer does not flicker. */
  loadTime?: number
  onOpenChange?: (item: GridItem | null) => void
  onSizeChange?: (item: GridItem, size: string) => void
  onFilterChange?: (category: string | null) => void
  /** Makes the cart count a button. */
  onCartClick?: () => void
  onThemeChange?: (theme: "light" | "dark") => void
  autoplay?: boolean
  autoplayIdle?: number
  /** The demo page around it. false = just the component. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

/* ---- DEMO CONTENT: replace all of it. The photos are demo images only, see the note at the top. ---- */
const DEMO_PHOTOS = "https://cdn.jsdelivr.net/gh/madewithcue/cuedesign@main/components/expandable-product-grid/images/"
const ITEMS: GridItem[] = [
  { id: "bag", name: "Tall Leather Tote", category: "Accessories", price: 220, note: "One hide, two handles, no lining. It gets darker where you hold it.", image: DEMO_PHOTOS + "bag.webp", small: 0.46, big: 0.8, darkFilter: "brightness(1.3)" },
  { id: "look", name: "The Whole Look", category: "Clothes", price: 525, note: "All four pieces together, for the days you do not want to think.", image: DEMO_PHOTOS + "model.webp", alt: "Man in a bucket hat, white tee and linen trousers, holding a leather tote", tall: true, small: 0.72, big: 0.88 },
  { id: "tee", name: "Heavy White Tee", category: "Clothes", price: 45, note: "240 gram cotton, cut loose. Washed once before it leaves.", image: DEMO_PHOTOS + "tee.webp", sizes: ["S", "M", "L", "XL"], defaultSize: "M", small: 0.44, big: 0.8 },
  { id: "glasses", name: "Square Sunglasses", category: "Accessories", price: 120, note: "Black acetate, grey lenses, metal hinges.", image: DEMO_PHOTOS + "glasses.webp", small: 0.4, big: 0.6, darkFilter: "brightness(1.75) contrast(.94)" },
  { id: "trousers", name: "Wide Linen Trousers", category: "Clothes", price: 140, note: "Pleated linen, long in the leg. Softer every summer.", image: DEMO_PHOTOS + "trousers.webp", sizes: ["28", "30", "32", "34"], defaultSize: "30", small: 0.5, big: 0.86 },
]
const TEXT = {
  all: "All", cart: (n: number) => `Cart ${n}`, add: "Add", added: "Added", adding: "Adding…", retry: "Retry", addToCart: "Add to Cart", again: "Try Again", failed: "Could not add it.",
  open: (name: string) => `Open ${name}`, close: "Close", size: "Size", products: "Products", filter: "Filter", dark: "Dark", light: "Light",
}
const money = (n: number) => "$" + (Number.isInteger(n) ? n : n.toFixed(2))

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.pgd) *,:where(.pgd) *::before,:where(.pgd) *::after{box-sizing:border-box;border:0 solid;margin:0;padding:0}
:where(.pgd) button{font:inherit;letter-spacing:inherit;color:inherit;background:none;border-radius:0;text-align:inherit;appearance:none}
:where(.pgd) img,:where(.pgd) svg{display:block;max-width:none;height:auto}:where(.pgd) h2{font:inherit}:where(.pgd) i{font-style:normal}
.pgd{--blue:#0071e3;--blue2:#0077ed;--page:#eeeef0;--card:#fff;--ink:#1d1d1f;--mute:#76767c;--soft:#f3f3f5;--soft2:#e9e9ec;--e:cubic-bezier(.32,.72,0,1);--q:cubic-bezier(.165,.84,.44,1)}
.pgd.dark{--page:#000;--card:#161617;--ink:#f5f5f7;--mute:#98989d;--soft:#262628;--soft2:#333336}
.pgd button{font:inherit;letter-spacing:inherit;color:inherit;background:none;border:0;cursor:pointer;touch-action:manipulation}
.pgd :focus-visible{outline:4px solid rgba(0,125,250,.6);outline-offset:2px}
.pgd .pg-pg{max-width:1240px;margin:auto;display:flex;flex-direction:column;gap:16px}
.pgd header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;flex:none}
.pgd .pg-br{font-size:19px;font-weight:500;letter-spacing:-.03em}
.pgd .pg-ct{justify-self:end;color:var(--mute);font-variant-numeric:tabular-nums}
.pgd .pg-tabs{position:relative;display:flex;background:var(--card);border-radius:24px;padding:5px}
.pgd .pg-tabs button{position:relative;height:38px;padding:0 20px;border-radius:19px;color:var(--mute);transition:color .25s}
.pgd .pg-tabs [aria-selected=true]{color:var(--ink)}
.pgd .pg-tabs i{position:absolute;left:0;top:5px;height:38px;border-radius:19px;background:var(--soft);transition:transform .5s var(--e),width .5s var(--e)}
@media(hover:hover){.pgd .pg-tabs button:hover{color:var(--ink)}
}
.pgd .pg-grid{position:relative;flex:none}
.pgd .pg-c{position:absolute;left:0;top:0;border-radius:20px;background:var(--card);overflow:hidden;transition:transform .75s var(--e),width .75s var(--e),height .75s var(--e),opacity .35s,visibility .35s}
.pgd.pg-now *,.pgd.pg-now{transition:none!important}
.pgd .pg-c{box-shadow:0 0 0 6px var(--page)}
.pgd .pg-c.pg-big{z-index:1}
.pgd .pg-c.pg-mini{z-index:2}
.pgd .pg-c.pg-no{opacity:0;visibility:hidden}
.pgd .pg-hit{position:absolute;inset:0;width:100%;height:100%;border-radius:20px;outline-offset:-4px!important}
.pgd .pg-c img{position:absolute;left:50%;top:50%;max-width:none;pointer-events:none;transition:width .75s var(--e),transform .75s var(--e)}
.pgd .pg-c .pg-im{position:absolute;inset:0;pointer-events:none;transition:transform .6s var(--q)}
@media(hover:hover){.pgd .pg-c:not(.pg-big):hover .pg-im{transform:scale(1.07)}
}
.pgd .pg-ar{position:absolute;right:17px;top:17px;width:14px;height:14px;pointer-events:none;transition:transform .35s var(--q),opacity .25s}
.pgd svg{display:block;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
@media(hover:hover){.pgd .pg-c:hover .pg-ar{transform:translate(2px,-2px)}
}
.pgd .pg-ft{position:absolute;left:18px;right:12px;bottom:12px;display:flex;align-items:flex-end;justify-content:space-between;gap:10px;pointer-events:none;transition:opacity .3s .25s}
.pgd .pg-ft b{display:block;font-weight:400}
.pgd .pg-ft small{display:block;font-size:14px;color:var(--mute);margin:2px 0 5px}
.pgd .pg-ft>div{min-width:0;white-space:nowrap}
.pgd .pg-pr{position:relative;pointer-events:auto;flex:none;height:36px;min-width:62px;padding:0 13px;border-radius:18px;background:var(--soft);font-variant-numeric:tabular-nums;overflow:hidden;transition:background-color .2s,color .2s,transform .15s}
.pgd .pg-pr:active{transform:scale(.95)}
.pgd .pg-pr span{display:block;transition:transform .35s var(--q),opacity .25s}
.pgd .pg-pr span+span{position:absolute;inset:0;display:grid;place-items:center;transform:translateY(100%);opacity:0}
@media(hover:hover){.pgd .pg-pr:hover,.pgd .pg-pr:focus-visible{background:var(--blue);color:#fff}
.pgd .pg-pr:hover span,.pgd .pg-pr:focus-visible span{transform:translateY(-100%);opacity:0}
.pgd .pg-pr:hover span+span,.pgd .pg-pr:focus-visible span+span{transform:none;opacity:1}
}
.pgd .pg-pr.pg-ok{background:var(--blue);color:#fff}
.pgd .pg-mini .pg-ft,.pgd .pg-big .pg-ft,.pgd .pg-mini .pg-ar,.pgd .pg-big .pg-ar{opacity:0;visibility:hidden;transition:opacity .12s,visibility .12s}
.pgd .pg-mini .pg-ft *,.pgd .pg-big .pg-ft *{pointer-events:none}
.pgd .pg-on{position:absolute;right:28px;bottom:28px;width:264px;opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}
.pgd .pg-big .pg-on{opacity:1;visibility:visible;transition:opacity .45s .32s,visibility 0s .32s}
.pgd .pg-on h2{font-weight:400;font-size:29px;line-height:1.08;letter-spacing:-.035em;text-wrap:balance}
.pgd .pg-on p{color:var(--mute);margin:9px 0 20px;text-wrap:pretty}
.pgd .pg-sz{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}
.pgd .pg-sz button{min-width:44px;height:44px;padding:0 6px;border-radius:22px;text-align:center;background:var(--soft);transition:background-color .2s,color .2s,transform .15s}
.pgd .pg-sz button:active{transform:scale(.96)}
@media(hover:hover){.pgd .pg-sz button:hover{background:var(--soft2)}
}
.pgd .pg-sz [aria-pressed=true]{background:var(--ink)!important;color:var(--card)}
.pgd .pg-by{display:flex;align-items:center;gap:16px}
.pgd .pg-by>span{font-size:17px;letter-spacing:-.022em;font-variant-numeric:tabular-nums;white-space:nowrap}
.pgd .pg-go{flex:none;min-width:122px;height:44px;border-radius:22px;padding:0 20px;background:var(--blue);color:#fff;text-align:center;white-space:nowrap;transition:background-color .1s,transform .15s}
.pgd .pg-go:active{transform:scale(.98)}
@media(hover:hover){.pgd .pg-go:hover{background:var(--blue2)}
}
.pgd .pg-x{position:absolute;right:16px;top:16px;width:40px;height:40px;border-radius:20px;background:var(--soft);display:grid;place-items:center;opacity:0;visibility:hidden;transition:opacity .2s,transform .4s var(--e),background-color .2s;transform:rotate(-90deg)}
.pgd .pg-big .pg-x{opacity:1;visibility:visible;transform:none;transition-delay:.2s,.2s,0s}
@media(hover:hover){.pgd .pg-x:hover{background:var(--soft2)}
}
.pgd .pg-dk{color:var(--mute);margin-right:16px}
@media(hover:hover){.pgd .pg-dk:hover{color:var(--ink)}
}
@container pgd (max-width:760px){.pgd .pg-pg{gap:12px}
.pgd header{grid-template-columns:1fr 1fr;row-gap:12px}
.pgd .pg-tabs{grid-row:2;grid-column:span 2}
.pgd .pg-tabs button{flex:1;padding:0}
.pgd .pg-grid{flex:none;transition:height .75s var(--e)}
.pgd .pg-ft{left:13px;right:9px;bottom:9px}
.pgd .pg-ft b{font-size:14px}
.pgd .pg-ft small{display:none}
.pgd .pg-ft>div{white-space:normal;padding-bottom:7px;line-height:1.2}
.pgd .pg-pr{height:32px;min-width:54px;padding:0 10px;font-size:14px}
.pgd .pg-on{left:18px;right:18px;bottom:18px;width:auto}
.pgd .pg-on h2{font-size:25px}
.pgd .pg-on p{margin:5px 0 14px}
}
@media(prefers-reduced-motion:reduce){.pgd *{transition-duration:.01s!important;transition-delay:0s!important}}
.pgd .pg-lb{display:grid;place-items:center}.pgd .pg-lb>span{grid-area:1/1;display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;position:static;transform:scale(.8);opacity:0;filter:blur(3px);transition:opacity .22s,transform .4s var(--e),filter .25s}
.pgd .pg-lb[data-at="0"]>span:nth-child(1),.pgd .pg-lb[data-at="1"]>span:nth-child(2),.pgd .pg-lb[data-at="2"]>span:nth-child(3){opacity:1;transform:none;filter:none}
.pgd .pg-lb .pg-spin{stroke-dasharray:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;animation:pg-spin .8s steps(8) infinite}.pgd .pg-lb:not([data-at="1"]) .pg-spin{animation-play-state:paused}
.pgd .pg-lb .pg-tick{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14;stroke-dashoffset:14;animation:none}.pgd .pg-lb[data-at="2"] .pg-tick{stroke-dashoffset:0;transition:stroke-dashoffset .4s .12s var(--q)}
@keyframes pg-spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.pgd .pg-lb .pg-spin{animation:none!important}}
/* layout of the page and of the component itself */
.pgd{position:relative;width:100%;container:pgd/inline-size;color:var(--ink);font:400 15px/1.35 var(--ff);letter-spacing:-.016em;text-align:left;-webkit-font-smoothing:antialiased;color-scheme:light}.pgd.dark{color-scheme:dark}
.pgd button{cursor:pointer;touch-action:manipulation}.pgd :focus:not(:focus-visible){outline:0}.pgd .pg-pg{position:relative}.pgd :is(.pg-tabs button,.pg-sz button,.pg-pr){text-align:center}
.pgd .pg-ruler{position:absolute;left:0;top:0;width:0;height:var(--h);min-height:560px;visibility:hidden;pointer-events:none}
.pgd.bd{background:var(--page);min-height:100dvh;transition:background-color .3s}.pgd.bd .pg-pg{padding:16px 0 20px;width:calc(100% - 2*clamp(12px,2.4cqw,28px))}.pgd.bd .pg-ruler{top:16px}
.pgd:not(.rdy) .pg-c{visibility:hidden}.pgd [aria-busy=true]{cursor:progress}.pgd.dark .pg-c img{filter:var(--df,none)}
.pgd .pg-ct>:last-child{margin-right:0}.pgd .pg-pr .pg-lb{height:100%;transform:none!important;opacity:1!important}.pgd .pg-pr .pg-lb>span{transform:scale(.8)!important;opacity:0!important}.pgd .pg-pr .pg-lb[data-at="1"]>span:nth-child(2),.pgd .pg-pr .pg-lb[data-at="2"]>span:nth-child(3){transform:none!important;opacity:1!important}.pgd .pg-pr .pg-lb>span:first-child{display:none}.pgd .pg-pr .pg-one{transform:none!important;opacity:1!important}.pgd .pg-by .pg-bad{font-size:14px;letter-spacing:-.016em;color:var(--mute)}
.pgd .pg-hv .pg-im{transform:scale(1.07)}.pgd .pg-hv .pg-ar{transform:translate(2px,-2px)}.pgd .pg-hv .pg-pr{background:var(--blue);color:#fff}.pgd .pg-hv .pg-pr span{transform:translateY(-100%);opacity:0}.pgd .pg-hv .pg-pr span+span{transform:none;opacity:1}`

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches
type Rect = [number, number, number, number]

/** Decides where every card goes. CSS moves them there. */
function layout(list: GridItem[], open: string | null, W: number, H0: number, phone: boolean, vh: number): { at: Record<string, Rect>; H: number } {
  const g = phone ? 6 : 8, at: Record<string, Rect> = {}, n = list.length
  if (!n || !W) return { at, H: phone ? 0 : H0 }
  if (open) {
    const rest = list.filter(o => o.id !== open)
    if (phone) {
      const s = (W - g * 3) / 4, h = Math.max(420, Math.min(W * 1.62, vh - s - 40)), rows = Math.ceil(rest.length / 4)
      at[open] = [0, 0, W, h]; rest.forEach((o, k) => { at[o.id] = [(k % 4) * (s + g), h + g + Math.floor(k / 4) * (s + g), s, s] })
      return { at, H: h + rows * (s + g) }
    }
    if (!rest.length) { at[open] = [0, 0, W, H0]; return { at, H: H0 } }
    const cols = Math.ceil(rest.length / 6), rows = Math.max(4, Math.ceil(rest.length / cols)), h = (H0 - g * (rows - 1)) / rows, w = Math.min(h, 150), side = cols * (w + g)
    at[open] = [0, 0, W - side, H0]; rest.forEach((o, k) => { at[o.id] = [W - side + g + (k % cols) * (w + g), Math.floor(k / cols) * (h + g), w, h] })
    return { at, H: H0 }
  }
  if (phone) {
    const w = (W - g) / 2, h = w * 1.22, sorted = [...list].sort((a, b) => +!!b.tall - +!!a.tall); let y = 0, right = false
    sorted.forEach((o, k) => {
      if (o.tall) { at[o.id] = [0, y, W, W * 1.12]; y += W * 1.12 + g; return }
      const alone = !right && k === n - 1
      at[o.id] = [right ? w + g : 0, y, alone ? W : w, h]; if (right || alone) y += h + g; right = !right && !alone
    })
    return { at, H: y - g }
  }
  if (n <= 3) { const w = (W - g * (n - 1)) / n; list.forEach((o, k) => { at[o.id] = [k * (w + g), 0, w, H0] }); return { at, H: H0 } }
  // two rows on one screen up to eight cells, then four columns and as many rows as it takes
  const lead = list.find(o => o.tall), cells = n + (lead ? 1 : 0), cols = cells <= 8 ? Math.ceil(cells / 2) : 4, rows = Math.ceil(cells / cols)
  const w = (W - g * (cols - 1)) / cols, h = (H0 - g) / 2, mid = Math.floor((cols - 1) / 2)
  if (lead) at[lead.id] = [mid * (w + g), 0, w, h * 2 + g]
  let c = 0, r = 0
  const others = list.filter(o => o !== lead)
  others.forEach((o, k) => {
    if (lead && c === mid && r < 2) c++
    if (c >= cols) { c = 0; r++; if (lead && c === mid && r < 2) c++ }
    const span = k === others.length - 1 ? cols - c : 1
    at[o.id] = [c * (w + g), r * (h + g), w * span + g * (span - 1), h]; c += span
  })
  return { at, H: rows * (h + g) - g }
}

export default function ProductGrid(props: ProductGridProps) {
  const {
    items = ITEMS, brand = "Few Things", categories, showFilters = true, showCart = true, cartCount = 0, openId, height, formatPrice = money, theme, defaultTheme = "light", themeSwitch, colors, text,
    loadTime = 700, onAddToCart, onOpenChange, onSizeChange, onFilterChange, onCartClick, onThemeChange, autoplay, autoplayIdle = 6000, backdrop = true, fontFamily = "Inter, system-ui, sans-serif", loadFont = true, className, style,
  } = props
  const T = { ...TEXT, ...text }
  const root = useRef<HTMLDivElement>(null), ruler = useRef<HTMLDivElement>(null), head = useRef<HTMLElement>(null), grid = useRef<HTMLElement>(null), tabs = useRef<HTMLDivElement>(null)
  const cats = categories ?? [...new Set(items.map(o => o.category))]
  const [cat, setCat] = useState<string | null>(null), [mine, setMine] = useState<string | null>(null), [mode, setMode] = useState(defaultTheme)
  const [box, setBox] = useState({ cw: 1240, w: 1184, h: 700, vh: 800, ready: false }), [ratio, setRatio] = useState<Record<string, number>>({}), [pill, setPill] = useState({ x: 5, w: 0 })
  const [sizes, setSizes] = useState<Record<string, string>>({}), [buy, setBuy] = useState<{ id: string; s: "busy" | "done" | "bad" } | null>(null), [cart, setCart] = useState(0), [hot, setHot] = useState("")
  const dark = (theme ?? mode) === "dark", want = openId !== undefined ? openId : mine
  const list = cat ? items.filter(o => o.category === cat) : items, open = list.some(o => o.id === want) ? want : null
  const s = useRef({ touched: -1e9, touring: false, seen: true, run: 0, timer: 0, calm: 0 })
  // your callbacks hear about people, never about the demo tour
  const tell = (f?: () => void) => { if (!s.current.touring) f?.() }

  /* new sizes are applied at once, only choices are animated */
  const calm = () => { const e = root.current; if (!e) return; e.classList.add("pg-now"); clearTimeout(s.current.calm); s.current.calm = window.setTimeout(() => e.classList.remove("pg-now"), 80) }
  useIso(() => {
    let last = ""
    const read = () => {
      const r = root.current, g = grid.current, u = ruler.current, h = head.current; if (!r || !g || !u) return
      const cw = r.clientWidth, w = g.clientWidth, hh = Math.max(280, u.clientHeight - (h ? h.offsetHeight + 16 : 0)), key = [cw, w, hh].join()
      // on a phone the browser bar changes the window height while scrolling: only a new size of the component counts
      if (key === last) return
      last = key; calm(); setBox({ cw, w, h: hh, vh: innerHeight, ready: true })
    }
    read(); const o = new ResizeObserver(read); for (const e of [root.current, ruler.current, head.current]) if (e) o.observe(e)
    return () => { o.disconnect(); clearTimeout(s.current.calm) }
  }, [])
  // reads the proportions of a photo once; a photo that was ready before React started is found by the effect
  const known = useRef<Record<string, number>>({})
  const learn = (key: string, e: HTMLImageElement) => {
    const r = e.naturalHeight / e.naturalWidth
    if (!(r > 0) || Math.abs((known.current[key] || 0) - r) < 1e-4) return
    known.current[key] = r; calm(); setRatio(q => ({ ...q, [key]: r }))
  }
  useIso(() => { root.current?.querySelectorAll<HTMLImageElement>("img[data-learn]").forEach(e => { if (e.complete) learn(e.dataset.learn!, e) }) }, [items.map(o => o.image).join()])
  const ph = box.cw <= 760, { at, H } = layout(list, open, box.w, box.h, ph, box.vh)
  useIso(() => {
    const t = tabs.current, b = t?.querySelector<HTMLElement>("[aria-selected=true]"); if (!t || !b) return
    const put = () => setPill(p => (p.x === b.offsetLeft && p.w === b.offsetWidth ? p : { x: b.offsetLeft, w: b.offsetWidth }))
    put(); const o = new ResizeObserver(put); o.observe(b); return () => o.disconnect()
  }, [cat, cats.join(), dark])
  useEffect(() => { root.current?.querySelectorAll<HTMLElement>("[data-off]").forEach(e => { (e as any).inert = e.dataset.off === "1" }) })

  /* ---- actions ---- */
  const rest = () => { s.current.run++; clearTimeout(s.current.timer); setBuy(null) }
  const go = (id: string | null) => {
    if (id === open) return
    rest(); setHot(""); setMine(id); tell(() => onOpenChange?.(items.find(o => o.id === id) ?? null))
    const e = grid.current; if (id && ph && !s.current.touring && e && e.getBoundingClientRect().top < 0) e.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" })
  }
  const shut = () => { const id = open; go(null); if (id && !s.current.touring) requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-hit="${CSS_ESC(id)}"]`)?.focus({ preventScroll: true })) }
  const filter = (c: string | null) => { if (c === cat && !open) return; const was = open; rest(); setHot(""); setMine(null); setCat(c); tell(() => { if (was) onOpenChange?.(null); if (c !== cat) onFilterChange?.(c) }) }
  const sizeOf = (o: GridItem) => (o.sizes?.length ? sizes[o.id] ?? o.defaultSize ?? o.sizes[0] : undefined)
  const pick = (o: GridItem, z: string) => { setSizes(q => ({ ...q, [o.id]: z })); tell(() => onSizeChange?.(o, z)) }
  const add = async (o: GridItem) => {
    if (buy?.id === o.id && buy.s === "busy") return
    const x = s.current, id = ++x.run; clearTimeout(x.timer)
    setBuy({ id: o.id, s: "busy" })
    try { await Promise.all([onAddToCart && !x.touring ? onAddToCart(o, sizeOf(o)) : null, wait(loadTime)]) } catch { if (x.run === id) setBuy({ id: o.id, s: "bad" }); return }
    setCart(c => c + 1); if (x.run !== id) return
    setBuy({ id: o.id, s: "done" }); x.timer = window.setTimeout(() => setBuy(null), 1600)
  }
  const paint = (v: "light" | "dark") => { setMode(v); tell(() => onThemeChange?.(v)) }
  useEffect(() => () => { clearTimeout(s.current.timer); s.current.run++ }, [])
  const A = useRef({ go, filter, pick, add, paint }); A.current = { go, filter, pick, add, paint }
  const key = (e: React.KeyboardEvent) => {
    if (!open) return
    if (e.key === "Escape") { e.stopPropagation(); shut(); return }
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d || (e.target as Element).closest('[role="tablist"]')) return
    e.preventDefault(); const next = list[(list.findIndex(o => o.id === open) + d + list.length) % list.length].id
    go(next); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-hit="${CSS_ESC(next)}"]`)?.focus({ preventScroll: true }))
  }
  const tabKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return
    e.preventDefault(); const l = [...tabs.current!.querySelectorAll<HTMLElement>("button")], b = l[(l.indexOf(document.activeElement as HTMLElement) + d + l.length) % l.length]; b.focus(); b.click()
  }

  useEffect(() => {
    if (!loadFont || document.getElementById("cue-inter-45")) return
    const l = document.createElement("link"); l.id = "cue-inter-45"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l)
  }, [loadFont])

  /* ---- the demo tour ---- */
  const touch = useCallback((e: React.SyntheticEvent) => { if (e.nativeEvent.isTrusted) { s.current.touched = Date.now(); s.current.touring = false; setHot("") } }, [])
  const tour = autoplay ?? backdrop
  useEffect(() => {
    if (!tour || still()) return
    let live = true; const x = s.current, idle = () => live && x.seen && Date.now() - x.touched > autoplayIdle, F = () => A.current
    const io = new IntersectionObserver(e => { x.seen = e[e.length - 1].isIntersecting }, { threshold: 0.2 }); io.observe(root.current!)
    // runs one step, then waits; false as soon as someone takes over
    const run = async (f: () => void, ms: number) => { if (!idle() || !x.touring) return false; f(); for (let t = 0; t < ms; t += 80) { await wait(80); if (!idle()) return false } return true }
    const one = async () => {
      const sized = items.find(o => o.sizes && o.sizes.length > 1), first = sized ?? items[0], others = items.filter(o => o !== first); if (!first) return
      const seq: [() => void, number][] = [
        [() => { F().filter(null); setSizes({}); setHot(""); if (theme === undefined) setMode(defaultTheme) }, 1500],
        [() => setHot(first.id), 800], [() => { void F().add(first) }, 2400], [() => setHot(""), 400], [() => F().go(first.id), 1500],
      ]
      if (sized) seq.push([() => F().pick(sized, sized.sizes![Math.min(2, sized.sizes!.length - 1)]), 700])
      seq.push([() => { void F().add(first) }, 2500]); others.slice(0, 2).forEach(o => seq.push([() => F().go(o.id), 1600])); seq.push([() => F().go(null), 1300])
      if (showFilters) cats.forEach(c => seq.push([() => F().filter(c), 1500])); seq.push([() => F().filter(null), 1200])
      if (theme === undefined && (themeSwitch ?? backdrop)) seq.push([() => F().paint(defaultTheme === "dark" ? "light" : "dark"), 1200])
      const end = others[others.length - 2] ?? others[0]; if (end) seq.push([() => F().go(end.id), 1800], [() => F().go(null), 1200])
      for (const [f, ms] of seq) if (!(await run(f, ms))) return
      setCart(0)
    }
    ;(async () => {
      await wait(900)
      while (live) { if (!idle() || document.hidden) { await wait(300); continue } x.touring = true; await one(); x.touring = false; if (live) await wait(200) }
    })()
    return () => { live = false; x.touring = false; io.disconnect() }
  }, [tour, autoplayIdle, backdrop])

  const c = dark ? colors?.dark : colors?.light, vars: any = { "--ff": fontFamily, "--h": height ?? (backdrop ? "calc(100dvh - 36px)" : "min(720px, 100dvh)") }
  if (c) { for (const [k, v] of [["page", c.page], ["card", c.card], ["soft", c.soft], ["soft2", c.softHover], ["ink", c.ink], ["mute", c.muted], ["blue", c.accent]]) if (v) vars["--" + k] = v; if (c.accent) vars["--blue2"] = `color-mix(in srgb,${c.accent} 92%,#fff)` }
  const cls = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" "), total = cartCount + cart, sw = themeSwitch ?? backdrop
  return (
    <div ref={root} className={cls("pgd", dark && "dark", backdrop && "bd", box.ready && "rdy", className)} style={{ ...vars, ...style }} onPointerDownCapture={touch} onKeyDownCapture={touch} onKeyDown={key}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="pg-pg">
        <div ref={ruler} className="pg-ruler" aria-hidden="true" />
        {(brand || showFilters || showCart || sw) && <header ref={head}>
          <span className="pg-br">{brand}</span>
          {showFilters ? <div ref={tabs} className="pg-tabs" role="tablist" aria-label={T.filter} onKeyDown={tabKey}>
            <i style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />
            {[null, ...cats].map(k => <button type="button" key={k ?? "*"} role="tab" aria-selected={cat === k} tabIndex={cat === k ? 0 : -1} onClick={() => filter(k)}>{k ?? T.all}</button>)}
          </div> : <span />}
          <div className="pg-ct">
            {sw && <button type="button" className="pg-dk" onClick={() => paint(dark ? "light" : "dark")}>{dark ? T.light : T.dark}</button>}
            {showCart && (onCartClick ? <button type="button" className="pg-dk pg-cb" onClick={onCartClick}>{T.cart(total)}</button> : <span aria-live="polite">{T.cart(total)}</span>)}
          </div>
        </header>}
        <section ref={grid} className="pg-grid" aria-label={T.products} style={{ height: H }}>
          {items.map(o => {
            const r = at[o.id], big = open === o.id, mini = !!open && !big, q = ratio[o.image] || 1, b = buy?.id === o.id ? buy.s : "", z = sizeOf(o)
            let w = r?.[2] ?? 0, h = r?.[3] ?? 0, dx = 0, dy = 0; const k = mini ? 0.72 : big ? o.big ?? 0.82 : o.small ?? 0.46
            if (big) { if (ph) { h -= o.sizes?.length ? 246 : 194; dy = -(r[3] - h) / 2 + 8 } else { w -= 250; dx = -125 } } else if (!mini) dy = -12
            // a wide thing is judged by width, a tall one by height, so they all look the same size
            const iw = Math.min(w * (mini ? 0.7 : big ? 0.8 : k * (q < 0.5 ? 1 : 1.05)), (h * k) / q)
            return (
              <article key={o.id} className={cls("pg-c", !r && "pg-no", big && "pg-big", mini && "pg-mini", hot === o.id && "pg-hv")} data-off={r ? "0" : "1"} style={r ? { transform: `translate(${r[0]}px,${r[1]}px)`, width: r[2], height: r[3] } : undefined}>
                <button type="button" className="pg-hit" data-hit={o.id} aria-label={big ? o.name : T.open(o.name)} aria-expanded={big} onClick={() => go(o.id)} />
                <div className="pg-im"><img data-learn={o.image} onLoad={e => learn(o.image, e.currentTarget)} src={o.image} alt={o.alt ?? ""} style={{ width: r ? iw : undefined, transform: `translate(-50%,-50%) translate(${dx}px,${dy}px)`, ["--df" as any]: o.darkFilter }} /></div>
                <svg className="pg-ar" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 12 12 2M4 2h8v8" /></svg>
                <div className="pg-ft" data-off={open ? "1" : "0"}>
                  <div><b>{o.name}</b><small>{o.category}</small></div>
                  <button type="button" className={cls("pg-pr", !!b && "pg-ok")} aria-label={`${T.add} ${o.name}, ${formatPrice(o.price)}`} aria-busy={b === "busy"} onClick={() => void add(o)}>
                    {b === "bad" ? <span className="pg-one">{T.retry}</span> : b ? <Label state={b} busy={T.adding}>{null}</Label> : <><span>{formatPrice(o.price)}</span><span>{T.add}</span></>}
                  </button>
                </div>
                <div className="pg-on" data-off={big ? "0" : "1"}>
                  <h2>{o.name}</h2><p>{o.note}</p>
                  {!!o.sizes?.length && <div className="pg-sz" role="group" aria-label={T.size}>{o.sizes.map(v => <button type="button" key={v} aria-pressed={v === z} onClick={() => pick(o, v)}>{v}</button>)}</div>}
                  <div className="pg-by"><button type="button" className="pg-go" aria-busy={b === "busy"} onClick={() => void add(o)}><Label state={b} done={T.added} busy={T.adding}>{b === "bad" ? T.again : T.addToCart}</Label></button><span aria-live="polite" className={b === "bad" ? "pg-bad" : undefined}>{b === "bad" ? T.failed : formatPrice(o.price)}</span></div>
                </div>
                <button type="button" className="pg-x" data-off={big ? "0" : "1"} aria-label={T.close} onClick={shut}><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12" /></svg></button>
              </article>
            )
          })}
        </section>
      </div>
    </div>
  )
}
/** Button words that turn into a spinner, then a tick. The button keeps its width the whole time. */
function Label({ state, children, done, busy }: { state: string; children: React.ReactNode; done?: string; busy: string }) {
  const at = state === "busy" ? 1 : state === "done" ? 2 : 0
  return (
    <span className="pg-lb" data-at={at}>
      <span aria-hidden={at !== 0}>{children}</span>
      <span aria-hidden={at !== 1}><svg className="pg-spin" viewBox="0 0 16 16" role="img" aria-label={busy}>{[0, 1, 2, 3, 4, 5, 6, 7].map(k => <path key={k} d="M8 1.500v3" transform={`rotate(${k * 45} 8 8)`} opacity={0.25 + (0.75 * k) / 7} />)}</svg></span>
      <span aria-hidden={at !== 2}><svg className="pg-tick" viewBox="0 0 14 14" aria-hidden="true"><path d="m2.500 7.500 3 3 6-7" /></svg>{done}</span>
    </span>
  )
}

function CSS_ESC(v: string) { return v.replace(/["\\]/g, "\\$&") }

```
