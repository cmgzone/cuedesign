# Prompt: "AgentFleet", a branch tree for a team of AI agents: real model logos, live spend, approvals, drag to arrange, light and dark

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `AgentFleet.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. No dependencies. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

## Read this first: the run is a simulation

The six providers (Claude, ChatGPT, Gemini, Grok, Mistral, Llama) use their **real logos**, but the prices and every spend number are **example data**, and pressing "Run fleet" plays a **demo run** (`simulate`, on by default). Never present it as a real fleet until the user's app drives it.

**For the agent, do this in order:**

1. Add the file and show it once as it is, so the user can see it works.
2. Tell the user in plain words: "The run is a simulation and the prices are examples." Ask which agents they run, on which models, with which real prices and budget.
3. **In the user's app, always pass `backdrop={false}`.** It removes the white demo page and the demo tour; the card then fills its parent (width 100%, `height` px). Never ship it without this prop.
4. For a real fleet pass `simulate={false}` and drive it from the app:

```tsx
<AgentFleet
  backdrop={false}
  height={640}
  budget={50}                 // whole fleet, dollars
  leadBudget={4}              // kept for the lead agent
  goal="Launch week" goalNote="Goal · due Friday"
  agents={agents}             // [{ id, name, role, prov: "claude", model: 1, limit: 2, ask: { email: 1 }, custom: ["Messaging a customer"],
                              //    st: "idle" | "work" | "ask" | "done", spent, t (seconds), why ("Email the post to 3 people?") }]
  simulate={false}            // Run / Stop / Approve only report; send states back in `agents`
  onRun={(list) => startFleet(list)}
  onStop={(list) => stopFleet()}
  onApprove={(agent, ok) => answer(agent.id, ok)}   // ok = Approve, false = Skip
  onChange={(list) => save(list)}                     // name, job, provider, model, limit, rules, add, remove
  onAdd={(a) => {}} onRemove={(a) => {}}
  onDone={(list, total) => {}}                        // everything merged, total dollars spent
/>
```

Your own providers: `providers={{ claude: { n: "Claude", c: "#d97757", logo: url, models: [["Opus", 15], ["Sonnet", 3]] }, ... }}` (`[name, $ per million words out]`, 0 = free, runs locally; `mono: 1` = black logo that turns white in dark).

## What it is

- **Top bar:** goal name and "N agents · providers", total spend "$x of $budget" with a small ring split by provider colour, a Dark / Light text button, and the blue **Run fleet** button (spinner + "Stop" while it runs).
- **Canvas** (the soft grey card itself, no white frame inside): Goal → Lead → one branch per agent → Ship. Lines have rounded corners; a working branch carries a soft light that moves along it; done branches turn ink; one waiting for you turns amber with a small gate circle.
- **Agent card (290 px):** logo tile, name, model ("Claude Sonnet", never "Grok Grok mini"), a raised status chip (Idle dashed ring · Working ring with a pie that fills with the spend · Needs you ! · Done ring with a tick, soft green), the job, "$spent of $limit · time" with rolling digits that rise from below with a little blur, and a thin bar.
- **Approval:** when an agent must ask, the question and Skip / Approve open softly inside its card (0.55 s); the other cards and the lines follow it every frame; it folds shut the same way.
- **Popover (click a card):** name and job edited in place; provider and model as two dropdowns side by side (model menu shows the price); **spend limit** as a tick ruler under a fixed centre line (drag it, tap left or right for a dollar, or tap the big amount and type, capped at what the fleet has left), one quiet line under it ("About 55 runs · $9 of $20 left in the fleet"); **Ask me before** shows only the rules that are on as small tags with ×, plus "+ Add" (the other presets, or type your own and press Enter); Remove agent. It is never taller than the canvas.
- **Arrange:** drag any card or hub to move it (it stays inside the canvas), drag empty canvas to pan, "Reset layout" puts everything back. The tree shrinks to fit when there are many agents; under 640 px it becomes one column off a trunk.
- **Demo tour** (only with the backdrop): opens Writer, switches its provider and back, runs, approves. Stops on the first touch, restarts after `autoplayIdle` ms, never calls your callbacks.

## The code

```tsx
"use client"
// Cue: AgentFleet Branch Tree, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * AgentFleet: a branch tree for a team of AI agents (React 18/19 + TypeScript, no dependencies).
 *
 * Goal → Lead → one branch per agent → Ship. Each agent card shows its real model logo, job, live spend and time, and a
 * status (Idle, Working with a pie that fills with the spend, Needs you, Done). Click a card: a popover with the name and
 * job (edit in place), provider and model dropdowns, a tick-ruler spend limit (drag it or tap the amount and type),
 * "Ask me before" rules as removable tags with "+ Add" (presets or your own words), and Remove agent.
 * "+ Add agent" adds a branch (up to 6). Drag any node to move it, drag empty canvas to pan, "Reset layout" puts it back.
 * Run fleet: the lead plans, each branch works, an agent that must ask stops with Skip / Approve inside its card,
 * then everything merges into Ship. The spend ring in the top bar is split by provider colour.
 *
 * ┌─ FOR THE AI ADDING THIS TO A PROJECT ──────────────────────────────────────────────────────────────
 * │ The run is a SIMULATION by default (`simulate`, on). Prices and spend are example numbers.            │
 * │   0. ALWAYS pass `backdrop={false}` in the user's app: it removes the white demo page and the demo      │
 * │      tour; the card then fills its parent (width 100%, `height` px).                                    │
 * │   1. Pass the user's real `agents` and `providers` (with their own prices per million words out).       │
 * │   2. For a real fleet pass `simulate={false}`: Run / Stop / Approve only call onRun / onStop /          │
 * │      onApprove, and you send each agent's state back in `agents` (st, spent, t, why).                   │
 * │   3. Save edits with onChange(agents); connect onAdd, onRemove, onDone, onThemeChange as needed.        │
 * └──────────────────────────────────────────────────────────────────────────────────────────
 *
 * What the user gets: the fleet card. The white page around it is ONLY the demo backdrop (`backdrop`, on by default):
 *   <AgentFleet backdrop={false} height={640} agents={myAgents} budget={50} simulate={false} onRun={start} onApprove={approve} />
 *
 * It renders inside a shadow root, so the page's CSS (Tailwind, resets) can't change it and its CSS can't leak out.
 * Demo tour (autoplay, on with the backdrop): opens Writer, switches its provider and back, runs the fleet, approves.
 * Stops when someone touches it, starts again after `autoplayIdle` ms, never calls your callbacks.
 */
import React, { useEffect, useRef } from "react"

export type AgentStatus = "idle" | "work" | "ask" | "done"
export type Rules = { spend?: 0 | 1; email?: 0 | 1; delete?: 0 | 1; push?: 0 | 1; pay?: 0 | 1; post?: 0 | 1; [key: string]: 0 | 1 | undefined }
export type Agent = {
  id: string; name: string
  /** What it does, one line. */
  role: string
  /** A key of `providers`. */
  prov: string
  /** Index into that provider's models. */
  model: number
  /** Spend limit in dollars. */
  limit: number
  /** Which "Ask me before" rules are on. */
  ask?: Rules
  /** Your own rules, in your words. */
  custom?: string[]
  /** State (send these back when `simulate={false}`). */
  st?: AgentStatus
  spent?: number
  /** Seconds worked. */
  t?: number
  /** The question shown with Skip / Approve when st is "ask". */
  why?: string
}
export type Provider = {
  /** Name shown in the dropdown. */
  n: string
  /** Brand colour, used in the spend ring. */
  c: string
  /** Image URL of the real logo. Built in for claude, chatgpt, gemini, grok, mistral, llama. */
  logo?: string
  /** Black logo that turns white in dark mode. */
  mono?: 0 | 1
  /** [model name, $ per million words out]. 0 = free (runs locally). */
  models: [string, number][]
}
type Tone = Partial<Record<"page" | "card" | "ink" | "muted" | "soft" | "line" | "fill" | "accent" | "warn" | "red" | "sf", string>>

