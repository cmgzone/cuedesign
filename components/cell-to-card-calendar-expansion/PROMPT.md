# Prompt: "Cell-to-Card Calendar", a month calendar where an event grows out of its day into a detail card

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `CellCalendar.tsx` (default export `PremiumCalendar`), **exactly** as specified below. No dependencies (React 18/19). Don't restyle or "improve" anything. The complete file is in the last section. **Use it as is.**

## Read this first

- **The months, events, titles and notes are example data.** Ask the user for theirs and pass them as `data`. An event's `icon` is a built-in name (`netflix`, `spotify`, `openai`, `dribbble`, `appleTv`, `sailboat`, `snowflake`) or the user's own SVG string.
- **In the user's app, always pass `backdrop={false}`.** It gives just the calendar card and turns off the demo tour. The grey page around it is ONLY the demo backdrop.
- Connect `onEventClick`, `onEventClose`, `onTabChange`, `onLightChange` to the user's app.

## What it is

- **One white card** (radius 26, no shadow, a 1px edge). On top: seven day-tabs (Mon to Sun) in a pill, with a white thumb that slides, and a plain-text Light / Dark switch.
- **The month:** open days with only the number. Today is the number in a blue circle. Event days get a soft tint of their brand colour (Netflix red, Spotify green and so on), the real logo bottom-right, and a small dot until it is read.
- **Click an event:** the day's box grows in place into a centred card over a soft blur of the month. The card has the brand colour fading in from the top, the logo, the day ("Wednesday 15"), the title (20px, 400) and the note. ×, a click outside or Escape folds it back into its day, and the dot is gone.
- **Hover:** event boxes lift 2px and the logo tilts a little. Press scales to .95. Light and dark both follow.
- **Demo tour** (only with the backdrop): it switches tabs, then opens two events and closes them. It stops on the first touch, starts again after `autoplayIdle` ms, and never calls your callbacks.

## Props

| prop | default | what it does |
|---|---|---|
| `data` | example | `Record<"mon".."sun", { startOffset, days, activeDay, events: { [day]: { icon, dot: "teal" \| "red", title, desc } } }>` |
| `defaultTab` / `tab` | `"wed"` | starting tab / control it |
| `onTabChange` | | `(tab) => void` |
| `defaultLight` / `light` | `true` | light or dark / control it |
| `onLightChange` | | `(light) => void` |
| `onEventClick`, `onEventClose` | | `(event, day, tab) => void` |
| `tealColor`, `redColor` | `#0a9396`, `#e5484d` | unread dot colours |
| `width` | `480` | card width, px |
| `labels` | | `{ light, dark, close }` |
| `backdrop` | `true` | the grey demo page. Pass `false` in your app |
| `autoplay`, `autoplayIdle` | on with backdrop, `6000` | the demo tour |
| `className`, `style` | | on the outer element |

## The code

