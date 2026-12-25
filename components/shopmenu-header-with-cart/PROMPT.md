# Prompt: "ShopMenu", a shop header with three different menus and a cart, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `ShopMenu.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **For the agent:** in a real app render `<ShopMenu backdrop={false} brand="Your shop" menus={menus} products={products} defaultCart={[]} apiRef={shop} onCheckout={async ({ items, total, zip }) => { … }} />` at the top of the page, with `const shop = useRef<ShopMenuApi | null>(null)`. From your product cards call `shop.current?.add(product.id, event.currentTarget)`; the second argument is the element the copy flies from. Throw inside `onCheckout` to show an error. Never ask for card details here: open your payment page from `onCheckout`. Replace the demo photos with your own, their licence is not known.

> **What the user gets:** the header row and its panels only. The white (`#fff`) / near-black (`#0b0b0b`) page, the small line of text, the three soft boxes and the Dark / Light switch are **only the demo backdrop**; `backdrop={false}` = just the component: a 42px row as wide as its parent, with panels that float over what is below it.
> - **When to use it:** small shops, galleries and brand sites with a short catalogue.
> - **Look:** grey pills (`#f0f0f0`, picked `#d9d9d9`; dark `#1a1a1a`, `#303030`), panels radius 22px, no shadows, Inter 400 17px. One dark button only: Quick Checkout.
> - **One at a time:** the menu and the cart are never open together. The page behind goes quiet (opacity .55). With a mouse the menu opens after 90ms and closes 320ms after leaving; on touch it is a tap. While the cart is open, pointing at a menu does nothing; a click swaps them.
> - **Three kinds of menu:** `groups` (cards of links, the picture follows the link), `places` (big 25px names beside one whole 180 x 240 photo), `notes` (short answers at the bottom, a line figure centred above).
> - **Line figures:** always five 1.3px lines. `rings`, `sheets`, `arrows`, `return`. Changing the answer bends the same five lines into the next figure in 620ms.
> - **Add to Cart:** on the demo page it comes up at the bottom of a box on hover (always visible on touch). A copy of the box lifts off, turns into the product photo and lands on Cart in 950ms; the count changes as it lands.
> - **Cart:** quantity on hover (always on touch), removing the last one folds the card and offers "Put it back" for 6 seconds, the list fades at the bottom when there is more, View Total with delivery to the ZIP code, then Quick Checkout, Pay $…, Placing order…, Order placed.
> - **Phone** (container under 760px): panels are full width, the ZIP code shows only while the cart is open.
> - **Keys:** arrow down opens a menu and moves into it, Esc closes and gives focus back. 2px ink focus ring.
> - **Demo tour** (on with the backdrop): every menu, two prints added, cart, total, ZIP code, dark theme, checkout. Any touch or key, or moving over the header, stops it; it starts again after `autoplayIdle` ms (6000). It never calls your callbacks. Reduced motion: no tour, no flight.

## The code: `ShopMenu.tsx`

