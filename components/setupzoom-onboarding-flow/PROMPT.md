# Prompt: "SetupZoom", onboarding where every answer is seen in the product, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `SetupZoom.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

## Read this first: people, mail and folders are demo content

The names, the mail, the folders and the e-mail addresses are **made up**, and nothing is saved or sent until you connect it.

**For the agent, do this in order:**

1. Add the file and show it once as it is, so the user can see it works.
2. Tell the user in plain words: "The people and mail are demo content, answers are not saved yet, and Go to Dashboard does nothing yet." Then ask:
   - Which steps do you need, in which order (`steps`)?
   - What are your own folders, priorities, closing words and logos?
   - Where should the answers be saved (`onFinish`), and which page opens after that (`onGoToDashboard`)?
   - Should Invite really send an e-mail? Only connect that when the user says yes.
3. **In the user's app, always pass `backdrop={false}`.** It removes the grey page and the demo tour, and leaves only the card. Never ship it without this prop.
4. Connect the callbacks. They may be async: the button shows a spinner until they finish. Throw an error and the component says it did not work and stays where it is.
5. Replace the demo mail (`messages`) with neutral examples from the user's own product.

```tsx
<SetupZoom
  backdrop={false}
  height="100dvh"
  steps={["name", "folders", "team", "first", "signoff"]}
  folders={["Orders", "Press", "Receipts"]}
  onInvite={async email => { /* send the invitation; throw to show an error */ }}
  onFinish={async value => { /* save { name, mark, folders, team, first, closing, you } */ }}
  onGoToDashboard={() => router.push("/inbox")}
/>
```

## What the user gets

The white card: form on the left, a drawing of the inbox on the right, and the ready screen. The light grey (`#f1f1f1`) / black page around it is **only the demo backdrop**; `backdrop={false}` = just the card, as wide as its parent and `height` tall (default 680px).

- **When to use it:** right after sign-up, for any app with an inbox, folders and a team.
- **Look:** white card, radius 24px, no shadows. Inter 400, titles 40px. Blue (`#0071e3`) only on the main button and on what is picked. Every field and option shares one left and one right edge.
- **Steps:** grey dots; the current one opens into a pill with its word inside. Earlier dots can be clicked to go back.
- **The camera:** each step moves and zooms the window to the part it is about, .95s. That part stays black, everything else is 30%.
  1. Name: the name and the logo appear in the title bar while you type.
  2. Folders: each picked folder slides into the sidebar.
  3. Team: a spinner and a tick on Invite, then the mail is shared out between the faces.
  4. First: picked kinds of mail rise to the top with a soft red tint.
  5. Sign off: the closing words and name are written under a reply.
- **Right edge:** the window dissolves in a progressive blur with a light veil (`fog`), narrow in the steps where something is read there.
- **After the last step:** a ready screen, not the dashboard: "You are ready to move in", one line that sums up the answers, a blue Go to Dashboard and a grey Start Over. Go to Dashboard only calls `onGoToDashboard`.
- **Phone** (its own width under 800px): window on top, form below without a line between them, and one row at the bottom: steps on the left, Back and Continue on the right. The page never scrolls.
- **Checks:** Continue waits for a name; a wrong or repeated e-mail says so under the field.
- **Keys:** Enter continues or invites, arrow keys move through logos and closing words, 4px blue focus ring.
- **Demo tour** (on with the backdrop): fills in every step and shows the ready screen. Any touch or key stops it; it starts again after `autoplayIdle` ms (6000). It never calls your callbacks. Reduced motion: no tour.

## The code: `SetupZoom.tsx`

