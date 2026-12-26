# Prompt: "AgentBudget", a spending limit for an AI agent

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `AgentBudget.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** a small pill that says how much of an AI agent's money is used, and a flat card for the corner of a dashboard.
> - **Click the pill** and the card pulls away from it like a drop: a neck forms, thins and breaks. Click again, or outside, and it goes back in.
> - **The bar is dithered** in the colour of who spent the money. Hover a row and only its part stays lit.
> - **Drag the line** in the bar to move the limit. "Stops in 15 min" changes with it. It cannot go below what is already spent.
> - **At the limit the agent stops and asks:** Stop, or Add $2.
> - **Pause and Resume** send a ripple of dots over the card. Pause takes the colour out of the bar as it passes, Resume brings it back.
> - **Dark / Light** switches the theme from the card, with the same ripple.
> - **Autoplay (on by default, demo only):** it shows all of this silently and calls none of your callbacks. One round takes about 15 s. A click, a key or the mouse moving over it hands it over; it starts again after 3 s of quiet.

## Exact measurements
| part | value |
|---|---|
| page | `#f3f3f2`, one screen tall, the component in the middle |
| pill | 78 x 34, radius 17; 16px ring, one arc for each model |
| card | 340 wide (smaller on narrow screens), 303 tall with three rows, 16px padding, radius 16, 14px under the pill |
| light (default) | card `#ffffff`, text `#161617`, grey text `#76767b`, line `#ececec` |
| dark | card `#0c0c0d`, text `#ffffff`, grey text `#8b8b8f`, line `#222224` |
| money | Geist 500, 38px / 42px, -.035em, tabular; prices Geist 400 13.5px |
| text | Inter 400, 13.5px / 20px; buttons 500 |
| bar | 28px tall, 4px cells, 8 x 8 ordered dither; the limit line is 3 x 36 |
| rows | 32px each: 16px logo, name, grey detail, price |
| drop | position spring 170 / 10.5, size spring 230 / 25; the neck breaks at an 18px gap; blur 5 and a hard edge melt the shapes |
| ripple | 1500 ms from the button, a second fainter ring 14% behind, dots grow and shrink with the wave |

## Props (`AgentBudgetProps`)
| prop | type | notes |
|---|---|---|
| `title` | `string` | the job |
| `models` | `BudgetModel[]` | who spent what; leave out for the demo job |
| `limit` | `number` | 5 |
| `minutes` | `number` | how long the agent has worked; also gives "Stops in 15 min" |
| `estimate` | `number` | what the whole job will cost, if you know it |
| `running` | `boolean` | false shows it paused (true) |
| `done` | `boolean` | the job is finished |
| `max` | `number` | the money at the right end of the bar (8, or 1.6 x the limit) |
| `step` | `number` | the limit moves in steps of this (0.1) |
| `addAmount` | `number` | "Add $2" (2) |
| `format` | `(n: number) => string` | how money is written ("$3.42") |
| `open` | `boolean` | open or closed; it can still be clicked |
| `pill` | `boolean` | false: no pill, the card is always open (true) |
| `width` | `number` | the card (340); gets smaller by itself where there is less room |
| `theme` | `"light" \| "dark"` | "light" |
| `themeButton` | `boolean` | the Dark / Light word on the card (true) |
| `onTheme` | `(theme: "light" \| "dark") => void` |  |
| `numberFont` | `string` | font of the money ("Geist") |
| `onLimitChange` | `(limit: number) => void` | the line was let go, or money was added |
| `onLimitReached` | `(limit: number) => void` | stop your agent here |
| `onPause` | `() => void` |  |
| `onResume` | `() => void` |  |
| `onAdd` | `(amount: number) => void` |  |
| `onStop` | `() => void` |  |
| `onOpenChange` | `(open: boolean) => void` |  |
| `sound` | `boolean` |  |
| `volume` | `number` | 0–1 (1) |
| `speed` | `number` | demo: money per second (0.11) |
| `autoplay` | `boolean` |  |
| `idleDelay` | `number` | 3000 |
| `loadFont` | `boolean` | adds Inter and Geist from Google Fonts (true) |
| `backdrop` | `boolean` |  |
| `background` | `string` | the backdrop's colour (#f3f3f2) |
| `className` | `string` |  |
| `style` | `CSSProperties` | on the outer element |

### `BudgetModel`
| field | type | notes |
|---|---|---|
| `id` | `string` |  |
| `name` | `string` | "Claude" |
| `logo` | `string` | image address or data URI |
| `cost` | `number` | spent so far |
| `color` | `string` | its part of the bar; leave out for black on light and white on dark |
| `detail` | `string` | grey words after the name, "6 pages" |
| `mono` | `boolean` | a black logo: turned white on dark |

## In a real product
```tsx
<AgentBudget backdrop={false} title="Launch the spring sale" limit={5} minutes={run.minutes} estimate={6.8} running={run.active} done={run.done}
  models={[{ id: "claude", name: "Claude", logo: "/claude.svg", cost: run.claude, color: "#e07b56", detail: "6 pages" }]}
  onLimitReached={() => agent.pause()} onAdd={() => agent.resume()} onLimitChange={(limit) => save(limit)}
  onPause={() => agent.pause()} onResume={() => agent.resume()} onStop={() => agent.stop()} />
```
The component shows and asks; **your code must really stop the agent**, and your server should hold the same limit. Update `models` as money is spent and the numbers and the bar follow smoothly. As a fixed dashboard tile use `pill={false}`.

## Behaviour
- Keys: Enter opens, the arrow keys move the limit by one step, Escape closes. Mouse, touch and pen work.
- Reduced motion: no autoplay, no drop and no ripple; the card is simply open.
- Sounds are made in code and play only on what a person does.
- It draws only while something moves and rests off screen. No dependencies.