```tsx
"use client";
/**
 * PremiumCalendar (Cell-to-Card Calendar): a month grid where an event cell grows into its detail card (React 18/19, no deps).
 *  - Seven day-tabs (Mon to Sun) switch the month layout; a soft thumb slides under the picked tab.
 *  - Each event cell shows the real logo of what it is and a small dot (unread). Click it: the cell grows, in place, into
 *    a centred card with the logo, the title and the note, over a soft blur of the grid. The × or a click outside folds
 *    it back into its cell (FLIP), and the dot is gone: it has been read.
 *  - A small Light / Dark text switch reskins the whole card.
 *  - Demo tour (autoplay, on with the backdrop): switches to Wed, opens Stranger Things, closes it, opens the ski trip,
 *    closes it. Stops on the first touch, starts again after `autoplayIdle` ms, never calls your callbacks.
 *
 * What you get: the calendar card. The grey page around it is ONLY the demo backdrop: in your app pass backdrop={false}
 * and the card sits in your layout (it is `width` wide, 420 by default).
 * Kit-ready: "use client", SSR-safe, CSS scoped under .pcal with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Tab = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
type Dot = "red" | "teal";
type IconName = "openai" | "dribbble" | "netflix" | "sailboat" | "appleTv" | "spotify" | "snowflake";
/* icon: a built-in name, or your own SVG/HTML string */
type EventData = { icon: IconName | (string & {}); dot: Dot; title: string; desc: string };
/* startOffset = empty cells before day 1, activeDay = today (bold), events keyed by day number */
type TabData = { startOffset: number; days: number; activeDay: number; events: Record<number, EventData> };

export type PremiumCalendarTab = Tab;
export type PremiumCalendarEvent = EventData;
export type PremiumCalendarTabData = TabData;

const LOGO = {"netflix": "M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z", "openai": "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z", "dribbble": "M12 24C5.385 24 0 18.615 0 12S5.385 0 12 0s12 5.385 12 12-5.385 12-12 12zm10.12-10.358c-.35-.11-3.17-.953-6.384-.438 1.34 3.684 1.887 6.684 1.992 7.308 2.3-1.555 3.936-4.02 4.395-6.87zm-6.115 7.808c-.153-.9-.75-4.032-2.19-7.77l-.066.02c-5.79 2.015-7.86 6.025-8.04 6.4 1.73 1.358 3.92 2.166 6.29 2.166 1.42 0 2.77-.29 4-.814zm-11.62-2.58c.232-.4 3.045-5.055 8.332-6.765.135-.045.27-.084.405-.12-.26-.585-.54-1.167-.832-1.74C7.17 11.775 2.206 11.71 1.756 11.7l-.004.312c0 2.633.998 5.037 2.634 6.855zm-2.42-8.955c.46.008 4.683.026 9.477-1.248-1.698-3.018-3.53-5.558-3.8-5.928-2.868 1.35-5.01 3.99-5.676 7.17zM9.6 2.052c.282.38 2.145 2.914 3.822 6 3.645-1.365 5.19-3.44 5.373-3.702-1.81-1.61-4.19-2.586-6.795-2.586-.825 0-1.63.1-2.4.285zm10.335 3.483c-.218.29-1.935 2.493-5.724 4.04.24.49.47.985.68 1.486.08.18.15.36.22.53 3.41-.43 6.8.26 7.14.33-.02-2.42-.88-4.64-2.31-6.38z", "spotify": "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z", "appletv": "M20.57 17.735h-1.815l-3.34-9.203h1.633l2.02 5.987c.075.231.273.9.586 2.012l.297-.997.33-1.006 2.094-6.004H24zm-5.344-.066a5.76 5.76 0 0 1-1.55.207c-1.23 0-1.84-.693-1.84-2.087V9.646h-1.063V8.532h1.121V7.081l1.476-.602v2.062h1.707v1.113H13.38v5.805c0 .446.074.75.214.932.14.182.396.264.75.264.207 0 .495-.041.883-.115zm-7.29-5.343c.017 1.764 1.55 2.358 1.567 2.366-.017.042-.248.842-.808 1.658-.487.71-.99 1.418-1.79 1.435-.783.016-1.03-.462-1.93-.462-.89 0-1.17.445-1.913.478-.758.025-1.344-.775-1.838-1.484-.998-1.451-1.765-4.098-.734-5.88.51-.89 1.426-1.451 2.416-1.46.75-.016 1.468.512 1.93.512.461 0 1.327-.627 2.234-.536.38.016 1.452.157 2.136 1.154-.058.033-1.278.743-1.27 2.219M6.468 7.988c.404-.495.685-1.18.61-1.864-.585.025-1.294.388-1.723.883-.38.437-.71 1.138-.619 1.806.652.05 1.328-.338 1.732-.825Z"} as Record<string, string>;
const brand = (d: string, c: string) => `<svg viewBox="0 0 24 24" fill="${c}"><path d="${d}"/></svg>`;
const ICONS: Record<IconName, string> = {
  openai: brand(LOGO.openai, "currentColor"),
  dribbble: brand(LOGO.dribbble, "#ea4c89"),
  netflix: brand(LOGO.netflix, "#e50914"),
  spotify: brand(LOGO.spotify, "#1ed760"),
  appleTv: brand(LOGO.appletv, "currentColor"),
  sailboat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18M12 3v15M12 4l7 11h-7M12 7l-5 8h5"/></svg>`,
  snowflake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6.5l2.5-2M9.5 19.5l2.5-2 2.5 2"/></svg>`,
};