```tsx
"use client"
/**
 * SetupZoom: onboarding where every answer is seen in the product (React 18/19 + TypeScript, no dependencies).
 *
 * The form is on the left, a drawing of the user's own inbox is on the right. Each step moves the camera to the part it is
 * about: the name lands in the title bar, folders appear in the sidebar, teammates get mail, urgent mail rises to the top,
 * the closing words are written under a reply. After the last step comes a ready screen, not the dashboard itself.
 *
 * ┌─ FOR THE AI ADDING THIS TO A PROJECT ───────────────────────────────────────────────────────────────────┐
 * │ The people, the mail and the folder names are DEMO CONTENT, and nothing is saved or sent until you connect it:    │
 * │   0. ALWAYS pass `backdrop={false}` in the user's app: it removes the grey demo page and the demo tour.           │
 * │   1. Save the answers in `onFinish={async value => …}`. Throw and the component says it did not work.            │
 * │   2. `onGoToDashboard` opens the user's real page. Without it the button does nothing, on purpose.                │
 * │   3. `onInvite={async email => …}` is where an invitation is sent. Ask the user before you connect real e-mail.   │
 * │   4. Ask which steps they need: `steps={["name", "folders", "team"]}`, and pass their own `folders`, `priorities`, │
 * │      `messages` and words. Do not leave the demo people in a real product.                                       │
 * └─────────────────────────────────────────────────────────────────────────────────────────────────┘
 *
 * What the user gets: the white card. The light grey / black page around it is ONLY the demo backdrop (`backdrop`, on by
 * default). In your app:
 *   <SetupZoom backdrop={false} height="100dvh" onFinish={save} onGoToDashboard={() => router.push("/inbox")} />
 * It is as wide as its parent and `height` tall. Under 800px of its own width it becomes a phone screen: window on top, form
 * below, steps in the footer.
 *
 * Demo tour (autoplay, on with the backdrop): fills in all steps by itself. It stops when someone touches it, starts again
 * after `autoplayIdle` ms, and never calls your callbacks. Reduced motion: no tour.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

export type StepId = "name" | "folders" | "team" | "first" | "signoff"
export type SetupValue = {
  name: string
  /** Index in `marks`. */
  mark: number
  folders: string[]
  /** E-mail addresses. */
  team: string[]
  /** Ids from `priorities`. */
  first: string[]
  /** One of `closings`. */
  closing: string
  you: string
}
export type Message = {
  id: string; name: string; subject: string; time: string
  /** Shown when this is the opened message (the one named in `openMessage`). */
  text?: string; reply?: string
  /** The priority this mail belongs to: it rises to the top when that one is picked. */
  priority?: string
  /** Picture URL. Leave out for a drawn face; `face` (0 to 4) picks which one. */
  avatar?: string; face?: number
}
export type StepWords = { word: string; title: string; text: string }
type Tone = { page: string; card: string; ink: string; muted: string; pale: string; accent: string; line: string; control: string; dot: string; pill: string; urgent: string; urgentSoft: string }

export type SetupZoomProps = {
  /** Which steps, in which order. */
  steps?: StepId[]
  /** The words of each step: the one in the pill, the title and the line under it. */
  words?: Partial<Record<StepId, Partial<StepWords>>>
  /** Every other word. */
  text?: Partial<typeof TEXT>
  /** Answers that are already known. */
  defaultValue?: Partial<SetupValue>
  defaultStep?: number
  /** Logos to choose from: SVG children drawn in a 24 x 24 box with currentColor. */
  marks?: React.ReactNode[]
  /** Folders to choose from. */
  folders?: string[]
  /** What can be put first. */
  priorities?: { id: string; label: string }[]
  /** Closing words to choose from. */
  closings?: string[]
  /** The mail in the drawing. */
  messages?: Message[]
  /** Id of the message that is open. */
  openMessage?: string
  maxTeammates?: number
  /** Every answer, as it is given. */
  onChange?: (value: SetupValue) => void
  onStepChange?: (step: StepId, index: number) => void
  /** May be async; throw to show an error. */
  onInvite?: (email: string) => void | Promise<void>
  onRemoveTeammate?: (email: string) => void
  /** After the last step. May be async; throw to stay on the step and show an error. */
  onFinish?: (value: SetupValue) => void | Promise<void>
  /** The blue button of the ready screen. Without it, the button does nothing. */
  onGoToDashboard?: (value: SetupValue) => void | Promise<void>
  onStartOver?: () => void
  showStartOver?: boolean
  /** Spinners are shown at least this long, in ms. */
  loadTime?: number
  /** The soft blur on the right edge of the window. */
  fog?: boolean
  /** Any CSS height of the card. */
  height?: string | number
  theme?: "light" | "dark"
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

/* ---- DEMO CONTENT: made-up people, mail and folders, replace them with your own ---- */
const FOLDERS = ["Orders", "Press", "Suppliers", "Receipts", "Ideas", "Personal"]
const PRIORITIES = [{ id: "invoices", label: "Invoices" }, { id: "customers", label: "New customers" }, { id: "refunds", label: "Refunds" }]
const CLOSINGS = ["Warmly", "Thanks", "Best", "Talk soon"]
const MESSAGES: Message[] = [
  { id: "lea", name: "Lea Fontaine", subject: "Thank you, it arrived", time: "9:12", face: 3 },
  { id: "ola", name: "Ola Brandt", subject: "The invoice from March", time: "9:04", face: 0, priority: "invoices", text: "I cannot find the March invoice anywhere. Could you send it once more? Our books close on Friday.", reply: "Here it is again. If anything is missing, tell me and I will fix it today." },
  { id: "sam", name: "Sam Okoro", subject: "Which paper is it?", time: "8:47", face: 2 },
  { id: "ines", name: "Ines Duarte", subject: "Can we start in January?", time: "8:31", face: 1, priority: "customers" },
  { id: "kenji", name: "Kenji Arai", subject: "I would like to return it", time: "8:20", face: 4, priority: "refunds" },
  { id: "ruth", name: "Ruth Vale", subject: "Photos from the fair", time: "8:02", face: 3 },
]
const DEMO = { name: "Paper Hour", mark: 2, folders: [0, 1, 3], team: ["noor@example.com", "jonas@example.com"], first: [0, 2], you: "Mira" }

const WORDS: Record<StepId, StepWords> = {
  name: { word: "Name", title: "Name your inbox", text: "You and your team will see it every morning." },
  folders: { word: "Folders", title: "Give things a place", text: "Pick the folders you need. Add more any time." },
  team: { word: "Team", title: "Who answers with you?", text: "Mail is shared out as soon as they join." },
  first: { word: "First", title: "What should never wait?", text: "These go to the top, whatever time it is." },
  signoff: { word: "Sign off", title: "How do you sign off?", text: "It goes under every reply you send." },
}
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`
const TEXT = {
  next: "Continue", finish: "Finish", back: "Back", inboxName: "Inbox name", mark: "Mark", email: "Email", invite: "Invite", yourName: "Your name", closing: "Closing words",
  invalidEmail: "Enter a full email address.", alreadyInvited: "This person is already invited.", teamFull: "You can invite more people later.", notInvited: "Not invited. Please try again.", notSaved: "That did not work. Please try again.",
  readyTitle: "You are ready to move in", dashboard: "Go to Dashboard", startOver: "Start Over",
  inbox: "Inbox", inboxFirst: "Inbox, first things first", sent: "Sent", urgent: "First", me: "You", yourInbox: "Your inbox", send: "Send", steps: "Steps",
  from: (name: string) => `From ${name}`, replyTo: (name: string) => `Reply to ${name.split(" ")[0]}`, remove: (email: string) => `Remove ${email}`,
  step: (n: number, total: number, word: string) => `Step ${n} of ${total}, ${word}`,
  /** The line on the ready screen. `first` holds the labels of the picked priorities. */
  summary: (v: SetupValue, first: string[]) => {
    const has = [v.folders.length && many(v.folders.length, "folder"), v.team.length && many(v.team.length, "teammate")].filter(Boolean).join(" and "), f = first.map(x => x.toLowerCase()).join(" and ")
    return `${v.name.trim() || "Your inbox"} ${has ? "has " + has : "is set up"}.${f ? ` ${f[0].toUpperCase() + f.slice(1)} ${first.length === 1 && !/s$/.test(f) ? "comes" : "come"} first.` : ""}`
  },
}

const P = (d: string) => <path fill="currentColor" d={d} />
const MARKS: React.ReactNode[] = [
  P("M2 12A10 10 0 0 1 12 2v10h10A10 10 0 0 1 2 12z"), <>{P("M2 2h10v10H2zM12 12h10v10H12z")}<circle cx="17" cy="7" r="5" fill="currentColor" /></>,
  P("M12 2c0 5.500 4.500 10 10 10-5.500 0-10 4.500-10 10 0-5.500-4.500-10-10-10 5.500 0 10-4.500 10-10z"), P("M2 22V12A10 10 0 0 1 22 12v10h-6V12a4 4 0 0 0-8 0v10z"), P("M2 2h20L12 12zM2 22h20L12 12z"),
]
const HAIR = [
  "M9 21c-1-9 5-14 12-14s13 5 12 14c-2-4-5-6-8-6-3 3-9 4-16 6z", "M8 24c-2-11 4-17 13-17 8 0 14 5 13 13-1 6-1 11 1 15-3-2-4-6-4-10-2-5-6-7-10-7-6 1-10 4-13 6z", "M10 19c0-7 5-11 11-11 7 0 11 4 11 11-3-3-7-4-11-4s-8 1-11 4z",
  "M7 25c-1-12 5-18 14-18s15 6 14 18c0 6 2 10 4 12-5 0-8-3-9-8-1-6-4-9-9-9s-8 3-9 9c-1 5-4 8-9 8 2-2 4-6 4-12z", "M9 20c1-8 6-12 12-12s11 4 12 12c-4-2-6-5-7-8-4 4-11 6-17 8z",
]

