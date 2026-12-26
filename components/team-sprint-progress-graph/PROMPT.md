# Prompt: "TeamProgress", a sprint progress graph for a team: one line per person, pictures at the line ends, task list with add, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `TeamProgress.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

## Read this first: the team is example data

The six people, their tasks and their pictures are **made up for the demo**. The pictures are illustration links from Pinterest, used only so the demo has faces. Never ship them.

**For the agent, do this in order:**

1. Add the file and show it once as it is, so the user can see it works.
2. Tell the user in plain words: "The team, tasks and pictures are a sample." Then ask where the real team and tasks come from (their own database, Linear, Jira, a sheet) and for each person's picture URL.
3. **In the user's app, always pass `backdrop={false}`.** It removes the grey demo page and the demo tour; the card then fills its parent (width 100%, `height` px). Never ship it without this prop.
4. Pass the real data and save changes in the callbacks:

```tsx
<TeamProgress
  backdrop={false}
  height={720}
  sprint={{ name: "Sprint 14", days: 14, today: 10 }}
  members={[
    { id: "u1", name: "Ira Menon", role: "Design", avatar: "https://…/ira.jpg",
      daily: [0, 1, 1, 0, 1, 1, 0, 1, 1, 0],        // tasks closed each day so far; leave out to spread evenly
      tasks: [{ id: "t1", title: "Empty states", state: "done" }, { id: "t2", title: "Mobile nav", state: "doing" }] },
  ]}
  onTaskChange={(member, task, state) => api.setTaskState(task.id, state)}
  onAddTask={(member, title) => api.addTask(member.id, title)}
  onSelect={(member) => track("pick", member.id)}
/>
```

## What the user gets

One white card. The `#f5f5f7` / black page around it is **only the demo backdrop**; `backdrop={false}` = just the card. It renders inside a **shadow root**, so the app's CSS (Tailwind, resets) can't change it and its CSS can't leak out.

- **When to use it:** a team dashboard, a sprint review page, a manager's weekly view, a project tool's "team" tab.
- **Look:** Inter, white card radius 24 with a 1px hairline (`#2c2c2e` dark), no shadows. Title 26px weight 400. One blue (`#0071e3`, dark `#2997ff`) for the picked person's line, ticks and "Add task". Red only for "Behind".
- **Summary line:** "Sprint 14 · **52% done** · 3 behind · 4 days left". It updates as tasks change.
- **Graph:** each person is one line of % of their tasks closed, day by day. The picked line is blue with a soft fill; the others stay faint. Dashed "Plan" line from 0 to 100%, dotted "Today" line. Each line ends in that person's **picture and %** (picked one bigger with a blue ring); labels never overlap. Hover a line to light it up, click it (or its picture) to pick that person. Hover the chart for "Day 5 · 3 of 13 done".
- **Team list:** picture, name, role, % and On track / Ahead / Behind. Click a person to open their tasks, click again to close.
- **Tasks:** click a task to move it to do → in progress (half blue box) → done (blue tick, struck through) → to do. The line, % and summary move at once. "+ Add task" opens a field; Enter or Add saves, Esc cancels.
- **Narrow (card under 860px):** the list moves under the graph and the card scrolls, no scrollbar shown.
- **Demo tour:** picks each person in turn. Stops when someone touches it, starts again after `autoplayIdle`, never calls your callbacks. Reduced motion: no tour, no motion.

## Props

| Prop | Default | What it does |
|---|---|---|
| `members` | 6 demo | `{ id, name, role?, avatar?, daily?, tasks: { id?, title, state }[] }[]`; state = `todo` \| `doing` \| `done` |
| `avatar` | none | A picture URL, or `{ url, fx, fy, w, r }` to crop a larger picture to the face |
| `sprint` | `{ name: "Sprint 14", days: 14, today: 10 }` | Name, length and today's day |
| `selected` | 3rd member | Member id picked at the start |
| `onSelect`, `onTaskChange`, `onAddTask`, `onThemeChange` | none | One per action; fire only when a person clicks |
| `text` | English | Every word on screen; `{sprint}`, `{pct}`, `{n}`, `{d}`, `{t}`, `{name}` are filled in |
| `theme` | `"light"` | `"light"` \| `"dark"` |
| `themeSwitch` | `true` | The small Dark / Light button |
| `colors` | none | `{ light?, dark? }` with `page, card, ink, muted, line, fill, accent, behind, ahead` |
| `height` | `720` | Card height with `backdrop={false}` |
| `autoplay` | on with backdrop | The demo tour |
| `autoplayIdle` | `6000` | ms after a touch before the tour comes back |
| `backdrop` | `true` | The grey demo page. **Pass `false` in your app.** |
| `fontFamily`, `loadFont` | Inter, `true` | Inter 400/500 loads once from Google Fonts unless you pass your own family |

