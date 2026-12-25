# Prompt: "NotificationCenter", a bell with a notifications panel, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `NotificationCenter.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

## Read this first: the notifications are demo content

The people (Rhea Sood, Tomás Rey…), their notifications and the app around the bell ("Northwind", "Overview", the grey blocks) are **demo content written by hand**. Never ship them.

**For the agent, do this in order:**

1. Add the file and show it once as it is, so the user can see it works.
2. Tell the user in plain words: "These notifications are samples." Then ask where their real notifications come from, and what Approve, Decline, Reply and Open should do in their app.
3. **In the user's app, always pass `backdrop={false}`.** It removes the demo app around the bell and the demo tour, and leaves only the bell and its panel. Put it in their header, at the right. Never ship it without this prop.
4. Pass the real notifications as `items`, and connect the callbacks below.

```tsx
<NotificationCenter
  backdrop={false}
  items={notifications}                         // { id, who, action, target, preview?, time, group?, kind?, unread?, answer?, avatar? }
  onDone={(id) => api.markDone(id)}
  onDoneAll={(ids) => api.markDone(ids)}
  onRead={(id) => api.markRead(id)}
  onApprove={async (id) => { await api.approve(id) }}     // throw = "Did not go through" under the row
  onDecline={async (id) => { await api.decline(id) }}
  onReply={async (id, text) => { await api.reply(id, text) }}
  onOpenItem={async (id) => { router.push(`/files/${id}`) }}
/>
```

## What the user gets

The bell and its panel. The `#f3f3f1` / black page and the app shell around them are **only the demo backdrop**; `backdrop={false}` = just the bell, with the panel opening under it, aligned to its right edge.