const CALENDAR_DATA: Record<Tab, TabData> = {
  mon: { startOffset: 0, days: 31, activeDay: 5, events: {
    10: { icon: "dribbble", dot: "red", title: "UI Review", desc: "Reviewing Monday designs and component architecture." },
    22: { icon: "appleTv", dot: "teal", title: "Apple Event", desc: "Livestream for the new MacBooks and M4 chips." } } },
  tue: { startOffset: 5, days: 28, activeDay: 12, events: {
    4: { icon: "openai", dot: "teal", title: "GPT-5 Rumors", desc: "Checking for leaks and new AI agent frameworks." },
    15: { icon: "sailboat", dot: "teal", title: "Sailing Club", desc: "Evening race around the harbour buoys." } } },
  wed: { startOffset: 1, days: 31, activeDay: 30, events: {
    3: { icon: "openai", dot: "teal", title: "OpenAI DevDay", desc: "Tune in for the latest updates on GPT models and API features." },
    12: { icon: "dribbble", dot: "red", title: "Design Critique", desc: "Weekly team sync on Dribbble portfolio updates." },
    15: { icon: "netflix", dot: "teal", title: "Stranger Things Premiere", desc: "Season 5 finally drops. Block the calendar." },
    16: { icon: "sailboat", dot: "teal", title: "Sailing Practice", desc: "Out on the water testing the new rig." },
    20: { icon: "appleTv", dot: "teal", title: "Severance S2", desc: "New episode drops tonight." },
    25: { icon: "spotify", dot: "teal", title: "Spotify Wrapped Drop", desc: "Check the new personalised data viz for this year." },
    28: { icon: "snowflake", dot: "red", title: "Winter Ski Trip", desc: "Flight leaves at 6:00 AM from Gate D." } } },
  thu: { startOffset: 3, days: 30, activeDay: 18, events: {
    8: { icon: "spotify", dot: "teal", title: "Podcast Release", desc: "Listening to the new tech design podcast." },
    26: { icon: "netflix", dot: "red", title: "Tech Documentary", desc: "Watching the new Silicon Valley documentary." } } },
  fri: { startOffset: 6, days: 31, activeDay: 2, events: {
    2: { icon: "dribbble", dot: "teal", title: "Friday Push", desc: "Shipping the new UI components to production." },
    20: { icon: "snowflake", dot: "red", title: "Company Retreat", desc: "Ice skating and winter team building." } } },
  sat: { startOffset: 2, days: 30, activeDay: 10, events: {
    14: { icon: "appleTv", dot: "teal", title: "Movie Marathon", desc: "The whole trilogy, extended editions." } } },
  sun: { startOffset: 4, days: 31, activeDay: 25, events: {
    9: { icon: "sailboat", dot: "teal", title: "Sailing Practice", desc: "Out on the water testing the new rig." },
    19: { icon: "openai", dot: "red", title: "Side Project", desc: "Coding a new AI agent on a quiet Sunday." } } },
};

const TINT: Record<string, string> = { openai: "#10a37f", dribbble: "#ea4c89", netflix: "#e50914", spotify: "#1ed760", appleTv: "#8e8e93", sailboat: "#0a84ff", snowflake: "#5ac8fa" };
const tintOf = (icon: string) => TINT[icon] ?? "#8e8e93";
const DAYNAME: Record<Tab, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