## The code
```tsx
"use client";
/**
 * AgentBudget — a spending limit for an AI agent, small enough for the corner of a dashboard. React 18/19, no dependencies.
 *
 *  The pill shows how much of the limit is used. Click it and the card pulls away from it like a drop; click again and it goes back.
 *  The bar is dithered in the colour of who spent the money. Hover a row and only its part of the bar stays lit.
 *  Drag the line in the bar to move the limit; it cannot go below what is already spent.
 *  At the limit the agent stops and asks: Stop, or Add $2. Pause and Resume send a ripple of dots over the card that takes the colour out, or brings it back.
 *  Real use: pass `models` with what each has cost so far, `limit` and `minutes`, and act on the callbacks. Without `models` it plays a demo job.
 *  Autoplay (demo, on by default, only without `models`): shows all of this silently and calls none of your callbacks. Touching it, or moving the mouse
 *    over it, hands it over; it starts again after `idleDelay` ms of quiet. Set autoplay={false} in a real product.
 *  backdrop (default true): the grey area around it. backdrop={false} is just the pill, and the card opens over what is below it.
 *  pill={false}: no pill, the card is always open, as one tile of a dashboard.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type BudgetModel = {
  id: string;
  name: string;                // "Claude"
  logo: string;                // image address or data URI
  cost: number;                // spent so far
  color?: string;              // its part of the bar; leave out for black on light and white on dark
  detail?: string;             // grey words after the name, "6 pages"
  mono?: boolean;              // a black logo: turned white on dark
};
export type AgentBudgetProps = {
  title?: string;                          // the job
  models?: BudgetModel[];                  // who spent what; leave out for the demo job
  limit?: number;                          // 5
  minutes?: number;                        // how long the agent has worked; also gives "Stops in 15 min"
  estimate?: number;                       // what the whole job will cost, if you know it
  running?: boolean;                       // false shows it paused (true)
  done?: boolean;                          // the job is finished
  max?: number;                            // the money at the right end of the bar (8, or 1.6 x the limit)
  step?: number;                           // the limit moves in steps of this (0.1)
  addAmount?: number;                      // "Add $2" (2)
  format?: (n: number) => string;          // how money is written ("$3.42")
  open?: boolean;                          // open or closed; it can still be clicked
  pill?: boolean;                          // false: no pill, the card is always open (true)
  width?: number;                          // the card (340); gets smaller by itself where there is less room
  theme?: "light" | "dark";                // "light"
  themeButton?: boolean;                   // the Dark / Light word on the card (true)
  onTheme?: (theme: "light" | "dark") => void;
  numberFont?: string;                     // font of the money ("Geist")
  onLimitChange?: (limit: number) => void; // the line was let go, or money was added
  onLimitReached?: (limit: number) => void;// stop your agent here
  onPause?: () => void;
  onResume?: () => void;
  onAdd?: (amount: number) => void;
  onStop?: () => void;
  onOpenChange?: (open: boolean) => void;
  sound?: boolean;
  volume?: number;                         // 0–1 (1)
  speed?: number;                          // demo: money per second (0.11)
  autoplay?: boolean;
  idleDelay?: number;                      // 3000
  loadFont?: boolean;                      // adds Inter and Geist from Google Fonts (true)
  backdrop?: boolean;
  background?: string;                     // the backdrop's colour (#f3f3f2)
  className?: string;
  style?: CSSProperties;                   // on the outer element
};

const LOGO = { claude: "data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNsYXVkZTwvdGl0bGU+PHBhdGggZD0iTTQuNzA5IDE1Ljk1NWw0LjcyLTIuNjQ3LjA4LS4yMy0uMDgtLjEyOEg5LjJsLS43OS0uMDQ4LTIuNjk4LS4wNzMtMi4zMzktLjA5Ny0yLjI2Ni0uMTIyLS41NzEtLjEyMUwwIDExLjc4NGwuMDU1LS4zNTIuNDgtLjMyMS42ODYuMDYgMS41Mi4xMDMgMi4yNzguMTU4IDEuNjUyLjA5NyAyLjQ0OS4yNTVoLjM4OWwuMDU1LS4xNTctLjEzNC0uMDk4LS4xMDMtLjA5Ny0yLjM1OC0xLjU5Ni0yLjU1Mi0xLjY4OC0xLjMzNi0uOTcyLS43MjQtLjQ5MS0uMzY0LS40NjItLjE1OC0xLjAwOC42NTYtLjcyMi44ODEuMDYuMjI1LjA2MS44OTMuNjg2IDEuOTA4IDEuNDc2IDIuNDkxIDEuODMzLjM2NS4zMDQuMTQ1LS4xMDMuMDE5LS4wNzMtLjE2NC0uMjc0LTEuMzU1LTIuNDQ2LTEuNDQ2LTIuNDktLjY0NC0xLjAzMi0uMTctLjYxOWEyLjk3IDIuOTcgMCAwMS0uMTA0LS43MjlMNi4yODMuMTM0IDYuNjk2IDBsLjk5Ni4xMzQuNDIuMzY0LjYyIDEuNDE0IDEuMDAyIDIuMjI5IDEuNTU1IDMuMDMuNDU2Ljg5OC4yNDMuODMyLjA5MS4yNTVoLjE1OFY5LjAxbC4xMjgtMS43MDYuMjM3LTIuMDk1LjIzLTIuNjk1LjA4LS43Ni4zNzYtLjkxLjc0Ny0uNDkyLjU4NC4yOC40OC42ODUtLjA2Ny40NDQtLjI4NiAxLjg1MS0uNTU5IDIuOTAzLS4zNjQgMS45NDJoLjIxMmwuMjQzLS4yNDIuOTg1LTEuMzA2IDEuNjUyLTIuMDY0LjczLS44Mi44NS0uOTA0LjU0Ny0uNDMxaDEuMDMzbC43NiAxLjEyOS0uMzQgMS4xNjYtMS4wNjQgMS4zNDctLjg4MSAxLjE0Mi0xLjI2NCAxLjctLjc5IDEuMzYuMDczLjExLjE4OC0uMDIgMi44NTYtLjYwNiAxLjU0My0uMjggMS44NDEtLjMxNS44MzMuMzg4LjA5MS4zOTUtLjMyOC44MDctMS45NjkuNDg2LTIuMzA5LjQ2Mi0zLjQzOS44MTMtLjA0Mi4wMy4wNDkuMDYxIDEuNTQ5LjE0Ni42NjIuMDM2aDEuNjIybDMuMDIuMjI1Ljc5LjUyMi40NzQuNjM4LS4wNzkuNDg1LTEuMjE1LjYyLTEuNjQtLjM4OS0zLjgyOS0uOTEtMS4zMTItLjMyOWgtLjE4MnYuMTFsMS4wOTMgMS4wNjggMi4wMDYgMS44MSAyLjUwOSAyLjMzLjEyNy41NzgtLjMyMi40NTUtLjM0LS4wNDktMi4yMDUtMS42NTctLjg1MS0uNzQ3LTEuOTI2LTEuNjJoLS4xMjh2LjE3bC40NDQuNjQ5IDIuMzQ1IDMuNTIxLjEyMiAxLjA4LS4xNy4zNTMtLjYwOC4yMTMtLjY2OC0uMTIyLTEuMzc0LTEuOTI1LTEuNDE1LTIuMTY3LTEuMTQzLTEuOTQzLS4xNC4wOC0uNjc0IDcuMjU0LS4zMTYuMzctLjcyOS4yOC0uNjA3LS40NjEtLjMyMi0uNzQ3LjMyMi0xLjQ3Ni4zODktMS45MjQuMzE1LTEuNTMuMjg2LTEuOS4xNy0uNjMyLS4wMTItLjA0Mi0uMTQuMDE4LTEuNDM0IDEuOTY3LTIuMTggMi45NDUtMS43MjYgMS44NDUtLjQxNC4xNjQtLjcxNy0uMzcuMDY3LS42NjIuNDAxLS41ODkgMi4zODgtMy4wMzYgMS40NC0xLjg4Mi45My0xLjA4Ni0uMDA2LS4xNThoLS4wNTVMNC4xMzIgMTguNTZsLTEuMTMuMTQ2LS40ODctLjQ1Ni4wNjEtLjc0Ni4yMzEtLjI0MyAxLjkwOC0xLjMxMi0uMDA2LjAwNnoiIGZpbGw9IiNEOTc3NTciIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==", chatgpt: "data:image/svg+xml;base64,PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgaGVpZ2h0PSIxZW0iIHN0eWxlPSJmbGV4Om5vbmU7bGluZS1oZWlnaHQ6MSIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMWVtIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5PcGVuQUk8L3RpdGxlPjxwYXRoIGQ9Ik05LjIwNSA4LjY1OHYtMi4yNmMwLS4xOS4wNzItLjMzMy4yMzgtLjQyOGw0LjU0My0yLjYxNmMuNjE5LS4zNTcgMS4zNTYtLjUyMyAyLjExNy0uNTIzIDIuODU0IDAgNC42NjIgMi4yMTIgNC42NjIgNC41NjYgMCAuMTY3IDAgLjM1Ny0uMDI0LjU0N2wtNC43MS0yLjc1OWEuNzk3Ljc5NyAwIDAwLS44NTYgMGwtNS45NyAzLjQ3M3ptMTAuNjA5IDguOFYxMi4wNmMwLS4zMzMtLjE0My0uNTctLjQyOS0uNzM3bC01Ljk3LTMuNDczIDEuOTUtMS4xMThhLjQzMy40MzMgMCAwMS40NzYgMGw0LjU0MyAyLjYxN2MxLjMwOS43NiAyLjE4OSAyLjM3OCAyLjE4OSAzLjk0OCAwIDEuODA4LTEuMDcgMy40NzMtMi43NiA0LjE2M3pNNy44MDIgMTIuNzAzbC0xLjk1LTEuMTQyYy0uMTY3LS4wOTUtLjIzOS0uMjM4LS4yMzktLjQyOFY1Ljg5OWMwLTIuNTQ1IDEuOTUtNC40NzIgNC41OTEtNC40NzIgMSAwIDEuOTI3LjMzMyAyLjcxMi45MjhMOC4yMyA1LjA2N2MtLjI4NS4xNjYtLjQyOC40MDQtLjQyOC43Mzd2Ni44OTh6TTEyIDE1LjEyOGwtMi43OTUtMS41N3YtMy4zM0wxMiA4LjY1OGwyLjc5NSAxLjU3djMuMzNMMTIgMTUuMTI4em0xLjc5NiA3LjIzYy0xIDAtMS45MjctLjMzMi0yLjcxMi0uOTI3bDQuNjg2LTIuNzEyYy4yODUtLjE2Ni40MjgtLjQwNC40MjgtLjczN3YtNi44OThsMS45NzQgMS4xNDJjLjE2Ny4wOTUuMjM4LjIzOC4yMzguNDI4djUuMjMzYzAgMi41NDUtMS45NzQgNC40NzItNC42MTQgNC40NzJ6bS01LjYzNy01LjMwM2wtNC41NDQtMi42MTdjLTEuMzA4LS43NjEtMi4xODgtMi4zNzgtMi4xODgtMy45NDhBNC40ODIgNC40ODIgMCAwMTQuMjEgNi4zMjd2NS40MjNjMCAuMzMzLjE0My41NzEuNDI4LjczOGw1Ljk0NyAzLjQ0OS0xLjk1IDEuMTE4YS40MzIuNDMyIDAgMDEtLjQ3NiAwem0tLjI2MiAzLjljLTIuNjg4IDAtNC42NjItMi4wMjEtNC42NjItNC41MTkgMC0uMTkuMDI0LS4zOC4wNDctLjU3bDQuNjg2IDIuNzFjLjI4Ni4xNjcuNTcxLjE2Ny44NTYgMGw1Ljk3LTMuNDQ4djIuMjZjMCAuMTktLjA3LjMzMy0uMjM3LjQyOGwtNC41NDMgMi42MTZjLS42MTkuMzU3LTEuMzU2LjUyMy0yLjExNy41MjN6bTUuODk5IDIuODNhNS45NDcgNS45NDcgMCAwMDUuODI3LTQuNzU2QzIyLjI4NyAxOC4zMzkgMjQgMTUuODQgMjQgMTMuMjk2YzAtMS42NjUtLjcxMy0zLjI4Mi0xLjk5OC00LjQ0OC4xMTktLjUuMTktLjk5OS4xOS0xLjQ5OCAwLTMuNDAxLTIuNzU5LTUuOTQ3LTUuOTQ2LTUuOTQ3LS42NDIgMC0xLjI2LjA5NS0xLjg4LjMxQTUuOTYyIDUuOTYyIDAgMDAxMC4yMDUgMGE1Ljk0NyA1Ljk0NyAwIDAwLTUuODI3IDQuNzU3QzEuNzEzIDUuNDQ3IDAgNy45NDUgMCAxMC40OWMwIDEuNjY2LjcxMyAzLjI4MyAxLjk5OCA0LjQ0OC0uMTE5LjUtLjE5IDEtLjE5IDEuNDk5IDAgMy40MDEgMi43NTkgNS45NDYgNS45NDYgNS45NDYuNjQyIDAgMS4yNi0uMDk1IDEuODgtLjMwOWE1Ljk2IDUuOTYgMCAwMDQuMTYyIDEuNzEzeiI+PC9wYXRoPjwvc3ZnPg==", gemini: "data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkdlbWluaTwvdGl0bGU+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9IiMzMTg2RkYiPjwvcGF0aD48cGF0aCBkPSJNMjAuNjE2IDEwLjgzNWExNC4xNDcgMTQuMTQ3IDAgMDEtNC40NS0zLjAwMSAxNC4xMTEgMTQuMTExIDAgMDEtMy42NzgtNi40NTIuNTAzLjUwMyAwIDAwLS45NzUgMCAxNC4xMzQgMTQuMTM0IDAgMDEtMy42NzkgNi40NTIgMTQuMTU1IDE0LjE1NSAwIDAxLTQuNDUgMy4wMDFjLS42NS4yOC0xLjMxOC41MDUtMi4wMDIuNjc4YS41MDIuNTAyIDAgMDAwIC45NzVjLjY4NC4xNzIgMS4zNS4zOTcgMi4wMDIuNjc3YTE0LjE0NyAxNC4xNDcgMCAwMTQuNDUgMy4wMDEgMTQuMTEyIDE0LjExMiAwIDAxMy42NzkgNi40NTMuNTAyLjUwMiAwIDAwLjk3NSAwYy4xNzItLjY4NS4zOTctMS4zNTEuNjc3LTIuMDAzYTE0LjE0NSAxNC4xNDUgMCAwMTMuMDAxLTQuNDUgMTQuMTEzIDE0LjExMyAwIDAxNi40NTMtMy42NzguNTAzLjUwMyAwIDAwMC0uOTc1IDEzLjI0NSAxMy4yNDUgMCAwMS0yLjAwMy0uNjc4eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1nZW1pbmktMi1fUl8wXykiPjwvcGF0aD48ZGVmcz48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfIiB4MT0iNyIgeDI9IjExIiB5MT0iMTUuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjMDhCOTYyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDhCOTYyIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8iIHgxPSI4IiB4Mj0iMTEuNSIgeTE9IjUuNSIgeTI9IjExIj48c3RvcCBzdG9wLWNvbG9yPSIjRjk0NTQzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRjk0NTQzIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTItX1JfMF8iIHgxPSIzLjUiIHgyPSIxNy41IiB5MT0iMTMuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjRkFCQzEyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuNDYiIHN0b3AtY29sb3I9IiNGQUJDMTIiIHN0b3Atb3BhY2l0eT0iMCI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==" };
const DEMO: BudgetModel[] = [
  { id: "claude", name: "Claude", logo: LOGO.claude, cost: 0, color: "#e07b56" },
  { id: "chatgpt", name: "ChatGPT", logo: LOGO.chatgpt, cost: 0, mono: true },
  { id: "gemini", name: "Gemini", logo: LOGO.gemini, cost: 0, color: "#4a8cff" },
];
/* the demo job: total spent, what each has cost by then, and how much it has made */
const JOB = 6.8, RATE = 0.0877, AT = [0, 3.42, 5, JOB], COST = [[0, 2.1, 3.1, 4.2], [0, 0.88, 1.32, 1.86], [0, 0.44, 0.58, 0.74]], MADE = [[0, 6, 9, 12], [0, 4, 6, 8], [0, 31, 40, 48]], THING = ["pages", "images", "websites"];
const along = (a: number[], s: number) => { let i = 0; while (i < 2 && s > AT[i + 1]) i++; return a[i] + ((a[i + 1] - a[i]) * (s - AT[i])) / (AT[i + 1] - AT[i]); };

/* ---------------------------------------------------------------- sound */
let ac: AudioContext | null = null;
function tone(f: number, f2: number, v: number, len: number, type: OscillatorType = "sine", wait = 0) {
  try {
    ac = ac || new (window.AudioContext || (window as any).webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime + 0.003 + wait, o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(Math.max(0.0001, v), t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  } catch { /* no audio */ }
}

/* ---------------------------------------------------------------- the engine: one loop draws everything, and rests when nothing moves */
const C = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (x: number) => ((x = C(x)), x * x * (3 - 2 * x));
const PX = 4, PAD = 16, PILL = 78, TOP = 48, LIFE = 1500, NY = 7;
/* 8 x 8 ordered dither: each cell of the grid has its own threshold */
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
const bay = (x: number, y: number) => (BAYER[(y % 8) * 8 + (x % 8)] + 0.5) / 64;
const txt = (e: Element | null, v: string) => { if (e && e.textContent !== v) e.textContent = v; };
const grey = (hex: string, dark: boolean) => { const n = parseInt(hex.slice(1), 16), l = (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255, v = Math.round(dark ? 70 + l * 160 : 40 + l * 200); return `rgb(${v},${v},${v + 4})`; };
type Wave = { x: number; y: number; t: number; k: number; r: number; to: number | null; color: boolean };

function mount(R: HTMLElement, live: { current: AgentBudgetProps }) {
  const $ = <T extends HTMLElement = HTMLElement>(k: string) => R.querySelector(`[data-k="${k}"]`) as unknown as T, P = () => live.current;
  const pill = $<HTMLButtonElement>("pill"), card = $("card"), inner = $("in"), bar = $("bar"), hd = $("hd"), list = $("list"), cv = $<HTMLCanvasElement>("cv"), rp = $<HTMLCanvasElement>("rp"), X = cv.getContext("2d")!, Y = rp.getContext("2d")!, ring = $("ring");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, D = Math.min(3, window.devicePixelRatio || 1), fixed = () => P().pill === false, demoJob = () => !P().models;
  const rows = () => P().models || DEMO, usd = (n: number) => (P().format || ((x: number) => "$" + x.toFixed(2)))(n), short = (n: number) => usd(n).replace(/[.,]00(?=\D*$)/, "");
  const dark = () => R.dataset.side === "dark", ink = () => (dark() ? "#ffffff" : "#161617"), colors = () => rows().map((m) => m.color || ink());

  let cost: number[] = [], sp = 0, sp0 = 3, lim = P().limit ?? 5, limV = lim, max = 8, maxV = 8, run = P().running !== false, ended = false, hit = false, open = false, W = 340, H = 303, NX = 77, top = 0;
  let user = false, drag = false, hov = -1, dim = 0, waves: Wave[] = [], mono = run ? 0 : 1, wet = false, broke = false, dead = false, seen = true, raf = 0, last = 0;
  const o = { y: 0, vy: 0, w: PILL, vw: 0, h: 34, vh: 0 };
  const play = (f: number, f2: number, v: number, len: number, type?: OscillatorType, wait?: number) => { if (user && P().sound !== false) tone(f, f2, v * C(P().volume ?? 1), len, type, wait); };
  const scale = () => { const m = P().max || (demoJob() ? 8 : Math.max(1, Math.ceil((P().limit ?? 5) * 1.6))); max = Math.max(m, lim * (lim > m ? 1.2 : 1)); };
  const total = () => (demoJob() ? sp : cost.reduce((a, b) => a + b, 0)), job = () => (demoJob() ? JOB : P().estimate), done = () => !!P().done || (demoJob() && sp >= JOB - 0.001), full = () => total() >= lim - 0.004 && !ended && !done();

  /* ---- the bar */
  function paint(t: number) {
    X.setTransform(D, 0, 0, D, 0, 0); X.clearRect(0, 0, NX * PX, NY * PX); const ends: number[] = []; let sum = 0; for (const c of cost) ends.push(((sum += c) / maxV) * NX);
    const end = ends[ends.length - 1] || 0, L = (limV / maxV) * NX, solid = full() || done() || ended, k = Math.floor(t / 90), col = colors(), gr = col.map((c) => grey(c, dark())), I = ink(), lead = waves.find((w) => w.to != null), busy = run && !solid && !still;
    for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) {
      const b = bay(x, y); let c = I, a = 1, z = 1, g = mono > 0.5;
      for (const w of waves) { const q = w.r - Math.hypot(x * PX + PAD + 2 - w.x, y * PX + top + 2 - w.y); if (w === lead && q / 60 > b) g = w.to! > 0.5; z = Math.min(z, 1 - 0.55 * Math.exp(-(((q - 14) / 22) ** 2)) * (1 - w.k)); }
      const w = C((end - x) / (solid ? 0.5 : 4.5)), n = busy && w > 0 && w < 1 ? Math.sin(x * 12.9 + y * 78.2 + k * 3.7) * 0.14 : 0;
      if (x < end && b < w + n) { let i = 0; while (i < ends.length - 1 && x + (b - 0.5) * Math.min(7, 1 + (ends[i + 1] - ends[i]) * 0.9) >= ends[i]) i++; c = (g ? gr : col)[i]; if (hov >= 0 && hov !== i) a = 1 - 0.8 * dim; }
      else a = x < L - 1 ? 0.17 : 0.07;
      if (Math.abs(x + 0.5 - L) < 1) continue; X.globalAlpha = a; X.fillStyle = c; const s = (D < 2 ? 3 : PX - 0.8) * z, m = D < 2 ? 1.5 : 2; X.fillRect(x * PX + m - s / 2, y * PX + m - s / 2, s, s); // whole pixels on a plain screen
    }
  }
  /* ---- the ripple: a ring of dots that grow and shrink with the wave, so its edge dissolves instead of cutting */
  const reach = (k: number) => (Math.hypot(W, H) + 45) * (1 - Math.pow(1 - k, 2.1));
  function ripple(from: Element, to: number | null) {
    if (still || !open) { if (to != null) mono = to; return; } const a = from.getBoundingClientRect(), b = inner.getBoundingClientRect(), k = b.width / W || 1;
    if (to != null) for (const w of waves) { if (w.to != null) mono = w.to; w.to = null; } waves.push({ x: (a.left + a.width / 2 - b.left) / k, y: (a.top + a.height / 2 - b.top) / k, t: performance.now(), k: 0, r: 0, to, color: to === 0 }); if (waves.length > 4) waves.shift();
  }
  function rings(t: number) {
    if (!waves.length) { if (wet) { Y.setTransform(1, 0, 0, 1, 0, 0); Y.clearRect(0, 0, rp.width, rp.height); wet = false; } return; }
    wet = true; Y.setTransform(D, 0, 0, D, 0, 0); Y.clearRect(0, 0, W, H + 8); const col = colors(), I = ink();
    for (const w of waves) {
      w.k = C((t - w.t) / LIFE); w.r = reach(w.k); const fade = 1 - S((w.k - 0.45) / 0.55), r2 = reach(C(w.k - 0.14)), away = C(w.r / 420);
      for (let y = 0; y * PX < H; y++) for (let x = 0; x * PX < W; x++) {
        const dx = x * PX + 2 - w.x, dy = y * PX + 2 - w.y, d = Math.hypot(dx, dy); if (d > w.r + 34 || d < r2 - 90) continue;
        const an = Math.atan2(dy, dx), wob = away * (5 * Math.sin(an * 3 + w.k * 5) + 2.5 * Math.sin(an * 7 - w.k * 7)), q = d + wob - w.r, b = bay(x, y);
        const v = fade * ((q > 0 ? 1 - S(q / 22) : Math.exp(q / 46)) + (w.k > 0.14 ? 0.45 * Math.exp(-(((d - wob - r2) / 20) ** 2)) : 0)), z = S((v * 1.15 - b) * 2.6); if (z < 0.04) continue;
        const s = 3.3 * z, u = C(-q / 70 + (b - 0.5) * 0.5); Y.fillStyle = w.color ? col[Math.max(0, col.length - 1 - Math.floor(u * col.length * 0.999))] || I : u < 0.3 ? I : "#8f8f95"; Y.globalAlpha = (0.12 + 0.48 * C(1.05 - d / 420)) * C(v * 1.3); Y.fillRect(x * PX + 2 - s / 2, y * PX + 2 - s / 2, s, s);
      }
    }
    waves = waves.filter((w) => { if (w.k >= 1 && w.to != null) mono = w.to; return w.k < 1; });
  }
  /* ---- the words */
  function words() {
    const t = total(), f = full(), d = done(), j = job(), min = demoJob() ? t / RATE : P().minutes ?? 0, rate = demoJob() ? RATE : min > 0 ? t / min : 0, goal = j != null ? Math.min(lim, j) : lim, m = rate ? Math.max(1, Math.round((goal - t) / rate)) : 0, col = colors(), pct = Math.min(100, Math.round((t / Math.max(0.01, lim)) * 100));
    txt($("pct"), pct + "%"); pill.setAttribute("aria-label", `Agent budget, ${pct}% used`); txt($("big"), usd(t)); txt($("of"), "of " + usd(lim)); txt($("min"), min ? Math.round(min) + " min" : "");
    let off = 0; ring.querySelectorAll<SVGElement>("[data-r]").forEach((r, i) => { const l = Math.min(100 - off, ((cost[i] || 0) / Math.max(0.01, lim)) * 100); r.style.stroke = run || f || d ? col[i] : grey(col[i], dark()); r.setAttribute("stroke-dasharray", `${Math.max(0, l)} 200`); r.setAttribute("stroke-dashoffset", String(-off)); off += Math.max(0, l); });
    list.querySelectorAll("li").forEach((l, i) => { const r = rows()[i]; if (!r) return; txt(l.querySelector("em"), demoJob() ? Math.floor(along(MADE[i], sp) + 0.001) + " " + THING[i] : r.detail || ""); txt(l.querySelector("b"), usd(cost[i] || 0)); });
    txt($("say"), d ? (lim - t >= 0.005 ? `Done, ${usd(lim - t)} left over` : "Done") : ended ? "Stopped, work is saved" : f ? (j != null && j > t ? `${usd(j - t)} more to finish` : "Paused at your limit") : !run ? "Paused" : j != null && lim >= j ? (m ? `Done in ${m} min` : "Enough to finish") : m ? `Stops in ${m} min` : `Stops at ${usd(lim)}`);
    const h = $("hold"), was = document.activeElement; txt(h, run ? "Pause" : "Resume"); const s1 = f || d || ended ? "none" : "", s2 = f ? "" : "none"; if (h.style.display !== s1 || $("add").style.display !== s2) { h.style.display = s1; $("stop").style.display = $("add").style.display = s2; if ((was === h && s1) || ((was === $("add") || was === $("stop")) && s2)) (s2 ? (s1 ? hd : h) : $("add")).focus({ preventScroll: true }); }
    txt($("add"), "Add " + short(P().addAmount ?? 2)); hd.style.left = (limV / maxV) * NX * PX + "px"; hd.setAttribute("aria-valuemax", String(max)); hd.setAttribute("aria-valuemin", String(Math.round(t * 100) / 100)); hd.setAttribute("aria-valuenow", String(lim)); hd.setAttribute("aria-valuetext", usd(lim));
  }
  /* ---- the shapes: pill, neck and card are three boxes that a blur and a hard edge melt together */
  const box = (k: string, x: number, y: number, w: number, h: number, r: number) => { const s = $(k).style; s.left = x + "px"; s.top = y + "px"; s.width = w + "px"; s.height = h + "px"; s.borderRadius = r + "px"; };
  function shape(dt: number) {
    if (fixed()) { o.y = 0; o.w = W; o.h = H; } else if (still) { o.y = open ? TOP : 0; o.w = open ? W : PILL; o.h = open ? H : 34; }
    else {
      const go = (k: "y" | "w" | "h", v: "vy" | "vw" | "vh", to: number, s: number, d: number) => { for (let i = 0; i < 4; i++) { o[v] += (((to - o[k]) * s - o[v] * d) * dt) / 4; o[k] += (o[v] * dt) / 4; } if (Math.abs(to - o[k]) < 0.05 && Math.abs(o[v]) < 0.5) { o[k] = to; o[v] = 0; } };
      if (open) { go("y", "vy", TOP, 170, 10.5); go("w", "vw", o.y > 12 ? W : 100, 230, 25); go("h", "vh", o.y > 12 ? H : 50, 230, 26); } else { go("w", "vw", PILL, 300, 30); go("h", "vh", 34, 300, 30); go("y", "vy", o.h < 130 ? 0 : 40, 260, 28); }
    }
    const gap = o.y - 34, p = C((o.w - PILL) / (W - PILL)), M = 40, mid = M + W / 2; if (gap > 18) broke = true; if (o.y < 26) broke = false;
    const nw = broke ? 0 : C(1 - Math.max(0, gap) / 21) * (gap > -14 ? 40 : 0), sq = open && !broke && o.y > 6 ? C(gap / 24) * 4 : 0;
    if (!fixed()) box("gp", mid - PILL / 2 + sq, M - sq * 0.4, PILL - 2 * sq, 34 + sq, 17); box("gc", mid - o.w / 2, M + o.y, o.w, o.h, Math.min(o.h / 2, 17 - p)); box("gn", mid - nw / 2, M + 25, nw, Math.max(0, gap + 22), 6); $("gn").style.display = nw > 5 ? "" : "none";
    const c = card.style, f = fixed() || still ? (open ? 1 : 0) : C((o.h / H - 0.45) * 2.2); c.left = (W - o.w) / 2 + "px"; c.top = o.y + "px"; c.width = o.w + "px"; c.height = o.h + "px"; c.opacity = String(f); c.visibility = f > 0.01 ? "visible" : "hidden"; inner.style.transform = `translateX(-50%) scale(${C(o.w / W, 0.3, 1)})`;
    return o.vy !== 0 || o.vw !== 0 || o.vh !== 0;
  }

  /* ---- what a person can do */
  function show(v: boolean) { if (fixed()) v = true; if (v === open) return; if (!v && card.contains(document.activeElement)) pill.focus({ preventScroll: true }); open = v; card.inert = !v; pill.setAttribute("aria-expanded", String(v)); play(v ? 300 : 520, v ? 560 : 260, 0.08, 0.13); if (v) play(760, 980, 0.04, 0.09, "sine", 0.11); if (user) P().onOpenChange?.(v); wake(); }
  function setLimit(v: number) { const s = P().step || 0.1, d = Math.round(v / s) * s, lo = Math.ceil(total() / s - 1e-6) * s, n = +C(d, Math.min(lo, max), max).toFixed(4); if (n !== lim) { lim = n; play(1500, 1100, 0.03, 0.022, "triangle"); if (!full()) hit = false; } wake(); }
  function hold() { run = !run; ripple($("hold"), run ? 0 : 1); if (run) { play(440, 660, 0.07, 0.14); play(660, 880, 0.05, 0.16, "sine", 0.08); } else play(560, 330, 0.08, 0.2); if (user) (run ? P().onResume : P().onPause)?.(); wake(); }
  function add() { const a = P().addAmount ?? 2; ripple($("add"), 0); lim = +(lim + a).toFixed(4); scale(); hit = false; run = true; play(520, 780, 0.08, 0.14); play(780, 1040, 0.06, 0.2, "sine", 0.09); words(); if (user) { P().onAdd?.(a); P().onLimitChange?.(lim); } wake(); }
  function stop() { ended = true; run = false; ripple($("stop"), 1); play(420, 200, 0.09, 0.24); words(); if (user) P().onStop?.(); wake(); }
  const put = (e: PointerEvent) => { const r = bar.getBoundingClientRect(); setLimit(((e.clientX - r.left) / (r.width || 1)) * max); };
  let from = 0; const letGo = () => { if (!drag) return; drag = false; if (user && lim !== from) P().onLimitChange?.(lim); wake(); };
  pill.onclick = () => { user = true; show(!open); }; $("hold").onclick = () => { user = true; hold(); }; $("add").onclick = () => { user = true; add(); }; $("stop").onclick = () => { user = true; stop(); };
  bar.onpointerdown = (e) => { if (e.button || done() || ended) return; user = true; drag = true; from = lim; bar.setPointerCapture(e.pointerId); put(e); }; bar.onpointermove = (e) => { if (drag) put(e); }; bar.onpointerup = bar.onpointercancel = letGo;
  hd.onkeydown = (e) => { const d = ({ ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 } as Record<string, number>)[e.key]; if (!d || done() || ended) return; e.preventDefault(); user = true; const a = lim; setLimit(lim + d * (P().step || 0.1)); if (lim !== a) P().onLimitChange?.(lim); };
  const light = (i: number) => { hov = i; list.classList.toggle("agb-h", i >= 0); list.querySelectorAll("li").forEach((l, j) => l.classList.toggle("agb-on", i === j)); wake(); };
  list.onpointerover = (e) => { if (e.pointerType !== "mouse") return; const l = (e.target as Element).closest("li"); light(l ? [...list.children].indexOf(l) : -1); }; list.onpointerleave = () => light(-1);
  const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && open && R.contains(document.activeElement)) { user = true; show(false); } }, out = (e: PointerEvent) => { if (open && user && !ghost && !R.contains(e.target as Node)) show(false); };
  document.addEventListener("keydown", esc); document.addEventListener("pointerdown", out);

  function loop(t: number) {
    const dt = Math.min(0.032, Math.max(0.001, (t - last) / 1000)); last = t; raf = 0; if (dead) return; let on = false;
    const e = (r: number) => (still ? 1 : 1 - Math.exp(-dt * r)), near = (a: number, b: number, r: number, q = 0.002) => (Math.abs(a - b) < q ? b : ((on = true), a + (b - a) * e(r)));
    if (demoJob()) { if (run && !drag && !ended && !still && sp < Math.min(lim, JOB)) { sp = Math.min(lim, JOB, sp + dt * (P().speed ?? 0.11) * (ghost ? 5 : 1)); on = true; } cost = COST.map((c) => along(c, sp)); }
    else cost = rows().map((r, i) => near(cost[i] ?? r.cost, r.cost, 7, 0.0005));
    if (full() && !hit && !drag) { hit = true; play(660, 660, 0.07, 0.12); play(520, 520, 0.07, 0.18, "sine", 0.13); if (!ghost && (user || !demoJob())) P().onLimitReached?.(lim); }
    limV = near(limV, lim, drag ? 40 : 11); maxV = near(maxV, max, 9); dim = near(dim, hov >= 0 ? 1 : 0, 14); words(); if (shape(dt)) on = true; if (o.h > 130 || waves.length || wet) { if (waves.length) on = true; rings(t); paint(t); }
    if (run && !full() && !done() && !ended && open && !still) on = true; if ((on || drag) && seen && !raf) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && !dead && seen) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function size() {
    W = Math.max(240, Math.min(P().width || 340, R.parentElement!.clientWidth - (P().backdrop === false ? 0 : 24) || 340)); NX = Math.floor((W - 2 * PAD) / PX); R.style.width = inner.style.width = W + "px"; bar.style.width = NX * PX + "px"; H = inner.offsetHeight || 303; top = bar.offsetTop;
    R.style.height = P().backdrop !== false || fixed() ? (fixed() ? 0 : TOP) + H + "px" : "34px"; const g = $("goo").style; g.width = W + 80 + "px"; g.height = TOP + H + 110 + "px"; cv.width = NX * PX * D; cv.height = NY * PX * D; cv.style.width = NX * PX + "px"; rp.width = W * D; rp.height = (H + 8) * D; rp.style.width = W + "px"; rp.style.height = H + 8 + "px"; wake();
  }
  function reset() { lim = limV = P().limit ?? 5; run = P().running !== false; ended = hit = drag = false; mono = run ? 0 : 1; waves = []; light(-1); sp = still ? 3.42 : sp0; scale(); maxV = max; cost = demoJob() ? COST.map((c) => along(c, sp)) : rows().map((r) => r.cost); wake(); }

  /* ---- the demo: shows everything once, silently, then starts again */
  let ghost = false, turn = 0, idle: ReturnType<typeof setTimeout> | undefined; const demo = () => P().autoplay !== false && !still && demoJob();
  async function tour() {
    const me = ++turn; user = false; ghost = true; const ok = () => me === turn && !dead;
    const rest = (ms: number) => new Promise<void>((r, x) => setTimeout(() => (ok() ? r() : x()), ms)), until = async (f: () => boolean) => { while (!f()) await rest(60); };
    const slide = async (to: number, ms: number) => { const a = lim, t0 = performance.now(); drag = true; for (;;) { await new Promise<void>((r) => requestAnimationFrame(() => r())); if (!ok()) throw 0; const k = C((performance.now() - t0) / ms); setLimit(a + (to - a) * S(k)); if (k === 1) break; } drag = false; wake(); };
    try {
      reset(); sp = 2.2; show(false); await rest(500); show(true); await rest(1300); hold(); await rest(1300); hold(); await rest(800); await slide(6.4, 650); await rest(250); await slide(5, 600); await until(full); await rest(1300); add(); await rest(500);
      for (let i = 0; i < 3; i++) { light(i); await rest(480); } light(-1); await until(done); await rest(1300); show(false); await rest(900); tour();
    } catch { /* a person took over */ }
  }
  function halt() { if (!ghost) return; turn++; ghost = false; drag = false; light(-1); wake(); }
  function stir() { halt(); clearTimeout(idle); if (demo()) idle = setTimeout(() => { if (dead) return; if (drag || !seen || (R.contains(document.activeElement) && R.matches(":focus-visible, :has(:focus-visible)"))) stir(); else tour(); }, P().idleDelay ?? 3000); }
  const passing = (e: PointerEvent) => { if (e.movementX || e.movementY || e.type !== "pointermove") stir(); };
  R.addEventListener("pointermove", passing, true); R.addEventListener("pointerdown", passing, true); R.addEventListener("keydown", stir, true);

  const ro = new ResizeObserver(size); ro.observe(R.parentElement!); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(R); document.fonts?.ready.then(() => { if (!dead) size(); });
  function begin() { size(); reset(); if (demo()) tour(); else { turn++; ghost = false; open = !(fixed() || (P().open ?? (still && demoJob()))); show(!open); } }
  card.inert = true; begin();
  return {
    begin, size, wake, flip: (from: Element) => { user = true; ripple(from, null); play(620, 880, 0.06, 0.1); wake(); }, show: (v: boolean) => { const u = user; user = false; show(v); user = u; },
    sync: () => { if (ghost) return; const l = P().limit; if (l != null && l !== lim && !drag) { lim = l; hit = false; } scale(); wake(); }, running: (v: boolean) => { if (!ghost && v !== run) { run = v; if (v) ended = false; ripple($("hold"), v ? 0 : 1); wake(); } },
    destroy: () => { dead = true; turn++; cancelAnimationFrame(raf); clearTimeout(idle); ro.disconnect(); io.disconnect(); document.removeEventListener("keydown", esc); document.removeEventListener("pointerdown", out); R.removeEventListener("pointermove", passing, true); R.removeEventListener("pointerdown", passing, true); R.removeEventListener("keydown", stir, true); },
  };
}

let count = 0;
export default function AgentBudget(props: AgentBudgetProps) {
  const { title = "Launch the spring sale", models, limit, running, done, open, pill = true, width, theme = "light", themeButton = true, onTheme, numberFont = "Geist", autoplay = true, loadFont = true, backdrop = true, background = "#f3f3f2", className, style } = props;
  const root = useRef<HTMLDivElement>(null), eng = useRef<ReturnType<typeof mount> | null>(null), live = useRef(props), list = models || DEMO, [side, setSide] = useState(theme);
  live.current = props;
  useEffect(() => {
    if (!loadFont || document.querySelector("link[data-agb-font]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Inter:wght@400;500&display=swap"; l.setAttribute("data-agb-font", ""); document.head.appendChild(l);
  }, [loadFont]);
  useEffect(() => {
    const R = root.current!, id = "agb-goo" + ++count; R.querySelector("filter")!.id = id; (R.querySelector('[data-k="goo"]') as HTMLElement).style.filter = `url(#${id})`;
    const e = (eng.current = mount(R, live)); return () => { eng.current = null; e.destroy(); };
  }, [backdrop, pill, autoplay, !models]);
  const first = useRef(true);
  useEffect(() => setSide(theme), [theme]);
  useEffect(() => { if (!first.current) eng.current?.sync(); }, [limit, models, done, props.minutes, props.estimate, props.max]);
  useEffect(() => { if (!first.current && running != null) eng.current?.running(running); }, [running]);
  useEffect(() => { if (!first.current && open != null) eng.current?.show(open); }, [open]);
  useEffect(() => { if (!first.current) eng.current?.size(); first.current = false; }, [width, side, list.length, numberFont]);
  const view = (
    <div ref={root} data-side={side} className={"agb" + (!backdrop && className ? " " + className : "")} style={{ ["--num" as any]: `"${numberFont}"`, ...(backdrop ? null : style) }}>
      <svg className="agb-def" width="0" height="0" aria-hidden="true"><filter x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -10.5" /></filter></svg>
      <div className="agb-goo" data-k="goo" aria-hidden="true"><i data-k="gp" /><i data-k="gn" /><i data-k="gc" /></div>
      <button type="button" className="agb-pill" data-k="pill" aria-expanded="false" style={pill ? undefined : { display: "none" }}><span className="agb-n" data-k="pct" /><svg data-k="ring" viewBox="0 0 22 22" aria-hidden="true"><circle className="agb-off" cx="11" cy="11" r="8.5" />{list.map((m) => <circle key={m.id} data-r="" cx="11" cy="11" r="8.5" pathLength={100} />)}</svg></button>
      <div className="agb-card" data-k="card"><div className="agb-in" data-k="in"><canvas className="agb-rp" data-k="rp" aria-hidden="true" />
        <div className="agb-top"><span>{title}</span><span data-k="min" />{themeButton ? <button type="button" onClick={(e) => { const n = side === "dark" ? "light" : "dark"; eng.current?.flip(e.currentTarget); setSide(n); onTheme?.(n); }}>{side === "dark" ? "Light" : "Dark"}</button> : null}</div>
        <div className="agb-big agb-n"><b data-k="big" /><span data-k="of" /></div>
        <div className="agb-bar" data-k="bar"><canvas data-k="cv" aria-hidden="true" /><div className="agb-hd" data-k="hd" role="slider" tabIndex={0} aria-label="Spending limit" aria-valuemin={0} aria-valuemax={8} aria-valuenow={5} /></div>
        <ul data-k="list">{list.map((m) => <li key={m.id}><img src={m.logo} alt="" draggable={false} style={m.mono && side === "dark" ? { filter: "invert(1)" } : undefined} /><span>{m.name}<em /></span><b className="agb-n" /></li>)}</ul>
        <div className="agb-f"><span data-k="say" aria-live="polite" /><button type="button" data-k="hold">Pause</button><button type="button" data-k="stop" style={{ display: "none" }}>Stop</button><button type="button" className="agb-add" data-k="add" style={{ display: "none" }}>Add</button></div>
      </div></div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </div>
  );
  return backdrop ? <div className={"agb-page" + (className ? " " + className : "")} style={{ background, ...style }}>{view}</div> : view;
}