- **When to use it:** the bell in any app header: dashboards, admin panels, CRMs, team tools.
- **Look:** Inter, white panel (`#161618` dark), radius 16, a 1px line around it and no shadow. Tabs with counts and a 2px underline that slides. Rows: a line-drawn face (or the user's photo), "**Who** did what **on what**", a 13px preview, the time. New rows read darker and bolder: no dots. Blue (`#0071e3`) only on the count and on Approve.
- **Bell:** the blue count of new ones. When a row is done it rings once and counts down.
- **Answer in place:** Approve / Decline (spinner, then "Approved"), Reply (a small field inside the row; Enter sends, Escape closes), Open file (spinner, then "Opened"). After an answer the row marks itself done (`doneAfterAnswer`).
- **Done:** the ✓ on a row (on hover; always shown on touch screens). The row folds away and a small copy of it (face and first name) flies into the bell.
- **Mark all as done:** the rows of the open tab go in one by one, then "You're all caught up".
- **Closing:** Escape, the bell again, or a click outside.
- **Demo tour:** opens the panel, marks one done, approves a request, replies to a mention, marks all done. It stops when someone touches it, starts again after `autoplayIdle`, never calls your callbacks. Reduced motion: no tour, no motion.

## Props

| Prop | Default | What it does |
|---|---|---|
| `items` | demo | `{ id, who, action, target, preview?, time, group?, kind?, unread?, answer?: "reply" or "approve" or "open", avatar?: URL or number }` |
| `tabs` | All, Mentions, Requests, Updates | `{ id, label, kinds? }`; no `kinds` = every row |
| `defaultOpen` | `false` | Panel open at the start |
| `onDone(id)`, `onDoneAll(ids)`, `onRead(id)` | | Save the state on your server |
| `onApprove(id)`, `onDecline(id)`, `onReply(id, text)`, `onOpenItem(id)` | | May return a promise; throw = "Did not go through" |
| `onOpenChange(open)`, `onTabChange(tab)`, `onThemeChange(theme)` | | |
| `doneAfterAnswer` | `true` | A row marks itself done after an answer |
| `width` / `maxHeight` | `400` / `520` | Panel size in px; the list scrolls inside |
| `text` | English | Every word on screen |
| `theme` | `"light"` | `"dark"` too |
| `colors` | | `{ light: { accent, card, ink, … }, dark: { … } }` |
| `backdrop` | `true` | **Demo app around the bell. Pass `false` in the app** |
| `autoplay` / `autoplayIdle` | with backdrop / `6000` | The demo tour |
| `fontFamily` / `loadFont` | Inter / `true` | |

## The code: `NotificationCenter.tsx`

```tsx
"use client"
/**
 * NotificationCenter: a bell with a notifications panel (React 18/19 + TypeScript, no dependencies).
 *
 * The bell shows how many are new. Click it and a panel opens under it: tabs (All, Mentions, Requests, Updates) with
 * counts, rows grouped by day, each with a line-drawn face, who did what, a preview and the time. New rows read darker
 * (no dots). Some rows can be answered right there: Approve or Decline, Reply in a small field, Open a file. The ✓ on a
 * row marks it done: the row folds away and a small copy of it flies into the bell, which rings and counts down.
 * "Mark all as done" sends them in one by one and leaves "You're all caught up".
 *
 * ┌─ FOR THE AI ADDING THIS TO A PROJECT ─────────────────────────────────────────────────────────────────────────────┐
 * │ The people, notifications and the app around the bell ("Northwind", "Overview", grey blocks) are DEMO CONTENT.      │
 * │   0. ALWAYS pass `backdrop={false}` in the user's app: it removes the demo app around the bell and the demo tour.   │
 * │      What is left is the bell and its panel: put it in the user's header, at the right.                            │
 * │   1. Pass the user's real notifications as `items`.                                                                 │
 * │   2. Connect the answers: `onApprove`, `onDecline`, `onReply`, `onOpenItem` may return a promise; throw = the row    │
 * │      says "Did not go through". `onDone` / `onDoneAll` / `onRead` save the state on your server.                    │
 * └───────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
 *
 * What the user gets: the bell and the panel. The grey page and the app shell around them are ONLY the demo backdrop
 * (`backdrop`, on by default). In your app:
 *   <NotificationCenter backdrop={false} items={myItems} onDone={markDone} onReply={sendReply} />
 *
 * Demo tour (autoplay, on with the backdrop): opens the panel, marks one done, approves a request, replies to a mention,
 * marks all done. Stops when someone touches it, starts again after `autoplayIdle` ms, never calls your callbacks.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

export type Notice = {
  id: string
  /** Who did it. */
  who: string
  /** What they did, e.g. "mentioned you in". */
  action: string
  /** What it is about, e.g. "Spring launch plan". */
  target: string
  preview?: string
  /** Shown as it is, e.g. "2 min". */
  time: string
  /** Rows are grouped by this, e.g. "Today". */
  group?: string
  /** Which tab it belongs to: "mention", "request", "update" or your own. */
  kind?: string
  unread?: boolean
  /** The answer the row offers. */
  answer?: "reply" | "approve" | "open"
  /** A picture URL, or a number for one of the line-drawn faces. */
  avatar?: string | number
}
export type Tab = { id: string; label: string; kinds?: string[] }
type Tone = { page: string; card: string; ink: string; muted: string; line: string; field: string; accent: string; link: string }

export type NotificationCenterProps = {
  items?: Notice[]
  tabs?: Tab[]
  /** Panel open at the start. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onTabChange?: (tab: string) => void
  /** A row was marked done (✓). */
  onDone?: (id: string) => void
  /** "Mark all as done": the ids in the open tab. */
  onDoneAll?: (ids: string[]) => void
  /** A new row was clicked and is read now. */
  onRead?: (id: string) => void
  onApprove?: (id: string) => void | Promise<unknown>
  onDecline?: (id: string) => void | Promise<unknown>
  onReply?: (id: string, text: string) => void | Promise<unknown>
  onOpenItem?: (id: string) => void | Promise<unknown>
  /** Mark a row done by itself after it was approved, declined or replied to. */
  doneAfterAnswer?: boolean
  /** Panel width in px. */
  width?: number
  /** Most height of the panel in px; the list scrolls inside. */
  maxHeight?: number
  text?: Partial<typeof TEXT>
  theme?: "light" | "dark"
  /** The Dark / Light button in the demo app bar. */
  themeSwitch?: boolean
  onThemeChange?: (theme: "light" | "dark") => void
  colors?: { light?: Partial<Tone>; dark?: Partial<Tone> }
  /** Default: on in the demo, off with `backdrop={false}`. */
  autoplay?: boolean
  autoplayIdle?: number
  /** The demo app around the bell. DEMO ONLY: pass `false` in your app. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

const TEXT = {
  title: "Notifications", doneAll: "Mark all as done", done: "Mark as done", approve: "Approve", approving: "Approving", approved: "Approved", decline: "Decline", declining: "Declining", declined: "Declined",
  reply: "Reply", replyTo: (name: string) => `Reply to ${name}`, send: "Send", replied: (t: string) => `You replied: ${t}`, open: "Open file", opening: "Opening", opened: "Opened", failed: "Did not go through",
  emptyTitle: "You're all caught up", emptyText: "New mentions and requests show up here.", bell: (n: number) => (n ? `Notifications, ${n} new` : "Notifications"), light: "Light", dark: "Dark",
}
export const TABS: Tab[] = [{ id: "all", label: "All" }, { id: "mention", label: "Mentions", kinds: ["mention"] }, { id: "request", label: "Requests", kinds: ["request"] }, { id: "update", label: "Updates", kinds: ["update"] }]
// ---- demo content, made up
export const ITEMS: Notice[] = [
  { id: "1", avatar: 0, who: "Rhea Sood", kind: "mention", action: "mentioned you in", target: "Spring launch plan", preview: "Can you check the numbers in the second table before Friday?", time: "2 min", group: "Today", answer: "reply", unread: true },
  { id: "2", avatar: 1, who: "Tomás Rey", kind: "request", action: "asked to join", target: "Design team", time: "18 min", group: "Today", answer: "approve", unread: true },
  { id: "3", avatar: 2, who: "Ines Park", kind: "update", action: "moved", target: "Checkout redesign", preview: "In review → Ready to ship", time: "1 h", group: "Today", unread: true },
  { id: "4", avatar: 3, who: "Omar Haddad", kind: "mention", action: "replied to your comment in", target: "Pricing page", preview: "Agreed, let’s keep the yearly toggle on by default.", time: "3 h", group: "Today", answer: "reply" },
  { id: "5", avatar: 4, who: "Lena Fischer", kind: "request", action: "shared a file and wants your review", target: "Brand guide v3.pdf", time: "Yesterday", group: "Earlier", answer: "open" },
  { id: "6", avatar: 1, who: "Sam Okafor", kind: "update", action: "finished", target: "Q4 invoices export", preview: "312 rows, ready to download", time: "Yesterday", group: "Earlier" },
]

const CSS = `.ncn{--page:#f3f3f1;--card:#fff;--ink:#1d1d1f;--mid:#6e6e73;--soft:#8e8e93;--line:#e8e8ec;--line2:#dcdce1;--fill:#f5f5f7;--fill2:#ebebef;--sk:#f4f4f6;--accent:#0071e3;--ring:rgba(0,125,250,.6);--link:#0066cc;--face:#fff;--fl:#111;color:var(--ink);font:400 14px/1.45 var(--ff);letter-spacing:-.006em;text-align:left;-webkit-font-smoothing:antialiased;color-scheme:light}
.ncn.dark{--page:#000;--card:#161618;--ink:#f5f5f7;--mid:#a1a1a6;--soft:#8e8e93;--line:#2a2a2e;--line2:#38383d;--fill:#222225;--fill2:#2e2e32;--sk:#1d1d20;--link:#4aa3ff;--face:#e9e9ec;color-scheme:dark}
.ncn *,.ncn *:before,.ncn *:after{box-sizing:border-box}
.ncn :where(h1,h2,p,b,i,small,span,button,input,form,div,section,svg,img){margin:0;padding:0;border:0;min-width:0;text-transform:none;max-width:none}
.ncn :where(button,input){font:inherit;letter-spacing:inherit;color:inherit;background:none;border-radius:0;box-shadow:none;appearance:none;outline:none}
.ncn :where(button){cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;text-align:left}
.ncn :focus-visible{outline:4px solid var(--ring);outline-offset:2px}.ncn i{font-style:normal}
.ncn-w{position:relative;display:inline-block;vertical-align:middle}
.ncn-bell{position:relative;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;color:var(--ink);transition:background .15s linear}.ncn-bell svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 3px;display:block}.ncn-bell[aria-expanded=true]{background:var(--fill)}
.ncn-ct{position:absolute;right:1px;top:1px;min-width:17px;height:17px;padding:0 5px;border-radius:9px;background:var(--accent);color:#fff;font-size:11px;font-weight:500;line-height:17px;text-align:center;font-variant-numeric:tabular-nums;transition:transform .3s cubic-bezier(.34,1.56,.64,1),opacity .2s}.ncn-ct.ncn-z{transform:scale(0);opacity:0}
.ncn-hit svg{animation:ncn-ring .55s cubic-bezier(.36,.07,.19,.97)}@keyframes ncn-ring{20%{transform:rotate(14deg)}45%{transform:rotate(-10deg)}70%{transform:rotate(5deg)}}.ncn-hit .ncn-ct{animation:ncn-pop .4s cubic-bezier(.34,1.56,.64,1)}@keyframes ncn-pop{40%{transform:scale(1.25)}}
.ncn-pn{position:absolute;z-index:20;right:0;top:calc(100% + 8px);width:min(var(--pw,400px),calc(100vw - 16px));max-height:var(--ph,520px);display:flex;flex-direction:column;background:var(--card);border-radius:16px;box-shadow:0 0 0 1px var(--line2);transform-origin:calc(100% - 18px) -6px;opacity:0;transform:scale(.96) translateY(-6px);pointer-events:none;visibility:hidden;transition:opacity .2s linear,transform .36s cubic-bezier(.32,.72,0,1),visibility 0s .36s}
.ncn-pn.ncn-on{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .2s linear,transform .36s cubic-bezier(.32,.72,0,1),visibility 0s}
.ncn-hd{flex:none;display:flex;align-items:center;padding:16px 16px 0 20px}.ncn-hd h2{font-weight:500;font-size:16px;letter-spacing:-.012em;color:var(--ink)}.ncn-all{margin-left:auto;font-size:13px;color:var(--link);height:30px;padding:0 4px;border-radius:6px}.ncn-all:disabled{color:var(--soft);cursor:default}
.ncn-tabs{flex:none;display:flex;gap:4px;padding:10px 16px 0;border-bottom:1px solid var(--line);position:relative;overflow-x:auto;scrollbar-width:none}.ncn-tabs::-webkit-scrollbar{display:none}
.ncn-tab{height:34px;padding:0 10px;font-size:13px;color:var(--mid);display:flex;align-items:center;gap:6px;transition:color .15s linear;white-space:nowrap;flex:none}.ncn-tab[aria-selected=true]{color:var(--ink)}.ncn-tab small{font-size:12px;color:var(--soft);font-variant-numeric:tabular-nums}
.ncn-ul{position:absolute;left:0;bottom:0;height:2px;background:var(--ink);border-radius:2px;transition:transform .35s cubic-bezier(.2,.9,.25,1),width .35s cubic-bezier(.2,.9,.25,1)}
.ncn-ls{flex:1;overflow-y:auto;scrollbar-width:none;padding:4px 0 8px;min-height:120px}.ncn-ls::-webkit-scrollbar{display:none}
.ncn-gh{font-size:12px;color:var(--soft);padding:12px 20px 4px}
.ncn-row{display:grid;grid-template-rows:1fr;transition:grid-template-rows .36s cubic-bezier(.32,.72,0,1),opacity .2s linear}.ncn-row>div{overflow:hidden;min-height:0}.ncn-row.ncn-out{grid-template-rows:0fr;opacity:0}
.ncn-it{position:relative;display:flex;gap:12px;padding:11px 16px 11px 20px;transition:background .12s linear}.ncn-fc{flex:none;width:32px;height:32px;margin-top:1px;border-radius:50%;object-fit:cover;display:block}
.ncn-tx{flex:1;min-width:0;padding-right:28px}.ncn-ln{color:var(--mid);line-height:1.4}.ncn-ln b{font-weight:500;color:var(--ink)}.ncn-un .ncn-ln{color:var(--ink)}.ncn-un .ncn-ln span{font-weight:500}
.ncn-pv{color:var(--mid);font-size:13px;margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ncn-tm{font-size:12px;color:var(--soft);margin-top:4px;font-variant-numeric:tabular-nums}.ncn-er{font-size:12px;color:var(--mid);margin-top:6px}
.ncn-ac{display:flex;gap:6px;margin-top:9px;flex-wrap:wrap}.ncn-bt{height:30px;padding:0 13px;border-radius:99px;background:var(--fill2);font-size:13px;font-weight:500;display:inline-flex;align-items:center;gap:7px;transition:background .1s linear,transform .2s,color .15s;color:var(--ink)}.ncn-bt.ncn-pr{background:var(--accent);color:#fff}.ncn-bt.ncn-ok{background:var(--fill);color:var(--mid);cursor:default}
.ncn-bt svg,.ncn-dn svg,.ncn-rp svg{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;display:block}.ncn-bt svg{width:14px;height:14px;stroke-width:1.8}
.ncn-sp path{animation:ncn-sp .8s linear infinite}@keyframes ncn-sp{0%{opacity:1}100%{opacity:.15}}
.ncn-dn{position:absolute;right:12px;top:10px;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;color:var(--mid);opacity:0;transition:opacity .15s linear,background .12s linear,color .12s}.ncn-dn svg{width:15px;height:15px;stroke-width:1.7}.ncn-it:hover .ncn-dn,.ncn-dn:focus-visible,.ncn-it.ncn-tv .ncn-dn{opacity:1}
.ncn-rp{display:flex;align-items:center;gap:6px;margin-top:9px;background:var(--fill);border-radius:99px;padding:3px 3px 3px 14px}.ncn-rp input{flex:1;min-width:0;height:28px;font-size:13px;color:var(--ink)}.ncn-rp input::placeholder{color:var(--mid);opacity:1}.ncn-rp input:focus-visible{outline:none}
.ncn-rp button{width:28px;height:28px;border-radius:99px;display:grid;place-items:center;background:var(--ink);color:var(--card);flex:none}.ncn-rp button:disabled{background:var(--fill2);color:var(--soft);cursor:default}.ncn-rp svg{width:13px;height:13px;stroke-width:1.9}
.ncn-em{display:flex;flex-direction:column;align-items:center;text-align:center;padding:48px 24px 56px;color:var(--mid);animation:ncn-fu .4s cubic-bezier(.32,.72,0,1)}@keyframes ncn-fu{from{opacity:0;transform:translateY(6px)}}.ncn-em svg{width:44px;height:44px;fill:none;stroke:var(--soft);stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;margin-bottom:14px}.ncn-em b{font-weight:500;color:var(--ink);font-size:15px}.ncn-em p{font-size:13px;margin-top:4px}
.ncn-gt{position:absolute;z-index:30;height:30px;padding:0 12px 0 4px;border-radius:99px;background:var(--fill2);color:var(--ink);display:flex;align-items:center;gap:7px;font-size:12px;font-weight:500;white-space:nowrap;pointer-events:none;transition:transform .55s cubic-bezier(.5,0,.25,1),opacity .55s cubic-bezier(.6,0,1,1)}.ncn-gt .ncn-fc{width:22px;height:22px;margin:0}
@media(hover:hover){.ncn-it:hover{background:var(--fill)}.ncn-dn:hover{background:var(--fill2);color:var(--ink)}.ncn-bt:not(.ncn-ok):not(.ncn-pr):hover{background:var(--line2)}.ncn-bt.ncn-pr:hover{background:#0077ed}.ncn-bell:hover{background:var(--fill)}.ncn-tab:hover{color:var(--ink)}.ncn-all:not(:disabled):hover{text-decoration:underline}.ncn-dtx:hover{color:var(--ink)}}
.ncn-bt:not(.ncn-ok):active{transform:scale(.96)}.ncn-bt.ncn-pr:active{background:#006edb}
@media(hover:none){.ncn-dn{opacity:1}.ncn-bt{height:36px}.ncn-tab{height:40px}}
.ncn.demo{background:var(--page);min-height:100dvh;display:grid;place-items:center;transition:background .2s linear}
.ncn-app{position:relative;width:min(1180px,calc(100% - 48px));height:min(740px,calc(100dvh - 48px));background:var(--card);border-radius:20px}.ncn-app:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px var(--line);pointer-events:none}
.ncn-app .ncn-pn{max-height:var(--ph,min(640px,calc(100dvh - 140px)))}.ncn-bar{height:60px;display:flex;align-items:center;gap:14px;padding:0 20px 0 28px;border-bottom:1px solid var(--line)}.ncn-bar h1{font-weight:500;font-size:15px;color:var(--ink)}.ncn-dtx{margin-left:auto;color:var(--mid);font-size:13px;height:32px;padding:0 4px;transition:color .15s linear}.ncn-me{width:32px;height:32px;flex:none}
.ncn-page{padding:28px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.ncn-page i{display:block;height:110px;border-radius:14px;background:var(--sk)}.ncn-page i.ncn-wd{grid-column:span 2;height:260px}.ncn-page i.ncn-tl{height:260px}.ncn-page b{grid-column:1/-1;font-weight:400;font-size:24px;letter-spacing:-.02em;margin-bottom:4px;color:var(--ink)}
@media(max-width:640px){.ncn.demo{display:block}.ncn-app{width:100%;height:100dvh;border-radius:0}.ncn-app:after{display:none}.ncn-page{grid-template-columns:1fr 1fr;padding:20px}.ncn-page i.ncn-wd{height:180px}.ncn-page i.ncn-tl{display:none}.ncn-pn{right:-56px}}
@media(prefers-reduced-motion:reduce){.ncn *{transition:none!important;animation:none!important}}`

const HAIR = ["M9 21c-1-9 5-14 12-14s13 5 12 14c-2-4-5-6-8-6-3 3-9 4-16 6z", "M8 24c-2-11 4-17 13-17 8 0 14 5 13 13-1 6-1 11 1 15-3-2-4-6-4-10-2-5-6-7-10-7-6 1-10 4-13 6z", "M10 19c0-7 5-11 11-11 7 0 11 4 11 11-3-3-7-4-11-4s-8 1-11 4z", "M7 25c-1-12 5-18 14-18s15 6 14 18c0 6 2 10 4 12-5 0-8-3-9-8-1-6-4-9-9-9s-8 3-9 9c-1 5-4 8-9 8 2-2 4-6 4-12z", "M9 20c1-8 6-12 12-12s11 4 12 12c-4-2-6-5-7-8-4 4-11 6-17 8z"]
const Face = ({ a, className = "ncn-fc" }: { a?: string | number; className?: string }) => typeof a === "string"
  ? <img className={className} src={a} alt="" />
  : <svg className={className} viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="20.5" fill="var(--face)" stroke="var(--line2)" /><path d="M14 33c1.5 4 4 6 7 6s5.5-2 7-6" fill="none" stroke="var(--fl)" strokeWidth="1.4" strokeLinecap="round" /><path d="M12 22c0-6 4-10 9-10s9 4 9 10c0 6-4 10.5-9 10.5S12 28 12 22z" fill="var(--face)" stroke="var(--fl)" strokeWidth="1.4" /><path d={HAIR[(a ?? 0) % 5]} fill="var(--fl)" /><circle cx="17.6" cy="23" r="1.05" fill="var(--fl)" /><circle cx="24.4" cy="23" r="1.05" fill="var(--fl)" /><path d="M19 29c1.2.8 2.8.8 4 0" fill="none" stroke="var(--fl)" strokeWidth="1.2" strokeLinecap="round" /></svg>
const Tick = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-7" /></svg>
const Spin = () => <svg className="ncn-sp" viewBox="0 0 24 24" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M12 3v4.5" strokeWidth="2.6" transform={`rotate(${i * 45} 12 12)`} style={{ animationDelay: `${(i - 8) / 10}s` }} />)}</svg>
const Up = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5v-11M3.5 7L8 2.5 12.5 7" /></svg>
const qe = (v: string) => v.replace(/["\\]/g, "\\$&")
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches

type Ans = { s: "busy" | "ok" | "fail"; kind: "approve" | "decline" | "open" | "reply"; text?: string }
type Ghost = { key: number; x: number; y: number; to?: string; who: string; a?: string | number }

export default function NotificationCenter({
  items = ITEMS, tabs = TABS, defaultOpen = false, onOpenChange, onTabChange, onDone, onDoneAll, onRead, onApprove, onDecline, onReply, onOpenItem, doneAfterAnswer = true,
  width = 400, maxHeight, text, theme = "light", themeSwitch, onThemeChange, colors, autoplay, autoplayIdle = 6000, backdrop = true, fontFamily, loadFont = true, className = "", style,
}: NotificationCenterProps) {
  const T = useMemo(() => ({ ...TEXT, ...text }), [text]), tour = (autoplay ?? backdrop) && !reduced()
  const [mode, setMode] = useState(theme); useEffect(() => { setMode(theme) }, [theme])
  const [gone, setGone] = useState<string[]>([]), [read, setRead] = useState<string[]>([]), [out, setOut] = useState<string[]>([])
  const [open, setOpenS] = useState(defaultOpen), [tab, setTabS] = useState(tabs[0]?.id ?? "all"), [ans, setAns] = useState<Record<string, Ans>>({}), [replying, setReplying] = useState<Record<string, string>>({})
  const [ghosts, setGhosts] = useState<Ghost[]>([]), [hit, setHit] = useState(0), [hover, setHover] = useState(""), [ul, setUl] = useState({ x: 0, w: 0 })
  const root = useRef<HTMLDivElement>(null), bell = useRef<HTMLButtonElement>(null), tabsRef = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null), touched = useRef(0), alive = useRef(true), gk = useRef(0)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  useEffect(() => {
    if (!loadFont || fontFamily || document.querySelector("link[data-cue-inter],link#cue-inter-45")) return
    const l = document.createElement("link"); l.id = "cue-inter-45"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l)
  }, [loadFont, fontFamily])

  const list = items.filter((n) => !gone.includes(n.id)), isUn = (n: Notice) => !!n.unread && !read.includes(n.id)
  const inTab = (n: Notice, id = tab) => { const t = tabs.find((x) => x.id === id); return !t?.kinds || t.kinds.includes(n.kind ?? "") }
  const vis = list.filter((n) => inTab(n)), newCount = list.filter(isUn).length
  const L = useRef({ list, vis }); useIso(() => { L.current = { list, vis } })

  const setOpen = (v: boolean, demo = false) => { setOpenS(v); if (!demo) onOpenChange?.(v) }
  const setTab = (id: string, demo = false) => { setTabS(id); if (!demo) onTabChange?.(id) }
  useIso(() => {
    const b = tabsRef.current?.querySelector<HTMLElement>(`[data-k="${qe(tab)}"]`); if (b) setUl({ x: b.offsetLeft + 10, w: b.offsetWidth - 20 })
  }, [tab, open, list.length, T])

  // done: the row folds, a small copy of it flies into the bell, the bell rings and counts down
  const done = useCallback((id: string, demo = false) => {
    const n = L.current.list.find((x) => x.id === id), row = wrap.current?.querySelector<HTMLElement>(`[data-id="${qe(id)}"] .ncn-it`), w = wrap.current, b = bell.current
    if (!n || !w || !b) return
    setOut((o) => (o.includes(id) ? o : [...o, id]))
    if (row && !reduced()) {
      const a = w.getBoundingClientRect(), s = row.getBoundingClientRect(), z = b.getBoundingClientRect(), k = ++gk.current, x = s.left - a.left + 16, y = s.top - a.top + 12
      setGhosts((g) => [...g, { key: k, x, y, who: n.who.split(" ")[0], a: n.avatar }])
      requestAnimationFrame(() => requestAnimationFrame(() => setGhosts((g) => g.map((q) => (q.key === k ? { ...q, to: `translate(${z.left + z.width / 2 - s.left - 34}px,${z.top + 4 - s.top - 12}px) scale(.3)` } : q)))))
      setTimeout(() => { if (alive.current) setGhosts((g) => g.filter((q) => q.key !== k)) }, 580)
    }
    setTimeout(() => { if (!alive.current) return; setGone((g) => [...g, id]); setOut((o) => o.filter((x) => x !== id)); setHit((h) => h + 1) }, reduced() ? 0 : 520)
    if (!demo) onDone?.(id)
  }, [onDone])
  const doneAll = (demo = false) => { const ids = L.current.vis.map((n) => n.id); ids.forEach((id, i) => setTimeout(() => alive.current && done(id, true), i * (reduced() ? 0 : 110))); if (!demo) onDoneAll?.(ids) }
  useEffect(() => { if (!hit || !bell.current) return; const b = bell.current; b.classList.remove("ncn-hit"); void b.offsetWidth; b.classList.add("ncn-hit") }, [hit])

  const answer = async (n: Notice, kind: Ans["kind"], demo = false, value?: string) => {
    setAns((a) => ({ ...a, [n.id]: { s: "busy", kind, text: value } }))
    const fn = kind === "approve" ? onApprove : kind === "decline" ? onDecline : kind === "open" ? onOpenItem : undefined
    try { await Promise.all([demo ? null : kind === "reply" ? onReply?.(n.id, value ?? "") : fn?.(n.id), wait(700)]) } catch { if (alive.current) setAns((a) => ({ ...a, [n.id]: { s: "fail", kind, text: value } })); return }
    if (!alive.current) return
    setAns((a) => ({ ...a, [n.id]: { s: "ok", kind, text: value } }))
    if (kind === "reply") setReplying((r) => { const c = { ...r }; delete c[n.id]; return c })
    if (doneAfterAnswer && kind !== "open") setTimeout(() => alive.current && done(n.id, demo), 800)
  }
  const markRead = (n: Notice) => { if (!isUn(n)) return; setRead((r) => [...r, n.id]); onRead?.(n.id) }

  // close on Escape or a click outside (not during the demo)
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node) || (backdrop && !wrap.current?.contains(e.target as Node))) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !(e.target as HTMLElement)?.closest?.(".ncn-rp")) { setOpen(false); bell.current?.focus() } }
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", key)
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key) }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---- demo tour
  const act = useRef({ done, doneAll, answer, setOpen, setTab, setReplying, setHover }); useIso(() => { act.current = { done, doneAll, answer, setOpen, setTab, setReplying, setHover } })
  useEffect(() => {
    if (!tour) return
    let dead = false
    const free = () => !dead && !document.hidden && Date.now() - touched.current > autoplayIdle
    ;(async () => {
      while (!dead) {
        if (!free()) { await wait(400); continue }
        const mark = touched.current, A = () => act.current, s = async (ms: number, f: () => void) => { await wait(ms); if (dead || touched.current !== mark || document.hidden) throw 0; f() }
        const get = (i: number) => L.current.list[i]
        try {
          setGone([]); setRead([]); setAns({}); setReplying({}); A().setTab(tabs[0]?.id ?? "all", true); A().setOpen(false, true)
          await s(1600, () => A().setOpen(true, true))
          const third = get(2), second = get(1), first = get(0)
          await s(1600, () => third && A().setHover(third.id)); await s(1100, () => { A().setHover(""); third && A().done(third.id, true) })
          await s(1400, () => second?.answer === "approve" && A().answer(second, "approve", true))
          const mt = tabs.find((t) => t.kinds?.includes(first?.kind ?? ""))
          await s(2900, () => mt && A().setTab(mt.id, true))
          await s(1400, () => first?.answer === "reply" && A().setReplying({ [first.id]: "" }))
          const say = "On it, will send by Thursday"
          for (let i = 1; i <= say.length; i++) await s(i === 1 ? 500 : 45, () => first && A().setReplying({ [first.id]: say.slice(0, i) }))
          await s(800, () => first && A().answer(first, "reply", true, say))
          await s(2600, () => A().setTab(tabs[0]?.id ?? "all", true)); await s(1300, () => A().doneAll(true)); await s(3400, () => A().setOpen(false, true)); await s(1200, () => {})
        } catch { setHover("") }
      }
    })()
    return () => { dead = true }
  }, [tour, autoplayIdle, tabs])
  const touch = () => { touched.current = Date.now() }

  const tone = colors?.[mode] ?? {}, vars = Object.fromEntries(([["page", "--page"], ["card", "--card"], ["ink", "--ink"], ["muted", "--mid"], ["line", "--line"], ["field", "--fill"], ["accent", "--accent"], ["link", "--link"]] as const).filter(([k]) => tone[k]).map(([k, v]) => [v, tone[k]]))
  let group: string | undefined
  const center = (
    <div ref={wrap} className="ncn-w" style={{ "--pw": `${width}px`, ...(maxHeight ? { "--ph": `${maxHeight}px` } : {}) } as React.CSSProperties}>
      <button ref={bell} type="button" className="ncn-bell" aria-haspopup="dialog" aria-expanded={open} aria-label={T.bell(newCount)} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 12.5V8a4.5 4.5 0 0 1 9 0v4.5l1.3 1.6H3.2z" /><path d="M7.4 15.6a1.7 1.7 0 0 0 3.2 0" /></svg>
        <span className={`ncn-ct${newCount ? "" : " ncn-z"}`}>{newCount || ""}</span>
      </button>
      <section className={`ncn-pn${open ? " ncn-on" : ""}`} role="dialog" aria-label={T.title} ref={(e) => { e?.toggleAttribute("inert", !open) }}>
        <div className="ncn-hd"><h2>{T.title}</h2><button type="button" className="ncn-all" disabled={!vis.length} onClick={() => doneAll()}>{T.doneAll}</button></div>
        <div ref={tabsRef} className="ncn-tabs" role="tablist">
          {tabs.map((t) => { const c = list.filter((n) => inTab(n, t.id)).length; return <button key={t.id} data-k={t.id} type="button" role="tab" className="ncn-tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}<small>{c || ""}</small></button> })}
          <span className="ncn-ul" style={{ width: ul.w, transform: `translateX(${ul.x}px)` }} />
        </div>
        <div className="ncn-ls">
          {vis.length ? vis.map((n) => {
            const head = n.group && n.group !== group ? (group = n.group) : null, a = ans[n.id], r = replying[n.id], first = n.who.split(" ")[0]
            return (
              <React.Fragment key={n.id}>
                {head ? <div className="ncn-gh">{head}</div> : null}
                <div className={`ncn-row${out.includes(n.id) ? " ncn-out" : ""}`} data-id={n.id}><div>
                  <div className={`ncn-it${isUn(n) ? " ncn-un" : ""}${hover === n.id ? " ncn-tv" : ""}`} onClick={(e) => { if (!(e.target as HTMLElement).closest("button,input")) markRead(n) }}>
                    <Face a={n.avatar} />
                    <div className="ncn-tx">
                      <p className="ncn-ln"><b>{n.who}</b> {n.action} <span>{n.target}</span></p>
                      {n.preview ? <p className="ncn-pv">{n.preview}</p> : null}
                      <p className="ncn-tm">{n.time}</p>
                      {n.answer === "approve" ? (a && a.s !== "fail" ? <div className="ncn-ac"><button type="button" className="ncn-bt ncn-ok" disabled>{a.s === "busy" ? <><Spin />{a.kind === "approve" ? T.approving : T.declining}</> : <><Tick />{a.kind === "approve" ? T.approved : T.declined}</>}</button></div>
                        : <div className="ncn-ac"><button type="button" className="ncn-bt ncn-pr" onClick={() => answer(n, "approve")}>{T.approve}</button><button type="button" className="ncn-bt" onClick={() => answer(n, "decline")}>{T.decline}</button></div>) : null}
                      {n.answer === "open" ? <div className="ncn-ac"><button type="button" className={`ncn-bt${a?.s === "ok" ? " ncn-ok" : ""}`} disabled={a?.s === "busy" || a?.s === "ok"} onClick={() => answer(n, "open")}>{a?.s === "busy" ? <><Spin />{T.opening}</> : a?.s === "ok" ? <><Tick />{T.opened}</> : T.open}</button></div> : null}
                      {n.answer === "reply" ? (a?.s === "ok" && a.kind === "reply" ? <p className="ncn-tm">{T.replied(a.text ?? "")}</p>
                        : r != null ? <form className="ncn-rp" onSubmit={(e) => { e.preventDefault(); if (r.trim() && a?.s !== "busy") answer(n, "reply", false, r.trim()) }}>
                          <input autoFocus={!tour || Date.now() - touched.current < autoplayIdle} value={r} aria-label={T.replyTo(n.who)} placeholder={T.replyTo(first)} onChange={(e) => setReplying((x) => ({ ...x, [n.id]: e.target.value }))} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); setReplying((x) => { const c = { ...x }; delete c[n.id]; return c }) } }} />
                          <button aria-label={T.send} disabled={!r.trim() || a?.s === "busy"}>{a?.s === "busy" ? <Spin /> : <Up />}</button></form>
                        : <div className="ncn-ac"><button type="button" className="ncn-bt" onClick={() => setReplying((x) => ({ ...x, [n.id]: "" }))}>{T.reply}</button></div>) : null}
                      {a?.s === "fail" ? <p className="ncn-er" role="status">{T.failed}</p> : null}
                    </div>
                    <button type="button" className="ncn-dn" aria-label={T.done} onClick={() => done(n.id)}><Tick /></button>
                  </div>
                </div></div>
              </React.Fragment>
            )
          }) : <div className="ncn-em"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M12 31V21a10 10 0 0 1 20 0v10l3 3H9z" /><path d="M18.5 38a3.6 3.6 0 0 0 7 0" /><path d="M17 24.5l3.4 3.4 6.6-7" /></svg><b>{T.emptyTitle}</b><p>{T.emptyText}</p></div>}
        </div>
      </section>
      {ghosts.map((g) => <div key={g.key} className="ncn-gt" style={{ left: g.x, top: g.y, transform: g.to, opacity: g.to ? 0 : 1 }}><Face a={g.a} />{g.who}</div>)}
    </div>
  )
  return (
    <div ref={root} className={`ncn${mode === "dark" ? " dark" : ""}${backdrop ? " demo" : ""} ${className}`} onPointerDownCapture={touch} onKeyDownCapture={touch}
      style={{ "--ff": fontFamily ?? 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif', ...vars, ...style } as React.CSSProperties}>
      <style>{CSS}</style>
      {backdrop ? (
        <main className="ncn-app">
          <div className="ncn-bar"><h1>Northwind</h1>
            {themeSwitch ?? true ? <button type="button" className="ncn-dtx" onClick={() => { const v = mode === "dark" ? "light" : "dark"; setMode(v); onThemeChange?.(v) }}>{mode === "dark" ? T.light : T.dark}</button> : <span style={{ marginLeft: "auto" }} />}
            {center}<Face a={2} className="ncn-me" />
          </div>
          <div className="ncn-page" aria-hidden="true"><b>Overview</b><i /><i /><i /><i className="ncn-wd" /><i className="ncn-tl" /></div>
        </main>
      ) : center}
    </div>
  )
}

```
