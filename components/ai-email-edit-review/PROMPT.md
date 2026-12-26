# Prompt: "SuggestedEdits", an email draft with an AI agent's edits to accept or reject, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `SuggestedEdits.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

## Read this first: the email is demo content

The email to "Maya Chen" about a coffee launch, and its six suggestions, are **demo content written by hand**. Never ship them.

**For the agent, do this in order:**

1. Add the file and show it once as it is, so the user can see it works.
2. Tell the user in plain words: "This email and its edits are samples." Then ask where their draft and the agent's suggestions come from, and what Send should do.
3. **In the user's app, always pass `backdrop={false}`.** It removes the grey demo page and the demo tour; the window then fills its parent (width 100%, `height` px). Never ship it without this prop.
4. Pass the real draft and connect the callbacks:

```tsx
<SuggestedEdits
  backdrop={false}
  to={{ name: "Maya Chen" }}                 // avatar?: a photo URL; without one a line-drawn face is shown
  subject={draft.subject}
  paragraphs={[
    ["Hi Maya,"],
    ["We are ", { id: "s1", from: "very excited to tell you we are finally", to: "launching", title: "Cut the hype", why: "Removes words that add nothing." }, " next Tuesday."],
  ]}
  onAccept={(id) => save(id, "accepted")}
  onReject={(id) => save(id, "rejected")}
  onAcceptAll={(ids) => saveAll(ids, "accepted")}
  onUndo={(ids) => saveAll(ids, "open")}
  onSend={async (text, subject) => { await api.sendEmail({ subject, text }) }}   // throw = "Not sent, try again"
/>
```

## What the user gets

A "New message" window. The `#f5f5f7` / black page around it is **only the demo backdrop**; `backdrop={false}` = just the window.

- **When to use it:** any app where an AI agent edits what the user wrote: email, docs, posts, replies, product copy.
- **Look:** Inter, white window (`#161618` dark), radius 20, hairlines and no shadows. To and Subject rows, then the body at 15px. A thin line under every phrase the agent wants to change. Blue (`#0071e3`) only on Send.
- **Start:** "Reading your draft" with a small spinner, then the lines draw in one by one and the count goes up.
- **Review:** click a phrase: the old words show struck through in red, the new words in green, and a small card under them (or above, when there is no room) gives the title and the reason, with Reject and a dark Accept.
- **Accept / Reject:** the leaving words blur away and the kept words flow in word by word. The next open suggestion opens by itself.
- **Bar:** "2 of 6 suggestions", ← →, Reject All, Accept All. After every choice the bar shows "Accepted" and an Undo button for 4 seconds.
- **Send:** spinner and "Sending", then a tick and "Sent". If `onSend` throws, it says "Not sent, try again".
- **Keys:** ← → or j k move, a or Enter accepts, r or Backspace rejects, Esc closes the card.
- **Narrow (under 640px wide):** the card sits above the bar with big Reject and Accept buttons; Reject All and Accept All hide.
- **Demo tour:** reads the draft, accepts two edits, rejects one and undoes it, accepts all, sends. It stops when someone touches it, starts again after `autoplayIdle`, never calls your callbacks. Reduced motion: no tour, no motion.

## Props

| Prop | Default | What it does |
|---|---|---|
| `to` | Maya Chen | `{ name, avatar? }` |
| `subject` | demo | The subject line |
| `paragraphs` | demo | Paragraphs of plain strings and `{ id, from, to, title, why? }`; `from` or `to` may be `""` |
| `title` | `"New message"` | Window title |
| `intro` | `true` | "Reading your draft", then the lines draw in |
| `onAccept(id)`, `onReject(id)`, `onAcceptAll(ids)`, `onRejectAll(ids)`, `onUndo(ids)` | | Save each choice |
| `onSend(text, subject)` | | May return a promise; throw = "Not sent, try again". Open suggestions keep the old words |
| `onChange(text)` | | The email as it reads after every choice |
| `text` | English | Every word on screen |
| `theme` / `themeSwitch` / `onThemeChange` | `"light"` / `true` | The Dark / Light button in the title bar |
| `colors` | | `{ light: { accent, added, removed, card, ink, … }, dark: { … } }` |
| `height` | `640` | Window height with `backdrop={false}` |
| `backdrop` | `true` | **Grey demo page. Pass `false` in the app** |
| `autoplay` / `autoplayIdle` | with backdrop / `6000` | The demo tour |
| `fontFamily` / `loadFont` | Inter / `true` | |

## The code: `SuggestedEdits.tsx`