const CSS = `
/* kit-shield: a site's own resets must not change the component */
.agb-page,.agb,.agb *{box-sizing:border-box}
.agb :where(b,span,div,ul,li,img,svg,canvas,button,em,i){margin:0;padding:0}
.agb :where(button){border:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;box-shadow:none;appearance:none;-webkit-appearance:none;text-transform:none;min-height:0}
.agb :where(img,svg,canvas){display:block;max-width:none}.agb :where(em,i){font-style:normal}.agb :where(ul){list-style:none}

.agb-page{display:flex;align-items:center;justify-content:center;width:100%;height:100vh;min-height:400px;overflow:hidden}
.agb{--bg:#0c0c0d;--ink:#fff;--mid:#8b8b8f;--line:#222224;--off:#2a2a2c;position:relative;flex:none;width:340px;max-width:100%;color:var(--ink);font:400 13.5px/20px Inter,system-ui,sans-serif;letter-spacing:-.008em;text-align:left;-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;z-index:1}
.agb[data-side=light]{--bg:#fff;--ink:#161617;--mid:#76767b;--line:#ececec;--off:#e4e4e4}
.agb-n{font-family:var(--num),Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums}.agb b{font-weight:400}.agb-def{position:absolute}
.agb-goo{position:absolute;left:-40px;top:-40px;pointer-events:none}.agb-goo i{position:absolute;background:var(--bg);transition:background-color .4s}
.agb .agb-pill{position:absolute;left:50%;top:0;width:78px;height:34px;margin-left:-39px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:17px;cursor:pointer;z-index:2}.agb-pill svg{width:16px;height:16px;transform:rotate(-90deg)}.agb-pill circle{fill:none;stroke-width:3.4;transition:stroke .5s}.agb-off{stroke:var(--off)}
.agb-card{position:absolute;overflow:hidden;border-radius:16px;visibility:hidden}.agb .agb-in{position:absolute;left:50%;top:0;padding:16px 16px 0;transform-origin:50% 0;transform:translateX(-50%)}.agb-in>*{position:relative}.agb .agb-rp{position:absolute;left:0;top:0;pointer-events:none}
.agb-top{display:flex;justify-content:space-between;gap:12px;color:var(--mid);white-space:nowrap}.agb-top span:first-child{margin-right:auto!important;overflow:hidden;text-overflow:ellipsis}.agb-top span+span{flex:none;font-variant-numeric:tabular-nums}.agb .agb-top button{flex:none;cursor:pointer;color:var(--mid);border-radius:4px}@media(hover:hover){.agb .agb-top button:hover{color:var(--ink)}}
.agb .agb-big{font-size:38px;line-height:42px;letter-spacing:-.035em;margin-top:8px;white-space:nowrap}.agb-big b{font-weight:500}.agb .agb-big span{font-size:14px;letter-spacing:-.01em;color:var(--mid);margin-left:8px}
.agb .agb-bar{height:28px;margin-top:14px;cursor:pointer;touch-action:none}.agb-bar canvas{height:28px}.agb .agb-hd{position:absolute;top:-4px;width:28px;height:36px;margin-left:-14px;cursor:ew-resize;outline:0;border-radius:6px}.agb-hd:before{content:"";position:absolute;left:12.5px;top:0;width:3px;height:36px;border-radius:1.5px;background:var(--ink)}
.agb ul{margin:14px 0 8px}.agb li{display:flex;align-items:center;gap:10px;height:32px;white-space:nowrap;transition:opacity .2s}.agb li img{width:16px;height:16px;flex:none}.agb li span{overflow:hidden;text-overflow:ellipsis}.agb li em{color:var(--mid);margin-left:7px}.agb li b{margin-left:auto}.agb-h li{opacity:.4}.agb-h li.agb-on{opacity:1}
.agb-f{display:flex;align-items:center;height:48px;border-top:1px solid var(--line);color:var(--mid);white-space:nowrap}.agb .agb-f span{margin-right:auto}.agb .agb-f button{height:30px;padding:0 11px;border-radius:8px;color:var(--ink);font-weight:500;cursor:pointer;transition:transform .15s}.agb .agb-f [data-k=hold]{margin-right:-11px}.agb .agb-f .agb-add{background:var(--ink);color:var(--bg);margin-left:2px}.agb-f button:active{transform:scale(.97)}
.agb button:focus-visible,.agb-hd:focus-visible{outline:3px solid rgba(0,125,250,.6);outline-offset:-1px}
@media(prefers-reduced-motion:reduce){.agb *{transition:none!important}}
`;
```