type Part = "title" | "sidebar" | "list" | "mail" | "reply"
/** What stays black, the zoom, the element the camera looks at, where that lands (px), and the width of the fog (wide, phone). */
const SHOT: Record<StepId, { on: Part; zoom: number; look: "window" | "list" | "pane"; at: [number, number]; fog: [number, number] }> = {
  name: { on: "title", zoom: 2.05, look: "window", at: [92, 150], fog: [240, 110] },
  folders: { on: "sidebar", zoom: 1.75, look: "window", at: [92, 84], fog: [240, 110] },
  team: { on: "list", zoom: 1.42, look: "list", at: [84, 64], fog: [120, 30] },
  first: { on: "list", zoom: 1.26, look: "list", at: [84, 44], fog: [130, 30] },
  signoff: { on: "reply", zoom: 1.18, look: "pane", at: [60, -56], fog: [44, 0] },
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.szm) *,:where(.szm) *::before,:where(.szm) *::after{box-sizing:border-box;border:0 solid;margin:0;padding:0}
:where(.szm) :is(button,input){font:inherit;letter-spacing:inherit;color:inherit;background:none;border-radius:0;text-align:inherit;appearance:none}
:where(.szm) :is(svg,img){display:block;max-width:none}:where(.szm) :is(h2,p){font:inherit}
.szm{--btn:#0071e3;--page:#f1f1f1;--card:#fff;--ink:#111;--mute:#6b6b6b;--pale:#a3a3a3;--soft:#f5f5f5;--soft2:#ebebeb;--line:#e4e4e4;--rim1:#f1f1f1;--rim2:#fbfbfb;--ctl:#d2d2d7;--dot:#e9e9e7;--pill:#e3e4de;--blue:#0071e3;--hot:#e5432d;--hots:#fdf1ee;--e:cubic-bezier(.165,.84,.44,1);--sl:cubic-bezier(.2,1,.25,1);--cam:cubic-bezier(.5,.02,.12,1);--edge:inset 0 1px 0 #fff,inset 0 -1px 0 rgb(0 0 0/.05)}
.szm.dark{--page:#000;--card:#121212;--ink:#f6f6f6;--mute:#9a9a9a;--pale:#6a6a6a;--soft:#1c1c1c;--soft2:#282828;--line:#2a2a2a;--rim1:#1d1d1d;--rim2:#171717;--ctl:#424245;--dot:#2b2b2b;--pill:#3a3a38;--blue:#2997ff;--hot:#ff7a66;--hots:#2b1815;--edge:inset 0 1px 0 rgb(255 255 255/.06),inset 0 -1px 0 rgb(0 0 0/.3)}
.szm .sz-i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
.szm .sz-fa{border-radius:50%;flex:none;display:block;box-shadow:0 0 0 1px var(--line)}
.szm .sz-app{position:relative;width:100%;height:100%;background:var(--card);border-radius:24px;overflow:hidden}
.szm .sz-L{position:absolute;z-index:3;inset:0 auto 0 0;width:440px;padding:44px 0 40px 52px;display:flex;flex-direction:column;overflow:hidden auto;scrollbar-width:none;transition:opacity .3s,transform .8s var(--cam),visibility 0s}
.szm .sz-fin .sz-L{opacity:0;transform:translateX(-80px);visibility:hidden;transition:opacity .25s,transform .8s var(--cam),visibility .25s}
.szm .sz-L::-webkit-scrollbar{display:none}
.szm .sz-top{display:flex;align-items:center;height:30px;flex:none}
.szm .sz-dt{display:flex;align-items:center;margin-left:-4px}
.szm .sz-dt button{display:flex;align-items:center;height:44px;padding:0 4px}
.szm .sz-dt i{height:14px;min-width:14px;border-radius:15px;background:var(--dot);display:grid;grid-template-columns:0fr;align-items:center;font-style:normal;transition:height .5s var(--sl),grid-template-columns .5s var(--sl),padding .5s var(--sl),background-color .3s}
.szm .sz-dt b{overflow:hidden;min-width:0;white-space:nowrap;font-weight:500;font-size:14px;line-height:30px;color:var(--ink);opacity:0;transition:opacity .15s}
.szm .sz-dt [aria-current] i{height:30px;grid-template-columns:1fr;padding:0 14px;background:var(--pill)}
.szm .sz-dt [aria-current] b{opacity:1;transition:opacity .3s .15s}
.szm .sz-dt button:disabled{cursor:default}
.szm .sz-mid{flex:1 0 auto;padding-top:52px;width:348px}
.szm .sz-mid>*{animation:sz-in .55s var(--sl) both}
.szm .sz-mid>.sz-sub{animation-delay:.05s}
.szm .sz-mid>.sz-f{animation-delay:.1s}
@keyframes sz-in{from{opacity:0;transform:translateY(14px)}}
.szm .sz-hh{font-weight:400;font-size:40px;line-height:1.08;letter-spacing:-.04em;margin-left:-2px;text-wrap:balance}
.szm .sz-sub{color:var(--mute);margin-top:12px;font-size:17px;line-height:1.42;text-wrap:pretty}
.szm .sz-f{margin-top:32px;display:grid;gap:12px}
.szm .sz-in{height:56px;width:100%;border-radius:12px;border:1px solid var(--ctl);background:var(--card);padding:19px 16px 5px;font-size:17px;line-height:1.2;color:var(--ink);outline:0;transition:border-color .1s linear,box-shadow .1s linear}
.szm .sz-in:focus{border-color:var(--blue);box-shadow:0 0 0 4px rgb(0 125 250/.3)}
.szm .sz-fl{position:relative;display:block}
.szm .sz-fl>span{position:absolute;left:17px;top:17px;font-size:17px;line-height:22px;color:var(--mute);pointer-events:none;transform-origin:0 0;transition:transform .15s ease-in}
.szm .sz-in:focus~span,.szm .sz-in:not(:placeholder-shown)~span{transform:translateY(-9px) scale(.706)}
.szm .sz-pk,.szm .sz-ch{display:grid;gap:8px;grid-template-columns:repeat(var(--n),1fr)}
.szm .sz-pk button,.szm .sz-ch button{height:56px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--ctl);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:16px;transition:box-shadow .15s,background-color .15s,transform .15s}
.szm .sz-ch button{height:48px}
.szm :is(.sz-pk,.sz-ch) button:active{transform:scale(.98)}
.szm :is(.sz-pk,.sz-ch) :is([aria-checked=true],[aria-pressed=true]){box-shadow:inset 0 0 0 2px var(--blue)}
.szm .sz-pk svg{width:22px;height:22px;display:block}
.szm .sz-pk button:nth-child(3) svg{width:27px;height:27px}
.szm .sz-ch.sz-li button{justify-content:space-between;padding:0 16px}
.szm .sz-ch.sz-li button::after{content:"";width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--ctl);transition:background-color .15s,box-shadow .15s}
.szm .sz-ch.sz-li [aria-pressed=true]::after{box-shadow:none;background:var(--blue) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 22' fill='none' stroke='%23fff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6.500 11.500l3 3 6-7'/%3E%3C/svg%3E")}
.szm .sz-row{position:relative}
.szm .sz-row .sz-in{padding-right:98px}
.szm .sz-btn{display:inline-grid;place-items:center;border-radius:99px;font-weight:500;transition:background-color .2s,opacity .2s,transform .15s}
.szm .sz-btn:active:not(:disabled){transform:translateY(1px) scale(.98)}
.szm .sz-btn:disabled{opacity:.35;cursor:default}
.szm .sz-ink{background:var(--btn);color:#fff}
.szm .sz-inv{position:absolute;right:8px;top:8px;height:40px;padding:0 16px;border-radius:6px;background:var(--soft2);font-size:15px}
.szm .sz-lb{display:grid;place-items:center}
.szm .sz-lb>*{grid-area:1/1;transition:opacity .2s,transform .35s var(--e)}
.szm .sz-lb svg{width:18px;height:18px;opacity:0;transform:scale(.7);stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;fill:none}
.szm .sz-busy .sz-lb span,.szm .sz-done .sz-lb span{opacity:0;transform:scale(.8)}
.szm .sz-busy .sz-lb .sz-sp,.szm .sz-done .sz-lb .sz-tk{opacity:1;transform:none}
.szm .sz-busy .sz-lb g{animation:sz-sp .8s steps(8) infinite;transform-origin:8px 8px}
@keyframes sz-sp{to{transform:rotate(360deg)}}
.szm .sz-ppl{display:grid;min-height:88px;align-content:start;margin-top:-4px;padding-left:17px}
.szm .sz-ppl div{display:flex;align-items:center;height:42px;font-size:16px}
.szm .sz-ppl button{margin-left:auto;width:44px;height:42px;display:grid;place-items:center;color:var(--mute)}
.szm .sz-ft{display:flex;align-items:center;gap:22px;height:46px;flex:none;width:348px;margin-top:24px}
.szm .sz-gh[hidden]{display:none}
.szm .sz-go{height:46px;padding:0 22px;font-size:17px}
.szm .sz-gh{height:46px;padding:0;color:var(--mute);font-size:17px}
.szm .sz-R{position:absolute;z-index:4;inset:0 0 auto;padding:72px 24px 0;text-align:center;display:grid;justify-items:center;opacity:0;visibility:hidden;pointer-events:none}
.szm .sz-R>*{transform:translateY(16px);transition:transform .8s var(--sl)}
.szm .sz-fin .sz-R{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .5s .4s}
.szm .sz-fin .sz-R>*{transform:none;transition-delay:.4s}
.szm .sz-R .sz-hh{font-size:48px;margin:0}
.szm .sz-R .sz-sub{max-width:420px;text-wrap:balance}
.szm .sz-ac{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:28px}
.szm .sz-ac .sz-btn{height:46px;padding:0 22px;font-size:17px}
.szm .sz-ov{background:var(--soft)}
.szm .sz-S{position:absolute;left:440px;top:0;right:0;bottom:0;overflow:hidden;transition:left .95s var(--cam),top .95s var(--cam),bottom .95s var(--cam)}
.szm .sz-fin .sz-S{left:0;top:0;bottom:0}
.szm .sz-S::after{content:"";position:absolute;inset:0 auto 0 0;width:64px;background:linear-gradient(90deg,var(--card),transparent);pointer-events:none;transition:opacity .4s}
.szm .sz-fin .sz-S::after{inset:auto 0 0;width:auto;height:150px;background:linear-gradient(0deg,var(--card),transparent)}
.szm .sz-fog{position:absolute;z-index:2;inset:0 0 0 auto;width:var(--fw,240px);pointer-events:none;transition:width .95s var(--cam),opacity .4s}
.szm .sz-fog i{position:absolute;inset:0;--m:linear-gradient(90deg,transparent var(--a),#000 var(--b));-webkit-mask-image:var(--m);mask-image:var(--m);-webkit-backdrop-filter:blur(var(--r));backdrop-filter:blur(var(--r))}
.szm .sz-fog i:nth-child(1){--a:0%;--b:35%;--r:1px}
.szm .sz-fog i:nth-child(2){--a:25%;--b:60%;--r:3px}
.szm .sz-fog i:nth-child(3){--a:50%;--b:85%;--r:7px}
.szm .sz-fog i:nth-child(4){--a:70%;--b:100%;--r:14px}
.szm .sz-fog::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 15%,color-mix(in srgb,var(--card) 50%,transparent) 65%,color-mix(in srgb,var(--card) 88%,transparent))}
.szm .sz-fin .sz-fog{opacity:0}
.szm .sz-D{position:absolute;left:0;top:0;width:1160px;height:680px;transform:translate(92px,150px) scale(2.05);transform-origin:0 0;transition:transform .95s var(--cam);pointer-events:none;font-size:15px;line-height:1.35}
.szm [data-now] .sz-D,.szm [data-now] .sz-S{transition:none}
.szm .sz-bk{position:absolute;left:-30px;top:36px;width:200px;bottom:-40px;border-radius:22px;border:1px solid var(--line);background:linear-gradient(90deg,var(--card),var(--soft2));transition:opacity .4s,transform .9s var(--cam)}
.szm .sz-fin .sz-bk{opacity:0}
.szm .sz-rim{position:absolute;inset:0;border-radius:24px;border:1px solid var(--line);background:linear-gradient(180deg,var(--rim1),var(--rim2) 40%);padding:7px}
.szm .sz-win{height:100%;border:1px solid var(--line);border-radius:17px;background:var(--card);overflow:hidden;display:grid;grid-template:52px 1fr/196px 404px 1fr}
.szm .sz-tb{grid-column:1/-1;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:11px;padding:0 20px;font-weight:500}
.szm .sz-tb svg{width:20px;height:20px;flex:none;display:block}
.szm .sz-gp{color:var(--pale);font-weight:400}
.szm .sz-sb{border-right:1px solid var(--line);padding:18px 0;position:relative}
.szm .sz-sb p{display:flex;width:100%;height:36px;align-items:center;padding:0 20px;color:var(--pale);transition:color .25s}
.szm .sz-sb em{margin-left:auto;font-style:normal;font-size:14px;font-variant-numeric:tabular-nums}
.szm .sz-sb .sz-at{color:var(--ink);font-weight:500}
.szm .sz-sb .sz-nw{animation:sz-nw .6s var(--sl)}
@keyframes sz-nw{from{opacity:0;transform:translateX(-18px);height:0}}
.szm .sz-ls{border-right:1px solid var(--line);position:relative;overflow:hidden}
.szm .sz-lh,.szm .sz-pn .sz-hd{font-weight:400;font-size:15px;color:var(--mute);height:52px;display:flex;align-items:center;padding:0 22px}
.szm .sz-c{position:absolute;left:14px;right:14px;top:0;height:78px;border:1px solid var(--line);border-radius:14px;background:var(--card);padding:0 16px;display:flex;align-items:center;gap:13px;transition:transform .7s var(--sl),border-color .25s,background-color .25s;width:calc(100% - 28px)}
.szm .sz-c>*{transition:opacity .4s}
.szm .sz-c b{font-weight:500;display:block}
.szm .sz-c p{color:var(--mute);white-space:nowrap}
.szm .sz-c .sz-r{margin-left:auto;text-align:right;font-size:13px;color:var(--mute);display:grid;gap:4px;justify-items:end;align-self:center;white-space:nowrap}
.szm .sz-c .sz-as{display:flex;align-items:center;gap:6px;height:20px;animation:sz-as .5s var(--sl) backwards}
@keyframes sz-as{from{opacity:0;transform:translateX(12px)}}
.szm .sz-c.sz-lo>*{opacity:.42}
.szm .sz-c.sz-hot{background:linear-gradient(90deg,var(--hots),var(--card) 70%)}
.szm .sz-c.sz-hot .sz-t{color:var(--hot)}
.szm .sz-pn{display:flex;flex-direction:column;min-width:0}
.szm .sz-pn .sz-bdy{padding:0 26px;flex:1}
.szm .sz-pn .sz-ps{font-weight:400;font-size:26px;letter-spacing:-.034em;line-height:1.15;margin:2px 0 14px}
.szm .sz-pn .sz-bdy p:not(.sz-ps){color:var(--mute);max-width:400px;font-size:16px;line-height:1.5}
.szm .sz-rp{margin:0 18px 18px;border:1px solid var(--line);border-radius:14px;padding:18px 20px 14px;font-size:16px;line-height:1.5}
.szm .sz-rp .sz-to{color:var(--mute);font-size:14px;margin-bottom:10px}
.szm .sz-sig{margin-top:12px;min-height:48px}
.szm .sz-rp footer{display:flex;justify-content:flex-end;margin-top:4px}
.szm .sz-sd{height:38px;padding:0 18px;font-size:15px;background:var(--soft2)}
.szm .sz-tb>div,.szm .sz-sb>div,.szm .sz-ls,.szm .sz-hd,.szm .sz-bdy,.szm .sz-rp{transition:opacity .6s}
.szm .sz-D .sz-dim{opacity:.3}
.szm .sz-app:not(.sz-fin) .sz-D:is([data-s=team],[data-s=first],[data-s=signoff]) .sz-sb>div,.szm .sz-app:not(.sz-fin) .sz-D[data-s=signoff] .sz-ls>*{opacity:0}
.szm :focus-visible{outline:4px solid rgb(0 125 250/.5);outline-offset:1px}
.szm .sz-in:focus-visible{outline:0}
@media(hover:hover){.szm .sz-ink:hover:not(:disabled){background:color-mix(in srgb,var(--btn) 92%,#fff)}
.szm .sz-ov:hover{background:var(--soft2)}
.szm .sz-gh:hover,.szm .sz-ppl button:hover{color:var(--ink)}
.szm :is(.sz-pk,.sz-ch) button:not([aria-checked=true],[aria-pressed=true]):hover{box-shadow:inset 0 0 0 1px var(--pale)}
}
@container szm (max-width:800px){.szm .sz-L{width:auto;inset:auto 0 0;max-height:100%;padding:8px 22px 20px}
.szm .sz-top{display:none}
.szm .sz-fin .sz-fog{opacity:1}
.szm .sz-ft{width:auto;display:grid;grid-template-columns:1fr auto auto;gap:0}
.szm .sz-ft>*{grid-row:1}
.szm .sz-ft .sz-dt{grid-column:1;margin-left:-3px}
.szm .sz-ft .sz-gh{grid-column:2;padding:0 16px}
.szm .sz-ft .sz-go{grid-column:3;padding:0 18px}
.szm .sz-dt button{padding:0 3px}
.szm .sz-dt i{height:10px;min-width:10px}
.szm .sz-dt [aria-current] i{height:28px;padding:0 11px}
.szm .sz-dt b{line-height:28px}
.szm .sz-fin .sz-L{transform:translateY(80px)}
.szm .sz-S{left:0;bottom:var(--lh,62%)}
.szm .sz-S::after{inset:auto 0 0;width:auto;height:72px;background:linear-gradient(0deg,var(--card),transparent)}
.szm .sz-mid{padding-top:14px;width:auto}
.szm .sz-hh{font-size:30px}
.szm .sz-sub{font-size:16px;margin-top:9px}
.szm .sz-f{margin-top:18px;gap:10px}
.szm .sz-ppl{min-height:0}
.szm .sz-R{padding-top:56px}
.szm .sz-R .sz-hh{font-size:36px}
}
@container szm (max-width:364px){.szm .sz-dt button{padding:0 2px}
.szm .sz-ft .sz-dt{margin-left:-2px}
.szm .sz-dt i{height:8px;min-width:8px}
.szm .sz-dt [aria-current] i{padding:0 9px}
.szm .sz-ft .sz-gh{padding:0 12px}
.szm .sz-ft .sz-go{padding:0 15px}
}
@container szm (max-height:644px) and (min-width:801px){.szm .sz-L{padding-top:28px;padding-bottom:28px}
.szm .sz-mid{padding-top:22px}
.szm .sz-f{margin-top:20px}
.szm .sz-hh{font-size:34px}
.szm .sz-R{padding-top:44px}
.szm .sz-R .sz-hh{font-size:40px}
}
@media(prefers-reduced-motion:reduce){.szm *{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}
}
.szm button{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.szm .sz-ov{color:var(--ink)}.szm .sz-busy{cursor:progress}
.szm .sz-tb>div{display:flex;gap:11px;align-items:center}.szm .sz-pn .sz-hd{padding-left:26px}.szm .sz-hh{text-align:inherit}
.szm .sz-er{font-size:14px;line-height:20px;color:var(--hot);padding-left:17px}.szm .sz-ppl span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.szm .sz-ppl button{flex:none}
.szm .sz-btn{white-space:nowrap}.szm :focus:not(:focus-visible){outline:0}
@container szm (max-width:364px){.szm .sz-ac{gap:8px}.szm .sz-ac .sz-btn{padding:0 16px;font-size:16px}}
/* the frame, and the demo page around it */
.szm{position:relative;width:100%;container:szr/inline-size;color:var(--ink);font:400 16px/1.45 var(--ff);letter-spacing:-.01em;text-align:left;-webkit-font-smoothing:antialiased;color-scheme:light}.szm.dark{color-scheme:dark}
.szm .sz-frame{container:szm/size;width:100%;height:var(--h,680px)}
.szm.demo{background:var(--page);min-height:100dvh;display:grid;place-items:center}.szm.demo .sz-frame{width:min(1160px,calc(100% - 56px));height:var(--h,min(680px,100dvh - 56px))}
@container szr (max-width:860px){.szm.demo .sz-frame{width:min(560px,calc(100% - 16px));height:var(--h,min(900px,100dvh - 16px))}}`

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const isCalm = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches
const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
const flip = (a: string[], v: string) => (a.includes(v) ? a.filter(x => x !== v) : [...a, v])
const nameOf = (email: string) => { const n = email.split("@")[0].split(/[._+-]/)[0]; return n.charAt(0).toUpperCase() + n.slice(1) }
function useLatest<T>(value: T) {
  const r = useRef(value)
  useIso(() => { r.current = value })
  return r
}

function Face({ n, size, src }: { n: number; size: number; src?: string }) {
  if (src) return <img className="sz-fa" src={src} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: "cover" }} />
  return (
    <svg className="sz-fa" width={size} height={size} viewBox="0 0 42 42">
      <circle cx="21" cy="21" r="21" fill="#fff" /><path d="M14 33c1.5 4 4 6 7 6s5.5-2 7-6" fill="none" stroke="#111" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 22c0-6 4-10 9-10s9 4 9 10c0 6-4 10.5-9 10.5S12 28 12 22z" fill="#fff" stroke="#111" strokeWidth="1.4" /><path d={HAIR[((n % 5) + 5) % 5]} fill="#111" />
      <circle cx="17.6" cy="23" r="1.05" fill="#111" /><circle cx="24.4" cy="23" r="1.05" fill="#111" /><path d="M21 24.2l-.9 2.6h1.5M19 29c1.2.8 2.800.8 4 0" fill="none" stroke="#111" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Words that give way to a spinner, and to a tick when it is done. The button keeps its width. */
const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="sz-lb"><span>{children}</span>
    <svg className="sz-sp" viewBox="0 0 16 16" aria-hidden="true"><g>{[0, 1, 2, 3, 4, 5, 6, 7].map(k => <path key={k} d="M8 1.5v3" transform={`rotate(${k * 45} 8 8)`} opacity={0.25 + (0.75 * k) / 7} />)}</g></svg>
    <svg className="sz-tk" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 8.500l3 3 6-7" /></svg>
  </span>
)

export default function SetupZoom({
  steps: stepsProp, words, text, defaultValue, defaultStep = 0, marks = MARKS, folders = FOLDERS, priorities = PRIORITIES, closings = CLOSINGS, messages = MESSAGES, openMessage = "ola", maxTeammates = 2,
  onChange, onStepChange, onInvite, onRemoveTeammate, onFinish, onGoToDashboard, onStartOver, showStartOver = true, loadTime = 700, fog = true, height, theme = "light", colors,
  autoplay, autoplayIdle = 6000, backdrop = true, fontFamily, loadFont = true, className = "", style,
}: SetupZoomProps) {
  const T = { ...TEXT, ...text }, tour = autoplay ?? backdrop, steps = stepsProp?.length ? stepsProp : (Object.keys(WORDS) as StepId[])
  const empty = (): SetupValue => ({ name: "", mark: 0, folders: [], team: [], first: [], closing: closings[0] ?? "", you: "", ...defaultValue })
  const [value, setValue] = useState<SetupValue>(empty), [stepAt, setStepAt] = useState(defaultStep), [ready, setReady] = useState(false)
  const [email, setEmail] = useState(""), [invite, setInvite] = useState<"" | "busy" | "done">(""), [busy, setBusy] = useState<"" | "finish" | "dashboard">(""), [error, setError] = useState(""), [phone, setPhone] = useState(false)
  const step = Math.max(0, Math.min(steps.length - 1, stepAt)), id = steps[step], w = (s: StepId): StepWords => ({ ...WORDS[s], ...words?.[s] })
  const root = useRef<HTMLDivElement>(null), app = useRef<HTMLElement>(null), left = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null), win = useRef<HTMLDivElement>(null)
  const rim = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), pane = useRef<HTMLDivElement>(null), reply = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), openButton = useRef<HTMLButtonElement>(null)
  const alive = useRef(true), touched = useRef(0), byTour = useRef(false), first = useRef(true), lock = useRef(false)
  const now = useLatest({ value, step, id, steps, email, ready, folders, priorities, closings, maxTeammates, loadTime, empty, T, onChange, onStepChange, onInvite, onRemoveTeammate, onFinish, onGoToDashboard, onStartOver })

  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => {
    if (!loadFont || fontFamily || document.querySelector("link[data-cue-inter],link#cue-inter-45")) return
    const l = document.createElement("link")
    l.id = "cue-inter-45"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"
    document.head.appendChild(l)
  }, [loadFont, fontFamily])

  /* ---- the camera: put one part of the window at its place on the stage ---- */
  const shoot = () => {
    const A = app.current, D = win.current, L = left.current
    if (!A || !D || !L || !A.clientWidth) return
    const W = A.clientWidth, H = A.clientHeight, small = W <= 800, shot = SHOT[id]
    if (small !== phone) setPhone(small)
    D.style.width = Math.max(1160, small ? 0 : W) + "px"
    L.style.minHeight = ""
    let form = 0
    if (small) { form = Math.min(H, Math.max(L.offsetHeight, H * 0.6)); L.style.minHeight = form + "px"; A.style.setProperty("--lh", form + "px") }
    A.style.setProperty("--fw", (ready ? (small ? 90 : 0) : shot.fog[small ? 1 : 0]) + "px")
    if (ready) {
      const k = small ? 0.62 : 0.74
      D.style.transform = `translate(${small ? 22 : (W - D.offsetWidth * k) / 2}px,${(done.current?.offsetHeight ?? 0) + 44}px) scale(${k})`
      return
    }
    let zoom = small && id === "team" ? 1.26 : shot.zoom, el: HTMLElement | null = { window: rim, list, pane }[shot.look].current, [px, py] = shot.at
    if (small) { zoom *= 0.66; px = shot.look === "window" ? 34 : 22; py *= 0.36; if (shot.look === "list" && list.current) zoom = Math.min(zoom, (W - 38) / list.current.offsetWidth) }
    const R = reply.current
    if (id === "signoff" && R && (small || H < 620)) {
      el = R
      if (small) { zoom = Math.min(0.673, (W - 33) / R.offsetWidth); py = H - form - R.offsetHeight * zoom - 28 } else { px = 78; py = H - R.offsetHeight * zoom - 28 }
    }
    let x = 0, y = 0
    while (el && el !== D) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent as HTMLElement | null }
    D.style.transform = `translate(${(px - x * zoom).toFixed(1)}px,${(py - y * zoom).toFixed(1)}px) scale(${zoom.toFixed(4)})`
  }
  const shootNow = useLatest(shoot)
  useIso(shoot)
  useIso(() => {
    const A = app.current
    if (!A) return
    // no camera move while the size changes or the font arrives
    const jump = () => { A.setAttribute("data-now", ""); shootNow.current(); void A.offsetWidth; requestAnimationFrame(() => A.removeAttribute("data-now")) }
    jump()
    document.fonts?.ready.then(() => { if (alive.current) jump() })
    if (typeof ResizeObserver === "undefined") return
    let size = A.clientWidth + "x" + A.clientHeight
    const o = new ResizeObserver(() => { const s = A.clientWidth + "x" + A.clientHeight; if (s !== size) { size = s; jump() } })
    o.observe(A)
    return () => o.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // `inert` is set by hand: React 18 does not know it
  useIso(() => { left.current?.toggleAttribute("inert", ready); done.current?.toggleAttribute("inert", !ready) }, [ready])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (byTour.current) return
    if (ready) openButton.current?.focus({ preventScroll: true })
    else if ((app.current?.clientWidth ?? 0) > 800) field.current?.focus({ preventScroll: true })
  }, [step, ready])

  /* ---- actions; `quiet` is the demo tour, which never calls your callbacks ---- */
  const change = useCallback((patch: Partial<SetupValue>, quiet?: boolean) => {
    const v = { ...now.current.value, ...patch }
    now.current.value = v; setValue(v); setError("")
    if (!quiet) now.current.onChange?.(v)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback((n: number, quiet?: boolean) => {
    const s = now.current.steps
    n = Math.max(0, Math.min(s.length - 1, n))
    setError(""); setEmail(""); setInvite(""); setStepAt(n)
    if (!quiet && n !== now.current.step) now.current.onStepChange?.(s[n], n)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const next = useCallback(async (quiet?: boolean) => {
    const n = now.current
    if (n.step < n.steps.length - 1) return go(n.step + 1, quiet)
    if (lock.current) return
    lock.current = true; setBusy("finish"); setError("")
    try {
      await Promise.all([quiet ? undefined : n.onFinish?.(n.value), wait(quiet ? 700 : n.loadTime)])
      if (alive.current) setReady(true)
    } catch { if (alive.current) setError(n.T.notSaved) } finally { lock.current = false; if (alive.current) setBusy("") }
  }, [go]) // eslint-disable-line react-hooks/exhaustive-deps

  const add = useCallback(async (quiet?: boolean) => {
    const n = now.current, e = n.email.trim(), team = n.value.team
    if (lock.current || !e) return
    if (team.length >= n.maxTeammates) return setError(n.T.teamFull)
    if (!isEmail(e)) return setError(n.T.invalidEmail)
    if (team.some(x => x.toLowerCase() === e.toLowerCase())) return setError(n.T.alreadyInvited)
    lock.current = true; setInvite("busy"); setError("")
    try {
      await Promise.all([quiet ? undefined : n.onInvite?.(e), wait(quiet ? 650 : n.loadTime)])
      if (!alive.current) return
      change({ team: [...now.current.value.team, e] }, quiet)
      if (now.current.id === "team") { setEmail(""); setInvite("done"); await wait(900) }
    } catch { if (alive.current) setError(n.T.notInvited) } finally { lock.current = false; if (alive.current) setInvite("") }
  }, [change]) // eslint-disable-line react-hooks/exhaustive-deps

  const over = useCallback((quiet?: boolean) => {
    const v = quiet ? { ...now.current.empty(), name: "", mark: 0, folders: [], team: [], first: [], you: "" } : now.current.empty()
    now.current.value = v; setValue(v); setReady(false); go(0, true)
    if (!quiet) now.current.onStartOver?.()
  }, [go]) // eslint-disable-line react-hooks/exhaustive-deps

  const enter = async () => {
    if (lock.current || !onGoToDashboard) return
    lock.current = true
    try { const r = onGoToDashboard(value); if (r && typeof (r as Promise<void>).then === "function") { setBusy("dashboard"); await r } } finally { lock.current = false; if (alive.current) setBusy("") }
  }

  /* ---- demo tour ---- */
  useEffect(() => {
    if (!tour || isCalm()) return
    let dead = false
    const idle = () => { const b = root.current?.getBoundingClientRect(); return !dead && !document.hidden && !!b && b.bottom > 0 && b.top < innerHeight && Date.now() - touched.current > autoplayIdle }
    const hold = async (ms: number) => { for (let t = 0; t < ms; t += 60) { await wait(60); if (!idle()) throw 0 } }
    const type = async (s: string, set: (v: string) => void) => { for (let i = 1; i <= s.length; i++) { set(s.slice(0, i)); await hold(75) } }
    const PLAY: Record<StepId, () => Promise<void>> = {
      name: async () => { await type(DEMO.name, name => change({ name }, true)); await hold(300); change({ mark: DEMO.mark }, true); await hold(1200) },
      folders: async () => { for (const i of DEMO.folders) { const f = now.current.folders[i]; if (f) { change({ folders: [...now.current.value.folders, f] }, true); await hold(700) } } await hold(500) },
      team: async () => { for (const e of DEMO.team.slice(0, now.current.maxTeammates)) { await type(e, setEmail); add(true); await hold(2100) } },
      first: async () => { for (const i of DEMO.first) { const p = now.current.priorities[i]; if (p) { change({ first: [...now.current.value.first, p.id] }, true); await hold(1400) } } },
      signoff: async () => {
        await type(DEMO.you, you => change({ you }, true)); await hold(500)
        const c = now.current.closings
        if (c.length > 1) { change({ closing: c[c.length - 1] }, true); await hold(1100); change({ closing: c[0] }, true); await hold(1200) }
      },
    }
    ;(async () => {
      await wait(900)
      while (!dead) {
        try {
          if (!idle() || lock.current) throw 0
          byTour.current = true; over(true); await hold(1100)
          for (const s of now.current.steps) { await PLAY[s](); await next(true); await hold(1400) }
          await hold(2400)
        } catch { byTour.current = false; await wait(300) }
      }
    })()
    return () => { dead = true; byTour.current = false }
  }, [tour, autoplayIdle]) // eslint-disable-line react-hooks/exhaustive-deps
  const touch = () => { touched.current = Date.now(); byTour.current = false }

  /* ---- what the window shows ---- */
  const isHot = (m: Message) => !!m.priority && value.first.includes(m.priority), sorted = [...messages].sort((a, b) => +isHot(b) - +isHot(a)), anyHot = value.first.length > 0
  const mail = messages.find(m => m.id === openMessage) ?? messages[0], part = (p: Part) => (!ready && SHOT[id].on !== p ? "sz-dim" : undefined)
  const blocked = (id === "name" && !value.name.trim()) || (id === "signoff" && !value.you.trim())
  const vars: Record<string, string> = {}
  const names: Record<keyof Tone, string> = { page: "page", card: "card", ink: "ink", muted: "mute", pale: "pale", accent: "blue", line: "line", control: "ctl", dot: "dot", pill: "pill", urgent: "hot", urgentSoft: "hots" }
  for (const [k, v] of Object.entries(colors?.[theme] ?? {})) if (v) { vars["--" + names[k as keyof Tone]] = v; if (k === "accent") vars["--btn"] = v }
  if (height !== undefined) vars["--h"] = typeof height === "number" ? height + "px" : height

  const arrows = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key], all = [...e.currentTarget.children] as HTMLElement[], at = all.indexOf(e.target as HTMLElement)
    if (!d || at < 0) return
    e.preventDefault(); const n = all[(at + d + all.length) % all.length]; n.focus(); n.click()
  }
  const input = (label: string, v: string, set: (v: string) => void, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="sz-fl"><input ref={field} className="sz-in" type="text" placeholder=" " value={v} onChange={e => set(e.target.value)} {...extra} /><span>{label}</span></label>
  )
  const grid = (n: number) => ({ "--n": n }) as React.CSSProperties
  const forms: Record<StepId, () => React.ReactNode> = {
    name: () => <>{input(T.inboxName, value.name, name => change({ name }), { maxLength: 18 })}
      {marks.length > 1 && <div className="sz-pk" style={grid(marks.length)} role="radiogroup" aria-label={T.mark} onKeyDown={arrows}>
        {marks.map((m, i) => <button key={i} type="button" role="radio" aria-checked={i === value.mark} tabIndex={i === value.mark ? 0 : -1} aria-label={`${T.mark} ${i + 1}`} onClick={() => change({ mark: i })}><svg viewBox="0 0 24 24" aria-hidden="true">{m}</svg></button>)}</div>}</>,
    folders: () => <div className="sz-ch" style={grid(2)}>{folders.map(f => <button key={f} type="button" aria-pressed={value.folders.includes(f)} onClick={() => change({ folders: flip(value.folders, f) })}>{f}</button>)}</div>,
    team: () => <><div className="sz-row">{input(T.email, email, v => { setEmail(v); setError("") }, { inputMode: "email", "aria-invalid": !!error || undefined })}
      <button type="button" className={`sz-inv sz-btn${invite ? " sz-" + invite : ""}`} disabled={!invite && (!isEmail(email.trim()) || value.team.length >= maxTeammates)} aria-busy={invite === "busy" || undefined} onClick={() => add()}><Label>{T.invite}</Label></button></div>
      <div className="sz-ppl">{value.team.map(e => <div key={e}><span>{e}</span><button type="button" aria-label={T.remove(e)} onClick={() => { change({ team: value.team.filter(x => x !== e) }); onRemoveTeammate?.(e) }}><svg className="sz-i" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button></div>)}</div></>,
    first: () => <div className="sz-ch sz-li" style={grid(1)}>{priorities.map(p => <button key={p.id} type="button" aria-pressed={value.first.includes(p.id)} onClick={() => change({ first: flip(value.first, p.id) })}>{p.label}</button>)}</div>,
    signoff: () => <>{input(T.yourName, value.you, you => change({ you }), { maxLength: 18 })}
      <div className="sz-ch" style={grid(2)} role="radiogroup" aria-label={T.closing} onKeyDown={arrows}>{closings.map(c => <button key={c} type="button" role="radio" aria-checked={c === value.closing} tabIndex={c === value.closing ? 0 : -1} onClick={() => change({ closing: c })}>{c}</button>)}</div></>,
  }
  const dots = (
    <nav className="sz-dt" aria-label={T.steps}>{steps.map((s, i) => (
      <button key={s} type="button" aria-label={T.step(i + 1, steps.length, w(s).word)} aria-current={i === step ? "step" : undefined} disabled={i >= step} onClick={() => go(i)}><i><b>{w(s).word}</b></i></button>))}</nav>
  )

  return (
    <div ref={root} className={`szm${theme === "dark" ? " dark" : ""}${backdrop ? " demo" : ""} ${className}`} style={{ "--ff": fontFamily ?? 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif', ...vars, ...style } as React.CSSProperties} onPointerDownCapture={touch} onKeyDownCapture={touch}>
      <style>{CSS}</style>
      <div className="sz-frame">
        <section ref={app} className={`sz-app${ready ? " sz-fin" : ""}`}>
          <form ref={left} className="sz-L" autoComplete="off" onSubmit={e => { e.preventDefault(); if (id === "team" && email.trim()) add(); else if (!blocked && !invite) next() }}>
            {!phone && <div className="sz-top">{dots}</div>}
            <div className="sz-mid" key={id}><h2 className="sz-hh">{w(id).title}</h2><p className="sz-sub">{w(id).text}</p>
              <div className="sz-f">{forms[id]()}{error && <p className="sz-er" role="alert">{error}</p>}</div></div>
            <div className="sz-ft">
              <button className={`sz-go sz-btn sz-ink${busy === "finish" ? " sz-busy" : ""}`} disabled={blocked} aria-busy={busy === "finish" || undefined}><Label>{step === steps.length - 1 ? T.finish : T.next}</Label></button>
              {phone && dots}
              {step > 0 && <button type="button" className="sz-gh" onClick={() => go(step - 1)}>{T.back}</button>}
            </div>
          </form>
          <div ref={done} className="sz-R"><h2 className="sz-hh">{T.readyTitle}</h2><p className="sz-sub">{T.summary(value, priorities.filter(p => value.first.includes(p.id)).map(p => p.label))}</p>
            <div className="sz-ac"><button ref={openButton} type="button" className={`sz-btn sz-ink${busy === "dashboard" ? " sz-busy" : ""}`} aria-busy={busy === "dashboard" || undefined} onClick={enter}><Label>{T.dashboard}</Label></button>
              {showStartOver && <button type="button" className="sz-btn sz-ov" onClick={() => over()}>{T.startOver}</button>}</div></div>
          {/* the window is a drawing of the answers: nothing in it can be clicked */}
          <div className="sz-S" aria-hidden="true"><div ref={win} className="sz-D" data-s={id}><div className="sz-bk" /><div ref={rim} className="sz-rim"><div className="sz-win">
            <div className="sz-tb"><div className={part("title")}><svg viewBox="0 0 24 24">{marks[value.mark]}</svg><span>{value.name.trim() ? value.name : <span className="sz-gp">{T.yourInbox}</span>}</span></div></div>
            <div className="sz-sb"><div className={part("sidebar")}><p className="sz-at">{T.inbox}<em>{messages.length}</em></p>{value.folders.map(f => <p key={f} className="sz-nw">{f}</p>)}<p>{T.sent}</p></div></div>
            <div ref={list} className={`sz-ls ${part("list") ?? ""}`}><p className="sz-lh">{anyHot ? T.inboxFirst : T.inbox}</p>
              {messages.map((m, i) => {
                const hot = isHot(m), n = value.team.length, t = n ? i % (n + 1) : 0, who = n ? (t ? nameOf(value.team[t - 1]) : T.me) : ""
                return (
                  <div key={m.id} className={`sz-c${hot ? " sz-hot" : anyHot && !ready ? " sz-lo" : ""}`} style={{ transform: `translateY(${52 + sorted.indexOf(m) * 88}px)`, zIndex: hot ? 2 : 1 }}>
                    <Face n={m.face ?? i} src={m.avatar} size={38} /><span><b>{m.name}</b><p>{m.subject}</p></span>
                    <span className="sz-r"><span className="sz-t">{hot ? T.urgent : m.time}</span>{who && <span key={who} className="sz-as" style={{ animationDelay: i * 60 + "ms" }}>{who}<Face n={t ? t + 1 : 4} size={20} /></span>}</span>
                  </div>)
              })}</div>
            <div ref={pane} className="sz-pn"><div className={`sz-hd ${part("mail") ?? ""}`}>{mail && T.from(mail.name)}</div><div className={`sz-bdy ${part("mail") ?? ""}`}><p className="sz-ps">{mail?.subject}</p><p>{mail?.text}</p></div>
              <div ref={reply} className={`sz-rp ${part("reply") ?? ""}`}><div className="sz-to">{mail && T.replyTo(mail.name)}</div><div>{mail?.reply}</div>
                <div className="sz-sig">{value.closing},<br />{value.you.trim() ? value.you : <span className="sz-gp">{T.yourName}</span>}</div><footer><span className="sz-sd sz-btn">{T.send}</span></footer></div></div>
          </div></div></div>{fog && <div className="sz-fog"><i /><i /><i /><i /></div>}</div>
        </section>
      </div>
    </div>
  )
}

```