```tsx
"use client"
/**
 * SuggestedEdits: an email draft with an AI agent's suggested edits, reviewed one by one (React 18/19 + TypeScript, no dependencies).
 *
 * A "New message" window (To, Subject, body). The agent first reads the draft ("Reading your draft"), then a thin line draws
 * under every phrase it wants to change. Click one: the old words show struck through, the new words in green, and a small card
 * under them says what changed and why, with Reject and Accept. Accepting blurs the old words away and the new ones flow in word
 * by word; rejecting does the opposite. The bar at the bottom shows "2 of 6 suggestions", arrows, Reject All / Accept All, Undo
 * after every choice, and Send (spinner, then "Sent"). Keys: ← → (or j k) move, a or Enter accepts, r or Backspace rejects, Esc closes.
 *
 * ┌─ FOR THE AI ADDING THIS TO A PROJECT ─────────────────────────────────────────────────────────────────────────────────┐
 * │ The email (Maya Chen, the coffee launch) and its six suggestions are DEMO CONTENT.                                      │
 * │   0. ALWAYS pass `backdrop={false}` in the user's app: it removes the grey demo page and the demo tour; the window then   │
 * │      fills its parent (width 100%, `height` px).                                                                         │
 * │   1. Pass the real draft as `to`, `subject` and `paragraphs`: each paragraph is a list of plain strings and suggestions  │
 * │      { id, from, to, title, why } (from = the words now, to = the agent's words; either may be "").                     │
 * │   2. Connect `onAccept`, `onReject`, `onAcceptAll`, `onRejectAll`, `onUndo`, and `onSend(text)` (async; throw = "Not sent"). │
 * └─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
 *
 * What the user gets: the message window. The #f5f5f7 page around it is ONLY the demo backdrop (`backdrop`, on by default):
 *   <SuggestedEdits backdrop={false} to={{ name: "Maya Chen" }} subject={subject} paragraphs={draft} onSend={send} />
 *
 * Demo tour (autoplay, on with the backdrop): reads the draft, accepts two edits, rejects one, undoes it, accepts all, sends.
 * Stops when someone touches it, starts again after `autoplayIdle` ms, never calls your callbacks.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

export type Suggestion = { id: string; from: string; to: string; title: string; why?: string }
export type Paragraph = (string | Suggestion)[]
type Tone = { page: string; card: string; ink: string; muted: string; line: string; accent: string; added: string; removed: string }

export type SuggestedEditsProps = {
  to?: { name: string; avatar?: string }
  subject?: string
  paragraphs?: Paragraph[]
  /** Title of the window. */
  title?: string
  /** Show "Reading your draft" and draw the lines in one by one at the start. */
  intro?: boolean
  onAccept?: (id: string) => void
  onReject?: (id: string) => void
  onAcceptAll?: (ids: string[]) => void
  onRejectAll?: (ids: string[]) => void
  /** The ids that came back as open suggestions. */
  onUndo?: (ids: string[]) => void
  /** The email as it reads now (open suggestions keep the old words). Throw to show "Not sent". */
  onSend?: (text: string, subject: string) => void | Promise<unknown>
  /** Every time a choice changes the text. */
  onChange?: (text: string) => void
  text?: Partial<typeof TEXT>
  theme?: "light" | "dark"
  /** The Dark / Light button in the title bar. */
  themeSwitch?: boolean
  onThemeChange?: (theme: "light" | "dark") => void
  colors?: { light?: Partial<Tone>; dark?: Partial<Tone> }
  /** Height of the window with `backdrop={false}`. */
  height?: number
  /** Default: on in the demo, off with `backdrop={false}`. */
  autoplay?: boolean
  autoplayIdle?: number
  /** The grey demo page around the window. DEMO ONLY: pass `false` in your app. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

const TEXT = {
  to: "To", subject: "Subject", reading: "Reading your draft", count: (k: number, n: number) => (k ? `${k} of ${n} suggestions` : `${n} suggestion${n === 1 ? "" : "s"}`), done: "All suggestions reviewed",
  accept: "Accept", reject: "Reject", acceptAll: "Accept All", rejectAll: "Reject All", accepted: "Accepted", rejected: "Rejected", acceptedN: (n: number) => `Accepted ${n}`, rejectedN: (n: number) => `Rejected ${n}`,
  undo: "Undo", send: "Send", sending: "Sending", sent: "Sent", notSent: "Not sent, try again", prev: "Previous suggestion", next: "Next suggestion", light: "Light", dark: "Dark",
}
// ---- demo content, made up
const S = (id: string, from: string, to: string, title: string, why: string): Suggestion => ({ id, from, to, title, why })
export const SUBJECT = "Fresh coffee, every other Tuesday"
export const PARAGRAPHS: Paragraph[] = [
  ["Hi Maya,"],
  ["We are ", S("s1", "very excited and happy to tell you that we are finally", "launching", "Cut the hype", "Removes words that add nothing."), " our coffee subscription next Tuesday. ", S("s2", "Each bag is roasted to order and it is shipped to your door within a few days after roasting.", "Every bag is roasted to order and ships within two days.", "Shorter", "Says the same in half the words.")],
  ["There are two sizes: 250 g for ", S("s3", "$14", "$15", "Price fix", "Pricing set $15 last week."), " and 500 g for $26. You can skip a delivery or ", S("s4", "stop your subscription whenever you want to", "cancel any time", "Plainer", "Two words people look for."), "."],
  ["We only have 340 bags for the first round, ", S("s5", "so please sign up quickly if you want one", "so the first 300 sign-ups get a bag", "Clearer", "A real number instead of a rush."), "."],
  ["Thanks for being with us from the start", S("s6", "", ", and see you on Tuesday", "Warmer ending", "Ends on the date."), "."],
  ["Lena"],
]

const CSS = `.sge{--page:#f5f5f7;--card:#fff;--pop:#fff;--ink:#1d1d1f;--mid:#6e6e73;--line:#e8e8ed;--line2:#d2d2d7;--fill:#f5f5f7;--fill2:#e8e8ed;--hov:#dcdce1;--ins:#1a7f37;--insb:rgba(52,168,83,.12);--del:#b42318;--mark:rgba(0,113,227,.35);--accent:#0071e3;--ring:rgba(0,125,250,.6);color:var(--ink);font:400 14px/1.45 var(--ff);letter-spacing:-.006em;text-align:left;-webkit-font-smoothing:antialiased;color-scheme:light}
.sge.dark{--page:#000;--card:#161618;--pop:#2c2c2e;--ink:#f5f5f7;--mid:#a1a1a6;--line:#2a2a2e;--line2:#3a3a3e;--fill:#222225;--fill2:#333336;--hov:#414145;--ins:#5cd37a;--insb:rgba(52,199,89,.17);--del:#ff8a80;--mark:rgba(64,156,255,.45);color-scheme:dark}
.sge *,.sge *:before,.sge *:after{box-sizing:border-box}
.sge :where(h1,p,b,i,span,button,article,div,svg,img,del,ins,main){margin:0;padding:0;border:0;min-width:0;max-width:none;text-transform:none}
.sge :where(button){font:inherit;letter-spacing:inherit;color:inherit;background:none;border-radius:0;box-shadow:none;appearance:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.sge :where(del,ins){font:inherit}.sge :focus-visible{outline:4px solid var(--ring);outline-offset:2px}.sge i{font-style:normal}.sge.swap *{transition:none!important}
.sge.demo{background:var(--page);min-height:100dvh;display:grid;place-items:center}
.sge-card{position:relative;width:100%;height:var(--h,640px);background:var(--card);border-radius:20px;box-shadow:inset 0 0 0 1px var(--line);display:flex;flex-direction:column;overflow:hidden;outline:none}
.demo .sge-card{width:min(820px,calc(100% - 48px));height:min(760px,calc(100dvh - 48px))}
.sge-top{flex:none;height:56px;display:flex;align-items:center;gap:10px;padding:0 16px 0 28px}.sge-top h1{font-weight:500;font-size:14px;color:var(--ink)}
.sge-th{margin-left:auto;color:var(--mid);font-size:13px;height:32px;padding:0 8px;border-radius:8px;transition:color .1s linear}
.sge-fd{flex:none;display:flex;align-items:center;gap:12px;height:44px;margin:0 28px;border-top:1px solid var(--line);font-size:14px;color:var(--ink)}.sge-fd>span{width:56px;flex:none;color:var(--mid);font-size:13px}.sge-fd i{display:flex;align-items:center;gap:8px}.sge-fd svg,.sge-fd img{width:22px;height:22px;border-radius:50%;display:block}.sge-fd b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sge-body{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;position:relative;border-top:1px solid var(--line);-webkit-mask-image:linear-gradient(transparent,#000 24px);mask-image:linear-gradient(transparent,#000 24px)}.sge-body::-webkit-scrollbar{display:none}
.sge-doc{position:relative;padding:24px 28px 40px;font-size:15px;line-height:1.65;letter-spacing:-.01em;color:var(--ink)}.sge-doc p+p{margin-top:18px}
.sge-ch{cursor:pointer;border-radius:4px}.sge-ch.sge-res{cursor:default}
.sge-ch ins{text-decoration:none;color:inherit;background:linear-gradient(var(--mark),var(--mark)) 0 100%/0% 2px no-repeat;padding-bottom:3px;transition:background-size .55s cubic-bezier(.65,0,.35,1) var(--d,0ms),color .2s linear}.sge-doc.sge-ready .sge-ch ins{background-size:100% 2px}.sge-doc.sge-drawn .sge-ch ins{transition-delay:0ms}
.sge-ch del{display:none;color:var(--del);text-decoration:line-through;text-decoration-thickness:1.5px;opacity:.8}
.sge-ch.sge-on del{display:inline}.sge-ch.sge-on ins{color:var(--ins);background:var(--insb);background-size:100% 100%;border-radius:3px;padding:1px 2px;animation:sge-pin .35s cubic-bezier(.2,.8,.2,1)}.sge-ch.sge-on del{animation:sge-pin .35s cubic-bezier(.2,.8,.2,1)}.sge-ch.sge-on del+ins{margin-left:4px}@keyframes sge-pin{from{opacity:0;filter:blur(3px)}}
.sge-ch.sge-leave del,.sge-ch.sge-leave ins{animation:sge-lv .18s ease-in forwards}@keyframes sge-lv{to{opacity:0;filter:blur(5px)}}
.sge-w{display:inline-block;animation:sge-wi .6s cubic-bezier(.2,.8,.2,1) both}.sge-w.sge-old{--tint:var(--mid)}@keyframes sge-wi{0%{opacity:0;filter:blur(6px);transform:translateY(.3em);color:var(--tint,var(--ins))}60%{opacity:1;filter:none;transform:none;color:var(--tint,var(--ins))}100%{color:inherit}}
.sge-pop{position:absolute;z-index:3;width:320px;padding:14px 14px 12px 16px;border-radius:14px;background:var(--pop);box-shadow:0 0 0 1px var(--line2);opacity:0;transform:translateY(-6px) scale(.94);transform-origin:20px 0;pointer-events:none;visibility:hidden;transition:opacity .15s ease-out,transform .15s ease-out,top .36s cubic-bezier(.32,.72,0,1),left .36s cubic-bezier(.32,.72,0,1),visibility 0s .15s}
.sge-pop.sge-on{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .2s cubic-bezier(.32,.72,0,1),transform .42s cubic-bezier(.34,1.45,.64,1),top .36s cubic-bezier(.32,.72,0,1),left .36s cubic-bezier(.32,.72,0,1),visibility 0s}
.sge-pop.sge-up{transform-origin:20px 100%}.sge-pop.sge-up:not(.sge-on){transform:translateY(6px) scale(.94)}
.sge-pop.sge-on>*{animation:sge-pc .4s cubic-bezier(.2,.8,.2,1) both}.sge-pop.sge-on p{animation-delay:.04s}.sge-pop.sge-on .sge-row{animation-delay:.08s}@keyframes sge-pc{from{opacity:0;transform:translateY(4px)}}
.sge-pop b{display:block;font-weight:500;font-size:14px;letter-spacing:-.01em;color:var(--ink)}.sge-pop p{color:var(--mid);font-size:13px;margin-top:2px;line-height:1.4}.sge-row{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
.sge-btn{height:32px;padding:0 15px;border-radius:980px;background:var(--fill2);color:var(--ink);font-size:14px;font-weight:500;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;transition:background .1s linear,transform .2s,opacity .2s}
.sge-pop .sge-pr{background:var(--ink);color:var(--card)}.sge-send{background:var(--accent);color:#fff;margin-left:auto;height:36px;padding:0 18px}
.sge-btn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;display:block}
.sge-sp path{animation:sge-sp .8s linear infinite}@keyframes sge-sp{0%{opacity:1}100%{opacity:.15}}
.sge-bar{flex:none;display:flex;align-items:center;gap:4px;height:64px;padding:0 16px 0 22px;border-top:1px solid var(--line);white-space:nowrap}
.sge-ct{font-size:13px;color:var(--mid);font-variant-numeric:tabular-nums;min-width:132px;display:flex;align-items:center;gap:8px}.sge-ct svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-linecap:round}.sge-ct.sge-k{color:var(--ink)}.sge-ct span{display:inline-block;animation:sge-tk .35s cubic-bezier(.34,1.56,.64,1)}@keyframes sge-tk{from{transform:translateY(-6px);opacity:0}}
.sge-ic{width:32px;height:32px;border-radius:980px;display:grid;place-items:center;color:var(--ink);transition:background .1s linear}.sge-ic svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}
.sge-sep{width:1px;height:20px;background:var(--line2);margin:0 6px;flex:none}.sge-tx{height:36px;padding:0 12px;border-radius:980px;font-size:14px;color:var(--mid);transition:color .1s linear,background .1s linear}.sge-bar .sge-btn:not(.sge-send){height:36px}
.sge-bar button:disabled{opacity:.32;cursor:default}
@media(hover:hover){.sge-th:hover{color:var(--ink)}.sge-ch:not(.sge-on):not(.sge-res):hover ins{background-image:linear-gradient(var(--accent),var(--accent))}.sge-ic:not(:disabled):hover{background:var(--fill)}.sge-btn:not(.sge-pr):not(.sge-send):not(:disabled):hover{background:var(--hov)}.sge-send:not(:disabled):hover{background:#0077ed}.sge-pop .sge-pr:hover{opacity:.86}.sge-tx:not(:disabled):hover{color:var(--ink);background:var(--fill)}}
.sge-btn:not(:disabled):active{transform:scale(.97)}.sge-send:not(:disabled):active{background:#006edb}
.sge-n .sge-top{padding:0 10px 0 20px}.sge-n .sge-fd{margin:0 20px}.sge-n .sge-doc{padding:18px 20px 40px}.sge-n .sge-acts{display:none}.sge-n .sge-ct{min-width:0}.sge-n .sge-bar{padding:0 12px 0 16px}.sge-n .sge-ic{width:40px;height:40px}
.sge-n .sge-pop{left:12px!important;right:12px;width:auto;top:auto!important;bottom:76px;transform:translateY(12px);transform-origin:50% 100%}.sge-n .sge-pop.sge-on{transform:none}.sge-n .sge-row .sge-btn{flex:1;height:44px}
@media(max-width:640px){.sge.demo{display:block}.demo .sge-card{width:100%;height:100dvh;border-radius:0;box-shadow:none}}
@media(prefers-reduced-motion:reduce){.sge *{transition:none!important;animation:none!important}}`

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches
const Spin = () => <svg className="sge-sp" viewBox="0 0 24 24" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M12 3v4.5" strokeWidth="2.6" transform={`rotate(${i * 45} 12 12)`} style={{ animationDelay: `${(i - 8) / 10}s` }} />)}</svg>
const Face = () => <svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="20.5" fill="var(--card)" stroke="var(--line2)" /><path d="M14 33c1.5 4 4 6 7 6s5.5-2 7-6" fill="none" stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" /><path d="M12 22c0-6 4-10 9-10s9 4 9 10c0 6-4 10.5-9 10.5S12 28 12 22z" fill="var(--card)" stroke="var(--ink)" strokeWidth="1.4" /><path d="M8 24c-2-11 4-17 13-17 8 0 14 5 13 13-1 6-1 11 1 15-3-2-4-6-4-10-2-5-6-7-10-7-6 1-10 4-13 6z" fill="var(--ink)" /><circle cx="17.6" cy="23" r="1.05" fill="var(--ink)" /><circle cx="24.4" cy="23" r="1.05" fill="var(--ink)" /><path d="M19 29c1.2.8 2.8.8 4 0" fill="none" stroke="var(--ink)" strokeWidth="1.2" strokeLinecap="round" /></svg>
const Flow = ({ v, old }: { v: string; old?: boolean }) => <>{v.split(/(\s+)/).map((w, k) => (!w || /^\s+$/.test(w) ? w : <span key={k} className={`sge-w${old ? " sge-old" : ""}`} style={{ animationDelay: `${k * 18}ms` }}>{w}</span>))}</>

type St = "open" | "acc" | "rej"
export default function SuggestedEdits({
  to = { name: "Maya Chen" }, subject = SUBJECT, paragraphs = PARAGRAPHS, title = "New message", intro = true, onAccept, onReject, onAcceptAll, onRejectAll, onUndo, onSend, onChange,
  text, theme = "light", themeSwitch = true, onThemeChange, colors, height = 640, autoplay, autoplayIdle = 6000, backdrop = true, fontFamily, loadFont = true, className = "", style,
}: SuggestedEditsProps) {
  const T = useMemo(() => ({ ...TEXT, ...text }), [text]), tour = (autoplay ?? backdrop) && !calm()
  const list = useMemo(() => paragraphs.flat().filter((x): x is Suggestion => typeof x !== "string"), [paragraphs])
  const [mode, setMode] = useState(theme); useEffect(() => { setMode(theme) }, [theme])
  const [st, setSt] = useState<Record<string, St>>({}), [leave, setLeave] = useState<string[]>([]), [sel, setSel] = useState(""), [toast, setToast] = useState(""), [last, setLast] = useState<string[] | null>(null)
  const [phase, setPhase] = useState<"read" | "draw" | "ready">(intro ? "read" : "ready"), [shown, setShown] = useState(intro ? 0 : list.length), [still, setStill] = useState(false), [send, setSend] = useState<"" | "busy" | "ok" | "fail">("")
  const [pos, setPos] = useState({ top: 0, left: 16, up: false }), [narrow, setNarrow] = useState(false), [run, setRun] = useState(0)
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), doc = useRef<HTMLElement>(null), pop = useRef<HTMLDivElement | null>(null), spans = useRef(new Map<string, HTMLElement>())
  const touched = useRef(0), alive = useRef(true), tt = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), sw = useRef(false)
  useEffect(() => { alive.current = true; setStill(calm()); return () => { alive.current = false } }, [])
  useEffect(() => {
    if (!loadFont || fontFamily || document.querySelector("link[data-cue-inter],link#cue-inter-45")) return
    const l = document.createElement("link"); l.id = "cue-inter-45"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l)
  }, [loadFont, fontFamily])

  const stOf = (id: string): St => st[id] ?? "open", open = list.filter((s) => stOf(s.id) === "open").map((s) => s.id)
  const S = useRef({ st, open, sel }); useIso(() => { S.current = { st, open, sel } })
  const textNow = useCallback((m: Record<string, St>) => paragraphs.map((p) => p.map((x) => (typeof x === "string" ? x : m[x.id] === "acc" ? x.to : x.from)).join("")).join("\n\n"), [paragraphs])

  // the agent reads the draft, then marks its edits one by one
  useEffect(() => {
    if (!intro || calm()) { setPhase("ready"); setShown(list.length); return }
    setPhase("read"); setShown(0)
    const ts = [setTimeout(() => setPhase("draw"), 1300), ...list.map((_, k) => setTimeout(() => setShown(k + 1), 1300 + k * 160 + 300)), setTimeout(() => setPhase("ready"), 1300 + list.length * 160 + 700)]
    return () => ts.forEach(clearTimeout)
  }, [intro, list, run])

  useIso(() => { const c = card.current; if (!c) return; const ro = new ResizeObserver(() => setNarrow(c.offsetWidth < 640)); ro.observe(c); return () => ro.disconnect() }, [])
  // the card sits under the change, or above it when there is no room
  const place = useCallback(() => {
    const el = spans.current.get(S.current.sel), b = body.current, c = card.current, p = pop.current
    if (!el || !b || !c || !p || c.offsetWidth < 640) return
    const br = b.getBoundingClientRect(), cr = c.getBoundingClientRect(), r = el.getBoundingClientRect(), first = el.getClientRects()[0] ?? r, h = p.offsetHeight
    const below = r.bottom + 10 + h < br.bottom - 12, top = below ? r.bottom + 10 : r.top - 10 - h
    setPos({ top: top - cr.top, left: Math.min(Math.max(first.left - cr.left - 8, 16), cr.width - 336), up: !below })
  }, [])
  useIso(() => { place() }, [sel, st, narrow, place])
  useEffect(() => {
    const d = doc.current; if (!d) return
    const ro = new ResizeObserver(() => place()); ro.observe(d); document.fonts?.ready.then(() => alive.current && place()); window.addEventListener("resize", place)
    return () => { ro.disconnect(); window.removeEventListener("resize", place) }
  }, [place])

  const pick = useCallback((id: string) => {
    setSel(id); const el = spans.current.get(id), b = body.current; if (!el || !b) return
    const br = b.getBoundingClientRect(), r = el.getBoundingClientRect(), room = (card.current?.offsetWidth ?? 800) < 640 ? 190 : 160
    if (r.top < br.top + 30 || r.bottom > br.bottom - room) b.scrollTo({ top: b.scrollTop + r.top - br.top - 120, behavior: calm() ? "auto" : "smooth" })
  }, [])
  const step = (d: number) => { const o = S.current.open; if (!o.length) return; let k = o.indexOf(S.current.sel); k = k < 0 ? (d > 0 ? 0 : o.length - 1) : (k + d + o.length) % o.length; pick(o[k]) }
  const say = (t: string, ids: string[]) => { setToast(t); setLast(ids); clearTimeout(tt.current); tt.current = setTimeout(() => { if (alive.current) { setToast(""); setLast(null) } }, 4000) }

  // accepting keeps the new words, rejecting keeps the old ones
  const resolve = useCallback((id: string, ok: boolean, demo = false, quiet = false) => {
    if (S.current.st[id] && S.current.st[id] !== "open") return
    if ((document.activeElement as HTMLElement)?.closest?.(".sge-pop")) card.current?.focus({ preventScroll: true })
    const next = { ...S.current.st, [id]: (ok ? "acc" : "rej") as St }; S.current.st = next
    const o = S.current.open.filter((x) => x !== id), i = list.findIndex((s) => s.id === id), nx = o.find((x) => list.findIndex((s) => s.id === x) > i) ?? o[0] ?? ""
    S.current.open = o
    if (calm()) setSt(next)
    else { setLeave((l) => [...l, id]); setTimeout(() => { if (!alive.current) return; setLeave((l) => l.filter((x) => x !== id)); setSt((m) => ({ ...m, [id]: next[id] })) }, 180) }
    if (!quiet) { say(ok ? T.accepted : T.rejected, [id]); if (nx) pick(nx); else setSel("") }
    if (!demo) { (ok ? onAccept : onReject)?.(id); onChange?.(textNow(next)) }
  }, [list, pick, T, onAccept, onReject, onChange, textNow])
  const all = (ok: boolean, demo = false) => {
    const o = [...S.current.open]; if (!o.length) return; setSel("")
    o.forEach((id, k) => setTimeout(() => alive.current && resolve(id, ok, true, true), k * (calm() ? 0 : 90)))
    setTimeout(() => alive.current && say(ok ? T.acceptedN(o.length) : T.rejectedN(o.length), o), o.length * (calm() ? 0 : 90))
    if (!demo) { (ok ? onAcceptAll : onRejectAll)?.(o); const m = { ...S.current.st }; o.forEach((id) => (m[id] = ok ? "acc" : "rej")); onChange?.(textNow(m)) }
  }
  const undo = (demo = false) => {
    if (!last) return; const ids = last; clearTimeout(tt.current); setToast(""); setLast(null)
    const m = { ...S.current.st }; ids.forEach((id) => delete m[id]); S.current.st = m; S.current.open = list.filter((s) => !m[s.id]).map((s) => s.id); setSt(m); pick(ids[0])
    if (!demo) { onUndo?.(ids); onChange?.(textNow(m)) }
  }
  const doSend = async (demo = false) => {
    if (send === "busy") return; setSend("busy")
    try { await Promise.all([demo ? null : onSend?.(textNow(S.current.st), subject), wait(900)]) } catch { if (alive.current) setSend("fail"); return }
    if (!alive.current) return; setSend("ok"); setTimeout(() => alive.current && setSend(""), 2600)
  }

  const key = (e: React.KeyboardEvent) => {
    const k = e.key; if ((e.target as HTMLElement).closest("button") && (k === "Enter" || k === " ")) return
    if (k === "ArrowRight" || k === "j") { e.preventDefault(); step(1) } else if (k === "ArrowLeft" || k === "k") { e.preventDefault(); step(-1) }
    else if (sel && (k === "Enter" || k === "a")) { e.preventDefault(); resolve(sel, true) } else if (sel && (k === "Backspace" || k === "r")) { e.preventDefault(); resolve(sel, false) } else if (k === "Escape") setSel("")
  }
  useEffect(() => {
    if (!sel) return
    const away = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest?.(".sge-ch,.sge-pop,.sge-bar")) setSel("") }
    document.addEventListener("pointerdown", away); return () => document.removeEventListener("pointerdown", away)
  }, [sel])
  useEffect(() => { body.current?.addEventListener("scroll", place, { passive: true }); const b = body.current; return () => b?.removeEventListener("scroll", place) }, [place])
  useIso(() => { if (!sw.current) return; requestAnimationFrame(() => requestAnimationFrame(() => { root.current?.classList.remove("swap"); sw.current = false })) }, [mode])

  // ---- demo tour
  const act = useRef({ resolve, all, undo, doSend, pick }); useIso(() => { act.current = { resolve, all, undo, doSend, pick } })
  useEffect(() => {
    if (!tour) return
    let dead = false
    const free = () => !dead && !document.hidden && Date.now() - touched.current > autoplayIdle
    ;(async () => {
      while (!dead) {
        if (!free()) { await wait(400); continue }
        const mark = touched.current, A = () => act.current, s = async (ms: number, f: () => void) => { await wait(ms); if (dead || touched.current !== mark || document.hidden) throw 0; f() }
        try {
          S.current.st = {}; S.current.open = list.map((x) => x.id); setSt({}); setSel(""); setToast(""); setLast(null); setSend(""); setRun((r) => r + 1); body.current?.scrollTo({ top: 0 })
          const id = (k: number) => list[k]?.id ?? ""
          await s(3400, () => A().pick(id(0))); await s(1700, () => A().resolve(id(0), true, true)); await s(1800, () => A().resolve(id(1), true, true)); await s(1900, () => A().resolve(id(2), false, true))
          await s(1500, () => A().undo(true)); await s(1500, () => A().resolve(id(2), true, true)); await s(1800, () => A().all(true, true)); await s(2600, () => A().doSend(true)); await s(4200, () => {})
        } catch { /* touched: wait */ }
      }
    })()
    return () => { dead = true }
  }, [tour, autoplayIdle, list])
  const touch = () => { touched.current = Date.now() }

  const tone = colors?.[mode] ?? {}, vars = Object.fromEntries(([["page", "--page"], ["card", "--card"], ["ink", "--ink"], ["muted", "--mid"], ["line", "--line"], ["accent", "--accent"], ["added", "--ins"], ["removed", "--del"]] as const).filter(([k]) => tone[k]).map(([k, v]) => [v, tone[k]]))
  const cur = list.find((s) => s.id === sel && stOf(s.id) === "open"), k = open.indexOf(sel)
  const ct = phase === "read" ? <><Spin />{T.reading}</> : shown < list.length ? <span key={shown}>{T.count(0, shown)}</span> : toast ? toast : open.length ? <span key={`${k}-${open.length}`}>{T.count(k + 1, open.length)}</span> : T.done

  return (
    <div ref={root} className={`sge${mode === "dark" ? " dark" : ""}${backdrop ? " demo" : ""}${narrow ? " sge-n" : ""} ${className}`} onPointerDownCapture={touch} onKeyDownCapture={touch}
      style={{ "--ff": fontFamily ?? 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif', ...vars, ...style } as React.CSSProperties}>
      <style>{CSS}</style>
      <main ref={card} className="sge-card" tabIndex={-1} onKeyDown={key} style={{ "--h": `${height}px` } as React.CSSProperties}>
        <div className="sge-top"><h1>{title}</h1>
          {themeSwitch ? <button type="button" className="sge-th" onClick={() => { const v = mode === "dark" ? "light" : "dark"; sw.current = true; root.current?.classList.add("swap"); setMode(v); onThemeChange?.(v) }}>{mode === "dark" ? T.light : T.dark}</button> : null}
        </div>
        <div className="sge-fd"><span>{T.to}</span><i>{to.avatar ? <img src={to.avatar} alt="" /> : <Face />}{to.name}</i></div>
        <div className="sge-fd"><span>{T.subject}</span><b>{subject}</b></div>
        <div ref={body} className="sge-body">
          <article ref={doc} className={`sge-doc${phase !== "read" ? " sge-ready" : ""}${phase === "ready" ? " sge-drawn" : ""}`}>
            {paragraphs.map((p, pi) => (
              <p key={pi}>{p.map((x, xi) => {
                if (typeof x === "string") return <React.Fragment key={xi}>{x}</React.Fragment>
                const s = stOf(x.id), i = list.indexOf(x)
                return (
                  <span key={x.id} ref={(e) => { if (e) spans.current.set(x.id, e); else spans.current.delete(x.id) }} data-id={x.id}
                    className={`sge-ch${s !== "open" ? " sge-res" : ""}${s === "open" && sel === x.id ? " sge-on" : ""}${leave.includes(x.id) ? " sge-leave" : ""}`}
                    onClick={() => { if (stOf(x.id) === "open") { pick(x.id); card.current?.focus({ preventScroll: true }) } }}>
                    {s === "open" ? <>{x.from ? <del>{x.from}</del> : null}<ins style={{ "--d": `${i * 160}ms` } as React.CSSProperties}>{x.to}</ins></> : still ? (s === "acc" ? x.to : x.from) : <Flow key={s} v={s === "acc" ? x.to : x.from} old={s === "rej"} />}
                  </span>
                )
              })}</p>
            ))}
          </article>
        </div>
        <div className={`sge-pop${cur ? " sge-on" : ""}${pos.up ? " sge-up" : ""}`} role="dialog" aria-label={cur?.title ?? ""} style={narrow ? undefined : { top: pos.top, left: pos.left }} ref={(e) => { pop.current = e; e?.toggleAttribute("inert", !cur) }}>
          <b>{cur?.title}</b>{cur?.why ? <p>{cur.why}</p> : null}
          <div className="sge-row"><button type="button" className="sge-btn" onClick={() => cur && resolve(cur.id, false)}>{T.reject}</button><button type="button" className="sge-btn sge-pr" onClick={() => cur && resolve(cur.id, true)}>{T.accept}</button></div>
        </div>
        <div className="sge-bar">
          <span className={`sge-ct${toast ? " sge-k" : ""}`} aria-live="polite">{ct}</span>
          <button type="button" className="sge-ic" aria-label={T.prev} disabled={!open.length} onClick={() => step(-1)}><svg viewBox="0 0 16 16"><path d="M10 3.5L5.5 8l4.5 4.5" /></svg></button>
          <button type="button" className="sge-ic" aria-label={T.next} disabled={!open.length} onClick={() => step(1)}><svg viewBox="0 0 16 16"><path d="M6 3.5L10.5 8 6 12.5" /></svg></button>
          {last ? <><span className="sge-sep" /><button type="button" className="sge-btn" onClick={() => undo()}>{T.undo}</button></>
            : <span className="sge-acts" style={{ display: narrow ? "none" : "flex", alignItems: "center", gap: 2 }}><span className="sge-sep" /><button type="button" className="sge-tx" disabled={!open.length} onClick={() => all(false)}>{T.rejectAll}</button><button type="button" className="sge-btn" disabled={!open.length} onClick={() => all(true)}>{T.acceptAll}</button></span>}
          <button type="button" className="sge-btn sge-send" disabled={send === "busy" || send === "ok"} onClick={() => doSend()}>{send === "busy" ? <><Spin />{T.sending}</> : send === "ok" ? <><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-7" /></svg>{T.sent}</> : send === "fail" ? T.notSent : T.send}</button>
        </div>
      </main>
    </div>
  )
}

```