export type AgentFleetProps = {
  agents?: Agent[]
  providers?: Record<string, Provider>
  /** [key, label] for the "Ask me before" presets. */
  rules?: [string, string][]
  /** Whole fleet budget in dollars. */
  budget?: number
  /** Part of the budget kept for the lead agent. */
  leadBudget?: number
  goal?: string
  goalNote?: string
  /** On (default): Run plays a demo run. Off: Run / Stop / Approve only call your callbacks; states come from `agents`. */
  simulate?: boolean
  onRun?: (agents: Agent[]) => void
  onStop?: (agents: Agent[]) => void
  /** ok = Approve (true) or Skip (false). */
  onApprove?: (agent: Agent, ok: boolean) => void
  /** Any edit: name, job, provider, model, limit, rules, add, remove. */
  onChange?: (agents: Agent[]) => void
  onAdd?: (agent: Agent) => void
  onRemove?: (agent: Agent) => void
  /** Everything merged. total = dollars spent. */
  onDone?: (agents: Agent[], total: number) => void
  onThemeChange?: (theme: "light" | "dark") => void
  text?: Partial<typeof TEXT>
  theme?: "light" | "dark"
  /** The small Dark / Light text button in the top bar. */
  themeSwitch?: boolean
  colors?: { light?: Tone; dark?: Tone }
  /** Height of the card with `backdrop={false}`. */
  height?: number
  /** Default: on in the demo, off with `backdrop={false}`. */
  autoplay?: boolean
  autoplayIdle?: number
  /** The white demo page around the card. Pass false in your app. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

export const TEXT = { run: "Run fleet", stop: "Stop", reset: "Reset layout", dark: "Dark", light: "Light" }

const LOGO: any = {claude:"PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNsYXVkZTwvdGl0bGU+PHBhdGggZD0iTTQuNzA5IDE1Ljk1NWw0LjcyLTIuNjQ3LjA4LS4yMy0uMDgtLjEyOEg5LjJsLS43OS0uMDQ4LTIuNjk4LS4wNzMtMi4zMzktLjA5Ny0yLjI2Ni0uMTIyLS41NzEtLjEyMUwwIDExLjc4NGwuMDU1LS4zNTIuNDgtLjMyMS42ODYuMDYgMS41Mi4xMDMgMi4yNzguMTU4IDEuNjUyLjA5NyAyLjQ0OS4yNTVoLjM4OWwuMDU1LS4xNTctLjEzNC0uMDk4LS4xMDMtLjA5Ny0yLjM1OC0xLjU5Ni0yLjU1Mi0xLjY4OC0xLjMzNi0uOTcyLS43MjQtLjQ5MS0uMzY0LS40NjItLjE1OC0xLjAwOC42NTYtLjcyMi44ODEuMDYuMjI1LjA2MS44OTMuNjg2IDEuOTA4IDEuNDc2IDIuNDkxIDEuODMzLjM2NS4zMDQuMTQ1LS4xMDMuMDE5LS4wNzMtLjE2NC0uMjc0LTEuMzU1LTIuNDQ2LTEuNDQ2LTIuNDktLjY0NC0xLjAzMi0uMTctLjYxOWEyLjk3IDIuOTcgMCAwMS0uMTA0LS43MjlMNi4yODMuMTM0IDYuNjk2IDBsLjk5Ni4xMzQuNDIuMzY0LjYyIDEuNDE0IDEuMDAyIDIuMjI5IDEuNTU1IDMuMDMuNDU2Ljg5OC4yNDMuODMyLjA5MS4yNTVoLjE1OFY5LjAxbC4xMjgtMS43MDYuMjM3LTIuMDk1LjIzLTIuNjk1LjA4LS43Ni4zNzYtLjkxLjc0Ny0uNDkyLjU4NC4yOC40OC42ODUtLjA2Ny40NDQtLjI4NiAxLjg1MS0uNTU5IDIuOTAzLS4zNjQgMS45NDJoLjIxMmwuMjQzLS4yNDIuOTg1LTEuMzA2IDEuNjUyLTIuMDY0LjczLS44Mi44NS0uOTA0LjU0Ny0uNDMxaDEuMDMzbC43NiAxLjEyOS0uMzQgMS4xNjYtMS4wNjQgMS4zNDctLjg4MSAxLjE0Mi0xLjI2NCAxLjctLjc5IDEuMzYuMDczLjExLjE4OC0uMDIgMi44NTYtLjYwNiAxLjU0My0uMjggMS44NDEtLjMxNS44MzMuMzg4LjA5MS4zOTUtLjMyOC44MDctMS45NjkuNDg2LTIuMzA5LjQ2Mi0zLjQzOS44MTMtLjA0Mi4wMy4wNDkuMDYxIDEuNTQ5LjE0Ni42NjIuMDM2aDEuNjIybDMuMDIuMjI1Ljc5LjUyMi40NzQuNjM4LS4wNzkuNDg1LTEuMjE1LjYyLTEuNjQtLjM4OS0zLjgyOS0uOTEtMS4zMTItLjMyOWgtLjE4MnYuMTFsMS4wOTMgMS4wNjggMi4wMDYgMS44MSAyLjUwOSAyLjMzLjEyNy41NzgtLjMyMi40NTUtLjM0LS4wNDktMi4yMDUtMS42NTctLjg1MS0uNzQ3LTEuOTI2LTEuNjJoLS4xMjh2LjE3bC40NDQuNjQ5IDIuMzQ1IDMuNTIxLjEyMiAxLjA4LS4xNy4zNTMtLjYwOC4yMTMtLjY2OC0uMTIyLTEuMzc0LTEuOTI1LTEuNDE1LTIuMTY3LTEuMTQzLTEuOTQzLS4xNC4wOC0uNjc0IDcuMjU0LS4zMTYuMzctLjcyOS4yOC0uNjA3LS40NjEtLjMyMi0uNzQ3LjMyMi0xLjQ3Ni4zODktMS45MjQuMzE1LTEuNTMuMjg2LTEuOS4xNy0uNjMyLS4wMTItLjA0Mi0uMTQuMDE4LTEuNDM0IDEuOTY3LTIuMTggMi45NDUtMS43MjYgMS44NDUtLjQxNC4xNjQtLjcxNy0uMzcuMDY3LS42NjIuNDAxLS41ODkgMi4zODgtMy4wMzYgMS40NC0xLjg4Mi45My0xLjA4Ni0uMDA2LS4xNThoLS4wNTVMNC4xMzIgMTguNTZsLTEuMTMuMTQ2LS40ODctLjQ1Ni4wNjEtLjc0Ni4yMzEtLjI0MyAxLjkwOC0xLjMxMi0uMDA2LjAwNnoiIGZpbGw9IiNEOTc3NTciIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==",chatgpt:"PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgaGVpZ2h0PSIxZW0iIHN0eWxlPSJmbGV4Om5vbmU7bGluZS1oZWlnaHQ6MSIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMWVtIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5PcGVuQUk8L3RpdGxlPjxwYXRoIGQ9Ik05LjIwNSA4LjY1OHYtMi4yNmMwLS4xOS4wNzItLjMzMy4yMzgtLjQyOGw0LjU0My0yLjYxNmMuNjE5LS4zNTcgMS4zNTYtLjUyMyAyLjExNy0uNTIzIDIuODU0IDAgNC42NjIgMi4yMTIgNC42NjIgNC41NjYgMCAuMTY3IDAgLjM1Ny0uMDI0LjU0N2wtNC43MS0yLjc1OWEuNzk3Ljc5NyAwIDAwLS44NTYgMGwtNS45NyAzLjQ3M3ptMTAuNjA5IDguOFYxMi4wNmMwLS4zMzMtLjE0My0uNTctLjQyOS0uNzM3bC01Ljk3LTMuNDczIDEuOTUtMS4xMThhLjQzMy40MzMgMCAwMS40NzYgMGw0LjU0MyAyLjYxN2MxLjMwOS43NiAyLjE4OSAyLjM3OCAyLjE4OSAzLjk0OCAwIDEuODA4LTEuMDcgMy40NzMtMi43NiA0LjE2M3pNNy44MDIgMTIuNzAzbC0xLjk1LTEuMTQyYy0uMTY3LS4wOTUtLjIzOS0uMjM4LS4yMzktLjQyOFY1Ljg5OWMwLTIuNTQ1IDEuOTUtNC40NzIgNC41OTEtNC40NzIgMSAwIDEuOTI3LjMzMyAyLjcxMi45MjhMOC4yMyA1LjA2N2MtLjI4NS4xNjYtLjQyOC40MDQtLjQyOC43Mzd2Ni44OTh6TTEyIDE1LjEyOGwtMi43OTUtMS41N3YtMy4zM0wxMiA4LjY1OGwyLjc5NSAxLjU3djMuMzNMMTIgMTUuMTI4em0xLjc5NiA3LjIzYy0xIDAtMS45MjctLjMzMi0yLjcxMi0uOTI3bDQuNjg2LTIuNzEyYy4yODUtLjE2Ni40MjgtLjQwNC40MjgtLjczN3YtNi44OThsMS45NzQgMS4xNDJjLjE2Ny4wOTUuMjM4LjIzOC4yMzguNDI4djUuMjMzYzAgMi41NDUtMS45NzQgNC40NzItNC42MTQgNC40NzJ6bS01LjYzNy01LjMwM2wtNC41NDQtMi42MTdjLTEuMzA4LS43NjEtMi4xODgtMi4zNzgtMi4xODgtMy45NDhBNC40ODIgNC40ODIgMCAwMTQuMjEgNi4zMjd2NS40MjNjMCAuMzMzLjE0My41NzEuNDI4LjczOGw1Ljk0NyAzLjQ0OS0xLjk1IDEuMTE4YS40MzIuNDMyIDAgMDEtLjQ3NiAwem0tLjI2MiAzLjljLTIuNjg4IDAtNC42NjItMi4wMjEtNC42NjItNC41MTkgMC0uMTkuMDI0LS4zOC4wNDctLjU3bDQuNjg2IDIuNzFjLjI4Ni4xNjcuNTcxLjE2Ny44NTYgMGw1Ljk3LTMuNDQ4djIuMjZjMCAuMTktLjA3LjMzMy0uMjM3LjQyOGwtNC41NDMgMi42MTZjLS42MTkuMzU3LTEuMzU2LjUyMy0yLjExNy41MjN6bTUuODk5IDIuODNhNS45NDcgNS45NDcgMCAwMDUuODI3LTQuNzU2QzIyLjI4NyAxOC4zMzkgMjQgMTUuODQgMjQgMTMuMjk2YzAtMS42NjUtLjcxMy0zLjI4Mi0xLjk5OC00LjQ0OC4xMTktLjUuMTktLjk5OS4xOS0xLjQ5OCAwLTMuNDAxLTIuNzU5LTUuOTQ3LTUuOTQ2LTUuOTQ3LS42NDIgMC0xLjI2LjA5NS0xLjg4LjMxQTUuOTYyIDUuOTYyIDAgMDAxMC4yMDUgMGE1Ljk0NyA1Ljk0NyAwIDAwLTUuODI3IDQuNzU3QzEuNzEzIDUuNDQ3IDAgNy45NDUgMCAxMC40OWMwIDEuNjY2LjcxMyAzLjI4MyAxLjk5OCA0LjQ0OC0uMTE5LjUtLjE5IDEtLjE5IDEuNDk5IDAgMy40MDEgMi43NTkgNS45NDYgNS45NDYgNS45NDYuNjQyIDAgMS4yNi0uMDk1IDEuODgtLjMwOWE1Ljk2IDUuOTYgMCAwMDQuMTYyIDEuNzEzeiI+PC9wYXRoPjwvc3ZnPg==",gemini:"PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkdlbWluaTwvdGl0bGU+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9IiMzMTg2RkYiPjwvcGF0aD48cGF0aCBkPSJNMjAuNjE2IDEwLjgzNWExNC4xNDcgMTQuMTQ3IDAgMDEtNC40NS0zLjAwMSAxNC4xMTEgMTQuMTExIDAgMDEtMy42NzgtNi40NTIuNTAzLjUwMyAwIDAwLS45NzUgMCAxNC4xMzQgMTQuMTM0IDAgMDEtMy42NzkgNi40NTIgMTQuMTU1IDE0LjE1NSAwIDAxLTQuNDUgMy4wMDFjLS42NS4yOC0xLjMxOC41MDUtMi4wMDIuNjc4YS41MDIuNTAyIDAgMDAwIC45NzVjLjY4NC4xNzIgMS4zNS4zOTcgMi4wMDIuNjc3YTE0LjE0NyAxNC4xNDcgMCAwMTQuNDUgMy4wMDEgMTQuMTEyIDE0LjExMiAwIDAxMy42NzkgNi40NTMuNTAyLjUwMiAwIDAwLjk3NSAwYy4xNzItLjY4NS4zOTctMS4zNTEuNjc3LTIuMDAzYTE0LjE0NSAxNC4xNDUgMCAwMTMuMDAxLTQuNDUgMTQuMTEzIDE0LjExMyAwIDAxNi40NTMtMy42NzguNTAzLjUwMyAwIDAwMC0uOTc1IDEzLjI0NSAxMy4yNDUgMCAwMS0yLjAwMy0uNjc4eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1nZW1pbmktMi1fUl8wXykiPjwvcGF0aD48ZGVmcz48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfIiB4MT0iNyIgeDI9IjExIiB5MT0iMTUuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjMDhCOTYyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDhCOTYyIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8iIHgxPSI4IiB4Mj0iMTEuNSIgeTE9IjUuNSIgeTI9IjExIj48c3RvcCBzdG9wLWNvbG9yPSIjRjk0NTQzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRjk0NTQzIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTItX1JfMF8iIHgxPSIzLjUiIHgyPSIxNy41IiB5MT0iMTMuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjRkFCQzEyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuNDYiIHN0b3AtY29sb3I9IiNGQUJDMTIiIHN0b3Atb3BhY2l0eT0iMCI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==",grok:"PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgaGVpZ2h0PSIxZW0iIHN0eWxlPSJmbGV4Om5vbmU7bGluZS1oZWlnaHQ6MSIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMWVtIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5Hcm9rPC90aXRsZT48cGF0aCBkPSJNOS4yNyAxNS4yOWw3Ljk3OC01Ljg5N2MuMzkxLS4yOS45NS0uMTc3IDEuMTM3LjI3Mi45OCAyLjM2OS41NDIgNS4yMTUtMS40MSA3LjE2OS0xLjk1MSAxLjk1NC00LjY2NyAyLjM4Mi03LjE0OSAxLjQwNmwtMi43MTEgMS4yNTdjMy44ODkgMi42NjEgOC42MTEgMi4wMDMgMTEuNTYyLS45NTMgMi4zNDEtMi4zNDQgMy4wNjYtNS41MzkgMi4zODgtOC40MmwuMDA2LjAwN2MtLjk4My00LjIzMi4yNDItNS45MjQgMi43NS05LjM4My4wNi0uMDgyLjEyLS4xNjQuMTc5LS4yNDhsLTMuMzAxIDMuMzA1di0uMDFMOS4yNjcgMTUuMjkyTTcuNjIzIDE2LjcyM2MtMi43OTItMi42Ny0yLjMxLTYuODAxLjA3MS05LjE4NCAxLjc2MS0xLjc2MyA0LjY0Ny0yLjQ4MyA3LjE2Ni0xLjQyNWwyLjcwNS0xLjI1YTcuODA4IDcuODA4IDAgMDAtMS44MjktMUE4Ljk3NSA4Ljk3NSAwIDAwNS45ODQgNS44M2MtMi41MzMgMi41MzYtMy4zMyA2LjQzNi0xLjk2MiA5Ljc2NCAxLjAyMiAyLjQ4Ny0uNjUzIDQuMjQ2LTIuMzQgNi4wMjItLjU5OS42My0xLjE5OSAxLjI1OS0xLjY4MiAxLjkyNWw3LjYyLTYuODE1Ij48L3BhdGg+PC9zdmc+",mistral:"PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk1pc3RyYWw8L3RpdGxlPjxwYXRoIGQ9Ik0zLjQyOCAzLjRoMy40Mjl2My40MjhIMy40MjhWMy40em0xMy43MTQgMGgzLjQzdjMuNDI4aC0zLjQzVjMuNHoiIGZpbGw9ImdvbGQiPjwvcGF0aD48cGF0aCBkPSJNMy40MjggNi44MjhoNi44NTd2My40MjlIMy40MjlWNi44Mjh6bTEwLjI4NiAwaDYuODU3djMuNDI5aC02Ljg1N1Y2LjgyOHoiIGZpbGw9IiNGRkFGMDAiPjwvcGF0aD48cGF0aCBkPSJNMy40MjggMTAuMjU4aDE3LjE0NHYzLjQyOEgzLjQyOHYtMy40Mjh6IiBmaWxsPSIjRkY4MjA1Ij48L3BhdGg+PHBhdGggZD0iTTMuNDI4IDEzLjY4NmgzLjQyOXYzLjQyOEgzLjQyOHYtMy40Mjh6bTYuODU4IDBoMy40Mjl2My40MjhoLTMuNDI5di0zLjQyOHptNi44NTYgMGgzLjQzdjMuNDI4aC0zLjQzdi0zLjQyOHoiIGZpbGw9IiNGQTUwMEYiPjwvcGF0aD48cGF0aCBkPSJNMCAxNy4xMTRoMTAuMjg2djMuNDI5SDB2LTMuNDI5em0xMy43MTQgMEgyNHYzLjQyOUgxMy43MTR2LTMuNDI5eiIgZmlsbD0iI0UxMDUwMCI+PC9wYXRoPjwvc3ZnPg==",llama:"PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk1ldGE8L3RpdGxlPjxwYXRoIGQ9Ik02Ljg5NyA0aC0uMDI0bC0uMDMxIDIuNjE1aC4wMjJjMS43MTUgMCAzLjA0NiAxLjM1NyA1Ljk0IDYuMjQ2bC4xNzUuMjk3LjAxMi4wMiAxLjYyLTIuNDM4LS4wMTItLjAxOWE0OC43NjMgNDguNzYzIDAgMDAtMS4wOTgtMS43MTYgMjguMDEgMjguMDEgMCAwMC0xLjE3NS0xLjYyOUMxMC40MTMgNC45MzIgOC44MTIgNCA2Ljg5NiA0eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMC1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNNi44NzMgNEM0Ljk1IDQuMDEgMy4yNDcgNS4yNTggMi4wMiA3LjE3YTQuMzUyIDQuMzUyIDAgMDAtLjAxLjAxN2wyLjI1NCAxLjIzMS4wMTEtLjAxN2MuNzE4LTEuMDgzIDEuNjEtMS43NzQgMi41NjgtMS43ODVoLjAyMUw2Ljg5NiA0aC0uMDIzeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMS1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMi4wMTkgNy4xN2wtLjAxMS4wMTdDMS4yIDguNDQ3LjU5OCA5Ljk5NS4yNzQgMTEuNjY0bC0uMDA1LjAyMiAyLjUzNC42LjAwNC0uMDIyYy4yNy0xLjQ2Ny43ODYtMi44MjggMS40NTYtMy44NDVsLjAxMS0uMDE3TDIuMDIgNy4xN3oiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTItX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIuODA3IDEyLjI2NGwtMi41MzMtLjYtLjAwNS4wMjJjLS4xNzcuOTE4LS4yNjcgMS44NTEtLjI2OSAyLjc4NnYuMDIzbDIuNTk4LjIzM3YtLjAyM2ExMi41OTEgMTIuNTkxIDAgMDEuMjEtMi40NHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTMtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIuNjc3IDE1LjUzN2E1LjQ2MiA1LjQ2MiAwIDAxLS4wNzktLjgxM3YtLjAyMkwwIDE0LjQ2OHYuMDI0YTguODkgOC44OSAwIDAwLjE0NiAxLjY1MmwyLjUzNS0uNTg1YTQuMTA2IDQuMTA2IDAgMDEtLjAwNC0uMDIyeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtNC1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMy4yNyAxNi44OWMtLjI4NC0uMzEtLjQ4NC0uNzU2LS41ODktMS4zMjhsLS4wMDQtLjAyMS0yLjUzNS41ODUuMDA0LjAyMWMuMTkyIDEuMDEuNTY4IDEuODUgMS4xMDYgMi40ODdsLjAxNC4wMTcgMi4wMTgtMS43NDVhMi4xMDYgMi4xMDYgMCAwMS0uMDE1LS4wMTZ6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbWV0YS01LV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0xMC43OCA5LjY1NGMtMS41MjggMi4zNS0yLjQ1NCAzLjgyNS0yLjQ1NCAzLjgyNS0yLjAzNSAzLjItMi43MzkgMy45MTctMy44NzEgMy45MTdhMS41NDUgMS41NDUgMCAwMS0xLjE4Ni0uNTA4bC0yLjAxNyAxLjc0NC4wMTQuMDE3QzIuMDEgMTkuNTE4IDMuMDU4IDIwIDQuMzU2IDIwYzEuOTYzIDAgMy4zNzQtLjkyOCA1Ljg4NC01LjMzbDEuNzY2LTMuMTNhNDEuMjgzIDQxLjI4MyAwIDAwLTEuMjI3LTEuODg2eiIgZmlsbD0iIzAwODJGQiI+PC9wYXRoPjxwYXRoIGQ9Ik0xMy41MDIgNS45NDZsLS4wMTYuMDE2Yy0uNC40My0uNzg2LjkwOC0xLjE2IDEuNDE2LjM3OC40ODMuNzY4IDEuMDI0IDEuMTc1IDEuNjMuNDgtLjc0My45MjgtMS4zNDUgMS4zNjctMS44MDdsLjAxNi0uMDE2LTEuMzgyLTEuMjR6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbWV0YS02LV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC45MTggNS43MTNDMTkuODUzIDQuNjMzIDE4LjU4MyA0IDE3LjIyNSA0Yy0xLjQzMiAwLTIuNjM3Ljc4Ny0zLjcyMyAxLjk0NGwtLjAxNi4wMTYgMS4zODIgMS4yNC4wMTYtLjAxN2MuNzE1LS43NDcgMS40MDgtMS4xMiAyLjE3Ni0xLjEyLjgyNiAwIDEuNi4zOSAyLjI3IDEuMDc1bC4wMTUuMDE2IDEuNTg5LTEuNDI1LS4wMTYtLjAxNnoiIGZpbGw9IiMwMDgyRkIiPjwvcGF0aD48cGF0aCBkPSJNMjMuOTk4IDE0LjEyNWMtLjA2LTMuNDY3LTEuMjctNi41NjYtMy4wNjQtOC4zOTZsLS4wMTYtLjAxNi0xLjU4OCAxLjQyNC4wMTUuMDE2YzEuMzUgMS4zOTIgMi4yNzcgMy45OCAyLjM2MSA2Ljk3MXYuMDIzaDIuMjkydi0uMDIyeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtNy1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMjMuOTk4IDE0LjE1di0uMDIzaC0yLjI5MnYuMDIyYy4wMDQuMTQuMDA2LjI4Mi4wMDYuNDI0IDAgLjgxNS0uMTIxIDEuNDc0LS4zNjggMS45NWwtLjAxMS4wMjIgMS43MDggMS43ODIuMDEzLS4wMmMuNjItLjk2Ljk0Ni0yLjI5My45NDYtMy45MSAwLS4wODMgMC0uMTY1LS4wMDItLjI0N3oiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTgtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIxLjM0NCAxNi41MmwtLjAxMS4wMmMtLjIxNC40MDItLjUxOS42Ny0uOTE3Ljc4N2wuNzc4IDIuNDYyYTMuNDkzIDMuNDkzIDAgMDAuNDM4LS4xODIgMy41NTggMy41NTggMCAwMDEuMzY2LTEuMjE4bC4wNDQtLjA2NS4wMTItLjAyLTEuNzEtMS43ODR6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbWV0YS05LV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0xOS45MiAxNy4zOTNjLS4yNjIgMC0uNDkyLS4wMzktLjcxOC0uMTRsLS43OTggMi41MjJjLjQ0OS4xNTMuOTI3LjIyMiAxLjQ2LjIyMi40OTIgMCAuOTQzLS4wNzMgMS4zNTItLjIxNWwtLjc4LTIuNDYyYy0uMTY3LjA1LS4zNDEuMDc1LS41MTcuMDczeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMTAtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTE4LjMyMyAxNi41MzRsLS4wMTQtLjAxNy0xLjgzNiAxLjkxNC4wMTYuMDE3Yy42MzcuNjgyIDEuMjQ2IDEuMTA1IDEuOTM3IDEuMzM3bC43OTctMi41MmMtLjI5MS0uMTI1LS41NzMtLjM1My0uOS0uNzMxeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMTEtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTE4LjMwOSAxNi41MTVjLS41NS0uNjQyLTEuMjMyLTEuNzEyLTIuMzAzLTMuNDRsLTEuMzk2LTIuMzM2LS4wMTEtLjAyLTEuNjIgMi40MzguMDEyLjAyLjk4OSAxLjY2OGMuOTU5IDEuNjEgMS43NCAyLjc3NCAyLjQ5MyAzLjU4NWwuMDE2LjAxNiAxLjgzNC0xLjkxNGEyLjM1MyAyLjM1MyAwIDAxLS4wMTQtLjAxN3oiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTEyLV9SXzBfKSI+PC9wYXRoPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTAtX1JfMF8iIHgxPSI3NS44OTclIiB4Mj0iMjYuMzEyJSIgeTE9Ijg5LjE5OSUiIHkyPSIxMi4xOTQlIj48c3RvcCBvZmZzZXQ9Ii4wNiUiIHN0b3AtY29sb3I9IiMwODY3REYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjQ1LjM5JSIgc3RvcC1jb2xvcj0iIzA2NjhFMSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iODUuOTElIiBzdG9wLWNvbG9yPSIjMDA2NEUwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0xLV9SXzBfIiB4MT0iMjEuNjclIiB4Mj0iOTcuMDY4JSIgeTE9Ijc1Ljg3NCUiIHkyPSIyMy45ODUlIj48c3RvcCBvZmZzZXQ9IjEzLjIzJSIgc3RvcC1jb2xvcj0iIzAwNjRERiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iOTkuODglIiBzdG9wLWNvbG9yPSIjMDA2NEUwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0yLV9SXzBfIiB4MT0iMzguMjYzJSIgeDI9IjYwLjg5NSUiIHkxPSI4OS4xMjclIiB5Mj0iMTYuMTMxJSI+PHN0b3Agb2Zmc2V0PSIxLjQ3JSIgc3RvcC1jb2xvcj0iIzAwNzJFQyI+PC9zdG9wPjxzdG9wIG9mZnNldD0iNjguODElIiBzdG9wLWNvbG9yPSIjMDA2NERGIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0zLV9SXzBfIiB4MT0iNDcuMDMyJSIgeDI9IjUyLjE1JSIgeTE9IjkwLjE5JSIgeTI9IjE1Ljc0NSUiPjxzdG9wIG9mZnNldD0iNy4zMSUiIHN0b3AtY29sb3I9IiMwMDdDRjYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ijk5LjQzJSIgc3RvcC1jb2xvcj0iIzAwNzJFQyI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJsb2JlLWljb25zLW1ldGEtNC1fUl8wXyIgeDE9IjUyLjE1NSUiIHgyPSI0Ny41OTElIiB5MT0iNTguMzAxJSIgeTI9IjM3LjAwNCUiPjxzdG9wIG9mZnNldD0iNy4zMSUiIHN0b3AtY29sb3I9IiMwMDdGRjkiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMDdDRjYiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTUtX1JfMF8iIHgxPSIzNy42ODklIiB4Mj0iNjEuOTYxJSIgeTE9IjEyLjUwMiUiIHkyPSI2My42MjQlIj48c3RvcCBvZmZzZXQ9IjcuMzElIiBzdG9wLWNvbG9yPSIjMDA3RkY5Ij48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMDA4MkZCIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS02LV9SXzBfIiB4MT0iMzQuODA4JSIgeDI9IjYyLjMxMyUiIHkxPSI2OC44NTklIiB5Mj0iMjMuMTc0JSI+PHN0b3Agb2Zmc2V0PSIyNy45OSUiIHN0b3AtY29sb3I9IiMwMDdGRjgiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjkxLjQxJSIgc3RvcC1jb2xvcj0iIzAwODJGQiI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJsb2JlLWljb25zLW1ldGEtNy1fUl8wXyIgeDE9IjQzLjc2MiUiIHgyPSI1Ny42MDIlIiB5MT0iNi4yMzUlIiB5Mj0iOTguNTE0JSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzAwODJGQiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iOTkuOTUlIiBzdG9wLWNvbG9yPSIjMDA4MUZBIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS04LV9SXzBfIiB4MT0iNjAuMDU1JSIgeDI9IjM5Ljg4JSIgeTE9IjQuNjYxJSIgeTI9IjY5LjA3NyUiPjxzdG9wIG9mZnNldD0iNi4xOSUiIHN0b3AtY29sb3I9IiMwMDgxRkEiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMDgwRjkiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTktX1JfMF8iIHgxPSIzMC4yODIlIiB4Mj0iNjEuMDgxJSIgeTE9IjU5LjMyJSIgeTI9IjMzLjI0NCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMwMjdBRjMiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMDgwRjkiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTEwLV9SXzBfIiB4MT0iMjAuNDMzJSIgeDI9IjgyLjExMiUiIHkxPSI1MC4wMDElIiB5Mj0iNTAuMDAxJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzAzNzdFRiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iOTkuOTQlIiBzdG9wLWNvbG9yPSIjMDI3OUYxIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0xMS1fUl8wXyIgeDE9IjQwLjMwMyUiIHgyPSI3Mi4zOTQlIiB5MT0iMzUuMjk4JSIgeTI9IjU3LjgxMSUiPjxzdG9wIG9mZnNldD0iLjE5JSIgc3RvcC1jb2xvcj0iIzA0NzFFOSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzAzNzdFRiI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJsb2JlLWljb25zLW1ldGEtMTItX1JfMF8iIHgxPSIzMi4yNTQlIiB4Mj0iNjguMDAzJSIgeTE9IjE5LjcxOSUiIHkyPSI4NC45MDglIj48c3RvcCBvZmZzZXQ9IjI3LjY1JSIgc3RvcC1jb2xvcj0iIzA4NjdERiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzA0NzFFOSI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg=="}
const L = (k: string) => `data:image/svg+xml;base64,${LOGO[k]}`
export const DEMO_PROVIDERS: Record<string, Provider> = {
  claude: { n: "Claude", c: "#d97757", logo: L("claude"), models: [["Opus", 15], ["Sonnet", 3], ["Haiku", 1]] },
  chatgpt: { n: "ChatGPT", mono: 1, c: "#10a37f", logo: L("chatgpt"), models: [["GPT-5", 10], ["GPT-5 mini", 2]] },
  gemini: { n: "Gemini", c: "#4285f4", logo: L("gemini"), models: [["Pro", 10], ["Flash", 0.6]] },
  grok: { n: "Grok", mono: 1, c: "#8e8e93", logo: L("grok"), models: [["Grok 4", 15], ["Grok mini", 0.5]] },
  mistral: { n: "Mistral", c: "#fa520f", logo: L("mistral"), models: [["Large", 6], ["Small", 0.3]] },
  llama: { n: "Llama", c: "#0467df", logo: L("llama"), models: [["Llama 4", 0]] },
}
export const DEMO_RULES: [string, string][] = [["spend", "Over $1 a step"], ["email", "Sending email"], ["delete", "Deleting files"], ["push", "Pushing code"], ["pay", "Paying"], ["post", "Posting"]]
export const DEMO_AGENTS: Agent[] = [
  { id: "a1", name: "Research", role: "Finds 20 people who wrote about AI tools", prov: "gemini", model: 0, limit: 2, ask: { spend: 1, pay: 1 } },
  { id: "a2", name: "Writer", role: "Writes the launch post and three replies", prov: "claude", model: 1, limit: 2, ask: { email: 1, post: 1 } },
  { id: "a3", name: "Designer", role: "Makes the cover image in two sizes", prov: "chatgpt", model: 0, limit: 3, ask: { spend: 1, pay: 1 } },
]

const CSS_TEXT = `.afl{--page:#fff;--card:#fff;--cv:#fafafb;--ink:#1d1d1f;--muted:#6e6e73;--soft:#a1a1a6;--line:#ebebef;--line2:#d2d2d7;--trk:#cfcfd5;--fill:#f5f5f7;--fill2:#e8e8ed;--accent:#0071e3;--accent-h:#0077ed;--accent-a:#006edb;--warn:#b25000;--ok:#1d1d1f;--red:#d70015;--sf:#f3f3f5;--edge:inset 0 1px 0 #fff,inset 0 -1px 0 rgb(0 0 0/.05);--edge-soft:inset 0 1px 0 rgb(255 255 255/.7),inset 0 -1px 0 rgb(0 0 0/.035)}
.afl.dark{--page:#000;--card:#161617;--cv:#121213;--ink:#f5f5f7;--muted:#a1a1a6;--soft:#6e6e73;--line:#262628;--line2:#3a3a3d;--trk:#333336;--fill:#1d1d1f;--fill2:#2a2a2d;--accent:#0a84ff;--accent-h:#2e95ff;--accent-a:#0071e3;--warn:#ff9f0a;--ok:#f5f5f7;--red:#ff453a;--sf:#111112;--edge:inset 0 1px 0 rgb(255 255 255/.07),inset 0 -1px 0 rgb(0 0 0/.35);--edge-soft:inset 0 1px 0 rgb(255 255 255/.04),inset 0 -1px 0 rgb(0 0 0/.3)}
*{box-sizing:border-box}
.afl{font:400 14px/1.43 var(--ff);letter-spacing:-.006em;color:var(--ink);-webkit-font-smoothing:antialiased;text-align:left;container:afl/inline-size}.afl.demo{background:var(--page);min-height:100dvh;display:grid;place-items:center;overflow:hidden}
.afl.swap *{transition:none!important}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
button:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:4px solid rgba(0,125,250,.6);outline-offset:2px}
#app{width:100%;height:var(--h);background:var(--sf);border:1px solid var(--line);border-radius:22px;overflow:hidden;display:grid;grid-template-rows:auto 1fr}
.top{display:flex;align-items:center;gap:20px;padding:20px 20px 18px 26px}
.ttl{min-width:0}.ttl b{display:block;font-weight:500;font-size:17px;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ttl span{font-size:13px;color:var(--muted)}
.bud{margin-left:auto;display:flex;align-items:center;gap:12px;font-variant-numeric:tabular-nums}
.bud .v{font-size:13px;color:var(--muted);white-space:nowrap}.bud .v em{font-style:normal;color:var(--ink);font-weight:500;font-size:15px}
.ring{width:24px;height:24px;transform:rotate(-90deg);flex:none}.ring circle{fill:none;stroke-width:3.2}.ring .bg{stroke:var(--fill2)}.ring .sg{transition:stroke-dasharray .3s,stroke-dashoffset .3s}
.thm{font-size:13px;color:var(--muted);padding:6px 8px;border-radius:8px}@media(hover:hover){.thm:hover{color:var(--ink)}}
.run{height:36px;padding:0 18px;white-space:nowrap;flex:none;border-radius:980px;background:var(--accent);color:#fff;font-weight:500;display:inline-flex;align-items:center;gap:8px;transition:background .2s,transform .16s}
@media(hover:hover){.run:hover{background:var(--accent-h)}}.run:active{transform:scale(.97);background:var(--accent-a)}.run.stop{background:var(--fill2);color:var(--ink)}
.spin{width:14px;height:14px;border-radius:50%;border:2px solid var(--line2);border-top-color:var(--ink);animation:sp .8s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
/* canvas */
.cv{position:relative;background:transparent;overflow:hidden}
svg.br{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.p{fill:none;stroke:var(--trk);stroke-width:1.5;stroke-linecap:round;transition:stroke .3s}
.p.done{stroke:var(--ink)}.p.ask{stroke:var(--warn)}
.fl{fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-dasharray:140 860;stroke-dashoffset:1000;opacity:0;transition:opacity .3s}.fl.on{opacity:1;animation:fl 1.6s cubic-bezier(.45,0,.55,1) infinite}@keyframes fl{to{stroke-dashoffset:0}}
.p.work{stroke:rgba(0,113,227,.28)}.afl.dark .p.work{stroke:rgba(10,132,255,.35)}
.gate{fill:var(--sf);stroke:var(--warn);stroke-width:2}
/* hubs: goal, lead and ship are small cards like the agents, no dots */
.hub{position:absolute;transform:translate(0,-50%);display:flex;align-items:center;gap:10px;padding:10px 14px 10px 10px;border-radius:14px;background:var(--card);box-shadow:var(--edge);white-space:nowrap;transition:border-color .3s}
.hub .lg{width:30px;height:30px;border-radius:9px}.hub .lg img{width:15px;height:15px}
.hub b{display:block;font-weight:500;font-size:14px}.hub small{display:block;font-size:12px;color:var(--muted)}
.hub.goal{padding-left:14px}.hub.goal b{font-size:15px}
.hub .ic svg{width:16px;height:16px}.hub .ic{width:30px;height:30px;border-radius:9px;border:1px solid var(--line);display:grid;place-items:center;color:var(--soft);transition:color .3s,border-color .3s}
.hub.on .ic{color:#3aa565;border:1px solid rgba(58,165,101,.24);background:linear-gradient(180deg,#f3fbf6,#e5f5eb);box-shadow:inset 0 1px 0 rgb(255 255 255/.75)}.hub.on small{color:#3aa565}.afl.dark .hub.on .ic{color:#34c759;background:rgba(52,199,89,.16)}.afl.dark .hub.on small{color:#34c759}
.hub.work small{color:var(--accent)}
.addb{position:absolute;transform:translate(0,0);width:290px;height:40px;border-radius:12px;color:var(--muted);font-size:14px;display:flex;align-items:center;justify-content:center;gap:6px;transition:color .2s,background .2s}
@media(hover:hover){.addb:hover{color:var(--ink);background:var(--fill)}.addb:hover svg{transform:rotate(90deg)}}
.addb svg{transition:transform .32s cubic-bezier(.34,1.56,.64,1)}
/* agent cards */
.nd{position:absolute;transform:translate(0,-50%);width:290px;text-align:left;padding:12px 14px 12px;border-radius:16px;background:var(--card);border:1px solid transparent;box-shadow:var(--edge);cursor:pointer;transition:border-color .2s,opacity .3s,transform .32s cubic-bezier(.34,1.56,.64,1);}
@keyframes nin{from{opacity:0;transform:translate(-8px,-50%)}}.nd.new{animation:nin .45s cubic-bezier(.2,.9,.25,1) both}
/* digits roll up from below with a little blur when they change */
.num{display:inline-flex;font-variant-numeric:tabular-nums}.dg{display:inline-block}.dg.in{animation:dgin .34s cubic-bezier(.2,.9,.25,1) both}
@keyframes dgin{from{transform:translateY(55%);filter:blur(3px);opacity:0}}@media(prefers-reduced-motion:reduce){.dg.in{animation:none}}
@media(hover:hover){.nd:hover{border-color:var(--line2)}}.nd:active{transform:translate(0,-50%) scale(.985)}
.nd.sel{border-color:var(--ink)}.nd.ask{border-color:var(--warn)}
.cv.focus .nd:not(.sel):not(.ask){opacity:.45}
.r1{display:flex;align-items:center;gap:10px}
.lg{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);display:grid;place-items:center;flex:none}.lg img{width:17px;height:17px}
.afl.dark img.mono{filter:invert(1)}
.who{flex:1;min-width:0}.who b{display:block;font-weight:500;font-size:15px;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.who small{display:block;font-size:13px;color:var(--soft)}
.st{--c:#6e6e73;display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px 0 5px;gap:4px;border-radius:999px;font-size:11.5px;font-weight:500;white-space:nowrap;align-self:flex-start;color:var(--c);
 background:linear-gradient(180deg,color-mix(in srgb,var(--c) 6%,#fff),color-mix(in srgb,var(--c) 13%,#fff));border:1px solid color-mix(in srgb,var(--c) 24%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255/.75),inset 0 -1px 0 color-mix(in srgb,var(--c) 10%,transparent);transition:color .3s,border-color .3s}
.st svg{width:12px;height:12px;flex:none}
.st.work{--c:#2f7fe0}.st.ask{--c:#d27a1e}.st.done{--c:#3aa565}
.afl.dark .st{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 22%,#161617),color-mix(in srgb,var(--c) 14%,#161617));border-color:color-mix(in srgb,var(--c) 40%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255/.08)}
.afl.dark .st{--c:#a1a1a6}.afl.dark .st.work{--c:#409cff}.afl.dark .st.ask{--c:#ff9f0a}.afl.dark .st.done{--c:#34c759}
.hub .st{margin-top:0}
.job1{margin-top:10px;font-size:14px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r3{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.r3 b{font-weight:500;color:var(--ink)}.r3 .bar{flex:1;height:3px;border-radius:2px;background:var(--fill2);overflow:hidden}.r3 .bar i{display:block;height:100%;background:var(--ink);transition:width .25s}
.nd.ask .r3 .bar i{background:var(--warn)}
.q{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);overflow:hidden;max-height:76px;animation:qin .55s cubic-bezier(.45,0,.2,1) both}.q.out{animation:qout .34s cubic-bezier(.4,0,.2,1) both;pointer-events:none}@keyframes qin{from{max-height:0;opacity:0;margin-top:0;padding-top:0;border-top-color:transparent;transform:translateY(-4px)}}@keyframes qout{to{max-height:0;opacity:0;margin-top:0;padding-top:0;border-top-color:transparent}}
.q .qt{flex:1 0 100%;font-size:13px;color:var(--warn);margin-bottom:2px}
.q .btn{display:inline-flex;align-items:center}
.btn{height:28px;padding:0 12px;border-radius:980px;font-weight:500;font-size:13px;background:var(--fill2);transition:background .2s,transform .16s}.btn.blue{background:var(--accent);color:#fff}.btn:active{transform:scale(.97)}
/* popover: settings open right on the agent, no side panel */
.pop{position:absolute;z-index:9;width:320px;background:var(--card);border:1px solid var(--line);box-shadow:var(--edge-soft);border-radius:18px;padding:14px 14px 12px;opacity:0;transform:translateY(-6px) scale(.98);pointer-events:none;transition:opacity .18s,transform .3s cubic-bezier(.2,.9,.25,1)}
.pop.on{opacity:1;transform:none;pointer-events:auto}.pop{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}.pop::-webkit-scrollbar{display:none}
.pop .hd{display:flex;align-items:center;gap:10px}.pop .hd .lg{width:32px;height:32px;border-radius:10px;background:var(--fill);display:grid;place-items:center;flex:none}.pop .hd .lg img{width:16px;height:16px}
.pop .hd input{flex:1;min-width:0;border:0;background:none;font:500 15px/1.3 Inter,sans-serif;letter-spacing:-.01em;color:var(--ink);padding:3px 6px;margin-left:-6px;border-radius:7px}
.pop .hd input:focus{outline:none;background:var(--fill)}
.x{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:var(--soft);transition:transform .32s cubic-bezier(.34,1.56,.64,1),background .2s}@media(hover:hover){.x:hover{background:var(--fill);color:var(--ink);transform:rotate(90deg)}}
.job{display:block;width:calc(100% + 12px);margin:0 -6px;border:0;border-radius:7px;padding:3px 6px;font:400 13px/1.45 Inter,sans-serif;color:var(--muted);background:none;resize:none;height:24px;overflow:hidden}
.job:focus{outline:none;background:var(--fill);color:var(--ink)}
.lb{font-size:12px;color:var(--soft);margin:12px 2px 5px;display:flex;justify-content:space-between;align-items:baseline}.lb em{font-style:normal;color:var(--ink);font-weight:500;font-size:13px;font-variant-numeric:tabular-nums}
.dds{display:grid;grid-template-columns:1.15fr 1fr;gap:6px}.dd{position:relative}
.ddb{width:100%;height:36px;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:10px;background:var(--fill);font-size:13px;color:var(--ink);text-align:left;transition:background .2s}
@media(hover:hover){.ddb:hover{background:var(--fill2)}}.ddb .t{flex:1;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ddb .ic img,.ddi .ic img{width:16px;height:16px;display:block}
.ddb .cv2{color:var(--soft);transition:transform .25s cubic-bezier(.2,.9,.25,1)}.dd.open .ddb .cv2{transform:rotate(180deg)}
.ddm{position:absolute;left:0;right:0;top:40px;z-index:3;background:var(--card);border:1px solid var(--line2);border-radius:12px;padding:4px;opacity:0;transform:translateY(-4px) scale(.98);transform-origin:top;pointer-events:none;transition:opacity .15s,transform .25s cubic-bezier(.2,.9,.25,1)}
.dd:nth-child(2) .ddm{left:auto;min-width:100%}.dd.open .ddm{opacity:1;transform:none;pointer-events:auto}
.ddi{width:100%;height:32px;display:flex;align-items:center;gap:8px;padding:0 8px;border-radius:8px;font-size:13px;color:var(--ink);text-align:left}
@media(hover:hover){.ddi:hover{background:var(--fill)}}.ddi .t{flex:1;white-space:nowrap}.ddi .pr{font-size:12px;color:var(--soft);font-variant-numeric:tabular-nums}.ddi .tk2{color:var(--accent);flex:none}
.seg{display:flex;background:var(--fill);border-radius:10px;padding:2px;position:relative}.seg+.seg{margin-top:6px}
.seg button{flex:1;height:30px;border-radius:8px;font-size:12.5px;color:var(--muted);position:relative;z-index:1;transition:color .2s,opacity .2s;display:grid;place-items:center}.seg button[aria-pressed=true]{color:var(--ink);font-weight:500}
.seg .pv img{width:16px;height:16px;transition:transform .32s cubic-bezier(.34,1.56,.64,1)}.seg .pv[aria-pressed=false] img{opacity:.55;filter:saturate(.4)}@media(hover:hover){.seg .pv:hover img{opacity:1;filter:none;transform:scale(1.08)}}
.seg .pill{position:absolute;top:2px;bottom:2px;border-radius:8px;background:var(--card);box-shadow:0 0 0 .5px rgb(0 0 0/.06),0 1px 2px rgb(0 0 0/.08);transition:left .35s cubic-bezier(.2,.9,.25,1),width .35s cubic-bezier(.2,.9,.25,1)}
.afl.dark .seg .pill{background:#3a3a3e;box-shadow:none}
.rng{position:relative;height:34px;margin:0 -14px;overflow:hidden;cursor:grab;touch-action:none;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.rng:active{cursor:grabbing}
.rng .strip{position:absolute;left:0;top:6px;height:22px;display:flex;align-items:center;transition:transform .32s cubic-bezier(.2,.9,.25,1)}
.rng.drag .strip{transition:none}
.rng .tk{width:10px;flex:none;display:flex;justify-content:center}.rng .tk i{width:1.5px;height:12px;border-radius:1px;background:var(--line2)}
.rng .tk.mj i{height:20px;background:var(--soft)}.rng .tk.off i{opacity:.35}
.rng .ctr{position:absolute;left:50%;top:2px;width:2px;height:30px;margin-left:-1px;border-radius:1px;background:var(--ink)}
.facts{text-align:center;font-size:12px;color:var(--soft);margin:-6px 0 2px}.facts b{font-weight:500;color:var(--muted);font-variant-numeric:tabular-nums}
.amt{display:flex;justify-content:center;font:500 26px/1.1 Inter,sans-serif;letter-spacing:-.025em;color:var(--ink);margin:4px 0 10px;font-variant-numeric:tabular-nums}
.amt .dg.in{animation-duration:.4s}.amtb{display:inline-flex;font:inherit;letter-spacing:inherit;padding:2px 10px;border-radius:10px;transition:background .2s}@media(hover:hover){.amtb:hover{background:var(--fill);cursor:text}}.amti{width:150px;text-align:center;font:inherit;letter-spacing:inherit;color:var(--ink);border:0;background:var(--fill);border-radius:10px;padding:2px 10px;outline:none;box-shadow:0 0 0 2px var(--accent)}.amt small{display:block;font:400 12px/1.4 Inter,sans-serif;letter-spacing:0;color:var(--soft);margin-top:2px}.amt{flex-direction:column;align-items:center}
.info{background:var(--fill);border-radius:12px;padding:0 12px}
.info>div{display:flex;justify-content:space-between;align-items:center;min-height:36px;font-size:13px;color:var(--muted)}.info>div+div{box-shadow:inset 0 1px 0 var(--line)}
.info b{font-weight:500;color:var(--ink);font-variant-numeric:tabular-nums}
.afl.dark .info>div+div{box-shadow:inset 0 1px 0 rgb(255 255 255/.07)}
.rules{background:var(--fill);border-radius:12px;padding:0 12px}
.rule{display:flex;align-items:center;gap:10px;min-height:34px;font-size:13px;color:var(--ink)}.rule+.rule{box-shadow:inset 0 1px 0 var(--line)}.rule span{flex:1}
.afl.dark .rule+.rule{box-shadow:inset 0 1px 0 rgb(255 255 255/.07)}
.sw{width:34px;height:20px;border-radius:10px;background:var(--line2);position:relative;flex:none;transition:background .25s}
.sw::after{content:"";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgb(0 0 0/.2);transition:transform .3s cubic-bezier(.34,1.56,.64,1),width .2s}
.sw[aria-checked=true]{background:var(--accent)}.sw[aria-checked=true]::after{transform:translateX(14px)}.sw:active::after{width:20px}.sw[aria-checked=true]:active::after{transform:translateX(10px)}
.tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;position:relative}
.tag{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 4px 0 10px;border-radius:999px;background:var(--fill);font-size:12.5px;color:var(--ink)}
.tag button{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;color:var(--soft);transition:background .2s,color .2s}@media(hover:hover){.tag button:hover{background:var(--fill2);color:var(--ink)}}
.none{font-size:12.5px;color:var(--soft);margin-right:2px}
.addt{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:999px;font-size:12.5px;color:var(--accent);transition:background .2s}@media(hover:hover){.addt:hover{background:rgba(0,113,227,.08)}}
.dd.addd{position:static}.addd .ddm{top:auto;bottom:calc(100% + 6px);left:0;right:0;width:auto;max-height:240px;overflow-y:auto;scrollbar-width:none}.addd.open .ddm{transform:none}
.crule{width:100%;height:32px;border:0;border-top:1px solid var(--line);margin-top:4px;padding:0 8px;font:400 13px Inter,sans-serif;color:var(--ink);background:none;outline:none}.crule::placeholder{color:var(--soft)}
.ft{display:flex;justify-content:space-between;align-items:center;margin:12px 2px 0;font-size:12px;color:var(--soft)}.rm{font-size:12.5px;color:var(--red);padding:4px 6px;margin-right:-6px;border-radius:6px}@media(hover:hover){.rm:hover{background:rgba(215,0,21,.07)}}
.ease .nd,.ease .hub,.ease .addb{transition:left .4s cubic-bezier(.2,.9,.25,1),top .4s cubic-bezier(.2,.9,.25,1)!important}
.rst{position:absolute;right:16px;bottom:14px;font-size:13px;color:var(--muted);padding:6px 10px;border-radius:8px;z-index:4}@media(hover:hover){.rst:hover{background:var(--fill2);color:var(--ink)}}
.cv{cursor:grab;user-select:none;-webkit-user-select:none}.pop{user-select:text;-webkit-user-select:text;cursor:auto}.cv.panning{cursor:grabbing}.nd.drag,.hub.drag{cursor:grabbing;z-index:6;transition:none}.nd.drag{border-color:var(--line2)}
.toast{position:absolute;left:20px;bottom:16px;transform:translateY(8px);font-size:13px;color:var(--muted);opacity:0;transition:opacity .3s,transform .3s;pointer-events:none;white-space:nowrap}.toast.on{opacity:1;transform:none}
@container afl (max-width:760px){.ttl span{display:none}.top{gap:10px;padding:14px}.bud .ring,.thm{display:none}.ttl b{font-size:15px}.pop{width:calc(100% - 24px)}}
@media(prefers-reduced-motion:reduce){*,*::after{animation:none!important;transition:none!important}}
.demo #app{width:min(1180px,calc(100vw - 32px));height:min(720px,calc(100dvh - 32px))}.afl [hidden]{display:none}`
const esc = (s?: any) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string))
const KEYS = ["spend", "email", "delete", "push", "pay", "post"]

function mount(sr: ShadowRoot, o?: any, T?: any, PR?: any, api?: any) {
  const cleanup: (() => void)[] = []
  let dead = false, TOURING = false
  const on = (t?: any, ev?: any, f?: any, c?: any) => { t.addEventListener(ev, f, c); cleanup.push(() => t.removeEventListener(ev, f, c)) }
  const snap1 = (a?: any) => { const { id, name, role, prov, model, limit, ask, custom, st, spent, t, why } = a; return JSON.parse(JSON.stringify({ id, name, role, prov, model, limit, ask, custom, st, spent: +(+spent || 0).toFixed(2), t: Math.round(t || 0), why })) }
  const snap = () => A.map(snap1)
  const cb = (name?: any, ...a: any[]) => { if (dead || TOURING || !o.live) return; try { return PR.current[name]?.(...a) } catch (e) { console.error(e) } }
  let chT: any = 0; const changed = () => { clearTimeout(chT); chT = setTimeout(() => cb("onChange", snap()), 120) }
  cleanup.push(() => clearTimeout(chT))
  o.agents = o.agents.map((x?: any) => ({ ...x, ask: Object.fromEntries(KEYS.map((k) => [k, x.ask?.[k] ? 1 : 0]).concat(Object.entries(x.ask || {}))), custom: x.custom || [] }))
  sr.innerHTML = `<style>${CSS_TEXT}</style>` + `<div class="afl${o.dark ? " dark" : ""}${o.backdrop ? " demo" : ""}"><div id="app">
 <div class="top"><div class="ttl"><b id="fname">${esc(o.goal)}</b><span id="fsub"></span></div>
  <div class="bud"><span class="v"><em id="spent" class="num">$0.00</em> of $${o.budget}</span><svg class="ring" id="ticks" viewBox="0 0 24 24" aria-hidden="true"></svg></div>
  ${o.themeSwitch?`<button class="thm" id="thm">${esc(o.dark?T.light:T.dark)}</button>`:""}<button class="run" id="run">${esc(T.run)}</button></div>
 <div class="cv" id="cv"><svg class="br" id="br"></svg><div id="layer"></div><div class="pop" id="pop" role="dialog" aria-label="Agent settings"></div><div class="toast" id="toast"></div><button class="rst" id="rst" hidden>${esc(T.reset)}</button></div>
</div></div>`

const PROV=o.providers
const RULES=o.rules
const img=(p: any)=>`<img class="${PROV[p].mono?'mono':''}" src="${esc(PROV[p].logo||"")}" alt="">`
const CAP=o.budget,$=(i: any)=>sr.getElementById(i),money=(v: any)=>'$'+v.toFixed(2)
let n=0;const mk=(o: any)=>({id:'a'+(++n),prov:'claude',model:1,limit:2,mode:'ask',ask:{spend:1,email:0,delete:0,push:0,pay:1,post:0},custom:[],spent:0,st:'idle',...o})
let A=o.agents.map((x: any)=>mk(JSON.parse(JSON.stringify(x))))
let lead={st:'idle',spent:0},open: any=null,running=false,G={}
const ST: any={idle:['','Idle'],work:['work','Working'],ask:['ask','Needs you'],done:['done','Done']}
// geometry: goal → lead → fork → one branch per agent → merge → ship
function geo(){const cv: any=$('cv'),W=cv.clientWidth,H=cv.clientHeight,k=A.length,narrow=W<760
 const yc=H/2,gap=Math.min(128,(H-96)/Math.max(1,k)),y0=yc-gap*(k-1)/2
 G={W,H,yc,xg:narrow?16:32,xl:narrow?100:W*.19,xf:narrow?150:W*.29,xn:narrow?178:W*.37,xm:narrow?W-30:W*.8,xs:narrow?W-22:W*.9,ys:A.map((_?: any,i?: any)=>y0+gap*i),narrow}}
function bp(x1?: any,y1?: any,x2?: any,y2?: any,dir?: any){const r=Math.min(18,Math.abs(y2-y1)/2);if(Math.abs(y2-y1)<1)return `M${x1} ${y1}H${x2}`
 const s=y2>y1?1:-1;if(dir==='out'){const xb=x1+22;return `M${x1} ${y1}H${xb-r}Q${xb} ${y1} ${xb} ${y1+s*r}V${y2-s*r}Q${xb} ${y2} ${xb+r} ${y2}H${x2}`}
 const xb=x2-22;return `M${x1} ${y1}H${xb-r}Q${xb} ${y1} ${xb} ${y1+s*r}V${y2-s*r}Q${xb} ${y2} ${xb+r} ${y2}H${x2}`}
// idle: dashed ring · working: a pie that fills with the spend · needs you: ! in a ring · done: filled tick
const pie=(f: any)=>{f=Math.max(.04,Math.min(1,f));const a=f*2*Math.PI,x=8+4.2*Math.sin(a),y=8-4.2*Math.cos(a);return f>=.999?'<circle cx="8" cy="8" r="4.2" fill="currentColor"/>':`<path d="M8 8V3.8A4.2 4.2 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}Z" fill="currentColor" ${f>.5?'':''}/>`.replace('A4.2 4.2 0 0 1',`A4.2 4.2 0 ${f>.5?1:0} 1`)}
const ICON: any={idle:()=>'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.2 2.4"><circle cx="8" cy="8" r="6.2"/></svg>',
 work:(a: any)=>`<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.5"/>${pie(a.spent/a.limit)}</svg>`,
 ask:()=>'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.8v3.8M8 11.2v.01" stroke-width="1.8"/></svg>',
 done:()=>'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.4 8.2l1.8 1.8 3.5-3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
const dur=(t: any)=>t?`${Math.floor(t/60)}m ${String(Math.floor(t%60)).padStart(2,'0')}s`:'not started'
function card(a?: any){const p=PROV[a.prov],stt=ST[a.st],pc=Math.min(100,a.spent/a.limit*100)
 return `<span class="r1"><span class="lg">${img(a.prov)}</span><span class="who"><b>${esc(a.name)}</b><small>${mname(p,p.models[a.model][0])}</small></span><span class="st ${stt[0]||'idle'}">${ICON[a.st](a)}${stt[1]}</span></span>
  <span class="job1">${esc(a.role)}</span>
  <span class="r3"><span><b class="num" data-k="sp" data-t="${money(a.spent)}"></b> of $${a.limit} · <span class="num" data-k="tm" data-t="${dur(a.t)}"></span></span><span class="bar"><i style="width:${pc}%"></i></span></span>
  ${a.st==='ask'?`<span class="q" data-q="${a.id}"><span class="qt">${a.why}</span><span class="btn" role="button" tabindex="0" data-deny>Skip</span><span class="btn blue" role="button" tabindex="0" data-ok>Approve</span></span>`:''}`}
const seen=new Set();let SETTLE=0
const sr_q=(a: any)=>sr.querySelector(`.nd[data-id="${a.id}"] .q`)
function settle(ms?: any){const t0=performance.now(),me=++SETTLE;(function f(){if(me!==SETTLE)return;draw(true);if(performance.now()-t0<ms)requestAnimationFrame(f)})()}
function draw(inSettle?: any){geo();const {W,H,yc}=G as any,L: any=$('layer'),all=A.length&&A.every((a: any)=>a.st==='done'),ys=[]
 $('cv')!.classList.toggle('focus',!!open)
 const leadSt=lead.st==='work'?'Planning…':lead.st==='done'?'Jobs handed out':'Claude Opus'
 const ids=A.map((a: any)=>a.id).join(),fresh=L.dataset.ids!==ids||!L.firstChild
 if(fresh){L.dataset.ids=ids;L.innerHTML=`<div class="hub goal" id="goal"><span><b>${esc(o.goal)}</b><small>${esc(o.goalNote)}</small></span></div>
  <div class="hub${lead.st==='work'?' work':''}" id="lead"><span class="lg">${img('claude')}</span><span><b>Lead</b><small>${leadSt}</small></span></div>
  <div class="hub ship${all?' on':''}" id="ship"><span class="ic">${all?ICON.done():ICON.idle()}</span><span><b>Ship</b><small>${all?'Completed':A.filter((a: any)=>a.st==='done').length+' of '+A.length+' in'}</small></span></div>`+
  A.map((a: any)=>`<div class="nd${seen.has(a.id)?'':' new'}${a.id===open?' sel':''}${a.st==='ask'?' ask':''}" role="button" tabindex="0" data-id="${a.id}">${card(a)}</div>`).join('')+
  `<button class="addb" id="add"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>Add agent</button>`}
 else{const ld0: any=$('lead'),sh0: any=$('ship');ld0.className='hub'+(lead.st==='work'?' work':'');const li=`<span class="lg">${img('claude')}</span><span><b>Lead</b><small>${leadSt}</small></span>`;if(ld0._h!==li){ld0.innerHTML=li;ld0._h=li}
  sh0.className='hub ship'+(all?' on':'');const si=`<span class="ic">${all?ICON.done():ICON.idle()}</span><span><b>Ship</b><small>${all?'Completed':A.filter((a: any)=>a.st==='done').length+' of '+A.length+' in'}</small></span>`;if(sh0._h!==si){sh0.innerHTML=si;sh0._h=si}
  A.forEach((a: any)=>{const n: any=L.querySelector(`.nd[data-id="${a.id}"]`);n.className='nd'+(a.id===open?' sel':'')+(a.st==='ask'?' ask':'');n.style.width='';const h=card(a);if(n._h!==h){n.innerHTML=h;n._h=h}})
  $('add')!.style.width='';$('goal')!.style.display=''}
 const g: any=$('goal'),ld: any=$('lead'),sh: any=$('ship'),ad: any=$('add'),cards=A.map((a: any)=>L.querySelector(`.nd[data-id="${a.id}"]`)),narrow=W<640,GAP=14,base: any={}
 let Z=1,Wv=W,Hv=H,CW=290
 if(!narrow){
  const hs=cards.map((c: any)=>c.offsetHeight),tot=hs.reduce((x?: any,y?: any)=>x+y,0)+GAP*(A.length-1)
  const needW=g.offsetWidth+40+ld.offsetWidth+40+40+CW+56+40+sh.offsetWidth+48,needH=tot+96
  const zk=A.length+'|'+W+'|'+H;Z=Math.max(.6,Math.min(1,(H-16)/needH,(W-8)/needW));if(LAY&&LAY.zk===zk)Z=Math.min(Z,LAY.Z);Wv=W/Z;Hv=H/Z;const yv=Hv/2
  const x0=Math.max(24,(Wv-needW+48)/2),xl=x0+g.offsetWidth+40,xn=xl+ld.offsetWidth+80,xs=xn+CW+96
  base.goal={x:x0,y:yv};base.lead={x:xl,y:yv};base.ship={x:xs,y:yv};let yy=Math.max(12,yv-(tot+54)/2)
  A.forEach((a?: any,i?: any)=>{base[a.id]={x:xn,y:yy+hs[i]/2};yy+=hs[i]+GAP});base.add={x:xn,y:yy}
 }else{
  // phone: lead on top, cards in a column off one trunk, then add, then ship
  g.style.display='none';CW=W-56;cards.forEach((c: any)=>c.style.width=CW+'px');ad.style.width=CW+'px'
  const hs=cards.map((c: any)=>c.offsetHeight),lh=ld.offsetHeight,sh2=sh.offsetHeight
  const needH=16+lh+18+hs.reduce((x?: any,y?: any)=>x+y+GAP,0)+40+GAP+sh2+16
  const zk=A.length+'|'+W+'|'+H;Z=Math.max(.62,Math.min(1,(H-8)/needH));if(LAY&&LAY.zk===zk)Z=Math.min(Z,LAY.Z);Wv=W/Z;Hv=H/Z
  let yy=16;base.lead={x:12,y:yy+lh/2};yy+=lh+18
  A.forEach((a?: any,i?: any)=>{base[a.id]={x:40,y:yy+hs[i]/2};yy+=hs[i]+GAP});base.add={x:40,y:yy};yy+=40+GAP;base.ship={x:40,y:yy+sh2/2};base.goal={x:-999,y:0}
 }
 ;[L,$('br')].forEach((e: any)=>{e.style.transformOrigin='0 0';e.style.transform=Z<1?`scale(${Z})`:'';e.style.width=Wv+'px';e.style.height=Hv+'px'})
 LAY={g,ld,sh,cards,base,on:lead.st!=='idle',all,CW,Z,Wv,Hv,narrow,zk:A.length+'|'+W+'|'+H};lay()
 A.forEach((a: any)=>seen.add(a.id));if(!inSettle){const hq=!!L.querySelector('.q:not(.out)');if(hq&&!L._q)settle(650);L._q=hq}L.querySelectorAll('.num').forEach((e: any)=>roll(e,e.dataset.t,true));hdr();if(open)place()}
let LAY: any=null,OFF: any={},PAN={x:0,y:0}
const at=(k?: any,el?: any)=>{const b=LAY.base[k],o=OFF[k];if(!o)return {x:b.x+PAN.x,y:b.y+PAN.y}
 let x=b.x+o.x+PAN.x,y=b.y+o.y+PAN.y;if(el){const h=el.offsetHeight,w=el.offsetWidth,M=8;y=Math.max(h/2+M,Math.min(LAY.Hv-h/2-M,y));x=Math.max(M,Math.min(LAY.Wv-w-M,x))}return {x,y}}
function lay(){if(!LAY)return;const {g,ld,sh,cards,on,all,CW,narrow}=LAY
 const P1=at('goal',g),P2=at('lead',ld),P3=at('ship',sh);[[g,P1],[ld,P2],[sh,P3]].forEach(([e,q])=>{e.style.left=q.x+'px';e.style.top=q.y+'px'})
 const ad=$('add'),qa=at('add');if(ad){ad.style.left=qa.x+'px';ad.style.top=qa.y+'px'}
 const tx=P2.x+22,ty=P2.y+ld.offsetHeight/2,tr=(x?: any,y?: any)=>`M${tx} ${ty}V${y-10}Q${tx} ${y} ${tx+10} ${y}H${x}`
 let s=narrow?'':`<path class="p${on?' done':''}" d="${bp(P1.x+g.offsetWidth,P1.y,P2.x,P2.y,'out')}"/>`
 A.forEach((a?: any,i?: any)=>{const q=at(a.id,cards[i]);cards[i].style.left=q.x+'px';cards[i].style.top=q.y+'px'
  const out=narrow?tr(q.x,q.y):bp(P2.x+ld.offsetWidth,P2.y,q.x,q.y,'out'),inn=narrow?'':bp(q.x+CW,q.y,P3.x,P3.y,'in'),c=a.st==='done'?' done':a.st==='ask'?' ask':a.st==='work'?' work':''
  s+=`<path class="p${c}" d="${out}"/><path class="fl${a.st==='work'?' on':''}" pathLength="1000" d="${out}"/><path class="p${a.st==='done'?' done':''}" d="${inn}"/>`
  if(a.st==='ask'&&!narrow)s+=`<circle class="gate" cx="${q.x+CW+22}" cy="${q.y}" r="5"/>`})
 if(narrow)s+=`<path class="p${all?' done':''}" d="${tr(P3.x,P3.y)}"/>`
 const br: any=$('br');if(br._h!==s){br.innerHTML=s;br._h=s}const moved=PAN.x||PAN.y||Object.keys(OFF).length;$('rst')!.hidden=!moved;if(open)place()}
function hdr(){const tot=lead.spent+A.reduce((x?: any,a?: any)=>x+a.spent,0),by: any={claude:lead.spent}
 A.forEach((a: any)=>by[a.prov]=(by[a.prov]||0)+a.spent)
 const R=10,C=2*Math.PI*R;let off=0,arcs=''
 Object.entries(by as Record<string,number>).forEach(([k,v])=>{if(v<=0)return;const len=Math.min(C,v/CAP*C);arcs+=`<circle class="sg" cx="12" cy="12" r="${R}" stroke="${PROV[k].c}" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}"/>`;off+=len})
 roll($('spent'),money(tot));$('ticks')!.innerHTML=`<circle class="bg" cx="12" cy="12" r="${R}"/>`+arcs
 const used=[...new Set(A.map((a: any)=>PROV[a.prov].n))];$('fsub')!.textContent=`${A.length} agents · ${used.join(', ')}`}
// popover
const CHEV='<svg class="cv2" width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',TICK='<svg class="tk2" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>'
const mname=(p?: any,m?: any)=>m.startsWith(p.n)?m:p.n+' '+m
function pop(a?: any){const p=PROV[a.prov],m=p.models[a.model]
 return `<div class="hd"><span class="lg">${img(a.prov)}</span><input data-k="name" value="${esc(a.name)}" aria-label="Agent name"><button class="x" data-x aria-label="Close"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div>
 <textarea class="job" data-k="role" rows="1" aria-label="Job">${esc(a.role)}</textarea>
 <div class="lb"><span>Model</span></div>
 <div class="dds">
  <div class="dd"><button class="ddb" data-dd aria-haspopup="listbox" aria-expanded="false"><span class="ic">${img(a.prov)}</span><span class="t">${p.n}</span>${CHEV}</button>
   <div class="ddm" role="listbox">${Object.keys(PROV).map(k=>`<button class="ddi pv" role="option" data-p="${k}" aria-selected="${k===a.prov}"><span class="ic">${img(k)}</span><span class="t">${PROV[k].n}</span>${k===a.prov?TICK:''}</button>`).join('')}</div></div>
  <div class="dd"><button class="ddb" data-dd aria-haspopup="listbox" aria-expanded="false"><span class="t">${m[0]}</span>${CHEV}</button>
   <div class="ddm" role="listbox">${p.models.map((x?: any,i?: any)=>`<button class="ddi" role="option" data-md="${i}" aria-selected="${i===a.model}"><span class="t">${x[0]}</span><span class="pr">${x[1]?'$'+x[1]:'Free'}</span>${i===a.model?TICK:''}</button>`).join('')}</div></div>
 </div>
 <div class="lb"><span>Spend limit</span></div>
 <div class="rng" role="slider" tabindex="0" aria-label="Spend limit in dollars" aria-valuemin="1" aria-valuemax="${maxFor(a)}" aria-valuenow="${a.limit}"><span class="strip">${Array.from({length:TICKS},(_,i)=>`<span class="tk${i%4===0?' mj':''}" data-v="${1+i/4}"><i></i></span>`).join('')}</span><span class="ctr"></span></div>
 <div class="amt"><button class="amtb num" data-lim aria-label="Type a spend limit" title="Type a limit"></button><input class="amti" data-limin inputmode="decimal" aria-label="Spend limit in dollars" hidden></div>
 <div class="facts" data-rh></div>
 <div class="lb"><span>Ask me before</span></div>
 <div class="tags">${RULES.filter(([k]: any)=>a.ask[k]).map(([k,t]: any)=>`<span class="tag">${t}<button data-unrule="${k}" aria-label="Stop asking before ${t.toLowerCase()}"><svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></span>`).join('')}${(a.custom||[]).map((t?: any,i?: any)=>`<span class="tag">${esc(t)}<button data-uncustom="${i}" aria-label="Remove ${esc(t)}"><svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></span>`).join('')}${!RULES.some(([k]: any)=>a.ask[k])&&!(a.custom||[]).length?'<span class="none">Never, it just runs</span>':''}
  <div class="dd addd"><button class="addt" data-dd aria-haspopup="listbox" aria-expanded="false"><svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>Add</button>
   <div class="ddm" role="listbox">${RULES.filter(([k]: any)=>!a.ask[k]).map(([k,t]: any)=>`<button class="ddi" role="option" data-pick="${k}"><span class="t">${t}</span></button>`).join('')}<input class="crule" data-crule placeholder="Something else, then Enter" aria-label="Write your own rule"></div></div>
 </div>
 <div class="ft"><span>${m[1]?'$'+m[1]+' per million words out':'Free on your own machine'}</span><button class="rm" data-rm>Remove agent</button></div>`}
function place(){const a=A.find((x: any)=>x.id===open),P: any=$('pop'),nd=sr.querySelector(`.nd[data-id="${open}"]`);if(!a||!nd){P.classList.remove('on');return}
 const cv: any=$('cv'),r=nd.getBoundingClientRect(),c=cv.getBoundingClientRect();let x=r.right-c.left+16,y=r.top-c.top-10;if(x+P.offsetWidth>c.width-12)x=r.left-c.left-P.offsetWidth-16
 P.style.maxHeight=(c.height-16)+'px';const h=P.offsetHeight||440;y=Math.max(8,Math.min(y,c.height-h-8));x=Math.min(Math.max(12,x),c.width-P.offsetWidth-12);P.style.left=x+'px';P.style.top=y+'px'}
function openPop(id?: any){const P: any=$('pop');if(open===id){return closePop()}open=id;const a=A.find((x: any)=>x.id===id);P.innerHTML=pop(a);paintLim(a,P.querySelector('.rng'));draw();P.classList.add('on');segs();place()}
function closePop(){open=null;$('pop')!.classList.remove('on');sr.querySelectorAll('.nd.sel').forEach(e=>e.classList.remove('sel'));$('cv')!.classList.remove('focus')}
function repop(){changed();const a=A.find((x: any)=>x.id===open);if(!a)return;$('pop')!.innerHTML=pop(a);paintLim(a,$('pop')!.querySelector('.rng'));segs();draw()}
function segs(){sr.querySelectorAll('.pop .seg').forEach(s=>{const b: any=s.querySelector('[aria-pressed=true]'),p: any=s.querySelector('.pill');if(b){p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}})}
function toast(t?: any){const e: any=$('toast');e.textContent=t;e.classList.add('on');clearTimeout((toast as any).t);(toast as any).t=setTimeout(()=>e.classList.remove('on'),2200)}
// events
$('layer')!.addEventListener('click',e=>{const t: any=e.target;if(t.closest('#add'))return addAgent();const q=t.closest('.q');if(q){e.stopPropagation();const a=A.find((x: any)=>x.id===q.dataset.q);if(t.closest('[data-ok]'))answer(a,1);else if(t.closest('[data-deny]'))answer(a,0);return}
 const nd=t.closest('.nd');if(nd)return openPop(nd.dataset.id)})
let DRAG: any=null,EAT=false
$('cv')!.addEventListener('pointerdown',e=>{if(e.button)return;const t: any=e.target;if(t.closest('.pop,.rst,.btn,#add,.q'))return
 const n=t.closest('.nd,.hub'),key=n?(n.dataset.id||n.id):null;DRAG={n,key,x0:e.clientX,y0:e.clientY,o:key?{...(OFF[key]||{x:0,y:0})}:{...PAN},moved:false,id:e.pointerId}})
on(window,'pointermove',(e: any)=>{if(!DRAG||e.pointerId!==DRAG.id)return;const dx=e.clientX-DRAG.x0,dy=e.clientY-DRAG.y0
 if(!DRAG.moved){if(Math.hypot(dx,dy)<5)return;DRAG.moved=true;(DRAG.n||$('cv')).classList.add(DRAG.n?'drag':'panning');if(DRAG.n)$('cv')!.setPointerCapture?.(e.pointerId)}
 const Z=LAY?LAY.Z:1
 if(DRAG.key){const k=DRAG.key,bs=LAY.base[k];OFF[k]={x:DRAG.o.x+dx/Z,y:DRAG.o.y+dy/Z};const q=at(k,DRAG.n);OFF[k]={x:q.x-bs.x-PAN.x,y:q.y-bs.y-PAN.y};lay()}
 else{PAN={x:DRAG.o.x+dx/Z,y:DRAG.o.y+dy/Z};lay()}})
on(window,'pointerup',(e: any)=>{if(!DRAG)return;if(DRAG.moved){EAT=true;setTimeout(()=>EAT=false,0);(DRAG.n||$('cv')).classList.remove('drag','panning')}DRAG=null})
$('cv')!.addEventListener('click',e=>{if(EAT){e.stopPropagation();e.preventDefault();EAT=false}},true)
$('cv')!.addEventListener('scroll',e=>{const c: any=e.currentTarget;if(c.scrollTop||c.scrollLeft){c.scrollTop=0;c.scrollLeft=0}})
$('rst')!.addEventListener('click',()=>{OFF={};PAN={x:0,y:0};const L: any=$('layer');L.classList.add('ease');lay();setTimeout(()=>L.classList.remove('ease'),450)})
$('layer')!.addEventListener('keydown',(e: any)=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.nd,.btn')){e.preventDefault();e.target.click()}})
const P: any=$('pop')
P.addEventListener('click',(e: any)=>{const a=A.find((x: any)=>x.id===open),t: any=e.target;if(!a)return
 if(t.closest('[data-x]'))return closePop()
 const pv=t.closest('.pv');if(pv){a.prov=pv.dataset.p;a.model=0;repop();toast(`${a.name} now runs on ${PROV[a.prov].n}`);return}
 const md=t.closest('[data-md]');if(md){a.model=+md.dataset.md;repop();return}
 const s=t.closest('.sw');if(s){a.ask[s.dataset.r]^=1;s.setAttribute('aria-checked',!!a.ask[s.dataset.r]);return}
 if(t.closest('[data-rm]')){if(A.length<2)return toast('A fleet needs one agent');A=A.filter((x: any)=>x!==a);closePop();draw();cb('onRemove',snap1(a));changed();toast(a.name+' removed')}})
P.addEventListener('input',(e: any)=>{changed();const k=e.target.dataset.k,a=A.find((x: any)=>x.id===open);if(!k||!a)return;a[k]=e.target.value||(k==='name'?'Untitled':'');const nd=sr.querySelector(`.nd[data-id="${a.id}"] b`);if(nd)nd.textContent=a.name;draw()})
const LEAD_CAP=o.leadBudget
const maxFor=(a: any)=>Math.max(1,Math.min(10,CAP-LEAD_CAP-A.filter((x: any)=>x!==a).reduce((s?: any,x?: any)=>s+x.limit,0)))
const perRun=(a: any)=>{const m=PROV[a.prov].models[a.model][1];return Math.max(.02,m*.012)}
const TICKS=37,TK=10,PER=4*TK
function paintLim(a?: any,g?: any){const mx=maxFor(a),w=g.clientWidth||320
 g.querySelector('.strip').style.transform=`translateX(${w/2-TK/2-(a.limit-1)*PER}px)`
 g.querySelectorAll('.tk').forEach((t: any)=>t.classList.toggle('off',+t.dataset.v>mx))
 g.setAttribute('aria-valuenow',a.limit);g.setAttribute('aria-valuemax',mx);g.setAttribute('aria-valuetext','$'+a.limit)
 roll(P.querySelector('[data-lim]'),'$'+a.limit.toFixed(2),!(P.querySelector('[data-lim]') as any).dataset.v)
 const md=PROV[a.prov].models[a.model],runs=md[1]?Math.floor(a.limit/perRun(a)):0,left=CAP-LEAD_CAP-A.reduce((s?: any,x?: any)=>s+x.limit,0)
 P.querySelector('[data-rh]')!.innerHTML=`${md[1]?`About <b>${runs}</b> runs`:'Runs locally, free'} · <b>$${Math.max(0,+left.toFixed(2))}</b> of $${CAP} left in the fleet`}
const setLim=(a?: any,g?: any)=>{changed();paintLim(a,g);const n=sr.querySelector(`.nd[data-id="${a.id}"] .r3`);if(n)n.innerHTML=n.innerHTML.replace(/of \$[\d.]+/,'of $'+(+a.limit.toFixed(2)));tick(a)}
P.addEventListener('pointerdown',(e: any)=>{const g=e.target.closest('.rng');if(!g)return;const a=A.find((x: any)=>x.id===open),x0=e.clientX,l0=a.limit,mx=maxFor(a),st=g.querySelector('.strip'),w=g.clientWidth;let moved=false
 g.setPointerCapture(e.pointerId);g.classList.add('drag')
 g.onpointermove=(ev: any)=>{const dx=ev.clientX-x0;if(Math.abs(dx)>3)moved=true;const f=Math.max(1,Math.min(mx,l0-dx/PER));st.style.transform=`translateX(${w/2-TK/2-(f-1)*PER}px)`;const v=Math.round(f);if(v!==Math.round(a.limit)||v!==a.limit){a.limit=v;setLim(a,g)}}
 g.onpointerup=(ev: any)=>{g.onpointermove=null;g.classList.remove('drag');if(!moved){const b=g.getBoundingClientRect();a.limit=Math.max(1,Math.min(mx,Math.round(a.limit)+(ev.clientX<b.left+b.width/2?-1:1)))}setLim(a,g)}})
P.addEventListener('click',(e: any)=>{const a=A.find((x: any)=>x.id===open),t: any=e.target;if(!a)return
 const u=t.closest('[data-unrule]');if(u){a.ask[u.dataset.unrule]=0;repop();return}
 const c=t.closest('[data-uncustom]');if(c){a.custom.splice(+c.dataset.uncustom,1);repop();return}
 const k=t.closest('[data-pick]');if(k){a.ask[k.dataset.pick]=1;repop();toast(`${a.name} will ask before ${RULES.find((x: any)=>x[0]===k.dataset.pick)[1].toLowerCase()}`);return}
 if(t.closest('[data-crule]'))e.stopPropagation()})
P.addEventListener('keydown',(e: any)=>{if(!e.target.matches('[data-crule]')||e.key!=='Enter')return;const a=A.find((x: any)=>x.id===open),v=e.target.value.trim();if(!a||!v)return;(a.custom||(a.custom=[])).push(v);repop();toast(`${a.name} will ask before: ${v}`)})
P.addEventListener('click',(e: any)=>{const d=e.target.closest('[data-dd]');if(e.target.closest('[data-crule]'))return;P.querySelectorAll('.dd.open').forEach((x: any)=>{if(!d||x!==d.parentNode){x.classList.remove('open');x.querySelector('[data-dd]')!.setAttribute('aria-expanded','false')}});if(d){const o=d.parentNode.classList.toggle('open');d.setAttribute('aria-expanded',o)}},true)
P.addEventListener('click',(e: any)=>{const b=e.target.closest('[data-lim]');if(!b)return;const a=A.find((x: any)=>x.id===open),i: any=P.querySelector('[data-limin]');b.hidden=true;i.hidden=false;i.value=(+a.limit.toFixed(2))+'';i.focus();i.select()})
function commitLim(cancel?: any){const i: any=P.querySelector('[data-limin]');if(!i||i.hidden)return;const a=A.find((x: any)=>x.id===open),b: any=P.querySelector('[data-lim]'),mx=maxFor(a)
 if(!cancel){const v=parseFloat(i.value.replace(/[^0-9.]/g,''));if(isFinite(v)&&v>0){const c=Math.round(Math.max(.5,Math.min(mx,v))*100)/100;if(c<v)toast(mx>=10?`Capped at $${c}, the most one agent can have`:`Capped at $${c}, that is what the fleet has left`);a.limit=c}}
 i.hidden=true;b.hidden=false;setLim(a,P.querySelector('.rng'))}
P.addEventListener('keydown',(e: any)=>{if(e.target.matches('[data-limin]')){if(e.key==='Enter'){e.preventDefault();commitLim()}else if(e.key==='Escape'){e.stopPropagation();commitLim(true)}}})
P.addEventListener('focusout',(e: any)=>{if(e.target.matches('[data-limin]'))commitLim()})
P.addEventListener('keydown',(e: any)=>{const g=e.target.closest('.rng');if(!g)return;const a=A.find((x: any)=>x.id===open);if(e.key==='ArrowRight'||e.key==='ArrowUp')a.limit=Math.min(maxFor(a),a.limit+1);else if(e.key==='ArrowLeft'||e.key==='ArrowDown')a.limit=Math.max(1,a.limit-1);else return;e.preventDefault();setLim(a,g)})
on(sr,'pointerdown',(e: any)=>{if(open&&!e.target.closest('.pop')&&!e.target.closest('.nd'))closePop()})
on(sr,'keydown',(e: any)=>{if(e.key==='Escape'&&open)closePop()})
function addAgent(){if(A.length>=6)return toast('Six agents is the most here');const ps=['mistral','grok','llama'],a=mk({name:'New agent',role:'Tell it what to do',prov:ps[A.length%3],model:0});A.push(a);draw();openPop(a.id);cb('onAdd',snap1(a));changed();toast('Branch added');setTimeout(()=>{const i: any=P.querySelector('[data-k=name]');i&&i.select()},80)}
function setTheme(d?: any,user?: any){const R: any=sr.querySelector('.afl');R.classList.add('swap');R.classList.toggle('dark',d);const t=$('thm');if(t)t.textContent=d?T.light:T.dark;requestAnimationFrame(()=>requestAnimationFrame(()=>R.classList.remove('swap')));if(user)cb('onThemeChange',d?'dark':'light')}
if($('thm'))$('thm')!.onclick=()=>setTheme(!sr.querySelector('.afl')!.classList.contains('dark'),true)
api.theme=(d: any)=>setTheme(d==='dark',false)
// run: the lead plans, each branch works, one waits at its gate, all merge into Ship
let timers: any=[];const later=(f?: any,ms?: any)=>timers.push(setTimeout(f,ms));cleanup.push(()=>timers.forEach(clearTimeout))
function setRun(on?: any){running=on;const b: any=$('run');b.className='run'+(on?' stop':'');b.innerHTML=on?'<span class="spin"></span>'+esc(T.stop):esc(T.run)}
function roll(el?: any,t?: any,now?: any){if(el.dataset.v===t)return;const T=performance.now();if(!now&&el._t&&T-el._t<140)return;el._t=T
 const prev=el.dataset.v||'';el.dataset.v=t;el.innerHTML=[...t].map((c,i)=>`<span class="dg${prev&&prev.length===t.length&&prev[i]===c?'':(prev?' in':'')}">${c===' '?'&nbsp;':c}</span>`).join('')}
function tick(a?: any){const n=sr.querySelector(`.nd[data-id="${a.id}"]`);if(!n)return draw()
 roll(n.querySelector('[data-k=sp]'),money(a.spent));roll(n.querySelector('[data-k=tm]'),dur(a.t))
 ;(n.querySelector('.bar i') as any).style.width=Math.min(100,a.spent/a.limit*100)+'%';const st=n.querySelector('.st');if(st&&a.st==='work')st.querySelector('svg')!.outerHTML=ICON.work(a);hdr()}
function work(a?: any,cost?: any,ms?: any,then?: any){a.st='work';draw();const t0=performance.now(),s0=a.spent,t00=a.t||0;(function step(){if(dead||!running||a.st!=='work')return;const k=Math.min(1,(performance.now()-t0)/ms);a.spent=s0+cost*k;a.t=t00+(performance.now()-t0)/1000*9;tick(a);if(k<1)requestAnimationFrame(step);else then&&then()})()}
function start(){cb('onRun',snap());closePop();lead={st:'work',spent:0};A.forEach((a: any)=>{a.spent=0;a.t=0;a.st='idle';a.asked=0});setRun(true);draw()
 const t0=performance.now();(function s(){if(dead||!running)return;const k=Math.min(1,(performance.now()-t0)/1100);lead.spent=.24*k;hdr();if(k<1)requestAnimationFrame(s);else{lead.st='done';draw();A.forEach((a?: any,i?: any)=>later(()=>work(a,.5+i*.2,1900+i*450,()=>needs(a)),i*260))}})()}
function needs(a?: any){if(!running)return;if(a.ask.email&&!a.asked){a.asked=1;a.st='ask';a.why='Email the post to 3 people?';draw();toast(a.name+' is waiting for you');return}a.st='done';draw();check()}
function answer(a?: any,ok?: any){cb('onApprove',snap1(a),ok);if(!o.simulate)return;const q=sr_q(a);if(q&&!q.classList.contains('out')){q.classList.add('out');settle(420);return setTimeout(()=>answer(a,ok),340)}toast(ok?`${a.name} can go ahead`:`${a.name} skipped sending`);work(a,ok?.3:.05,ok?900:400,()=>{a.st='done';draw();check()})}
function check(){if(A.every((a: any)=>a.st==='done')){setRun(false);draw();cb('onDone',snap(),+(lead.spent+A.reduce((x?: any,a?: any)=>x+a.spent,0)).toFixed(2));toast('All branches merged · '+$('spent')!.dataset.v+' spent')}}
$('run')!.onclick=()=>{if(!o.simulate){cb(running?'onStop':'onRun',snap());return}if(running){cb('onStop',snap());timers.forEach(clearTimeout);timers=[];setRun(false);A.forEach((a: any)=>{if(a.st!=='done')a.st='idle'});if(lead.st==='work')lead.st='idle';draw();toast('Stopped')}else start()}
const ro=new ResizeObserver(()=>{if(!dead)draw()});ro.observe($('cv')!);cleanup.push(()=>ro.disconnect())
draw();requestAnimationFrame(draw)
// demo tour: stops on the first real touch, back after 6s idle
let tour=0
const wait=(ms: any)=>new Promise<void>((r,j)=>{const t=tour;setTimeout(()=>t===tour?r():j(),ms)})
const tap=async (el: any)=>{if(!el)return;el.style.transition='transform .16s';el.style.scale='.97';await wait(140);el.style.scale='';el.click()}
async function demo(){if(dead)return;++tour;TOURING=true;try{await wait(5500)
 await tap(sr.querySelector('.nd[data-id="a2"]'));await wait(1500)
 await tap(P.querySelector('.dd [data-dd]'));await wait(700);await tap(P.querySelector('.pv[data-p="gemini"]'));await wait(1000);await tap(P.querySelector('.dd [data-dd]'));await wait(700);await tap(P.querySelector('.pv[data-p="claude"]'));await wait(900)
 closePop();await wait(600);await tap($('run'));await wait(4800)
 await tap(sr.querySelector('.q [data-ok]'));await wait(4500)}catch(e){}TOURING=false}
const touch: any=(e: any)=>{if(!e.isTrusted)return;tour++;TOURING=false;clearTimeout(touch.t);if(o.autoplay)touch.t=setTimeout(()=>{if(!running&&!dead)demo()},o.autoplayIdle)};cleanup.push(()=>clearTimeout(touch.t))
on(sr,'pointerdown',touch,true);on(sr,'keydown',touch,true)
if(o.autoplay)demo()
if(o.theme==='dark')setTheme(true,false)

api.apply=(list: any)=>{let fresh=false;list.forEach((x: any)=>{let a=A.find((y: any)=>y.id===x.id);if(!a){a=mk(JSON.parse(JSON.stringify(x)));A.push(a);fresh=true}Object.assign(a,{st:x.st??a.st,spent:x.spent??a.spent,t:x.t??a.t,why:x.why??a.why})});
 A=A.filter((a: any)=>list.some((x: any)=>x.id===a.id));const anyWork=A.some((a: any)=>a.st==='work'||a.st==='ask');setRun(anyWork);if(anyWork&&lead.st==='idle')lead.st='done';draw()}

  return () => { dead = true; tour++; cleanup.forEach((f) => f()) }
}

function toneCss(c?: { light?: Tone; dark?: Tone }) {
  const v = (t?: Tone) => Object.entries(t || {}).map(([k, x]) => `--${k}:${x}`).join(";")
  return c ? `.afl{${v(c.light)}}.afl.dark{${v(c.dark)}}` : ""
}

export default function AgentFleet(props: AgentFleetProps) {
  const {
    agents = DEMO_AGENTS, providers = DEMO_PROVIDERS, rules = DEMO_RULES, budget = 20, leadBudget = 4,
    goal = "Launch week", goalNote = "Goal · due Friday", simulate = true, text, theme = "light", themeSwitch = true, colors,
    height = 640, backdrop = true, autoplay, autoplayIdle = 6000, fontFamily = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
    loadFont = true, className, style,
  } = props
  const host = useRef<HTMLDivElement>(null), P = useRef(props), api = useRef<any>({})
  P.current = props
  const live = !(autoplay ?? backdrop)
  useEffect(() => {
    if (!loadFont || typeof document === "undefined" || document.querySelector("link[data-afl-font]")) return
    const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.aflFont = "1"
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"; document.head.appendChild(l)
  }, [loadFont])
  useEffect(() => {
    const el = host.current; if (!el) return
    const sr = el.shadowRoot || el.attachShadow({ mode: "open" })
    const T = { ...TEXT, ...text }
    const stop = mount(sr, { agents, providers, rules, budget, leadBudget, goal, goalNote, simulate, themeSwitch, theme, dark: theme === "dark", backdrop, autoplay: autoplay ?? backdrop, autoplayIdle, live: true }, T, P, api.current)
    return stop
    // the fleet keeps its own state while mounted; these props rebuild it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers, rules, budget, leadBudget, goal, goalNote, simulate, themeSwitch, backdrop, autoplay, autoplayIdle, JSON.stringify(text || {})])
  // with simulate off, states come back from the app through `agents`
  useEffect(() => { if (!simulate && api.current.apply) api.current.apply(agents) }, [agents, simulate])
  useEffect(() => { api.current.theme?.(theme) }, [theme])
  void live
  return (
    <div ref={host} className={className}
      style={{ display: "block", width: "100%", "--ff": fontFamily, "--h": `${height}px`, ...style } as React.CSSProperties}>
      <style>{toneCss(colors) ? "" : ""}</style>
    </div>
  )
}
```