## The complete file: `TeamProgress.tsx`

```tsx
"use client"
// Cue: Team Sprint Progress Graph, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * TeamProgress: a sprint progress graph for a team (React 18/19 + TypeScript, no dependencies).
 *
 * Each person is one line: how much of their tasks they have closed, day by day through the sprint. The picked person is
 * blue with a soft fill, everyone else stays faint, a dashed "Plan" line shows where they should be, and each line ends in
 * that person's picture and %. The team list on the right opens the picked person's tasks: tick a task (to do, then in
 * progress, then done) and their line, % and the summary move. "+ Add task" adds one. Hover the chart for "Day 6 · 3 of 12".
 *
 * ┌─ FOR THE AI ADDING THIS TO A PROJECT ──────────────────────────────────────────────────────────────┐
 * │ The PEOPLE, TASKS AND PICTURES ARE DEMO DATA. The pictures are Pinterest illustration links.         │
 * │   0. ALWAYS pass `backdrop={false}` in the user's app: it removes the grey demo page and the demo     │
 * │      tour; the card then fills its parent (width 100%, `height` px).                                  │
 * │   1. Pass the real `members` (name, role, avatar URL, tasks) and the real `sprint` (days, today).     │
 * │   2. Save changes in `onTaskChange` and `onAddTask`; they fire only when a person clicks.             │
 * │   3. Ask the user for their own avatar images; never ship the demo links.                             │
 * └────────────────────────────────────────────────────────────────────────────────────────────────────┘
 *
 * What the user gets: the white card. The #f5f5f7 page around it is ONLY the demo backdrop (`backdrop`, on by default):
 *   <TeamProgress backdrop={false} height={720} members={team} sprint={{ name: "Sprint 14", days: 14, today: 10 }} />
 *
 * It renders inside a shadow root, so the page's CSS (Tailwind, resets) can't change it and its CSS can't leak out.
 * Demo tour (autoplay, on with the backdrop): picks each person in turn. Stops when someone touches it, starts again after
 * `autoplayIdle` ms, never calls your callbacks.
 */
import React, { useEffect, useRef } from "react"

export type TaskState = "todo" | "doing" | "done"
export type Task = { id?: string; title: string; state: TaskState }
/** A picture URL, or a crop of a larger picture: fx/fy = the point to centre (0-1), w = how much of the width the circle shows, r = height / width of the picture. */
export type Avatar = string | { url: string; fx?: number; fy?: number; w?: number; r?: number }
export type Member = {
  id: string; name: string; role?: string; avatar?: Avatar; tasks: Task[]
  /** Tasks closed on each day so far (length = sprint.today). Missing: spread evenly over the days so far. */
  daily?: number[]
}
export type Sprint = { name: string; days: number; today: number }
type Tone = { page: string; card: string; ink: string; muted: string; line: string; fill: string; accent: string; behind: string; ahead: string }

export type TeamProgressProps = {
  members?: Member[]
  sprint?: Sprint
  /** Member id picked at the start. */
  selected?: string
  onSelect?: (m: Member) => void
  /** A task moved to a new state (to do → in progress → done → to do). */
  onTaskChange?: (m: Member, task: Task, state: TaskState) => void
  onAddTask?: (m: Member, title: string) => void
  onThemeChange?: (theme: "light" | "dark") => void
  text?: Partial<typeof TEXT>
  theme?: "light" | "dark"
  /** The small Dark / Light text button at the top right. */
  themeSwitch?: boolean
  colors?: { light?: Partial<Tone>; dark?: Partial<Tone> }
  /** Height of the card with `backdrop={false}`. */
  height?: number
  /** Default: on in the demo, off with `backdrop={false}`. */
  autoplay?: boolean
  autoplayIdle?: number
  /** The grey demo page around the card. Pass false in your app. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

export const TEXT = {
  title: "Team progress",
  summary: "{sprint} · <b>{pct}% done</b> · {behind}{left} days left",
  behind: "<em>{n} behind</em> · ",
  ahead: "Ahead", on: "On track", late: "Behind",
  plan: "Plan", today: "Today", day: "Day {n}",
  tip: "Day {d} · <b>{n} of {t}</b> done",
  addTask: "Add task", add: "Add", taskName: "Task name", newTask: "New task for {name}",
  dark: "Dark", light: "Light",
}

const T_ = (s: string) => s.split("|").map((x, i) => ({ id: "t" + i, title: x.replace(/^[+~]/, ""), state: (x[0] === "+" ? "done" : x[0] === "~" ? "doing" : "todo") as TaskState }))
export const DEMO_MEMBERS: Member[] = [
  { id: "ira", name: "Ira Menon", role: "Design", avatar: { url: "https://i.pinimg.com/1200x/26/67/67/2667678a2b041ee166092d2c1dd68f74.jpg", fx: .47, fy: .33, w: .34 }, daily: [0, 1, 1, 0, 1, 1, 0, 1, 1, 0], tasks: T_("+Sprint board icons|+Empty states|+Onboarding flow|+Settings layout|+Billing page|+Dark mode pass|~Invite dialog|~Mobile nav|Toast styles|Error pages") },
  { id: "tomas", name: "Tomas Reyes", role: "Frontend", avatar: { url: "https://i.pinimg.com/1200x/cd/e8/c3/cde8c3cf8bb2ea80438defb45ef7cca0.jpg", fx: .49, fy: .22, w: .2 }, daily: [1, 1, 0, 1, 1, 1, 1, 0, 1, 1], tasks: T_("+Route guards|+Table sorting|+Search box|+Date picker|+File upload|+Form errors|+Keyboard nav|+Charts|~Offline banner|Print view|Lazy images") },
  { id: "nadia", name: "Nadia Okafor", role: "Backend", avatar: { url: "https://i.pinimg.com/1200x/6b/ba/b7/6bbab70458840c99cfdeca8c901bed0f.jpg", fx: .47, fy: .23, w: .2 }, daily: [0, 1, 1, 1, 0, 0, 0, 0, 0, 0], tasks: T_("+Auth tokens|+Rate limits|+Webhooks|~Search index|~Export to CSV|Audit log|Billing sync|Email queue|Backups|Health checks|Retry jobs|Cache layer") },
  { id: "leo", name: "Leo Brandt", role: "QA", avatar: { url: "https://i.pinimg.com/1200x/ee/b3/2c/eeb32c6c03fc580b89c460053b61e37d.jpg", fx: .49, fy: .31, w: .22, r: 1.25 }, daily: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0], tasks: T_("+Login tests|+Checkout tests|+Upload tests|+Mobile smoke|+Search tests|+Invite tests|+Release notes|~Billing tests|Load test") },
  { id: "mei", name: "Mei Tanaka", role: "Product", avatar: { url: "https://i.pinimg.com/1200x/0e/ce/ea/0eceeac9ddb06c68c0e5b7648469aefd.jpg", fx: .5, fy: .2, w: .22, r: 1.25 }, daily: [0, 0, 1, 0, 1, 0, 0, 1, 0, 0], tasks: T_("+Roadmap review|+Pricing copy|+Beta feedback|~Launch checklist|Help articles|Changelog|Survey") },
  { id: "arjun", name: "Arjun Pillai", role: "Data", avatar: { url: "https://i.pinimg.com/736x/3e/20/bb/3e20bbcebfa2cf26fc9863cc566fd525.jpg", fx: .5, fy: .47, w: .5 }, daily: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0], tasks: T_("+Event tracking|+Funnel report|~Retention chart|~Weekly digest|Cohort table|Churn model|Data dictionary|Dashboard access") },
]
export const DEMO_SPRINT: Sprint = { name: "Sprint 14", days: 14, today: 10 }

const CSS_TEXT = `
.tpg{--page:var(--cpage,#f5f5f7);--card:var(--ccard,#fff);--ink:var(--cink,#1d1d1f);--mid:var(--cmid,#6e6e73);--soft:#86868b;--sf:var(--cfill,#f5f5f7);--line:var(--cline,#e8e8ed);--grid:#efeff3;--acc:var(--caccent,#0071e3);--bad:var(--cbehind,#d70015);--good:var(--cahead,#1d7a46);color:var(--ink);font:400 14px/1.45 var(--ff);-webkit-font-smoothing:antialiased;text-align:left;container:tpg/inline-size}
.tpg.dark{--page:var(--cpage-d,#000);--card:var(--ccard-d,#0b0b0c);--ink:var(--cink-d,#f5f5f7);--mid:var(--cmid-d,#98989d);--soft:#86868b;--sf:var(--cfill-d,#1c1c1e);--line:var(--cline-d,#2c2c2e);--grid:#1a1a1c;--acc:var(--caccent-d,#2997ff);--bad:var(--cbehind-d,#ff6961);--good:var(--cahead-d,#4cc27e)}
.tpg *{box-sizing:border-box;margin:0;padding:0}
.tpg button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-align:inherit}.tpg.swap,.tpg.swap *{transition:none!important}
.tpg.demo{background:var(--page);min-height:100dvh;display:grid;place-items:center;padding:24px}
.app{width:100%;height:var(--h);background:var(--card);border-radius:24px;box-shadow:inset 0 0 0 1px var(--line);display:grid;grid-template-columns:1fr 300px;overflow:hidden}
.demo .app{width:min(1120px,100%);height:min(720px,calc(100dvh - 48px))}
.main{display:flex;flex-direction:column;padding:36px 36px 28px;min-width:0}
.top{display:flex;align-items:flex-start;gap:16px}.top h1{font-size:26px;font-weight:400;letter-spacing:-.025em;line-height:1.05}
.sum{margin-top:8px;font-size:15px;color:var(--mid);letter-spacing:-.016em}.sum b{font-weight:500;color:var(--ink)}.sum em{font-style:normal;color:var(--bad)}
.thb{margin-left:auto;height:32px;padding:0 14px;border-radius:99px;font-size:14px;color:var(--mid);transition:background .2s,color .1s}
@media(hover:hover){.thb:hover{background:var(--sf);color:var(--ink)}}
.chart{position:relative;flex:1;min-height:0;margin-top:22px}
svg.g{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ax{font-size:12px;fill:var(--soft);font-variant-numeric:tabular-nums}.gl{stroke:var(--grid);stroke-width:1}
.ideal{stroke:var(--soft);stroke-width:1.5;stroke-dasharray:4 5;fill:none;opacity:.45}
.ln{fill:none;stroke:var(--line);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;transition:stroke .25s;cursor:pointer}
.ln.on{stroke:var(--acc);stroke-width:2.5}.ln.hit{stroke:transparent;stroke-width:16}.ln.hov{stroke:var(--mid);stroke-width:2}
.area{fill:url(#tpg-ga)}
.today{stroke:var(--ink);stroke-width:1;stroke-dasharray:2 4;opacity:.5}.tl{font-size:12px;fill:var(--ink);font-weight:500}
.endo text{font-size:12px;fill:var(--soft);transition:fill .15s;font-variant-numeric:tabular-nums}.endo.sel text{font-size:15px;font-weight:500;fill:var(--ink)}.endo.hov text{fill:var(--ink)}
.endo .av{opacity:.75;transition:opacity .15s}.endo.sel .av,.endo.hov .av{opacity:1}.endo.sel .av{box-shadow:0 0 0 2px var(--acc)}
.cross{stroke:var(--soft);stroke-width:1;opacity:0}.dot{fill:var(--card);stroke:var(--acc);stroke-width:2;opacity:0}
.tip{position:absolute;pointer-events:none;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);border-radius:12px;padding:8px 12px;font-size:13px;color:var(--mid);white-space:nowrap;opacity:0;transform:translate(-50%,-120%);transition:opacity .15s}.tip b{color:var(--ink);font-weight:500}
.side{border-left:1px solid var(--line);display:flex;flex-direction:column;padding:32px 14px 20px;min-width:0;overflow-y:auto;scrollbar-width:none}.side::-webkit-scrollbar{display:none}
.mem{display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;border-radius:14px;transition:background .2s,transform .2s}
@media(hover:hover){.mem:hover{background:var(--sf)}}.mem[aria-pressed=true]{background:var(--sf)}.mem:active{transform:scale(.985)}
.mem:focus-visible,.thb:focus-visible,.tk:focus-visible,.addt:focus-visible{outline:none;box-shadow:0 0 0 4px rgba(0,125,250,.6)}
.av{display:block;flex:none!important;border-radius:50%;box-shadow:0 0 0 1px var(--line);background-color:#fff;background-repeat:no-repeat}
.mem>span:not(.av){min-width:0;flex:1}.mem b{display:block;font-size:14px;font-weight:500;letter-spacing:-.016em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mem em{display:block;font-style:normal;font-size:12px;color:var(--mid)}
.mem i{font-style:normal;text-align:right;font-size:14px;font-variant-numeric:tabular-nums}.mem i small{display:block;font-size:12px;color:var(--mid)}.mem i small.behind{color:var(--bad)}.mem i small.ahead{color:var(--good)}
.mem[aria-pressed=true] b{color:var(--acc)}
.tks{display:grid;grid-template-rows:0fr;transition:grid-template-rows .36s cubic-bezier(.4,0,.6,1)}.tks.on{grid-template-rows:1fr}.tks>div{overflow:hidden;padding-left:58px}.tks.on>div{padding-bottom:8px}
.tk{display:flex;align-items:center;gap:10px;width:100%;height:30px;padding:0 10px;border-radius:10px;font-size:13px;letter-spacing:-.01em;transition:background .2s}
@media(hover:hover){.tk:hover,.addt:hover{background:var(--sf)}}
.tk i{flex:none;width:16px;height:16px;border-radius:5px;box-shadow:inset 0 0 0 1.5px var(--soft);display:grid;place-items:center;transition:background .2s,box-shadow .2s}
.tk i svg{width:11px;height:11px;stroke:#fff;stroke-width:2.2;fill:none;stroke-dasharray:14;stroke-dashoffset:14;transition:stroke-dashoffset .3s}
.tk.done i{background:var(--acc);box-shadow:none}.tk.done i svg{stroke-dashoffset:0}.tk.done span{color:var(--mid);text-decoration:line-through;text-decoration-color:var(--soft)}
.tk.doing i{box-shadow:inset 0 0 0 1.5px var(--acc);background:linear-gradient(90deg,var(--acc) 50%,transparent 50%)}.tk.doing span{color:var(--acc)}
.tk span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.addt{display:flex;align-items:center;gap:10px;height:30px;padding:0 10px;border-radius:10px;font-size:13px;color:var(--acc);width:100%;transition:background .2s}
.addt i{font-style:normal;width:16px;height:16px;display:grid;place-items:center;font-size:15px;line-height:1}
.addf{display:flex;gap:6px;padding:4px 0 4px 4px}
.addf input{flex:1;min-width:0;height:32px;border:0;border-radius:10px;background:var(--sf);padding:0 10px;font:inherit;font-size:13px;color:var(--ink);outline:none}
.addf input::placeholder{color:var(--soft)}.addf input:focus{box-shadow:0 0 0 4px rgba(0,125,250,.6)}
.addf button{height:32px;padding:0 12px;border-radius:99px;background:var(--acc);color:#fff;font-size:13px;font-weight:500}.addf button:active{transform:scale(.97)}
@media(max-width:640px){.tpg.demo{padding:0;display:block}.demo .app{width:100%;height:100dvh;border-radius:0;box-shadow:none}}
@container tpg (max-width:860px){.app{grid-template-columns:1fr;grid-template-rows:auto auto;overflow-y:auto;scrollbar-width:none}.app::-webkit-scrollbar{display:none}.main{padding:22px 18px 10px}.chart{height:300px;flex:none}.side{border-left:0;border-top:1px solid var(--line);padding:16px 8px;overflow:visible}}
@media(prefers-reduced-motion:reduce){.tpg *{transition:none!important}}
`

const esc = (s?: any) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string))
const fmt = (s: string, o: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k) => String(o[k] ?? ""))
const CK = '<svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.4 2.4 4.6-5"/></svg>'
function avatar(a: Avatar | undefined, size: number) {
  const st = `width:${size}px;height:${size}px`
  if (!a) return `<span class="av" style="${st}"></span>`
  if (typeof a === "string") return `<span class="av" style="${st};background-image:url('${esc(a)}');background-size:cover;background-position:center"></span>`
  const w = a.w ?? 1, r = a.r ?? 1, sc = 1 / w, fx = a.fx ?? .5, fy = a.fy ?? .5
  const px = sc === 1 ? 50 : (fx * sc - .5) / (sc - 1) * 100, py = sc * r === 1 ? 50 : (fy * sc * r - .5) / (sc * r - 1) * 100
  return `<span class="av" style="${st};background-image:url('${esc(a.url)}');background-size:${sc * 100}% auto;background-position:${px.toFixed(1)}% ${py.toFixed(1)}%"></span>`
}

function mount(sr: ShadowRoot, o?: any, T?: any, P?: any) {
  const S = o.sprint, timers: any = []
  const M = o.members.map((m?: any) => ({ ...m, tasks: m.tasks.map((t?: any) => ({ ...t })) }))
  const doneOf = (m?: any) => m.tasks.filter((t?: any) => t.state === "done").length
  // history: tasks closed each day; the last day absorbs the difference so the line always ends at today's real count
  M.forEach((m?: any) => {
    let d = m.daily && m.daily.length ? m.daily.slice(0, S.today) : []
    while (d.length < S.today) d.push(0)
    if (!(m.daily && m.daily.length)) { const n = doneOf(m); d = d.map((_?: any, i?: any) => Math.floor((n * (i + 1)) / S.today) - Math.floor((n * i) / S.today)) }
    const diff = doneOf(m) - d.reduce((a?: any, x?: any) => a + x, 0); d[S.today - 1] = Math.max(0, d[S.today - 1] + diff); m._d = d
  })
  const calc = (m?: any) => { let c = 0; m.cum = [0, ...m._d.map((x?: any) => (c += x))]; m.tot = Math.max(1, m.tasks.length); m.p = Math.min(1, c / m.tot) }
  M.forEach(calc)
  const stOf = (m?: any) => { const e = S.today / S.days; return m.p >= e + 0.08 ? "ahead" : m.p < e - 0.12 ? "behind" : "on" }
  const lab = { ahead: T.ahead, behind: T.late, on: T.on }
  let sel = Math.max(0, M.findIndex((m?: any) => m.id === o.selected)), open = true, adding = -1, mine = 0, dead = false
  const cb = (name?: any, ...a: any[]) => { if (!o.live) return; try { return P.current[name]?.(...a) } catch (e) { console.error(e) } }
  sr.innerHTML = `<style>${CSS_TEXT}</style><div class="tpg${o.dark ? " dark" : ""}${o.backdrop ? " demo" : ""}"><main class="app">
 <section class="main"><div class="top"><div><h1>${esc(T.title)}</h1><p class="sum" data-k="sum"></p></div>${o.themeSwitch ? `<button class="thb" data-k="th">${esc(o.dark ? T.light : T.dark)}</button>` : ""}</div>
  <div class="chart" data-k="chart"><svg class="g" data-k="g"></svg><div class="tip" data-k="tip"></div></div></section>
 <aside class="side"><div data-k="mems"></div></aside></main></div>`
  const q = (k?: any) => sr.querySelector(`[data-k="${k}"]`) as any, root = sr.querySelector(".tpg") as HTMLElement
  const g = q("g"), chart = q("chart"), tip = q("tip"), memsEl = q("mems")
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches
  function sum() {
    const d = M.reduce((a?: any, m?: any) => a + m.cum[S.today], 0), t = M.reduce((a?: any, m?: any) => a + m.tot, 0), b = M.filter((m?: any) => stOf(m) === "behind").length
    q("sum").innerHTML = fmt(T.summary, { sprint: esc(S.name), pct: Math.round((d / t) * 100), behind: b ? fmt(T.behind, { n: b }) : "", left: S.days - S.today })
  }
  let geo: any = null
  function draw() {
    const W = chart.clientWidth, H = chart.clientHeight; if (!W || !H) return
    const L = 34, R = 64, Tp = 14, B = 26, iw = W - L - R, ih = H - Tp - B, x = (d?: any) => L + (d / S.days) * iw, y = (p?: any) => Tp + (1 - p) * ih
    let s = `<defs><linearGradient id="tpg-ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".16"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>`
    for (const p of [0, 0.5, 1]) s += `<line class="gl" x1="${L}" x2="${L + iw}" y1="${y(p)}" y2="${y(p)}"/><text class="ax" x="${L - 10}" y="${y(p) + 4}" text-anchor="end">${p * 100}%</text>`
    for (const d of [1, Math.round(S.days / 2), S.days]) if (Math.abs(d - S.today) > S.days * 0.08) s += `<text class="ax" x="${x(d)}" y="${H - 6}" text-anchor="middle">${esc(fmt(T.day, { n: d }))}</text>`
    s += `<line class="ideal" x1="${x(0)}" y1="${y(0)}" x2="${x(S.days)}" y2="${y(1)}"/><text class="ax" x="${x(S.days)}" y="${y(1) - 8}" text-anchor="end">${esc(T.plan)}</text>`
    s += `<line class="today" x1="${x(S.today)}" x2="${x(S.today)}" y1="${Tp}" y2="${Tp + ih}"/><text class="tl" x="${x(S.today)}" y="${H - 6}" text-anchor="middle">${esc(T.today)}</text>`
    const path = (m?: any) => {
      const Pt = m.cum.map((c?: any, i?: any) => [x(i), y(Math.min(1, c / m.tot))]), n = Pt.length; let d = `M${Pt[0][0]} ${Pt[0][1]}`
      const sl = Pt.map((p?: any, i?: any) => { const a = Pt[Math.max(0, i - 1)], b = Pt[Math.min(n - 1, i + 1)]; let k = (b[1] - a[1]) / (b[0] - a[0] || 1); const l = i > 0 ? p[1] - Pt[i - 1][1] : 0, r = i < n - 1 ? Pt[i + 1][1] - p[1] : 0; if (l * r <= 0 && i > 0 && i < n - 1) k = 0; return k })
      for (let i = 1; i < n; i++) { const a = Pt[i - 1], b = Pt[i], h = (b[0] - a[0]) / 3; d += ` C${a[0] + h} ${a[1] + sl[i - 1] * h} ${b[0] - h} ${b[1] - sl[i] * h} ${b[0]} ${b[1]}` }
      return d
    }
    const order = M.map((_?: any, i?: any) => i).sort((a?: any, b?: any) => Number(a === sel) - Number(b === sel))
    for (const i of order) { const p = path(M[i]); if (i === sel) s += `<path class="area" d="${p} L${x(S.today)} ${y(0)} L${x(0)} ${y(0)}Z"/>`; s += `<path class="ln${i === sel ? " on" : ""}" data-l="${i}" d="${p}"/><path class="ln hit" data-i="${i}" d="${p}"/>` }
    const ex = x(S.today), labs = M.map((m?: any, i?: any) => ({ i, y: y(m.p) })).sort((a?: any, b?: any) => a.y - b.y)
    for (let k = 1; k < labs.length; k++) { const a = labs[k - 1], b = labs[k], need = a.i === sel || b.i === sel ? 32 : 26; if (b.y - a.y < need) b.y = a.y + need }
    for (const Lb of labs) {
      const m = M[Lb.i], on = Lb.i === sel, sz = on ? 28 : 22
      if (on) s += `<circle cx="${ex}" cy="${y(m.p)}" r="5" fill="var(--acc)" stroke="var(--card)" stroke-width="2.5"/>`
      s += `<g class="endo${on ? " sel" : ""}" data-l="${Lb.i}" data-i="${Lb.i}" style="cursor:pointer"><foreignObject x="${ex + 9}" y="${Lb.y - sz / 2 - 3}" width="${sz + 6}" height="${sz + 6}"><div xmlns="http://www.w3.org/1999/xhtml" style="padding:3px">${avatar(m.avatar, sz)}</div></foreignObject><text x="${ex + 22 + sz}" y="${Lb.y + (on ? 5 : 4)}">${Math.round(m.p * 100)}%</text></g>`
    }
    s += `<line class="cross" data-k="cr" y1="${Tp}" y2="${Tp + ih}"/><circle class="dot" data-k="dt" r="4.5"/>`
    g.innerHTML = s; geo = { x, y, L, iw }
  }
  function mems() {
    memsEl.innerHTML = M.map((m?: any, i?: any) => {
      const st = stOf(m), on = i === sel && open
      return `<button class="mem" data-i="${i}" aria-pressed="${i === sel}" aria-expanded="${on}">${avatar(m.avatar, 34)}<span><b>${esc(m.name)}</b><em>${esc(m.role || "")}</em></span><i>${Math.round(m.p * 100)}%<small class="${st}">${esc(lab[st])}</small></i></button>
<div class="tks${on ? " on" : ""}"><div>${m.tasks.map((t?: any, j?: any) => `<button class="tk ${t.state}" data-i="${i}" data-j="${j}" ${on ? "" : 'tabindex="-1"'}><i>${CK}</i><span>${esc(t.title)}</span></button>`).join("")}${adding === i ? `<form class="addf" data-i="${i}"><input data-k="newt" placeholder="${esc(T.taskName)}" aria-label="${esc(fmt(T.newTask, { name: m.name }))}" maxlength="80" autocomplete="off"><button type="submit">${esc(T.add)}</button></form>` : `<button class="addt" data-i="${i}" ${on ? "" : 'tabindex="-1"'}><i>+</i>${esc(T.addTask)}</button>`}</div></div>`
    }).join("")
    q("newt")?.focus({ preventScroll: true })
  }
  const all = () => { draw(); mems(); sum() }
  function pick(i?: any, user?: any) { adding = -1; open = user && i === sel ? !open : true; const ch = i !== sel; sel = i; draw(); mems(); if (user && ch) cb("onSelect", o.members[i]) }
  function cycle(i?: any, j?: any) {
    const m = M[i], t = m.tasks[j], was = t.state === "done"
    t.state = t.state === "todo" ? "doing" : t.state === "doing" ? "done" : "todo"
    const now = t.state === "done"; if (was !== now) { m._d[S.today - 1] = Math.max(0, m._d[S.today - 1] + (now ? 1 : -1)); calc(m) }
    all(); cb("onTaskChange", o.members[i], { ...t }, t.state)
  }
  memsEl.addEventListener("submit", (e?: any) => {
    e.preventDefault(); mine = Date.now(); const f = e.target, i = +f.dataset.i, v = f.querySelector("input").value.trim(); if (!v) return
    const m = M[i]; m.tasks.push({ id: "n" + Date.now(), title: v, state: "todo" }); calc(m); adding = -1; all(); cb("onAddTask", o.members[i], v)
  })
  memsEl.addEventListener("keydown", (e?: any) => { if (e.key === "Escape" && adding > -1) { adding = -1; mems() } })
  memsEl.addEventListener("click", (e?: any) => {
    mine = Date.now(); const t = e.target as Element
    if (t.closest(".addf")) return
    const ad: any = t.closest(".addt") as HTMLElement; if (ad) { adding = +ad.dataset.i; return mems() }
    const tk: any = t.closest(".tk") as HTMLElement; if (tk) return cycle(+tk.dataset.i, +tk.dataset.j)
    const b: any = t.closest(".mem") as HTMLElement; if (b) pick(+b.dataset.i, true)
  })
  g.addEventListener("pointerover", (e?: any) => { const t: any = (e.target as Element).closest("[data-i]") as HTMLElement; g.querySelectorAll(".hov").forEach((x?: any) => x.classList.remove("hov")); if (t && +t.dataset.i !== sel) g.querySelectorAll(`[data-l="${t.dataset.i}"]`).forEach((x?: any) => x.classList.add("hov")) })
  g.addEventListener("click", (e?: any) => { const t: any = (e.target as Element).closest("[data-i]") as HTMLElement; if (t) { mine = Date.now(); pick(+t.dataset.i, true) } })
  chart.addEventListener("pointermove", (e?: any) => {
    if (!geo) return; const r = chart.getBoundingClientRect(), d = Math.round(((e.clientX - r.left - geo.L) / geo.iw) * S.days), cr = q("cr"), dt = q("dt")
    if (d < 0 || d > S.today) { cr.style.opacity = dt.style.opacity = tip.style.opacity = 0; return }
    const m = M[sel], X = geo.x(d), Y = geo.y(Math.min(1, m.cum[d] / m.tot))
    cr.setAttribute("x1", X); cr.setAttribute("x2", X); cr.style.opacity = 0.5; dt.setAttribute("cx", X); dt.setAttribute("cy", Y); dt.style.opacity = 1
    tip.innerHTML = fmt(T.tip, { d, n: m.cum[d], t: m.tot }); tip.style.left = X + "px"; tip.style.top = Y + "px"; tip.style.opacity = 1
  })
  chart.addEventListener("pointerleave", () => { q("cr") && (q("cr").style.opacity = 0); q("dt") && (q("dt").style.opacity = 0); tip.style.opacity = 0 })
  function setTheme(d?: any, quiet?: any) { root.classList.add("swap"); root.classList.toggle("dark", d); const th = q("th"); if (th) th.textContent = d ? T.light : T.dark; requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("swap"))); if (!quiet) cb("onThemeChange", d ? "dark" : "light") }
  q("th")?.addEventListener("click", () => { mine = Date.now(); setTheme(!root.classList.contains("dark")) })
  const ro = new ResizeObserver(() => draw()); ro.observe(chart)
  all()
  const wait = (ms?: any) => new Promise((r) => { const t = setTimeout(r, ms); timers.push(t) })
  if (o.autoplay && !calm) (async () => { let k = sel; for (;;) { await wait(2600); if (dead) return; if (Date.now() - mine > o.idle) { k = (k + 1) % M.length; pick(k, false) } } })()
  return { setTheme, touch: () => { mine = Date.now() }, stop: () => { dead = true; timers.forEach(clearTimeout); ro.disconnect() } }
}

const VARS: [keyof Tone, string][] = [["page", "--cpage"], ["card", "--ccard"], ["ink", "--cink"], ["muted", "--cmid"], ["line", "--cline"], ["fill", "--cfill"], ["accent", "--caccent"], ["behind", "--cbehind"], ["ahead", "--cahead"]]

export default function TeamProgress(props: TeamProgressProps) {
  const {
    members = DEMO_MEMBERS, sprint = DEMO_SPRINT, selected, text, theme = "light", themeSwitch = true, colors, height = 720,
    autoplay, autoplayIdle = 6000, backdrop = true, fontFamily, loadFont = true, className = "", style,
  } = props
  const host = useRef<HTMLDivElement>(null), P = useRef(props), api = useRef<any>(null)
  P.current = props
  useEffect(() => {
    if (!loadFont || fontFamily || document.querySelector("link[data-cue-inter],link#cue-inter-45")) return
    const l = document.createElement("link"); l.id = "cue-inter-45"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; document.head.appendChild(l)
  }, [loadFont, fontFamily])
  const data = JSON.stringify({ members, sprint, selected, text, themeSwitch, backdrop, autoplay, autoplayIdle })
  useEffect(() => {
    const h = host.current; if (!h) return
    const sr = h.shadowRoot || h.attachShadow({ mode: "open" }), T = { ...TEXT, ...text }
    const a = mount(sr, { members, sprint, selected: selected ?? members[Math.min(2, members.length - 1)]?.id, themeSwitch, backdrop, dark: theme === "dark", autoplay: autoplay ?? backdrop, idle: autoplayIdle, live: true }, T, P)
    api.current = a
    return () => { a.stop(); api.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])
  useEffect(() => { api.current?.setTheme(theme === "dark", true) }, [theme])
  const tone = colors?.light ?? {}, toneD = colors?.dark ?? {}
  const vars = Object.fromEntries(VARS.filter(([k]) => tone[k]).map(([k, v]) => [v, tone[k]]))
  const varsD = Object.fromEntries(VARS.filter(([k]) => toneD[k]).map(([k, v]) => [v + "-d", toneD[k]]))
  return <div ref={host} className={className} onPointerDownCapture={() => api.current?.touch()} onKeyDownCapture={() => api.current?.touch()}
    style={{ display: "block", width: "100%", "--ff": fontFamily ?? 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif', "--h": `${height}px`, ...vars, ...varsD, ...style } as React.CSSProperties} />
}
```