```tsx
"use client"
/**
 * ShopMenu: a shop header with three different menus and a cart, one open at a time (React 18/19 + TypeScript, no dependencies).
 *
 * Left pill: your menus. Point at one and the grey pill slides to it, the panel drops in and the page behind goes quiet.
 *   - kind "groups": cards of links, each card with a picture that follows the link you point at.
 *   - kind "places": big names beside one whole photograph.
 *   - kind "notes": short answers under a line figure. Five lines bend from one figure into the next.
 * Right pill: ZIP code and Cart (n). The cart has quantity, remove with "Put it back", a total and a checkout in two steps.
 * The menu and the cart are never open together. Escape, a click outside or leaving the menu closes it.
 * Add to Cart: a copy of the box lifts off, turns into the product photo and lands on Cart; the count changes as it lands.
 *
 * When to use it: small shops, galleries, brand sites with a short catalogue.
 *
 * What you get: the header with its panels. The white / near-black page, the line of text, the three soft boxes and the
 * Dark / Light switch are ONLY the demo backdrop (backdrop prop, on by default). In your app use
 *   <ShopMenu backdrop={false} menus={…} products={…} apiRef={shop} onCheckout={…} />
 * It is a 42px row as wide as its parent; the panels float over what is below. From your own product cards call
 *   shop.current?.add("mug", event.currentTarget)   // the element the copy flies from
 *
 * Checkout: onCheckout={async ({ items, total, zip }) => { … }}. Throw to show an error. Without it the order is only pretend.
 * No card details are asked for here: send people to your payment page from onCheckout.
 *
 * Demo tour (autoplay, on with the backdrop): it shows every menu, adds two prints, changes the cart and checks out. It stops
 * when someone touches it and starts again after `autoplayIdle` ms. It never calls your callbacks. Reduced motion: no tour.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

export type ShopProduct = { id: string; name: string; /** Small line above the name, e.g. "Poster". */ kind?: string; price: number; image: string }
export type ShopLink = { label: string; image: string; href?: string; /** Demo page only: the sentence shown after choosing it. */ note?: string }
export type ShopFigure = "rings" | "sheets" | "arrows" | "return"
export type ShopMenuItem =
  | { label: string; kind: "groups"; groups: { title: string; links: ShopLink[] }[] }
  | { label: string; kind: "places"; links: ShopLink[] }
  | { label: string; kind: "notes"; notes: { label: string; text: string; figure?: ShopFigure }[] }
export type ShopCartItem = { id: string; quantity: number }
export type ShopOrder = { items: (ShopProduct & { quantity: number })[]; subtotal: number; delivery: number; total: number; zip: string }
export type ShopMenuApi = {
  /** Adds one. Pass the element it should fly from (a card or a photo). */
  add: (id: string, from?: Element | null) => void
  /** "cart", the index of a menu, or null to close. */
  open: (panel: "cart" | number | null) => void
  clear: () => void
}
type Tone = { page: string; box: string; card: string; picked: string; hover: string; ink: string; muted: string }

export type ShopMenuProps = {
  /** First button of the left pill. */
  brand?: string
  menus?: ShopMenuItem[]
  products?: ShopProduct[]
  /** Demo page: ids of the three products in the boxes. */
  featured?: string[]
  defaultCart?: ShopCartItem[]
  maxQuantity?: number
  /** Flat delivery price added to the total. */
  delivery?: number
  zip?: string
  showZip?: boolean
  formatPrice?: (amount: number) => string
  /** Demo page: the small line at the top. */
  tagline?: string
  /** ms before the menu opens on hover, and closes after leaving. */
  openDelay?: number
  closeDelay?: number
  /** Length of the Add to Cart flight in ms. */
  flightTime?: number
  apiRef?: { current: ShopMenuApi | null }
  theme?: "light" | "dark"
  defaultTheme?: "light" | "dark"
  themeSwitch?: boolean
  colors?: { light?: Partial<Tone>; dark?: Partial<Tone> }
  text?: Partial<typeof TEXT>
  autoplay?: boolean
  autoplayIdle?: number
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  onBrand?: () => void
  onLinkSelect?: (link: ShopLink, menu: string) => void
  onAdd?: (product: ShopProduct) => void
  onCartChange?: (items: ShopCartItem[]) => void
  onZipChange?: (zip: string) => void
  onCheckout?: (order: ShopOrder) => Promise<unknown> | unknown
  onOpenChange?: (panel: "menu" | "cart" | null) => void
  onThemeChange?: (theme: "light" | "dark") => void
}

const TEXT = {
  cart: "Cart", add: "Add to Cart", added: "Added", clear: "Clear", checkout: "Quick Checkout", pay: "Pay", placing: "Placing order…", keep: "Keep Looking",
  startAgain: "Start Again", notYet: "Not Yet", viewTotal: "View Total", hideTotal: "Hide Total", putBack: "Put it back", empty: "Your cart is empty.",
  items: "Prints", deliveryTo: "Delivery to", total: "Total", free: "Free", dark: "Dark", light: "Light", zip: "Delivery ZIP code",
  removed: (name: string) => `${name} removed.`,
  placed: (zip: string) => `Order placed. It leaves for ${zip} tomorrow.`,
  error: "The order did not go through. Nothing was charged. Try again.",
}
const PIN = "https://i.pinimg.com/"
const IMG = {
  cloak: PIN + "736x/9e/03/59/9e03598d885c5662772e1f387f08c087.jpg", flock: PIN + "736x/cb/0e/e5/cb0ee536097b6953fb731914fb4ac363.jpg",
  herd: PIN + "736x/d8/0d/86/d80d86edc9a6dd42102bee60ee8cb6bd.jpg", tree: PIN + "1200x/78/5c/0c/785c0cc8404f9b52811d48c580c53ee8.jpg",
  lily: PIN + "1200x/34/ab/74/34ab742f552d35a04d6bd01e865efba5.jpg", palm: PIN + "736x/6e/f1/ce/6ef1cee95a7ca21ad156d1f33f0a98a6.jpg",
}
const PRODUCTS: ShopProduct[] = [
  { id: "palm", name: "Two Palms", kind: "Framed print", price: 60, image: IMG.palm },
  { id: "cloak", name: "The Red Coat", kind: "Poster", price: 45, image: IMG.cloak },
  { id: "tree", name: "Night Rider", kind: "Poster", price: 45, image: IMG.tree },
  { id: "lily", name: "White Lily", kind: "Framed print", price: 70, image: IMG.lily },
  { id: "herd", name: "The Herd at Dusk", kind: "Canvas", price: 90, image: IMG.herd },
  { id: "flock", name: "Walking the Flock", kind: "Canvas", price: 85, image: IMG.flock },
]
const MENUS: ShopMenuItem[] = [
  { label: "Shop", kind: "groups", groups: [
    { title: "By Mood", links: [{ label: "Quiet", image: IMG.lily }, { label: "Wild", image: IMG.herd }, { label: "Dreamy", image: IMG.tree }] },
    { title: "By Type", links: [{ label: "Framed print", image: IMG.palm }, { label: "Poster", image: IMG.cloak }, { label: "Canvas", image: IMG.herd }] },
  ] },
  { label: "Explore", kind: "places", links: [
    { label: "Red hills", image: IMG.lily }, { label: "By the water", image: IMG.palm }, { label: "Farmland", image: IMG.flock },
    { label: "Riding at night", image: IMG.tree, note: "One rider, one tree, no moon." }, { label: "The red coat", image: IMG.cloak, note: "The lamb would not leave." },
  ] },
  { label: "About", kind: "notes", notes: [
    { label: "How we print", text: "Pigment ink on cotton paper, one sheet at a time.", figure: "rings" },
    { label: "Paper", text: "310 gram cotton. The blacks stay black.", figure: "sheets" },
    { label: "Delivery", text: "$6 anywhere in the country. It leaves the next day.", figure: "arrows" },
    { label: "Returns", text: "Send it back within 30 days if it does not suit the room.", figure: "return" },
  ] },
]
const FEATURED = ["lily", "herd", "flock"]
const CART: ShopCartItem[] = [{ id: "palm", quantity: 1 }, { id: "cloak", quantity: 1 }, { id: "tree", quantity: 1 }]
const LIGHT: Tone = { page: "#ffffff", box: "#f7f7f7", card: "#f0f0f0", picked: "#d9d9d9", hover: "#cfcfcf", ink: "#2b2b2b", muted: "#6b6b6b" }
const DARK: Tone = { page: "#0b0b0b", box: "#131313", card: "#1a1a1a", picked: "#303030", hover: "#3b3b3b", ink: "#f1f1f1", muted: "#9b9b9b" }
const money = (n: number) => "$" + n.toFixed(2)

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.spm) *,:where(.spm) *::before,:where(.spm) *::after{box-sizing:border-box;border:0 solid;margin:0;padding:0}
:where(.spm) button,:where(.spm) input{font:inherit;letter-spacing:inherit;color:inherit;background:none;border-radius:0;text-align:inherit}
:where(.spm) a{color:inherit;text-decoration:none}:where(.spm) ul{list-style:none}:where(.spm) img,:where(.spm) svg{display:block;max-width:none}
.spm{--e:cubic-bezier(.165,.84,.44,1);--x:0px;--mh:calc(100vh - 90px);position:relative;width:100%;box-sizing:border-box;container-type:inline-size;color:var(--ink);font:400 17px/1.15 var(--ff);letter-spacing:-.012em;text-align:left;-webkit-font-smoothing:antialiased}
.spm.bd{height:100vh;min-height:440px;overflow:hidden;background:var(--page)}
.spm button,.spm a{cursor:pointer;-webkit-tap-highlight-color:transparent}.spm :focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.spm .sp-w{position:relative;height:100%;display:flex;flex-direction:column}.spm.bd .sp-w{--x:clamp(16px,3.2cqw,42px)}
.spm .sp-top{position:relative;z-index:5;flex:none;display:flex;justify-content:space-between;align-items:flex-start;height:42px;padding:0 var(--x);pointer-events:none}.spm.bd .sp-top{height:62px;padding-top:20px}.spm .sp-side{position:relative;pointer-events:auto}
.spm .sp-bar{position:relative;display:inline-flex;height:42px;padding:5px;border-radius:21px;background:var(--card)}
.spm .sp-bar button,.spm .sp-bar label{position:relative;z-index:1;height:32px;padding:0 17px;border-radius:16px;color:var(--muted);white-space:nowrap;transition:color .25s;display:flex;align-items:center}
.spm .sp-bar button:hover,.spm .sp-bar [aria-expanded=true],.spm .sp-bar label:hover,.spm .sp-bar label:focus-within{color:var(--ink)}
.spm .sp-bar>i{position:absolute;z-index:0;top:5px;left:0;height:32px;border-radius:16px;background:var(--picked);opacity:0;transition:transform .5s var(--e),width .5s var(--e),opacity .25s}
.spm .sp-zip input{width:54px;outline:0;cursor:text;font-variant-numeric:tabular-nums;text-align:center}.spm .sp-zip:has(:focus-visible){outline:2px solid var(--ink)}
.spm .sp-got{animation:sp-got .42s var(--e)}@keyframes sp-got{40%{transform:scale(1.08)}}
.spm .sp-drop{position:absolute;top:55px;left:0;width:282px;display:grid;gap:13px}.spm .sp-drop.places{width:460px}.spm .sp-drop.notes{width:430px}
.spm .sp-cart{position:absolute;top:55px;right:0;width:min(383px,calc(100cqw - 2*var(--x)));display:flex;flex-direction:column;gap:13px;max-height:var(--mh)}
.spm .sp-drop,.spm .sp-cart{transition:opacity .28s var(--e),transform .36s var(--e),visibility 0s}.spm .shut{visibility:hidden;pointer-events:none;opacity:0;transition:opacity .2s var(--e),transform .3s var(--e),visibility 0s .3s}.spm .sp-cart.shut{transform:translateY(-8px)}
@keyframes sp-come{from{opacity:0;transform:translateY(-10px)}}.spm .go>*{animation:sp-come .5s var(--e) backwards;animation-delay:calc(var(--i,0)*45ms)}
.spm .sp-card{position:relative;border-radius:22px;background:var(--card);transition:background-color .3s var(--e),color .3s var(--e)}.spm .sp-card small{display:block;font-size:11.5px;letter-spacing:0;line-height:1}
.spm .sp-pic{position:absolute;right:11px;top:11px;width:100px;height:calc(100% - 22px);max-height:121px;border-radius:13px;overflow:hidden;background:var(--picked)}
.spm .sp-pic img,.spm .sp-one img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.06);transition:opacity .4s var(--e),transform .8s var(--e)}.spm .sp-pic img.on,.spm .sp-one img.on{opacity:1;transform:none}
.spm .sp-grp{min-height:143px;padding:16px 16px 9px;color:var(--muted)}.spm .sp-grp.on{background:var(--picked);color:var(--ink)}.spm .sp-grp ul{margin-top:12px;width:max-content;max-width:150px}
.spm .sp-grp .lk{display:flex;align-items:center;height:32px;transition:opacity .25s,transform .35s var(--e)}.spm .sp-grp .lk.h{transform:translateX(3px)}.spm .sp-grp.on.any .lk:not(.h){opacity:.5}.spm .sp-grp .sp-pic{opacity:0;transition:opacity .3s}.spm .sp-grp.on .sp-pic{opacity:1}
.spm .sp-places{display:flex;justify-content:space-between;gap:20px;padding:11px 11px 11px 16px}.spm .sp-places ul{display:flex;flex-direction:column;justify-content:space-between;padding:4px 0}.spm .sp-places .lk{display:flex;align-items:center;width:100%;height:44px;font-size:25px;letter-spacing:-.025em;white-space:nowrap;color:var(--muted);transition:color .25s}.spm .sp-places .lk.on{color:var(--ink)}
.spm .sp-one{flex:none;position:relative;width:180px;height:240px;border-radius:13px;overflow:hidden;background:var(--picked)}
.spm .sp-tell{display:grid;grid-template-columns:110px 1fr;gap:20px;padding:10px 16px}.spm .sp-tell li button{width:100%;height:36px;color:var(--muted);transition:color .25s}.spm .sp-tell li .on{color:var(--ink)}
.spm .sp-out{display:flex;flex-direction:column;justify-content:space-between;gap:16px;padding:7px 0 5px}.spm .sp-out svg{margin:0 auto;width:160px;height:84px;overflow:visible;fill:none;stroke:var(--ink);stroke-width:1.3;stroke-linejoin:round;stroke-linecap:round}.spm .sp-out p{font-size:21px;line-height:26px;min-height:52px;letter-spacing:-.02em;text-wrap:balance;animation:sp-come .45s var(--e)}
.spm .sp-list{display:flex;flex-direction:column;gap:13px;min-height:0;overflow-y:auto;scrollbar-width:none;border-radius:22px;overscroll-behavior:contain}.spm .sp-list::-webkit-scrollbar{display:none}.spm .sp-list:empty{display:none}.spm .sp-list.more{-webkit-mask-image:linear-gradient(#000 calc(100% - 44px),#0000);mask-image:linear-gradient(#000 calc(100% - 44px),#0000)}.spm .sp-cart>*:not(.sp-list){flex:none}
.spm .sp-fold{display:grid;grid-template-rows:1fr;flex:none;transition:grid-template-rows .45s var(--e),margin .45s var(--e),opacity .25s}.spm .sp-fold>div{overflow:hidden;min-height:0;border-radius:22px}.spm .sp-fold.out{grid-template-rows:0fr;margin-bottom:-13px;opacity:0;pointer-events:none}
.spm .sp-item{height:143px;padding:16px;display:flex;flex-direction:column}.spm .sp-item b{font-weight:400;margin-top:16px;max-width:min(232px,100% - 112px);line-height:1.08}.spm .sp-pr{margin-top:auto;font-variant-numeric:tabular-nums;display:flex;align-items:center;height:20px;gap:14px}
.spm .sp-qty{display:flex;align-items:center;gap:2px;opacity:0;transform:translateX(-6px);transition:opacity .25s,transform .35s var(--e);font-size:15px}.spm .sp-qty button{width:28px;height:28px;border-radius:14px;display:grid;place-items:center;transition:background-color .2s}.spm .sp-qty button:hover,.spm .sp-qty button.h{background:var(--hover)}.spm .sp-qty button:active{transform:scale(.92)}.spm .sp-qty span{min-width:16px;text-align:center}
.spm .sp-item.h,.spm .sp-item:focus-within{background:var(--picked)}.spm .sp-item.h .sp-qty,.spm .sp-item:focus-within .sp-qty{opacity:1;transform:none}
@media(hover:hover){.spm .sp-item:hover{background:var(--picked)}.spm .sp-item:hover .sp-qty{opacity:1;transform:none}.spm .sp-item:hover .sp-pic img{transform:scale(1.04)}}
@media(hover:none){.spm .sp-qty{opacity:1;transform:none}.spm .sp-qty button{width:36px;height:36px;margin:-4px 0}}
@media(max-height:760px){.spm .sp-item{height:128px}}
.spm .sp-acts{display:flex;flex-direction:column;gap:13px;align-items:flex-start}.spm .sp-sum.on+.sp-acts{flex-direction:row}
.spm .sp-pill{height:38px;padding:0 16px;border-radius:19px;background:var(--picked);white-space:nowrap;transition:background-color .2s,transform .15s var(--e);font-variant-numeric:tabular-nums}.spm .sp-pill:active,.spm .sp-pill.h{transform:scale(.97)}.spm .sp-pill.ink{background:var(--ink);color:var(--page)}
@media(hover:hover){.spm .sp-pill:hover{background:var(--hover)}.spm .sp-pill.ink:hover{background:color-mix(in srgb,var(--ink) 86%,var(--page))}}.spm .sp-pill.ink:disabled{cursor:default;color:var(--muted);background:var(--card)}
.spm .sp-sum{width:100%;display:grid;grid-template-rows:0fr;margin-top:-13px;transition:grid-template-rows .45s var(--e),margin .45s var(--e)}.spm .sp-sum.on{grid-template-rows:1fr;margin-top:0}.spm .sp-sum>div{overflow:hidden;min-height:0}.spm .sp-sum dl{padding:13px 16px;border-radius:22px;background:var(--card);display:grid;grid-template-columns:1fr auto;gap:8px;font-variant-numeric:tabular-nums}.spm .sp-sum dt{color:var(--muted)}.spm .sp-sum dd{text-align:right}
.spm .sp-cart>[role=status]:empty{display:none}.spm .sp-note{padding:20px 16px;border-radius:22px;background:var(--card);width:100%;line-height:1.4;color:var(--muted)}.spm .sp-note button,.spm .sp-say button{color:var(--ink);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
/* demo page */
.spm .sp-shop{flex:1;min-height:0;margin:18px var(--x) var(--x);display:grid;grid-template:1fr 1fr/1.6fr 1fr;gap:13px;transition:opacity .45s var(--e),transform .55s var(--e)}.spm .dim .sp-shop{opacity:.55;transform:scale(.985)}
.spm .sp-box{position:relative;min-width:0;border-radius:22px;background:var(--box)}.spm .sp-box:first-child{grid-row:span 2}
.spm .sp-m{position:absolute;left:16px;right:16px;bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;transition:opacity .25s var(--e),transform .4s var(--e)}.spm .sp-m p{min-width:0;line-height:1.3}.spm .sp-m p span{color:var(--muted);margin-left:8px;font-variant-numeric:tabular-nums}.spm .sp-m .sp-pill{flex:none;height:36px}
@media(hover:hover){.spm .sp-m{opacity:0;transform:translateY(8px)}.spm .sp-box:hover .sp-m,.spm .sp-box:focus-within .sp-m,.spm .sp-box.h .sp-m{opacity:1;transform:none}}
.spm .sp-veil{position:absolute;inset:0;z-index:4;display:none}.spm .dim .sp-veil{display:block}
.spm .sp-say{position:absolute;z-index:4;top:20px;left:50%;transform:translateX(-50%);height:42px;display:flex;align-items:center;white-space:nowrap;color:var(--muted);transition:opacity .3s}.spm .sp-say p{animation:sp-come .5s var(--e)}.spm .dim .sp-say{opacity:0;pointer-events:none}
.spm .sp-th{position:absolute;z-index:3;right:12px;bottom:6px;font-size:13px;color:var(--muted);padding:8px}
.spm .sp-fly{position:absolute;inset:0;z-index:20;pointer-events:none}.spm .sp-fly>div{position:absolute;left:0;top:0}.spm .sp-fly>div>div{overflow:hidden;background:var(--card);border-radius:22px;transform-origin:0 0}.spm .sp-fly img{width:100%;height:100%;object-fit:cover}
@container (max-width:760px){.spm .sp-w{font-size:16px}.spm .sp-bar button,.spm .sp-bar label{padding:0 9px;font-size:15px}.spm .sp-drop.sp-drop{width:calc(100cqw - 2*var(--x));transform:none!important}.spm .sp-places .lk{font-size:20px;height:36px}.spm .sp-one{width:144px;height:192px}.spm .sp-tell{grid-template-columns:1fr;gap:12px}.spm .sp-tell ul{display:grid;grid-template-columns:1fr 1fr}.spm .sp-out p{font-size:20px}.spm .sp-say{top:66px;font-size:15px}.spm .sp-shop{margin-top:48px;margin-bottom:34px;grid-template:1.6fr 1fr/1fr 1fr}.spm .sp-box:first-child{grid-row:auto;grid-column:span 2}.spm .sp-m{left:12px;right:12px;bottom:12px}.spm .sp-box:not(:first-child) .sp-m{flex-direction:column;align-items:flex-start}.spm .sp-bar .sp-zip{display:none}.spm .sp-side.l>.sp-bar{transition:opacity .25s}.spm .incart .sp-side.l>.sp-bar{opacity:0;pointer-events:none}.spm .incart .sp-side.l{position:absolute}.spm .incart .sp-side.r{margin-left:auto}.spm .incart .sp-bar .sp-zip{display:flex}.spm .sp-item{height:132px}.spm .sp-grp .lk{height:36px}}
@media(prefers-reduced-motion:reduce){.spm *{transition-duration:.01ms!important;animation:none!important}}`

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/* ---- the line figures: always five lines, each figure only places them differently ---- */
type Pt = [number, number]
const along = (P: Pt[], t: number): Pt => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f] }
const FORMS: Record<ShopFigure, (k: number, t: number) => Pt> = {
  rings: (k, t) => [42 + k * 19 - 40 * Math.cos(t * 2 * Math.PI), 42 - 40 * Math.sin(t * 2 * Math.PI)],
  sheets: (k, t) => { const y = 24 + k * 9; return along([[22, y], [80, y - 22], [138, y], [80, y + 22], [22, y]], t) },
  arrows: (k, t) => along([[22 + k * 19, 2], [62 + k * 19, 42], [22 + k * 19, 82]], t),
  return: (k, t) => { const R = 40 - k * 8; if (t < 0.25) return [138 - 308 * t, 42 - R]; if (t > 0.75) return [61 + 308 * (t - 0.75), 42 + R]; const a = (t - 0.25) * 2 * Math.PI; return [61 - R * Math.sin(a), 42 - R * Math.cos(a)] },
}
const ORDER: ShopFigure[] = ["rings", "sheets", "arrows", "return"]
function Figure({ name }: { name: ShopFigure }) {
  const el = useRef<SVGSVGElement>(null), now = useRef<Pt[][] | null>(null)
  useIso(() => {
    const L = [...el.current!.querySelectorAll("path")], N = 48, to = L.map((_, j) => Array.from({ length: N + 1 }, (_x, i) => FORMS[name](j, i / N)))
    const from = now.current, t0 = performance.now(); let raf = 0
    const step = (t: number) => {
      let busy = false
      now.current = to.map((line, j) => {
        const u = from ? Math.min(1, Math.max(0, (t - t0 - j * 35) / 620)) : 1, e = 1 - Math.pow(1 - u, 4); if (u < 1) busy = true
        const q = line.map((b, i): Pt => { const a = from ? from[j][i] : b; return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e] })
        L[j].setAttribute("d", "M" + q.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L")); return q
      })
      if (busy) raf = requestAnimationFrame(step)
    }
    if (from && still()) { now.current = null; step(t0 + 1e5) } else step(t0)
    return () => cancelAnimationFrame(raf)
  }, [name])
  return <svg ref={el} viewBox="0 0 160 84" aria-hidden="true"><path /><path /><path /><path /><path /></svg>
}

