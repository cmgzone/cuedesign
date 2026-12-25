# Prompt: "MailEmptyScreen", a mail app whose empty folders have something to say, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `MailEmptyScreen.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

## Read this first: numbers and words are demo content

The storage numbers and the texts are **demo content**, and nothing is really sent or deleted until you connect it.

**For the agent, do this in order:**

1. Add the file and show it once as it is, so the user can see it works.
2. Tell the user in plain words: "The numbers and texts are demo content, and Clear Space, Get 50 GB and Send are not connected to anything yet." Then ask:
   - Where do the storage numbers come from (`used`, `total`, unit)?
   - What may Clear Space delete, and can that be undone? If it cannot, remove Undo by passing `inbox` yourself and say so in the text.
   - What does the upgrade button open or buy, and how much space does it give?
   - Which folders does the app have?
3. Connect the callbacks. They may be async: the button shows a spinner until they finish. Throw an error and the component says it did not work.
4. A folder that has mail shows the user's own list: pass it in `content`. A folder that is not in `content` shows its empty screen.
5. Never invent storage numbers, prices or a deletion rule. If something is missing, ask.

```tsx
<MailEmptyScreen
  backdrop={false}
  height="100dvh"
  storage={{ used: 14.7, total: 15 }}
  clearedStorage={{ used: 4.3, total: 15 }}
  inbox={isFull ? "full" : "clear"}          // leave out to let the component handle it
  content={{ inbox: mails.length && !isFull ? <MailList mails={mails} /> : undefined }}
  onClearSpace={async () => { /* delete old mail; throw to show an error */ }}
  onUpgrade={async () => { /* open checkout */ }}
  onSend={async ({ to, text }) => { /* send it */ }}
/>
```

## What the user gets

The white app card: folders, storage, the empty screens and the New Message box. The light grey (`#eeeef0`) / black page around it and the Dark / Light switch are **only the demo backdrop**; `backdrop={false}` = just the card, as wide as its parent and `height` tall (default 700px).

- **When to use it:** the empty and full states of a mail, chat or file app.
- **Look:** white card, radius 20px, 224px sidebar behind one hairline, no shadows. Inter 400, titles 32px. Blue (`#0071e3`) only on the main button and on good news.
- **One envelope, seven screens:** Inbox full (letters sticking out, a bubble with three exclamation marks), room again (shut, blue tick), upgraded, Starred, Sent, Archive, Trash. The envelope opens and shuts between them and its bubble changes sign. The words fade over through a small blur.
- **Clear Space:** a spinner, then the five letters fly out one by one, the envelope shuts and the storage counts down. Undo brings it back.
- **Storage:** a 16px ring and "14.7 of 15 GB". From 90% full (`warnAt`) both turn soft red (`#cf4437`, dark theme `#ff7d70`); below that the ring is blue and the text grey.
- **New Message:** opens at the bottom right with the cursor in To. Send stays off until both fields are filled, then spinner, tick, and the message is in Sent, where it can be deleted. The first one is seen leaving the envelope. Escape closes the box.
- **Phone** (its own width under 760px): folder name and storage at the top, the folders in one round bar at the bottom, New Message as a round button beside it, and the message box as a full width sheet. The page never scrolls.
- **Mouse:** the envelope leans a few pixels towards the pointer (`followPointer`).
- **Keys:** everything can be reached with Tab, 3px blue focus ring.
- **Demo tour** (on with the backdrop): every folder, Clear Space, writing and sending, Get 50 GB, dark theme. Any touch or key stops it; it starts again after `autoplayIdle` ms (6000). It never calls your callbacks. Reduced motion: no tour.

## The code: `MailEmptyScreen.tsx`