const TABS: Tab[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const iconHtml = (icon: string) => ICONS[icon as IconName] ?? icon;

export type PremiumCalendarProps = {
  data?: Record<Tab, TabData>;          // the month layout + events for each day-tab
  defaultTab?: Tab;                     // starting tab (uncontrolled) ("wed")
  tab?: Tab;                            // control the tab from outside instead
  onTabChange?: (tab: Tab) => void;
  defaultLight?: boolean;               // start in light mode (uncontrolled) (true)
  light?: boolean;                      // control light / dark from outside instead
  onLightChange?: (light: boolean) => void;
  onEventClick?: (event: EventData, day: number, tab: Tab) => void; // an event cell was opened
  onEventClose?: (event: EventData, day: number, tab: Tab) => void; // its card was closed
  tealColor?: string;                   // the teal unread dots
  redColor?: string;                    // the red unread dots
  width?: number;                       // card width, px (480)
  labels?: Partial<{ light: string; dark: string; close: string }>;
  backdrop?: boolean;                   // the grey demo page (true). Pass false in your app.
  autoplay?: boolean;                   // the demo tour (default: on with the backdrop)
  autoplayIdle?: number;                // ms after the last touch before the tour starts again (6000)
  className?: string;
  style?: CSSProperties;
};

export default function PremiumCalendar({
  data: calendarData = CALENDAR_DATA,
  defaultTab = "wed",
  tab: tabProp,
  onTabChange,
  defaultLight = true,
  light: lightProp,
  onLightChange,
  onEventClick,
  onEventClose,
  tealColor = "#0a9396",
  redColor = "#e5484d",
  width = 480,
  labels,
  backdrop = true,
  autoplay,
  autoplayIdle = 6000,
  className,
  style,
}: PremiumCalendarProps = {}) {
  const L = { light: "Light", dark: "Dark", close: "Close", ...labels };
  const [tabState, setTabState] = useState<Tab>(defaultTab);
  const [lightState, setLightState] = useState(defaultLight);
  const tab = tabProp ?? tabState;
  const isLight = lightProp ?? lightState;
  const touring = useRef(false);
  const [read, setRead] = useState<Record<string, true>>({});
  const [openEv, setOpenEv] = useState<{ ev: EventData; day: number; tab: Tab } | null>(null);
  const [phase, setPhase] = useState<"" | "in" | "out">("");

  const setTab = (t: Tab) => { if (tabProp === undefined) setTabState(t); if (!touring.current) onTabChange?.(t); };
  const setLight = (v: boolean) => { if (lightProp === undefined) setLightState(v); if (!touring.current) onLightChange?.(v); };

  const rootRef = useRef<HTMLDivElement>(null), cardRef = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // FLIP: the card starts on the cell's box and grows to the centre of the calendar
  const box = (el: HTMLElement) => {
    const r = rootRef.current!.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { left: b.left - r.left, top: b.top - r.top, width: b.width, height: b.height };
  };
  const target = () => {
    const r = rootRef.current!.getBoundingClientRect(), w = Math.min(340, r.width - 32), inner = cardRef.current?.firstElementChild as HTMLElement | null;
    if (inner) inner.style.width = w + "px";
    const h = inner ? inner.offsetHeight : 132;
    return { left: (r.width - w) / 2, top: (r.height - h) / 2, width: w, height: h };
  };
  const put = (b: { left: number; top: number; width: number; height: number }) => {
    const c = cardRef.current!; c.style.left = b.left + "px"; c.style.top = b.top + "px"; c.style.width = b.width + "px"; c.style.height = b.height + "px";
  };
  const open = (cell: HTMLElement, ev: EventData, day: number) => {
    if (timer.current) clearTimeout(timer.current);
    from.current = cell;
    setRead((m) => ({ ...m, [`${tab}-${day}`]: true }));
    setOpenEv({ ev, day, tab }); setPhase("");
    requestAnimationFrame(() => {
      const c = cardRef.current; if (!c) return;
      c.style.transition = "none"; put(box(cell));
      requestAnimationFrame(() => { c.style.transition = ""; put(target()); setPhase("in"); });
    });
    if (!touring.current) onEventClick?.(ev, day, tab);
  };
  const close = () => {
    if (!openEv) return;
    const cur = openEv; setPhase("out");
    if (from.current && from.current.isConnected) put(box(from.current));
    timer.current = setTimeout(() => { setOpenEv(null); setPhase(""); }, 460);
    if (!touring.current) onEventClose?.(cur.ev, cur.day, cur.tab);
  };
  const closeRef = useRef(close); closeRef.current = close;
  const openRef = useRef(open); openRef.current = open;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, []);

  // demo tour: switch to Wed, open two events, close them; the first real touch stops it
  const play = autoplay ?? backdrop;
  const tabRef = useRef(setTab); tabRef.current = setTab;
  useEffect(() => {
    if (!play || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let run = 0, idle = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const cellOf = (day: number) => rootRef.current?.querySelector<HTMLElement>(`.pcal-cell[data-day="${day}"]`);
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(5500, me); tabRef.current("fri"); await wait(1300, me); tabRef.current("wed"); await wait(1100, me);
        setRead({});
        for (const day of [15, 28]) {
          const el = cellOf(day), ev = calendarData.wed.events[day];
          if (el && ev) { openRef.current(el, ev, day); await wait(2400, me); closeRef.current(); await wait(1200, me); }
        }
        await wait(1600, me); touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; run++; touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    evs.forEach((ev) => window.addEventListener(ev, stop, { capture: true, passive: true }));
    return () => { run++; touring.current = false; clearTimeout(idle); evs.forEach((ev) => window.removeEventListener(ev, stop, { capture: true } as EventListenerOptions)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, autoplayIdle]);

  const data = calendarData[tab];
  const ti = TABS.indexOf(tab);
  const vars = { "--pc-teal": tealColor, "--pc-red": redColor, "--pc-w": `${width}px` } as CSSProperties;

  const card = (
    <div ref={rootRef} className={"pcal" + (isLight ? "" : " pcal-dark") + (backdrop ? "" : " " + (className || ""))} style={{ ...vars, ...(backdrop ? null : style) }}>
      <div className="pcal-top">
        <div className="pcal-tabs" role="tablist">
          <span className="pcal-thumb" style={{ transform: `translateX(${ti * 100}%)` }} />
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={"pcal-tab" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <button type="button" className="pcal-theme" onClick={() => setLight(!isLight)}>{isLight ? L.dark : L.light}</button>
      </div>

      <div className="pcal-grid" key={tab}>
        {Array.from({ length: data.startOffset + data.days > 35 ? 42 : 35 }).map((_, i) => {
          const empty = i < data.startOffset || i >= data.startOffset + data.days;
          const day = empty ? 0 : i - data.startOffset + 1;
          const ev = empty ? undefined : data.events[day];
          const cls = ["pcal-cell", empty ? "empty" : "", !empty && day === data.activeDay ? "today" : "", ev ? "has-ev" : ""].filter(Boolean).join(" ");
          const inner = <>
            {!empty && <span className="pcal-num">{day}</span>}
            {ev && <span className="pcal-ic" dangerouslySetInnerHTML={{ __html: iconHtml(ev.icon) }} />}
            {ev && !read[`${tab}-${day}`] && <i className={"pcal-dot " + ev.dot} />}
          </>;
          const tint = ev ? ({ "--tint": tintOf(ev.icon) } as CSSProperties) : null;
          return ev
            ? <button key={i} type="button" data-day={day} className={cls} style={{ "--i": i, ...tint } as CSSProperties} aria-label={`${ev.title}, ${day}`} onClick={(e) => open(e.currentTarget, ev, day)}>{inner}</button>
            : <div key={i} data-day={day || undefined} className={cls} style={{ "--i": i } as CSSProperties}>{inner}</div>;
        })}
      </div>

      <div className={"pcal-veil" + (phase === "in" ? " on" : "")} onClick={close} />
      {openEv && (
        <div ref={cardRef} className={"pcal-card" + (phase === "in" ? " on" : "")} role="dialog" aria-label={openEv.ev.title} style={{ "--tint": tintOf(openEv.ev.icon) } as CSSProperties}>
          <div className="pcal-card-in">
            <div className="pcal-card-hd">
              <span className="pcal-card-ic" dangerouslySetInnerHTML={{ __html: iconHtml(openEv.ev.icon) }} />
              <button type="button" className="pcal-x" aria-label={L.close} onClick={close}>
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              </button>
            </div>
            <span className="pcal-card-d">{DAYNAME[openEv.tab]} {openEv.day}</span>
            <span className="pcal-card-t">{openEv.ev.title}</span>
            <p className="pcal-card-b">{openEv.ev.desc}</p>
          </div>
        </div>
      )}
      <style>{CSS}</style>
    </div>
  );
  return backdrop
    ? <div className={"pcal-page" + (isLight ? "" : " pcal-page-dark") + (className ? " " + className : "")} style={style}>{card}</div>
    : card;
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.pcal, .pcal-page) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.pcal) :where(*), :where(.pcal) :where(*)::before, :where(.pcal) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.pcal) :where(button) { font: inherit; color: inherit; background: none; cursor: pointer; appearance: none; }
:where(.pcal) :where(svg) { display: block; }

.pcal-page { box-sizing: border-box; width: 100%; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: #f3f3f1; transition: background-color .4s ease; }
.pcal-page.pcal-page-dark { background: #0b0b0c; }
.pcal { --bg: #ffffff; --ink: #1d1d1f; --muted: #86868b; --soft: #c7c7cc; --line: rgba(0,0,0,.07); --tabs: rgba(0,0,0,.045); --thumb: #ffffff; --blue: #0071e3;
  box-sizing: border-box; position: relative; width: min(var(--pc-w), 100%); padding: 20px 18px 18px; border-radius: 26px; background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; isolation: isolate;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; transition: background-color .4s ease, color .4s ease; }
.pcal.pcal-dark { --bg: #1c1c1e; --ink: #f5f5f7; --muted: #98989d; --soft: #48484a; --line: rgba(255,255,255,.08); --tabs: rgba(255,255,255,.06); --thumb: #3a3a3c; --blue: #0a84ff; }

.pcal .pcal-top { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
.pcal .pcal-tabs { position: relative; flex: 1; display: grid; grid-template-columns: repeat(7, 1fr); padding: 3px; border-radius: 999px; background: var(--tabs); }
.pcal .pcal-thumb { position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc((100% - 6px) / 7); border-radius: 999px; background: var(--thumb); box-shadow: inset 0 0 0 1px var(--line); transition: transform .5s cubic-bezier(.22,.8,.24,1), background-color .4s ease; }
.pcal .pcal-tab { position: relative; z-index: 1; height: 30px; border-radius: 999px; font: 500 12.5px/1 Inter, sans-serif; letter-spacing: -.003em; color: var(--muted); transition: color .25s ease; }
@media (hover: hover) { .pcal .pcal-tab:hover { color: var(--ink); } }
.pcal .pcal-tab.on { color: var(--ink); }
.pcal .pcal-theme { flex: none; height: 36px; padding: 0 4px; font: 400 13px/1 Inter, sans-serif; color: var(--muted); transition: color .2s ease; }
@media (hover: hover) { .pcal .pcal-theme:hover { color: var(--ink); } }

.pcal .pcal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.pcal .pcal-cell { position: relative; aspect-ratio: 1 / 1.08; border-radius: 14px; display: block; text-align: left;
  animation: pcal-in .55s cubic-bezier(.22,1,.36,1) backwards; animation-delay: calc(var(--i) * 8ms); transition: background-color .25s ease, transform .35s cubic-bezier(.34,1.4,.5,1); }
@keyframes pcal-in { from { opacity: 0; transform: translateY(5px); } }
.pcal .pcal-num { position: absolute; top: 8px; left: 8px; display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 999px; font: 400 12.5px/1 Inter, sans-serif; color: var(--ink); font-variant-numeric: tabular-nums; transition: color .3s ease; }
.pcal .pcal-cell.today .pcal-num { background: var(--blue); color: #fff; font-weight: 500; }
.pcal .pcal-cell.has-ev { cursor: pointer; background: color-mix(in srgb, var(--tint) 9%, transparent); }
.pcal.pcal-dark .pcal-cell.has-ev { background: color-mix(in srgb, var(--tint) 16%, transparent); }
@media (hover: hover) { .pcal .pcal-cell.has-ev:hover { background: color-mix(in srgb, var(--tint) 15%, transparent); transform: translateY(-2px); } .pcal.pcal-dark .pcal-cell.has-ev:hover { background: color-mix(in srgb, var(--tint) 24%, transparent); } }
.pcal .pcal-cell.has-ev:active { transform: scale(.95); }
.pcal .pcal-cell:focus-visible { outline: 3px solid rgba(0,125,250,.6); outline-offset: 2px; }
.pcal .pcal-ic { position: absolute; right: 8px; bottom: 8px; width: 34%; height: 34%; max-width: 20px; max-height: 20px; color: var(--ink); pointer-events: none; transition: transform .35s cubic-bezier(.34,1.56,.64,1); }
@media (hover: hover) { .pcal .pcal-cell.has-ev:hover .pcal-ic { transform: scale(1.12) rotate(-4deg); } }
.pcal .pcal-ic svg { width: 100%; height: 100%; }
.pcal .pcal-dot { position: absolute; top: 9px; right: 9px; width: 6px; height: 6px; border-radius: 50%; animation: pcal-dot .3s ease backwards; }
@keyframes pcal-dot { from { transform: scale(0); } }
.pcal .pcal-dot.teal { background: var(--pc-teal); }
.pcal .pcal-dot.red { background: var(--pc-red); }

.pcal .pcal-veil { position: absolute; inset: 0; z-index: 4; background: color-mix(in srgb, var(--bg) 60%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); opacity: 0; pointer-events: none; transition: opacity .45s ease; }
.pcal .pcal-veil.on { opacity: 1; pointer-events: auto; }
.pcal .pcal-card { position: absolute; z-index: 5; border-radius: 14px; overflow: hidden; background: linear-gradient(180deg, color-mix(in srgb, var(--tint) 14%, var(--bg)) 0%, var(--bg) 70%); box-shadow: inset 0 0 0 1px var(--line);
  transition: left .6s cubic-bezier(.22,1,.36,1), top .6s cubic-bezier(.22,1,.36,1), width .6s cubic-bezier(.22,1,.36,1), height .6s cubic-bezier(.22,1,.36,1), border-radius .6s ease; }
.pcal .pcal-card.on { border-radius: 24px; }
.pcal .pcal-card-in { width: 340px; padding: 18px 20px 20px; display: flex; flex-direction: column; opacity: 0; transform: translateY(6px); transition: opacity .2s ease, transform .2s ease; }
.pcal .pcal-card.on .pcal-card-in { opacity: 1; transform: none; transition: opacity .35s ease .18s, transform .5s cubic-bezier(.22,1,.36,1) .18s; }
.pcal .pcal-card-hd { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 18px; }
.pcal .pcal-card-ic { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 13px; background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink); }
.pcal .pcal-card-ic svg { width: 22px; height: 22px; }
.pcal .pcal-card-d { font: 500 12px/1 Inter, sans-serif; color: color-mix(in srgb, var(--tint) 65%, var(--ink)); margin-bottom: 7px; }
.pcal .pcal-card-t { font: 400 20px/1.2 Inter, sans-serif; letter-spacing: -.02em; color: var(--ink); }
.pcal .pcal-x { width: 28px; height: 28px; flex: none; display: grid; place-items: center; border-radius: 50%; color: var(--muted); background: var(--tabs); transition: color .2s ease, transform .3s cubic-bezier(.34,1.56,.64,1); }
.pcal .pcal-x path { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
@media (hover: hover) { .pcal .pcal-x:hover { color: var(--ink); transform: rotate(90deg); } }
.pcal .pcal-x:focus-visible, .pcal .pcal-tab:focus-visible, .pcal .pcal-theme:focus-visible { outline: 3px solid rgba(0,125,250,.6); outline-offset: 1px; }
.pcal .pcal-card-b { margin-top: 8px; font: 400 14px/1.5 Inter, sans-serif; color: var(--muted); }
@media (max-width: 480px) { .pcal { padding: 16px 12px 12px; border-radius: 22px; } .pcal .pcal-tab { font-size: 11.5px; } .pcal .pcal-num { top: 4px; left: 4px; font-size: 11.5px; min-width: 20px; height: 20px; } .pcal .pcal-dot { top: 6px; right: 6px; } .pcal .pcal-ic { right: 5px; bottom: 5px; } }

@media (prefers-reduced-motion: reduce) { .pcal *, .pcal *::before { animation: none !important; transition: none !important; } }
`;
```