function Go({ link, ...rest }: { link: ShopLink } & React.HTMLAttributes<HTMLElement>) {
  return link.href ? <a href={link.href} {...rest}>{link.label}</a> : <button type="button" {...rest}>{link.label}</button>
}

type Row = { id: string; q: number; out?: boolean }

export default function ShopMenu(props: ShopMenuProps) {
  const {
    brand = "Dusk", menus = MENUS, products = PRODUCTS, featured = FEATURED, defaultCart = CART, maxQuantity = 9, delivery = 6, zip: zip0 = "10012", showZip = true,
    formatPrice = money, tagline = "Photographs, printed to order.", openDelay = 90, closeDelay = 320, flightTime = 950, apiRef, theme, defaultTheme = "light", themeSwitch, colors, text,
    autoplay, autoplayIdle = 6000, backdrop = true, fontFamily = "Inter, system-ui, sans-serif", loadFont = true, className, style,
  } = props
  const T = { ...TEXT, ...text }, p = useRef(props); p.current = props
  const start = (): Row[] => defaultCart.map(c => ({ id: c.id, q: c.quantity }))
  const [panel, setPanel] = useState<"" | "menu" | "cart">(""), [cur, setCur] = useState(0), [opens, setOpens] = useState(0)
  const [grp, setGrp] = useState(0), [hov, setHov] = useState<string>(""), [pics, setPics] = useState<Record<number, number>>({}), [at, setAt] = useState(0)
  const [rows, setRows] = useState<Row[]>(start), [stage, setStage] = useState(0), [gone, setGone] = useState<{ id: string; at: number } | null>(null), [sum, setSum] = useState(false), [bad, setBad] = useState(false)
  const [zip, setZip] = useState(zip0), [say, setSay] = useState<string | null>(null), [added, setAdded] = useState(""), [got, setGot] = useState(0), [hot, setHot] = useState("")
  const [mode, setMode] = useState(defaultTheme), dark = (theme ?? mode) === "dark"
  const root = useRef<HTMLDivElement>(null), nav = useRef<HTMLDivElement>(null), cb = useRef<HTMLDivElement>(null), tabs = useRef<(HTMLButtonElement | null)[]>([]), ct = useRef<HTMLButtonElement>(null)
  const drop = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), buy = useRef<HTMLButtonElement>(null), air = useRef<HTMLDivElement>(null), boxes = useRef<Record<string, HTMLElement | null>>({})
  // the newest values, for timers and the tour
  const s = useRef({ panel: "" as string, cur: 0, rows, stage: 0, zip: zip0, good: zip0, touched: -1e9, touring: false, late: 0 as any, opened: 0, alive: true, note: 0 as any, addT: 0 as any })
  const find = (id: string) => products.find(x => x.id === id)
  const live = rows.filter(r => !r.out && find(r.id)), count = stage === 3 ? 0 : live.reduce((a, r) => a + r.q, 0)
  const subtotal = live.reduce((a, r) => a + r.q * find(r.id)!.price, 0)
  const mine = () => !s.current.touring // callbacks are only for what a person does

  const put = (f: (r: Row[]) => Row[]) => { const n = f(s.current.rows); s.current.rows = n; setRows(n); if (mine()) p.current.onCartChange?.(n.filter(r => !r.out).map(r => ({ id: r.id, quantity: r.q }))) }
  const step = (n: number) => { s.current.stage = n; setStage(n) }
  const show = (to: "" | "menu" | "cart", k = s.current.cur) => {
    const x = s.current; clearTimeout(x.late); const fresh = to && (x.panel !== to || (to === "menu" && x.cur !== k)), changed = x.panel !== to
    x.panel = to; x.cur = k; setPanel(to); setCur(k)
    if (fresh) { x.opened = performance.now(); setOpens(n => n + 1); if (to === "menu") { setGrp(0); setPics({}); setHov(""); setAt(0) } }
    if (changed && mine()) p.current.onOpenChange?.(to || null)
  }
  const choose = (l: ShopLink) => { show(""); setSay(l.note || l.label + "."); if (mine()) p.current.onLinkSelect?.(l, menus[s.current.cur]?.label) }
  const reset = (r: Row[]) => { put(() => r); step(0); setGone(null); setSum(false); setBad(false) }

  const more = (id: string) => put(r => r.map(x => x.id === id ? { ...x, q: Math.min(maxQuantity, x.q + 1) } : x))
  const less = (id: string) => {
    const r = s.current.rows, i = r.findIndex(x => x.id === id && !x.out); if (i < 0) return
    if (r[i].q > 1) { put(a => a.map(x => x.id === id ? { ...x, q: x.q - 1 } : x)); return }
    if (mine() && list.current?.contains(document.activeElement)) buy.current?.focus({ preventScroll: true })
    put(a => a.map(x => x.id === id ? { ...x, out: true } : x)); setGone({ id, at: i }); setTimeout(() => sweep(), 460)
    clearTimeout(s.current.note); s.current.note = setTimeout(() => s.current.alive && setGone(null), 6000)
  }
  const sweep = () => { if (s.current.alive) { s.current.rows = s.current.rows.filter(x => !x.out); setRows(s.current.rows) } }
  const back = () => { if (!gone) return; const g = gone; put(r => r.some(x => x.id === g.id) ? r.map(x => x.id === g.id ? { id: x.id, q: 1 } : x) : [...r.slice(0, g.at), { id: g.id, q: 1 }, ...r.slice(g.at)]); setGone(null); if (mine()) buy.current?.focus({ preventScroll: true }) }
  const land = (id: string) => {
    if (!s.current.alive) return; const item = find(id); if (!item) return
    if (s.current.stage === 1 || s.current.stage === 3) step(0); setGone(null); setBad(false)
    put(r => { const k = r.filter(x => !x.out); return k.some(x => x.id === id) ? k.map(x => x.id === id ? { ...x, q: Math.min(maxQuantity, x.q + 1) } : x) : [{ id, q: 1 }, ...k] })
    setGot(n => n + 1); if (mine()) p.current.onAdd?.(item)
  }
  /* a copy of the box lifts off, turns into its photo and lands on Cart; the count changes as it lands */
  const add = (id: string, from?: Element | null) => {
    const item = find(id), host = air.current; if (!item) return
    if (!from || !host || still()) { land(id); return }
    const base = host.getBoundingClientRect(), a = from.getBoundingClientRect(), z = ct.current!.getBoundingClientRect(), o = document.createElement("div"), d = document.createElement("div"), m = new Image()
    m.src = item.image; m.alt = ""; d.append(m); o.append(d); host.append(o)
    const X = a.left - base.left, Y = a.top - base.top, zx = z.left - base.left, zy = z.top - base.top, h = Math.min(a.height * 0.72, 300), w = h * 0.75, cx = X + a.width / 2, cy = Y + a.height / 2, k = 26 / h, t: KeyframeAnimationOptions = { duration: flightTime, fill: "forwards" }
    o.animate([{ transform: `translateX(${X}px)`, easing: "cubic-bezier(.3,0,.2,1)" }, { offset: 0.36, transform: `translateX(${cx - w / 2}px)`, easing: "cubic-bezier(.45,0,.5,1)" }, { transform: `translateX(${zx + z.width / 2 - (w * k) / 2}px)` }], t)
    d.animate([{ width: a.width + "px", height: a.height + "px", transform: `translateY(${Y}px)`, borderRadius: "22px", easing: "cubic-bezier(.3,0,.2,1)" }, { offset: 0.36, width: w + "px", height: h + "px", transform: `translateY(${cy - h / 2 - 14}px)`, borderRadius: "16px", easing: "cubic-bezier(.5,0,.2,1)" }, { width: w + "px", height: h + "px", transform: `translateY(${zy + z.height / 2 - 13}px) scale(${k})`, borderRadius: "60px" }], t)
    m.animate([{ opacity: 0 }, { offset: 0.3, opacity: 1 }, { opacity: 1 }], t)
    o.animate([{ opacity: 1 }, { offset: 0.9, opacity: 1 }, { opacity: 0 }], t).onfinish = () => { o.remove(); land(id) }
  }
  const press = (id: string) => { setAdded(id); clearTimeout(s.current.addT); s.current.addT = setTimeout(() => s.current.alive && setAdded(""), 1500); add(id, boxes.current[id]) }
  const pay = async () => {
    const x = s.current, own = mine() && p.current.onCheckout, has = x.rows.filter(r => !r.out && find(r.id))
    if (!has.length && x.stage === 0) { if (p.current.onCheckout) show(""); else reset(start()); return }
    if (x.stage === 0) { setBad(false); step(1); return }
    if (x.stage === 3) { show(""); await wait(300); if (x.alive && x.stage === 3) reset(own || p.current.onCheckout ? [] : start()); return }
    if (x.stage !== 1) return
    step(2); const tour = x.touring, items = has.map(r => ({ ...find(r.id)!, quantity: r.q })), sub = items.reduce((a, r) => a + r.price * r.quantity, 0)
    try { if (own) await own({ items, subtotal: sub, delivery, total: sub + delivery, zip: x.good }); else await wait(1300) } catch { if (x.alive) { step(0); setBad(true) } return }
    if (!x.alive || (x.stage as number) !== 2) return
    step(3); setSum(false); setGone(null); const was = x.touring; x.touring = tour; put(r => r.map(i => has.some(h => h.id === i.id) ? { ...i, out: true } : i)); x.touring = was; setTimeout(sweep, 460)
  }
  const typeZip = (v: string) => { v = v.replace(/\D/g, "").slice(0, 5); s.current.zip = v; setZip(v); if (v.length === 5) { s.current.good = v; if (mine()) p.current.onZipChange?.(v) } }
  const flip = () => { const t = dark ? "light" : "dark"; setMode(t); if (mine()) p.current.onThemeChange?.(t) }

  const fns = { show, choose, press, more, less, back, pay, typeZip, reset, start }, A = useRef(fns); A.current = fns
  useEffect(() => { if (!apiRef) return; apiRef.current = { add: (id, from) => addRef.current(id, from), open: k => A.current.show(k === null ? "" : k === "cart" ? "cart" : "menu", typeof k === "number" ? k : undefined), clear: () => A.current.reset([]) }; return () => { apiRef.current = null } }, [apiRef])
  const addRef = useRef(add); addRef.current = add
  useEffect(() => { const x = s.current; x.alive = true; return () => { x.alive = false; clearTimeout(x.late); clearTimeout(x.note); clearTimeout(x.addT) } }, [])

  /* the grey pill under the open button, and the panel under its button */
  const slide = (bar: HTMLElement | null, b?: HTMLElement | null) => {
    const i = bar?.firstElementChild as HTMLElement | null; if (!i) return
    if (!b) { i.style.opacity = "0"; return }
    const first = i.style.opacity !== "1"; if (first) i.style.transition = "opacity .25s"
    i.style.width = b.offsetWidth + "px"; i.style.transform = `translateX(${b.offsetLeft}px)`; i.style.opacity = "1"; if (first) { void i.offsetWidth; i.style.transition = "" }
  }
  const fade = useCallback(() => { const l = list.current; l?.classList.toggle("more", l.scrollHeight - l.scrollTop - l.clientHeight > 6) }, [])
  const fit = () => { slide(nav.current, panel === "menu" ? tabs.current[cur] : null); slide(cb.current, panel === "cart" ? ct.current : null); const b = tabs.current[cur]; if (drop.current && b && panel === "menu") drop.current.style.transform = `translateX(${b.offsetLeft}px)`; fade() }
  const fitRef = useRef(fit); fitRef.current = fit
  useIso(() => { fitRef.current() }, [panel, cur, count, zip, opens])
  useEffect(() => { const t = setTimeout(fade, 480); fade(); return () => clearTimeout(t) }, [rows, sum, gone, stage, panel, fade])
  useEffect(() => { const ro = new ResizeObserver(() => fitRef.current()); root.current && ro.observe(root.current); nav.current && ro.observe(nav.current); return () => ro.disconnect() }, [])
  useEffect(() => {
    if (!loadFont || !/Inter/.test(fontFamily) || document.querySelector('link[href*="family=Inter"]')) return
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l)
  }, [loadFont, fontFamily])
  useEffect(() => {
    if (!panel) return
    const key = (e: KeyboardEvent) => { if (e.key !== "Escape" || e.defaultPrevented) return; const f = document.activeElement; if (f && f !== document.body && !root.current?.contains(f)) return; const b = s.current.panel === "menu" ? tabs.current[s.current.cur] : ct.current; A.current.show(""); b?.focus() }
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) A.current.show("") }
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", out); return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", out) }
  }, [panel])

  /* the demo tour */
  const touch = (e: React.SyntheticEvent) => { if (e.nativeEvent.isTrusted) { s.current.touched = Date.now(); s.current.touring = false; setHot("") } }
  const tour = autoplay ?? backdrop
  useEffect(() => {
    if (!tour || still()) return
    let on = true; const x = s.current, idle = () => on && Date.now() - x.touched > autoplayIdle
    const F = () => A.current
    // runs one step, then waits; false as soon as someone takes over
    const run = async (f: () => void, ms: number) => { if (!idle() || !x.touring) return false; f(); for (let t = 0; t < ms; t += 80) { await wait(80); if (!idle()) return false } return true }
    const one = async () => {
      const m = menus.slice(0), f = featured.filter(id => products.some(q => q.id === id)).slice(0, 3)
      if (!(await run(() => { F().show(""); F().reset(F().start()); setSay(null); setHot(""); F().typeZip(zip0); setMode(defaultTheme) }, 1200))) return
      for (let k = 0; k < m.length; k++) {
        const e = m[k]; if (!(await run(() => F().show("menu", k), 1100))) return
        if (e.kind === "groups") {
          for (let g = 0; g < e.groups.length; g++) for (let l = g ? 0 : 1; l < e.groups[g].links.length; l++) if (!(await run(() => { setGrp(g); setHov(g + "." + l); setPics(q => ({ ...q, [g]: l })) }, 620))) return
        } else for (let i = 1; i < (e.kind === "places" ? e.links : e.notes).length; i++) if (!(await run(() => setAt(i), e.kind === "places" ? 850 : 1450))) return
      }
      const pl = m.find(e => e.kind === "places")
      if (!(await run(() => { if (pl && pl.kind === "places") { F().show(""); setSay(pl.links[pl.links.length - 1].note || pl.links[pl.links.length - 1].label + ".") } else F().show("") }, 1300))) return
      if (backdrop) for (const id of f.slice(0, 2)) { if (!(await run(() => setHot("b" + id), 700))) return; if (!(await run(() => F().press(id), flightTime + 650))) return }
      if (!(await run(() => { setHot(""); setSay(null); F().show("cart") }, 1300))) return
      const id = x.rows[0]?.id; if (!id) return
      if (!(await run(() => setHot("i" + id), 600)) || !(await run(() => F().more(id), 800)) || !(await run(() => F().less(id), 650)) || !(await run(() => F().less(id), 1300)) || !(await run(() => { setHot(""); F().back() }, 1000))) return
      if (!(await run(() => setSum(true), 1200))) return
      if (showZip) for (let i = 1; i <= 5; i++) if (!(await run(() => F().typeZip("94107".slice(0, i)), i === 5 ? 1000 : 110))) return
      if (theme === undefined && (themeSwitch ?? backdrop)) if (!(await run(() => setMode(defaultTheme === "dark" ? "light" : "dark"), 1400))) return
      if (!(await run(() => { setSum(false); F().pay() }, 1300)) || !(await run(() => { F().pay() }, 3600)) || !(await run(() => { F().pay() }, 1200))) return
      await run(() => setMode(defaultTheme), 1000)
    }
    ;(async () => {
      await wait(900)
      while (on) { if (!idle() || document.hidden) { await wait(300); continue } x.touring = true; await one(); x.touring = false; if (on) await wait(200) }
    })()
    return () => { on = false; x.touring = false }
  }, [tour, autoplayIdle, backdrop])

  const tone = { ...(dark ? DARK : LIGHT), ...(dark ? colors?.dark : colors?.light) }, vars: any = { "--ff": fontFamily }; Object.entries(tone).forEach(([k, v]) => { vars["--" + k] = v })
  const m = menus[cur], hover = (e: React.PointerEvent) => e.pointerType === "mouse"
  const note = stage === 3 ? T.placed(zip) : bad ? T.error : gone ? T.removed(find(gone.id)?.name ?? "") : !live.length ? T.empty : ""
  const short = (n: number) => formatPrice(n).replace(/\.00$/, "")
  return (
    <div ref={root} className={"spm" + (backdrop ? " bd" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }} onPointerDownCapture={touch} onKeyDownCapture={touch}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className={"sp-w" + (panel ? " dim" : "") + (panel === "cart" ? " incart" : "")}>
        <header className="sp-top" onPointerMove={touch}>
          <nav className="sp-side l" aria-label={brand} onPointerEnter={() => { if (s.current.panel === "menu") clearTimeout(s.current.late) }}
            onPointerLeave={e => { if (!hover(e)) return; clearTimeout(s.current.late); if (s.current.panel === "menu" && !s.current.touring) s.current.late = setTimeout(() => A.current.show(""), closeDelay) }}>
            <div className="sp-bar" ref={nav}><i />
              <button type="button" onClick={() => { show(""); setSay(null); p.current.onBrand?.() }}>{brand}</button>
              {menus.map((e, k) => <button key={e.label} type="button" ref={el => { tabs.current[k] = el }} aria-expanded={panel === "menu" && cur === k}
                onClick={() => { if (panel === "menu" && cur === k) { if (performance.now() - s.current.opened > 450) show("") } else show("menu", k) }}
                onKeyDown={ev => { if (ev.key === "ArrowDown") { ev.preventDefault(); show("menu", k); setTimeout(() => (drop.current?.querySelector("button,a") as HTMLElement | null)?.focus(), 60) } }}
                onPointerEnter={ev => { const x = s.current; if (!hover(ev) || x.touring || x.panel === "cart") return; clearTimeout(x.late); if (x.panel === "menu") { if (x.cur !== k) show("menu", k) } else x.late = setTimeout(() => A.current.show("menu", k), openDelay) }}>{e.label}</button>)}
            </div>
            <div ref={drop} className={"sp-drop go " + (m?.kind ?? "") + (panel === "menu" ? "" : " shut")}>
              {opens > 0 && m?.kind === "groups" && m.groups.map((g, gi) => <div key={opens + g.title} className={"sp-card sp-grp" + (grp === gi ? " on" : "") + (hov.startsWith(gi + ".") ? " any" : "")} style={{ "--i": gi } as any} onPointerEnter={() => setGrp(gi)} onPointerLeave={() => setHov("")} onFocus={() => setGrp(gi)}>
                <small>{g.title}</small>
                <ul>{g.links.map((l, li) => { const see = () => { setHov(gi + "." + li); setPics(q => ({ ...q, [gi]: li })) }; return <li key={l.label}><Go link={l} className={"lk" + (hov === gi + "." + li ? " h" : "")} onPointerEnter={see} onFocus={see} onClick={() => choose(l)} /></li> })}</ul>
                <div className="sp-pic">{g.links.map((l, li) => <img key={l.label} src={l.image} alt="" className={(pics[gi] ?? 0) === li ? "on" : ""} />)}</div>
              </div>)}
              {opens > 0 && m?.kind === "places" && <div key={opens} className="sp-card sp-places">
                <ul>{m.links.map((l, i) => <li key={l.label}><Go link={l} className={"lk" + (at === i ? " on" : "")} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => choose(l)} /></li>)}</ul>
                <div className="sp-one">{m.links.map((l, i) => <img key={l.label} src={l.image} alt="" className={at === i ? "on" : ""} />)}</div>
              </div>}
              {opens > 0 && m?.kind === "notes" && <div key={opens} className="sp-card sp-tell">
                <ul>{m.notes.map((n, i) => <li key={n.label}><button type="button" className={at === i ? "on" : ""} aria-pressed={at === i} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)}>{n.label}</button></li>)}</ul>
                <div className="sp-out"><Figure name={m.notes[at]?.figure ?? ORDER[at % 4]} /><div aria-live="polite"><p key={at}>{m.notes[at]?.text}</p></div></div>
              </div>}
            </div>
          </nav>
          <section className="sp-side r" aria-label={T.cart}>
            <div className="sp-bar" ref={cb}><i />
              {showZip && <label className="sp-zip"><input inputMode="numeric" maxLength={5} value={zip} aria-label={T.zip} onChange={e => typeZip(e.target.value)} onBlur={() => { if (s.current.zip.length < 5) { s.current.zip = s.current.good; setZip(s.current.good) } }} /></label>}
              <button ref={ct} type="button" aria-expanded={panel === "cart"} onClick={() => show(panel === "cart" ? "" : "cart")}><span key={got} className={got ? "sp-got" : ""}>{T.cart} ({count})</span></button>
            </div>
            <div className={"sp-cart" + (panel === "cart" ? "" : " shut")}>
              <div key={"l" + (panel === "cart" ? opens : 0)} ref={list} className={"sp-list" + (panel === "cart" ? " go" : "")} onScroll={fade}>{rows.map((r, i) => { const it = find(r.id); return it && <div key={r.id} className={"sp-fold" + (r.out ? " out" : "")} style={{ "--i": i } as any}><div><article className={"sp-card sp-item" + (hot === "i" + r.id ? " h" : "")}>
                <small>{it.kind}</small><b>{it.name}</b>
                <div className="sp-pr"><span>{formatPrice(it.price * r.q)}</span><div className="sp-qty"><button type="button" aria-label={"One less " + it.name} onClick={() => less(r.id)}>−</button><span aria-live="polite">{r.q}</span><button type="button" aria-label={"One more " + it.name} aria-disabled={r.q >= maxQuantity} onClick={() => more(r.id)}>+</button></div></div>
                <div className="sp-pic"><img className="on" src={it.image} alt="" /></div>
              </article></div></div> })}</div>
              <div role="status">{note && <p className="sp-note">{note}{gone && stage !== 3 && !bad && <> <button type="button" onClick={back}>{T.putBack}</button></>}</p>}</div>
              <div className={"sp-sum" + (sum && live.length ? " on" : "")}><div aria-hidden={!sum}><dl><dt>{T.items}</dt><dd>{formatPrice(subtotal)}</dd><dt>{T.deliveryTo} {zip || "…"}</dt><dd>{delivery ? formatPrice(delivery) : T.free}</dd><dt>{T.total}</dt><dd>{formatPrice(subtotal + delivery)}</dd></dl></div></div>
              <div className="sp-acts">
                <button ref={buy} type="button" className="sp-pill ink" disabled={stage === 2} onClick={pay}>{!live.length && stage === 0 ? (props.onCheckout ? T.keep : T.startAgain) : [T.checkout, `${T.pay} ${formatPrice(subtotal + delivery)}`, T.placing, T.keep][stage]}</button>
                {live.length > 0 && stage < 2 && <button type="button" className="sp-pill" onClick={() => { if (stage === 1) step(0); else setSum(!sum) }}>{stage === 1 ? T.notYet : sum ? T.hideTotal : T.viewTotal}</button>}
              </div>
            </div>
          </section>
        </header>
        {backdrop && <>
          <div className="sp-veil" onClick={() => show("")} />
          <div className="sp-say" aria-live="polite"><p key={say ?? ""}>{say ?? tagline} {say !== null && <button type="button" onClick={() => setSay(null)}>{T.clear}</button>}</p></div>
          <main className="sp-shop">{featured.slice(0, 3).map(id => { const it = find(id); return it && <article key={id} ref={el => { boxes.current[id] = el }} className={"sp-box" + (hot === "b" + id ? " h" : "")}><div className="sp-m"><p>{it.name}<span>{short(it.price)}</span></p><button type="button" className="sp-pill" aria-label={`${T.add}: ${it.name}`} onClick={() => press(id)}>{added === id ? T.added : T.add}</button></div></article> })}</main>
        </>}
      </div>
      {(themeSwitch ?? backdrop) && <button type="button" className="sp-th" onClick={flip}>{dark ? T.light : T.dark}</button>}
      <div ref={air} className="sp-fly" aria-hidden="true" />
    </div>
  )
}

```