```tsx
"use client"
/**
 * MailEmptyScreen: a mail app whose empty folders have something to say (React 18/19 + TypeScript, no dependencies).
 *
 * One envelope tells every story: letters stick out when the inbox is full, it shuts when there is room, it stands open and
 * empty in Sent and Trash. Clear Space really clears: the letters fly out one by one and the storage ring empties. New
 * Message works: write, send, and the letter leaves the envelope and lands in the Sent list.
 *
 * ┌─ FOR THE AI ADDING THIS TO A PROJECT ───────────────────────────────────────────────────────────────────┐
 * │ The storage numbers and the texts are DEMO CONTENT, and nothing is really sent or deleted until you connect it:   │
 * │   1. Pass the user's real numbers: `storage={{ used, total }}`, and `inbox="clear"` when there is room.          │
 * │   2. Connect `onClearSpace`, `onUpgrade`, `onUndo`, `onSend`, `onDeleteSent`. They may be async; throw to fail.  │
 * │   3. A folder that has mail shows YOUR list: `content={{ inbox: <MyMailList /> }}`. Leave a folder out of        │
 * │      `content` and its empty screen is shown.                                                                    │
 * │ Clear Space deletes mail in a real app: ask the user what it may delete, and only offer Undo if you can undo it.  │
 * └─────────────────────────────────────────────────────────────────────────────────────────────────┘
 *
 * What the user gets: the white app card. The light grey / black page around it and the Dark / Light switch are ONLY the
 * demo backdrop (`backdrop`, on by default). In your app:
 *   <MailEmptyScreen backdrop={false} height="100%" storage={{ used: 14.7, total: 15 }} onSend={send} />
 * It is as wide as its parent and `height` tall. Under 760px of its own width it becomes a phone screen: folder bar and
 * New Message at the bottom.
 *
 * Demo tour (autoplay, on with the backdrop): shows every folder, clears, upgrades and sends a message. It stops when
 * someone touches it, starts again after `autoplayIdle` ms, and never calls your callbacks. Reduced motion: no tour.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

export type Folder = "inbox" | "starred" | "sent" | "archive" | "trash"
/** full: no room. clear: space was freed, or there simply is room. upgraded: a bigger plan. */
export type InboxState = "full" | "clear" | "upgraded"
type Scene = InboxState | Exclude<Folder, "inbox">
export type SentMessage = { id: string; to: string; text: string; time: string }
export type Storage = { used: number; total: number }
export type Words = { title: string; text: string }
type Tone = {
  page: string; card: string; ink: string; muted: string; accent: string; soft: string; softHover: string; line: string; warn: string; warnTrack: string
  envelope: string; envelopeFace: string; envelopeFlap: string; envelopeInside: string; letter: string; bubble: string; bubbleInk: string
}

export type MailEmptyScreenProps = {
  /** Before anything is cleared. The ring turns soft red from `warnAt` (0 to 1, default 0.9). */
  storage?: Storage
  /** After Clear Space. */
  clearedStorage?: Storage
  /** After the upgrade. */
  upgradedStorage?: Storage
  warnAt?: number
  /** "GB", "MB"… */
  unit?: string
  /** Which folders, in which order. */
  folders?: Folder[]
  /** Controlled folder. Leave out to let the component handle it. */
  folder?: Folder
  defaultFolder?: Folder
  /** Controlled inbox state. */
  inbox?: InboxState
  defaultInbox?: InboxState
  /** Your own content for folders that have mail. It replaces the empty screen. */
  content?: Partial<Record<Folder, React.ReactNode>>
  /** Messages already in Sent. */
  defaultSent?: SentMessage[]
  /** Title and line of each screen. */
  screens?: Partial<Record<Scene, Partial<Words>>>
  /** Every other word. */
  text?: Partial<typeof TEXT>
  /** May be async; throw to show an error. */
  onClearSpace?: () => void | Promise<void>
  onUpgrade?: () => void | Promise<void>
  /** Undo after clearing or upgrading. */
  onUndo?: (what: "clear" | "upgraded") => void
  onSend?: (message: { to: string; text: string }) => void | Promise<void>
  onDeleteSent?: (message: SentMessage) => void
  onFolderChange?: (folder: Folder) => void
  onCompose?: (open: boolean) => void
  onThemeChange?: (theme: "light" | "dark") => void
  /** Spinners are shown at least this long, in ms, so a fast answer does not flicker. */
  loadTime?: number
  /** The envelope leans a little towards the mouse. */
  followPointer?: boolean
  /** Any CSS height of the card. */
  height?: string | number
  theme?: "light" | "dark"
  defaultTheme?: "light" | "dark"
  themeSwitch?: boolean
  colors?: { light?: Partial<Tone>; dark?: Partial<Tone> }
  autoplay?: boolean
  autoplayIdle?: number
  /** The demo page around it. false = just the component. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

/* ---- DEMO CONTENT: numbers and words, replace them with your own ---- */
const FULL: Storage = { used: 14.7, total: 15 }, CLEARED: Storage = { used: 4.3, total: 15 }, UPGRADED: Storage = { used: 14.7, total: 50 }
const DEMO_MESSAGE = { to: "hello@example.com", text: "The files are ready." }
const TEXT = {
  inbox: "Inbox", starred: "Starred", sent: "Sent", archive: "Archive", trash: "Trash", newMessage: "New Message", upgrade: "Get 50 GB", clear: "Clear Space",
  undo: "Undo", goToInbox: "Go to Inbox", write: "Write a Message", to: "To", placeholder: "Write something", message: "Message", send: "Send", close: "Close",
  failed: "That did not work. Please try again.", notSent: "Not sent. Try again.", folders: "Folders", dark: "Dark", light: "Light",
  storage: (used: string, total: number, unit: string) => `${used} of ${total} ${unit}`, remove: (to: string) => `Delete message to ${to}`,
}
const ALL: Folder[] = ["inbox", "starred", "sent", "archive", "trash"]
const num = (n: number) => String(Math.round(n * 10) / 10)

const ICON: Record<Folder | "new" | "x", string> = {
  inbox: "M2 9.5V12A1.5 1.5 0 0 0 3.5 13.5h9A1.5 1.5 0 0 0 14 12V9.5M2 9.5l2-6.5h8l2 6.5M2 9.5h3.5l1 2h3l1-2H14",
  starred: "M8 2l1.800 3.800 4.200.6-3 2.900.7 4.200L8 11.500l-3.700 2 .7-4.200-3-2.900 4.200-.6z",
  sent: "M14 2L7 9M14 2L9.5 14 7 9 2 6.5z", archive: "M2 3h12v3.500H2zM3 6.500V13h10V6.500M6.500 9.500h3",
  trash: "M2.5 4.5h11M6 4.5V2.5h4v2M4 4.5l.7 9h6.600l.7-9",
  new: "M7.5 2.5H4A1.5 1.5 0 0 0 2.5 4v8A1.5 1.5 0 0 0 4 13.5h8a1.5 1.5 0 0 0 1.5-1.5V8.5M12 2l2 2-6 6-2.500.5L6 8z", x: "M4 4l8 8M12 4l-8 8",
}
/** How the envelope looks in each screen, and what its bubble says. */
const POSE: Record<Scene, ["in" | "open" | "shut", "alert" | "tick" | "star" | "up" | "box" | "bin"]> = {
  full: ["in", "alert"], clear: ["shut", "tick"], upgraded: ["in", "tick"], starred: ["shut", "star"], sent: ["open", "up"], archive: ["shut", "box"], trash: ["open", "bin"],
}
/** Where each letter drifts and how it turns when it flies out. */
const LETTERS = [[-7, -6], [9, 7], [-10, -8], [7, 5], [-5, -7]]

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.mes) *,:where(.mes) *::before,:where(.mes) *::after{box-sizing:border-box;border:0 solid;margin:0;padding:0}
:where(.mes) :is(button,input,textarea){font:inherit;letter-spacing:inherit;color:inherit;background:none;border-radius:0;text-align:inherit;appearance:none}
:where(.mes) svg{display:block;max-width:none;height:auto}:where(.mes) :is(h1,h2){font:inherit}
.mes{--page:#eeeef0;--red:#cf4437;--redt:#f7dcd8;--card:#fff;--ink:#1d1d1f;--mute:#6e6e73;--blue:#0071e3;--soft:#f2f2f4;--soft2:#e8e8ed;--line:#ececef;--q:cubic-bezier(.2,.9,.25,1);--s:cubic-bezier(.3,1.32,.45,1)}
.mes.dark{--page:#000;--red:#ff7d70;--redt:#4a2522;--card:#161617;--ink:#f5f5f7;--mute:#98989d;--soft:#262628;--soft2:#333336;--line:#29292b}
.mes .me-app{--ed:#e5e5e5;--in:#d4d4d4;--fa:#f3f3f3;--pa:#fff;--ba:#f5f5f5;--ln:#d6d6d6;--fl:#fafafa;--bu:#6b6b6b;--bt:#fff}
.mes.dark .me-app{--ed:#46464a;--in:#222225;--fa:#333337;--pa:#f2f2f4;--ba:#e6e6e9;--ln:#c2c2c7;--fl:#3d3d41;--bu:#d6d6da;--bt:#1d1d1f}
.mes .me-app{position:relative;width:100%;height:100%;background:var(--card);border-radius:20px;overflow:hidden;display:grid;grid-template-columns:224px 1fr}
.mes .me-i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.500;stroke-linecap:round;stroke-linejoin:round;flex:none}
.mes nav{border-right:1px solid var(--line);padding:16px 12px 12px;display:flex;flex-direction:column;min-width:0}
.mes .me-new{height:40px;border-radius:20px;background:var(--soft);display:flex;align-items:center;justify-content:center;gap:8px;transition:background-color .15s,transform .15s;flex:none}
.mes .me-new:active{transform:scale(.97)}
.mes .me-fs{position:relative;margin-top:14px;display:grid;gap:2px}
.mes .me-fs button{position:relative;height:36px;padding:0 11px;display:flex;align-items:center;gap:10px;color:var(--mute);border-radius:10px;transition:color .25s}
.mes .me-fs button[aria-current]{color:var(--ink)}
.mes .me-fs em{margin-left:auto;font-style:normal;font-size:12px;color:var(--mute);font-variant-numeric:tabular-nums}
.mes .me-pl{transform:translateY(calc(var(--i)*38px));position:absolute;left:0;top:0;width:100%;height:36px;border-radius:10px;background:var(--soft);transition:transform .5s var(--s)}
.mes .me-st{margin-top:auto;height:36px;padding:0 11px;display:flex;align-items:center;gap:10px;color:var(--mute);font-variant-numeric:tabular-nums}
.mes .me-st svg{width:16px;height:16px;transform:rotate(-90deg);fill:none;stroke-width:2;flex:none}
.mes .me-st{transition:color .5s}
.mes .me-st:not(.me-ok){color:var(--red)}
.mes .me-st circle{stroke:var(--redt);transition:stroke .5s}
.mes .me-st.me-ok circle{stroke:var(--soft2)}
.mes .me-st circle+circle{stroke:var(--red);stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:calc(100 - 100*var(--u));transition:stroke-dashoffset 1.1s var(--q),stroke .5s}
.mes .me-st.me-ok circle+circle{stroke:var(--blue)}
.mes .me-main{overflow:hidden;position:relative;display:flex;flex-direction:column;min-width:0;min-height:0}
.mes .me-hd{position:absolute;inset:0 0 auto;height:56px;padding:0 22px;display:flex;align-items:center;z-index:1;pointer-events:none}
.mes .me-hd>*{pointer-events:auto}
.mes .me-hd h1{font-size:15px;font-weight:500;opacity:0;transition:opacity .25s}
.mes .me-rows .me-hd h1{opacity:1}
.mes .me-dk{margin-left:auto;font-size:13px;color:var(--mute);height:32px}
.mes .me-bd{flex:1;display:grid;place-items:center;min-height:0;padding:16px 20px 12px}
.mes .me-em{text-align:center;width:100%}
.mes .me-app.me-rows .me-em,.mes .me-app:not(.me-rows) :is(.me-ro,.me-own){display:none}
.mes .me-art{width:248px;height:258px;margin:0 auto 22px;transition:transform .8s var(--s)}
.mes .me-up .me-art{transform:scale(1.06)}
.mes .me-shut .me-art{transform:translateY(-16px)}
.mes .me-box{translate:calc(var(--mx,0)*3px) calc(var(--my,0)*3px)}
.mes .me-ls{translate:calc(var(--mx,0)*3px) calc(var(--my,0)*2px)}
.mes .me-bub{translate:calc(var(--mx,0)*9px) calc(var(--my,0)*8px)}
.mes .me-art svg{overflow:visible;width:100%;height:100%;display:block}
.mes .me-box{animation:me-br 4.5s ease-in-out infinite;transform-origin:120px 235px}
@keyframes me-br{50%{transform:scale(1.012,.99)}}
.mes .me-let{transition:transform .7s var(--s) calc(var(--n)*55ms),opacity .25s calc(var(--n)*55ms);transform:translateY(var(--y,0px));transform-origin:120px 116px}
.mes .me-let.me-gone{transform:translate(calc(var(--x)*5),-190px) rotate(calc(var(--r)*3)) scale(.72);opacity:0;transition:transform .8s cubic-bezier(.4,0,.2,1),opacity .3s .42s}
.mes .me-let.me-low{transform:translateY(52px);opacity:0;transition:transform .42s cubic-bezier(.5,0,.2,1),opacity .2s .16s}
.mes .me-fo{transform-origin:120px 96px;transition:transform .2s ease-out .16s}
.mes .me-fc{transform-origin:120px 82px;transform:scaleY(0);transition:transform .16s ease-in}
.mes .me-shut .me-fo{transform:scaleY(0);transition:transform .16s ease-in}
.mes .me-shut .me-fc{transform:none;transition:transform .34s var(--s) .16s}
.mes .me-in{fill:var(--in);transition:fill .15s}
.mes .me-shut .me-in{fill:var(--ed)}
.mes .me-ol{stroke:var(--ln);stroke-width:0}
.mes .me-gone .me-ol{stroke-width:1.500}
.mes .me-bub{fill:var(--bu);transform-origin:228px 38px;transition:fill .3s,transform .6s var(--s)}
.mes .me-ex{fill:var(--bt);transition:opacity .2s}
.mes .me-gl path{fill:none;stroke:var(--bt);stroke-width:4.500;stroke-linecap:round;stroke-linejoin:round;opacity:0;transform:scale(.5);transform-origin:228px 38px;transition:transform .45s var(--s),opacity .15s}
.mes .me-app:not([data-g=alert]) .me-ex{opacity:0}
.mes [data-g=tick] .me-bub{fill:var(--blue)}
.mes [data-g=tick] .me-gl path{stroke:#fff}
.mes .me-shut .me-bub{transform:translate(-4px,44px)}
.mes [data-g=tick] .me-g-tick,.mes [data-g=star] .me-g-star,.mes [data-g=up] .me-g-up,.mes [data-g=box] .me-g-box,.mes [data-g=bin] .me-g-bin{opacity:1!important;transform:none!important}
.mes .me-gl .me-g-star{fill:var(--bt);stroke-width:2}
.mes .me-gl .me-g-box,.mes .me-gl .me-g-bin{stroke-width:3.500}
.mes .me-full .me-bub{animation:me-nd 3.4s 1s infinite}
@keyframes me-nd{0%,86%,100%{rotate:0deg}89%{rotate:-7deg}92%{rotate:6deg}95%{rotate:-3deg}}
.mes h2{font-weight:400;font-size:32px;line-height:1.1;letter-spacing:-.038em}
.mes .me-em p{color:var(--mute);font-size:16px;letter-spacing:-.014em;margin:11px auto 0;max-width:330px;text-wrap:balance}
.mes .me-em{min-height:437px}
.mes .me-tx>*,.mes .me-bt{transition:opacity .45s,transform .6s var(--q),filter .45s}
.mes .me-tx p{transition-delay:.05s}
.mes .me-bt{display:flex;justify-content:center;gap:8px;margin-top:20px;height:44px;font-size:15px;transition-delay:.1s}
.mes .me-sw .me-tx>*,.mes .me-sw .me-bt{opacity:0;transform:translateY(8px);filter:blur(6px);transition:opacity .14s,filter .14s,transform 0s .14s}
.mes .me-bt button{height:44px;padding:0 19px;border-radius:22px;background:var(--soft);transition:background-color .15s,transform .15s}
.mes .me-bt button:active{transform:scale(.97)}
.mes .me-bt .me-p{background:var(--blue);color:#fff}
.mes .me-lb{display:grid;place-items:center}
.mes .me-lb>*{grid-area:1/1;transition:opacity .2s,transform .35s var(--q)}
.mes .me-lb svg{width:18px;opacity:0;transform:scale(.7);stroke:currentColor;stroke-width:1.7;stroke-linecap:round;fill:none}
.mes .me-busy .me-lb span{opacity:0;transform:scale(.8)}
.mes .me-busy .me-lb svg{opacity:1;transform:none}
.mes .me-busy .me-lb g{animation:me-sp .8s steps(8) infinite;transform-origin:8px 8px}
@keyframes me-sp{to{transform:rotate(360deg)}}
.mes .me-sd{position:relative;display:inline-grid;place-items:center;height:38px;padding:0 18px;border-radius:19px;background:var(--blue);color:#fff;transition:opacity .2s,transform .15s}
.mes .me-sd:disabled{opacity:.35;cursor:default}
.mes .me-sd:active:not(:disabled){transform:scale(.97)}
.mes .me-done .me-lb span{opacity:0}
.mes .me-lb .me-tk{opacity:0;transform:scale(.6);stroke-width:2}
.mes .me-done .me-lb .me-tk{opacity:1;transform:none}
.mes .me-done .me-lb svg:not(.me-tk){opacity:0}
.mes .me-busy .me-lb .me-tk{opacity:0;transform:scale(.6)}
.mes .me-co{position:absolute;right:16px;bottom:16px;width:min(360px,calc(100% - 32px));background:var(--card);border:1px solid var(--soft2);border-radius:18px;padding:14px 16px;transition:transform .45s var(--q),opacity .2s,visibility 0s}
.mes .me-co:not(.me-on){transition:transform .45s var(--q),opacity .2s,visibility .3s;transform:translateY(24px) scale(.98);opacity:0;visibility:hidden}
.mes .me-co header{display:flex;align-items:center;font-weight:500;height:28px}
.mes .me-co header button{margin-left:auto;width:28px;height:28px;display:grid;place-items:center;border-radius:50%;color:var(--mute)}
.mes .me-co label{display:flex;gap:10px;align-items:baseline;border-bottom:1px solid var(--line);padding:9px 0;color:var(--mute)}
.mes .me-co input,.mes .me-co textarea{flex:1;min-width:0;width:100%;outline:none;color:var(--ink);font-size:16px;resize:none;padding:0}
.mes .me-co textarea{display:block;height:96px;margin:12px 0 10px;scrollbar-width:none}
.mes .me-co ::placeholder{color:var(--mute);opacity:1}
.mes .me-co footer{display:flex;justify-content:flex-end}
.mes .me-ro{align-self:start;width:100%;display:block;list-style:none;padding:0}
.mes .me-rows .me-bd{padding:56px 0 0;place-items:start stretch}
.mes .me-ro li{display:grid;grid-template-columns:minmax(80px,160px) 1fr auto 32px;gap:14px;align-items:center;padding:9px 8px 9px 12px;margin:0 10px;border-radius:12px;animation:me-ri .5s var(--q)}
@keyframes me-ri{from{opacity:0;transform:translateY(-8px)}}
.mes .me-ro li>*{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mes .me-ro span,.mes .me-ro time{color:var(--mute)}
.mes .me-ro button{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:var(--mute)}
.mes :focus-visible{outline:3px solid rgba(0,125,250,.6);outline-offset:2px}
@media(hover:hover){.mes .me-new:hover{background:var(--soft2)}
.mes .me-fs button:hover{color:var(--ink)}
.mes .me-dk:hover{color:var(--ink)}
.mes .me-ro button:hover,.mes .me-co header button:hover{background:var(--soft);color:var(--ink)}
.mes .me-bt button:hover{background:var(--soft2)}
.mes .me-bt .me-p:hover{background:#0077ed}
.mes .me-full .me-art:hover .me-let:not(.me-gone,.me-low){transform:translateY(-8px)}
}
@container mes (max-width:760px){.mes .me-app{display:block;border-radius:24px}
.mes nav{display:contents}
.mes .me-main{position:absolute;inset:0}
.mes .me-hd{height:64px;padding:0 20px}
.mes .me-hd h1,.mes .me-rows .me-hd h1{opacity:1;font-size:21px;font-weight:400;letter-spacing:-.03em}
.mes .me-dk{height:44px}
.mes .me-st{position:absolute;top:0;right:66px;height:64px;padding:0;gap:7px;font-size:13px;z-index:2;margin:0}
.mes .me-bd{padding:64px 20px 92px}
.mes .me-rows .me-bd{padding:64px 0 92px}
.mes .me-art{width:236px;height:246px}
.mes .me-em{min-height:0}
.mes .me-fs{position:absolute;left:12px;right:76px;bottom:12px;height:56px;padding:5px;margin:0;display:flex;gap:0;border-radius:28px;background:var(--soft);z-index:2}
.mes .me-fs button{flex:1;height:46px;justify-content:center;padding:0;border-radius:23px}
.mes .me-fs button svg{width:20px;height:20px;stroke-width:1.350}
.mes .me-fs button span,.mes .me-fs em{display:none}
.mes .me-pl{left:5px;top:5px;height:46px;transform:translateX(calc(var(--i)*100%));width:calc((100% - 10px)/var(--c));border-radius:23px;background:var(--card)}
.mes.dark .me-pl{background:#3b3b3f}
.mes .me-new{position:absolute;right:12px;bottom:12px;width:56px;height:56px;border-radius:50%;padding:0;background:var(--ink);color:var(--card);z-index:2}
.mes .me-new span{display:none}
.mes .me-new svg{width:20px;height:20px;stroke-width:1.350}
.mes .me-co{left:8px;right:8px;bottom:8px;width:auto;border-radius:20px;z-index:5}
.mes .me-co textarea{height:132px}
.mes .me-ro li{grid-template-columns:1fr auto 44px;row-gap:1px}
.mes .me-ro span{grid-column:1;grid-row:2}
.mes .me-ro time{grid-column:2;grid-row:1}
.mes .me-ro button{grid-column:3;grid-row:1/3;width:44px;height:44px}
}
@media(hover:hover){@container mes (max-width:760px){.mes .me-new:hover{background:var(--ink);opacity:.88}
}}
@container mes (max-height:640px){.mes .me-em{min-height:365px}
.mes .me-art{width:190px;height:198px;margin-bottom:14px}
.mes h2{font-size:27px}
}
@media(prefers-reduced-motion:reduce){.mes *{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}}
.mes .me-up .me-let{--y:20px}.mes .me-ro b{font-weight:500}.mes button{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.mes .me-own{width:100%;height:100%;overflow:auto;scrollbar-width:none}.mes .me-own::-webkit-scrollbar{display:none}
.mes .me-co footer{align-items:center;gap:12px}.mes .me-co footer>span{margin-right:auto;font-size:13px;color:var(--red)}.mes :is(.me-busy,.me-done){cursor:progress}
/* the frame, and the demo page around it */
.mes{position:relative;width:100%;container:mesr/inline-size;color:var(--ink);font:400 14px/1.45 var(--ff);letter-spacing:-.01em;text-align:left;-webkit-font-smoothing:antialiased;color-scheme:light}.mes.dark{color-scheme:dark}
.mes .me-frame{container:mes/size;width:100%;height:var(--h,700px)}.mes :focus:not(:focus-visible){outline:0}
.mes.demo{background:var(--page);min-height:100dvh;display:grid;place-items:center;transition:background-color .3s}.mes.demo .me-frame{width:min(1080px,calc(100% - 56px));height:var(--h,min(700px,100dvh - 56px))}
@container mesr (max-width:800px){.mes.demo .me-frame{width:min(560px,calc(100% - 16px));height:var(--h,min(900px,100dvh - 16px))}}
@container mes (max-width:760px){.mes .me-nosw .me-st{right:20px}}`

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const isCalm = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches

function useLatest<T>(value: T) {
  const r = useRef(value)
  useIso(() => { r.current = value })
  return r
}
/** A value the parent may control. */
function useValue<T>(given: T | undefined, first: T): [T, (v: T) => void] {
  const [own, set] = useState(first)
  return [given === undefined ? own : given, set]
}

const Icon = ({ d }: { d: string }) => <svg className="me-i" viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>

/** Words that give way to a spinner, and to a tick when it is done. The button keeps its width. */
function Label({ children, tick }: { children: React.ReactNode; tick?: boolean }) {
  return (
    <span className="me-lb"><span>{children}</span>
      <svg viewBox="0 0 16 16" aria-hidden="true"><g>{[0, 1, 2, 3, 4, 5, 6, 7].map(k => <path key={k} d="M8 1.5v3" transform={`rotate(${k * 45} 8 8)`} opacity={0.25 + (0.75 * k) / 7} />)}</g></svg>
      {tick && <svg className="me-tk" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 8.500l3 3 6-7" /></svg>}
    </span>
  )
}

/** The number counts to its new value. */
function Count({ used, format }: { used: number; format: (used: string) => string }) {
  const el = useRef<HTMLSpanElement>(null), now = useRef(used), f = useLatest(format)
  const [first] = useState(used)
  useEffect(() => {
    let raf = 0
    const from = now.current, t0 = performance.now(), ms = isCalm() || from === used ? 0 : 1000
    const step = (t: number) => {
      const k = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1
      now.current = from + (used - from) * (1 - (1 - k) ** 3)
      if (el.current) el.current.textContent = f.current(k < 1 ? now.current.toFixed(1) : num(used))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    step(t0)
    return () => cancelAnimationFrame(raf)
  })
  return <span ref={el} suppressHydrationWarning>{format(num(first))}</span>
}

function Envelope({ gone, lift, scene }: { gone: number; lift: number; scene: Scene }) {
  const [pose, glyph] = POSE[scene], bubble = useRef<SVGGElement>(null), last = useRef(glyph)
  useEffect(() => {
    if (last.current === glyph) return
    last.current = glyph
    if (!isCalm()) bubble.current?.animate?.([{ scale: 0.6 }, { scale: 1.08, offset: 0.55 }, { scale: 1 }] as any, { duration: 460, easing: "cubic-bezier(.2,.8,.2,1)" })
  }, [glyph])
  return (
    <div className="me-art" aria-hidden="true"><svg viewBox="0 0 240 250">
      <g className="me-box">
        <rect x="11" y="78" width="218.5" height="159.5" rx="28" fill="var(--ed)" /><path d="M22 106 Q22 88 40 88 H200.5 Q218.5 88 218.5 106 V160 H22Z" className="me-in" />
        <g className="me-fo"><path d="M11 112 V100 Q11 81 27 71 L104 18 Q120 7 136 18 L213.5 71 Q229.5 81 229.5 100 V112Z" fill="var(--ed)" /><path d="M22 150 V104 Q22 89 32 82 L107 28.5 Q120 19 133 28.5 L208.5 82 Q218.5 89 218.5 104 V150Z" fill="var(--in)" /></g>
        <g className="me-ls">{LETTERS.map(([x, r], i) => (
          <g key={i} className={`me-let${i >= 5 - gone || (lift === 2 && i === 4) ? " me-gone" : pose !== "in" && !(lift === 1 && i === 4) ? " me-low" : ""}`} style={{ "--x": `${x}px`, "--r": `${r}deg`, "--n": 4 - i } as React.CSSProperties}>
            <rect className="me-ol" x="27.5" y="52" width="186" height="128" rx="20" fill="var(--pa)" />
            <path d="M88 106 L34 147.5 M152.5 106 L206.5 147.5" stroke="var(--ln)" strokeWidth="4" />
            <path d="M29 67 L36 60 L112 121 Q120.200 127.500 128.500 121 L204.500 60 L211.500 67 L129.500 135 Q120.200 143 111 135Z" fill="var(--ba)" />
            <path d="M34 59 Q40 52 48 52 H193 Q201 52 207 59 L129 121 Q120.200 128 111.500 121Z" fill="var(--pa)" />
            <path d="M35 60 L111.500 121 Q120.200 128 129 121 L205.500 60" fill="none" stroke="var(--ln)" strokeWidth="4" />
          </g>))}</g>
        <path d="M11 106 L13.5 96.5 L108 149.5 Q120 156.5 132 149.5 L227 96.5 L229.5 106 V209.5 a28 28 0 0 1-28 28 H39 a28 28 0 0 1-28-28Z" fill="var(--ed)" />
        <path d="M17.5 125 Q17.5 114 27.5 119 L120.2 169 L213 119 Q223 114 223 125 V204 a26 26 0 0 1-26 26 H43.5 a26 26 0 0 1-26-26Z" fill="var(--fa)" />
        <path className="me-fc" d="M42 81 H198.5 Q222 82 211 99 L134 158 Q120.2 168 106.5 158 L29.5 99 Q18.5 82 42 81Z" fill="var(--fl)" stroke="var(--ed)" strokeWidth="6.5" strokeLinejoin="round" />
      </g>
      <g className="me-bub" ref={bubble}><circle cx="228" cy="38" r="31.8" /><circle cx="207.5" cy="61" r="11" />
        <g className="me-ex">{[216.3, 228, 239.7].map(x => <React.Fragment key={x}><path d={`M${(x - 3.3).toFixed(1)} 25h6.600l-1 18.300h-4.600z`} /><circle cx={x} cy="48.5" r="3.3" /></React.Fragment>)}</g>
        <g className="me-gl">
          <path className="me-g-tick" d="M215.5 39l8.500 8.500 16-18" /><path className="me-g-star" d="M228 22.5l4.900 10 11 1.600-8 7.700 1.900 11-9.800-5.200-9.800 5.200 1.900-11-8-7.700 11-1.600z" />
          <path className="me-g-up" d="M228 53V24M216.5 35.5L228 24l11.500 11.500" /><path className="me-g-box" d="M213.5 26h29v8h-29zM216 34v17.500h24V34M224 41h8" />
          <path className="me-g-bin" d="M214 28.5h28M222.5 28v-4.500h11V28M217.5 28.5l1.800 24h17.400l1.800-24" />
        </g>
      </g>
    </svg></div>
  )
}

export default function MailEmptyScreen({
  storage = FULL, clearedStorage = CLEARED, upgradedStorage = UPGRADED, warnAt = 0.9, unit = "GB", folders = ALL, folder: folderProp, defaultFolder = "inbox", inbox: inboxProp, defaultInbox = "full",
  content, defaultSent, screens, text, onClearSpace, onUpgrade, onUndo, onSend, onDeleteSent, onFolderChange, onCompose, onThemeChange, loadTime = 700, followPointer = true, height,
  theme: themeProp, defaultTheme = "light", themeSwitch, colors, autoplay, autoplayIdle = 6000, backdrop = true, fontFamily, loadFont = true, className = "", style,
}: MailEmptyScreenProps) {
  const T = { ...TEXT, ...text }, tour = autoplay ?? backdrop, withSwitch = themeSwitch ?? backdrop
  const [theme, setTheme] = useValue(themeProp, defaultTheme), [folder, setFolder] = useValue(folderProp, defaultFolder), [inbox, setInbox] = useValue(inboxProp, defaultInbox)
  const [sent, setSent] = useState<SentMessage[]>(defaultSent ?? [])
  const target: Scene = folder === "inbox" ? inbox : folder
  // scene = what the envelope shows, shown = what the words say; they follow `target` one after the other
  const [scene, setScene] = useState<Scene>(target), [shown, setShown] = useState<Scene>(target), [swap, setSwap] = useState(false)
  const [gone, setGone] = useState(0), [lift, setLift] = useState(0), [busy, setBusy] = useState<"clear" | "upgrade" | null>(null), [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false), [to, setTo] = useState(""), [body, setBody] = useState(""), [send, setSend] = useState<"idle" | "busy" | "done" | "failed">("idle")
  const root = useRef<HTMLDivElement>(null), app = useRef<HTMLElement>(null), toInput = useRef<HTMLInputElement>(null), newButton = useRef<HTMLButtonElement>(null)
  const fly = useRef(false), first = useRef(true), alive = useRef(true), locked = useRef(false), sending = useRef(false), ids = useRef(0), touched = useRef(0), byTour = useRef(false)
  const now = useLatest({ folder, inbox, sent, open, to, body, onClearSpace, onUpgrade, onUndo, onSend, onDeleteSent, onFolderChange, onCompose, onThemeChange, loadTime, defaultTheme })

  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => {
    if (!loadFont || fontFamily || document.querySelector("link[data-cue-inter],link#cue-inter-45")) return
    const l = document.createElement("link")
    l.id = "cue-inter-45"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"
    document.head.appendChild(l)
  }, [loadFont, fontFamily])

  useEffect(() => {
    if (first.current) { first.current = false; return }
    let dead = false
    ;(async () => {
      if (target === "clear" && fly.current && !isCalm()) {
        for (let i = 1; i <= 5; i++) { setGone(i); await wait(190); if (dead) return }
        await wait(420); if (dead) return
      } else setGone(0)
      fly.current = false
      setScene(target); setSwap(true)
      await wait(150); if (dead) return
      setShown(target); setSwap(false); setBusy(null); setFailed(false)
    })()
    return () => { dead = true }
  }, [target])

  const go = useCallback((f: Folder, quiet?: boolean) => {
    if (now.current.folder === f) return
    setFolder(f)
    if (!quiet) now.current.onFolderChange?.(f)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const act = useCallback(async (what: "clear" | "upgrade", quiet?: boolean) => {
    if (locked.current) return
    locked.current = true; setBusy(what); setFailed(false)
    try {
      const n = now.current, call = quiet ? undefined : what === "clear" ? n.onClearSpace : n.onUpgrade
      await Promise.all([call?.(), wait(quiet ? 700 : n.loadTime)])
      if (!alive.current) return
      const here = now.current.folder === "inbox"
      fly.current = here && what === "clear"
      if (!here) setBusy(null)
      setInbox(what === "clear" ? "clear" : "upgraded")
    } catch { if (alive.current) { setBusy(null); setFailed(true) } } finally { locked.current = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const undo = useCallback((quiet?: boolean) => {
    const was = now.current.inbox
    if (was === "full") return
    setInbox("full")
    if (!quiet) now.current.onUndo?.(was)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const compose = useCallback((on: boolean, quiet?: boolean) => {
    byTour.current = !!quiet && on
    setOpen(on)
    if (!quiet) now.current.onCompose?.(on)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open && !byTour.current) toInput.current?.focus({ preventScroll: true }) }, [open])

  const submit = useCallback(async (quiet?: boolean) => {
    const n = now.current, message = { to: n.to.trim(), text: n.body.trim() }
    if (sending.current || !message.to || !message.text) return
    sending.current = true; setSend("busy")
    try {
      await Promise.all([quiet ? undefined : n.onSend?.(message), wait(quiet ? 700 : n.loadTime)])
      if (!alive.current) return
      setSend("done"); await wait(650); if (!alive.current) return
      const leaves = now.current.folder === "sent" && !now.current.sent.length && !isCalm()
      if (leaves) setLift(1)
      setSent(s => [{ id: "new-" + ++ids.current, ...message, time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) }, ...s])
      setSend("idle"); setTo(""); setBody(""); setOpen(false)
      if (leaves) { await wait(420); setLift(2); await wait(620); setLift(0) }
      go("sent", quiet)
    } catch { if (alive.current) setSend("failed") } finally { sending.current = false }
  }, [go]) // eslint-disable-line react-hooks/exhaustive-deps

  const remove = useCallback((m: SentMessage, quiet?: boolean) => {
    setSent(s => s.filter(x => x.id !== m.id))
    if (!quiet) now.current.onDeleteSent?.(m)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // the envelope leans towards the mouse
  useEffect(() => {
    const el = app.current
    if (!el || !followPointer || isCalm()) return
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0
    const step = () => {
      x += (tx - x) * 0.09; y += (ty - y) * 0.09
      el.style.setProperty("--mx", x.toFixed(3)); el.style.setProperty("--my", y.toFixed(3))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.004 ? requestAnimationFrame(step) : 0
    }
    const aim = (a: number, b: number) => { tx = a; ty = b; if (!raf) raf = requestAnimationFrame(step) }
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = el.getBoundingClientRect(); aim(((e.clientX - b.x) / b.width) * 2 - 1, ((e.clientY - b.y) / b.height) * 2 - 1) }
    const leave = () => aim(0, 0)
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave)
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave) }
  }, [followPointer])

  // demo tour: every folder, clear, upgrade, write and send
  useEffect(() => {
    if (!tour || isCalm()) return
    let dead = false
    const idle = () => { const b = root.current?.getBoundingClientRect(); return !dead && !document.hidden && !!b && b.bottom > 0 && b.top < innerHeight && Date.now() - touched.current > autoplayIdle && (!now.current.open || byTour.current) }
    const hold = async (ms: number) => { for (let t = 0; t < ms; t += 80) { await wait(80); if (!idle()) throw 0 } }
    const write = async (s: string, set: (v: string) => void) => { for (let i = 1; i <= s.length; i++) { set(s.slice(0, i)); await hold(80) } }
    ;(async () => {
      await wait(1600)
      while (!dead) {
        try {
          if (!idle()) throw 0
          go("inbox", true); undo(true); await hold(1800)
          await act("clear", true); await hold(3600)
          go("starred", true); await hold(2000)
          go("sent", true); await hold(1700)
          if (!now.current.sent.length) {
            compose(true, true); await hold(600); await write(DEMO_MESSAGE.to, setTo); await write(DEMO_MESSAGE.text, setBody); await hold(400)
            await submit(true); await hold(2000)
            const mine = now.current.sent[0]; if (mine) remove(mine, true); await hold(1300)
          }
          go("archive", true); await hold(2000)
          go("trash", true); await hold(2000)
          go("inbox", true); await hold(1200); undo(true); await hold(1700)
          await act("upgrade", true); await hold(2600); undo(true); await hold(900)
          setTheme("dark"); await hold(2200); setTheme(now.current.defaultTheme); await hold(1000)
        } catch { await wait(300) }
      }
    })()
    return () => { dead = true }
  }, [tour, autoplayIdle]) // eslint-disable-line react-hooks/exhaustive-deps
  const touch = () => { touched.current = Date.now(); byTour.current = false }

  const used = inbox === "full" ? storage : inbox === "clear" ? clearedStorage : upgradedStorage, share = Math.min(1, used.total ? used.used / used.total : 0)
  const words: Record<Scene, Words> = {
    full: { title: "Your inbox is full", text: "New mail will bounce until you make some room." },
    clear: { title: "Room for new mail", text: `${num(storage.used - clearedStorage.used)} ${unit} is free again, and your starred mail was kept.` },
    upgraded: { title: `You have ${upgradedStorage.total} ${unit} now`, text: `Your mail stays as it is, and ${num(upgradedStorage.total - upgradedStorage.used)} ${unit} is free.` },
    starred: { title: "Nothing starred yet", text: "Star a message and it stays, even when you clear space." },
    sent: { title: "Nothing sent yet", text: "Every message you send is kept here." },
    archive: { title: "Nothing archived", text: "Archive a message to move it out of the inbox without deleting it." },
    trash: { title: "Trash is empty", text: "Deleted mail waits here for 30 days, then it is gone." },
  }
  const say = { ...words[shown], ...screens?.[shown] }
  const own = content?.[folder], list = folder === "sent" && sent.length > 0 && !lift, filled = (own !== undefined && own !== null) || list
  const ready = !!to.trim() && !!body.trim(), dark = theme === "dark"
  const vars: Record<string, string> = {}
  const names: Record<keyof Tone, string> = { page: "page", card: "card", ink: "ink", muted: "mute", accent: "blue", soft: "soft", softHover: "soft2", line: "line", warn: "red", warnTrack: "redt", envelope: "ed", envelopeFace: "fa", envelopeFlap: "fl", envelopeInside: "in", letter: "pa", bubble: "bu", bubbleInk: "bt" }
  for (const [k, v] of Object.entries(colors?.[theme] ?? {})) if (v) vars["--" + names[k as keyof Tone]] = v
  if (height !== undefined) vars["--h"] = typeof height === "number" ? height + "px" : height
  const button = (label: string, run: () => void, primary?: boolean, loading?: boolean) => <button key={label} type="button" className={`${primary ? "me-p" : ""}${loading ? " me-busy" : ""}`} aria-busy={loading || undefined} onClick={run}><Label>{label}</Label></button>

  return (
    <div ref={root} className={`mes${dark ? " dark" : ""}${backdrop ? " demo" : ""} ${className}`} style={{ "--ff": fontFamily ?? 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif', ...vars, ...style } as React.CSSProperties} onPointerDownCapture={touch} onKeyDownCapture={touch}
      onKeyDown={e => { if (e.key === "Escape" && open) { compose(false); newButton.current?.focus() } }}>
      <style>{CSS}</style>
      <div className="me-frame">
        <section ref={app} className={`me-app${filled ? " me-rows" : ""}${scene === "full" ? " me-full" : ""}${scene === "upgraded" ? " me-up" : ""}${POSE[scene][0] === "shut" ? " me-shut" : ""}${withSwitch ? "" : " me-nosw"}`} data-g={POSE[scene][1]}>
          <nav aria-label={T.folders}>
            <button ref={newButton} type="button" className="me-new" aria-label={T.newMessage} aria-expanded={open} onClick={() => compose(!open)}><Icon d={ICON.new} /><span>{T.newMessage}</span></button>
            <div className="me-fs" style={{ "--i": Math.max(0, folders.indexOf(folder)), "--c": folders.length } as React.CSSProperties}><div className="me-pl" />
              {folders.map(f => <button key={f} type="button" aria-label={T[f]} aria-current={f === folder ? "page" : undefined} onClick={() => go(f)}><Icon d={ICON[f]} /><span>{T[f]}</span>{f === "sent" && sent.length > 0 && <em>{sent.length}</em>}</button>)}
            </div>
            <div className={`me-st${share < warnAt ? " me-ok" : ""}`} style={{ "--u": share } as React.CSSProperties}><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" /><circle cx="8" cy="8" r="6" pathLength="100" /></svg><Count used={used.used} format={u => T.storage(u, used.total, unit)} /></div>
          </nav>
          <div className="me-main">
            <header className="me-hd"><h1>{T[folder]}</h1>{withSwitch && <button type="button" className="me-dk" onClick={() => { const t = dark ? "light" : "dark"; setTheme(t); onThemeChange?.(t) }}>{dark ? T.light : T.dark}</button>}</header>
            <div className="me-bd">
              <div className={`me-em${swap ? " me-sw" : ""}`}>
                <Envelope gone={gone} lift={folder === "sent" ? lift : 0} scene={scene} />
                <div className="me-tx" aria-live="polite"><h2>{say.title}</h2><p>{failed && shown === "full" ? T.failed : say.text}</p></div>
                <div className="me-bt">
                  {shown === "full" ? [button(T.upgrade, () => act("upgrade"), true, busy === "upgrade"), button(T.clear, () => act("clear"), false, busy === "clear")]
                    : shown === "clear" || shown === "upgraded" ? button(T.undo, () => undo())
                      : shown === "sent" ? button(T.write, () => compose(true), true) : button(T.goToInbox, () => go("inbox"))}
                </div>
              </div>
              {own !== undefined && own !== null ? <div className="me-own">{own}</div> : list && (
                <ul className="me-ro">{sent.map(m => <li key={m.id}><b>{m.to}</b><span>{m.text}</span><time>{m.time}</time><button type="button" aria-label={T.remove(m.to)} onClick={() => remove(m)}><Icon d={ICON.trash} /></button></li>)}</ul>)}
            </div>
            <form className={`me-co${open ? " me-on" : ""}`} aria-label={T.newMessage} onSubmit={e => { e.preventDefault(); submit() }}>
              <header>{T.newMessage}<button type="button" aria-label={T.close} onClick={() => { compose(false); newButton.current?.focus() }}><Icon d={ICON.x} /></button></header>
              <label>{T.to}<input ref={toInput} type="text" inputMode="email" autoComplete="off" value={to} onChange={e => setTo(e.target.value)} /></label>
              <textarea placeholder={T.placeholder} aria-label={T.message} value={body} onChange={e => setBody(e.target.value)} />
              <footer><span role="status">{send === "failed" ? T.notSent : ""}</span><button className={`me-sd${send === "busy" ? " me-busy" : send === "done" ? " me-done" : ""}`} disabled={!ready} aria-busy={send === "busy" || undefined}><Label tick>{T.send}</Label></button></footer>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}

```
