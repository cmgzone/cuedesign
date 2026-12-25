# Prompt: "Voice-Wired Day Planner Card", a tasks and events timeline card with a voice-note pill and a working calendar modal

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `DayPlanner.tsx`, **exactly** as specified below. React 18/19, no dependencies, Inter from Google Fonts (injected once). The complete file is in the last section. **Use it as is.**

## Read this first

- All demo content (text, photos, items) is example data. Ask the user for their own and pass it in through the props.
- **In the user's app, always pass `backdrop={false}`.** The grey page and the rounded screen are ONLY the demo backdrop. Without it you get just the 310px card + voice pill, and the calendar covers the window.
- Connect the `on*` callbacks to the user's own logic. The component never sends data anywhere.
- `autoplay` runs a short demo tour (only with the backdrop); the first real touch stops it.

## What it is

- 310px white card: back arrow, date, "Tasks & Events", filter pills (All / Life / Home & Family / Work) that filter the timeline with a staggered fade-up.
- Timeline rows are completed (blue check, struck through), active (blue time with a dot), faded or upcoming. Tap any row: it becomes active, rows above complete. A dashed blue connector runs from the last completed node.
- Voice-note pill: plays from 0:04 to 0:24, the blue waveform fills left to right; tap the waveform to seek, trash shrinks it away, send gives you the time, the calendar button opens the calendar.
- Calendar modal (from "Open in" on the last row or the pill): real months, month and year pickers, prev/next, range select (tap start, tap end, third tap restarts), dot on day 18, Confirm / Cancel / click outside.
- Respects prefers-reduced-motion.

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `date / title` | `string` | "November 11, 2025" / "Tasks & Events" | Header text |
| `filters` | `string[]` | All, Life, Home & Family, Work | First one shows everything |
| `items` | `PlannerItem[]` | the 8 demo rows | { id, time, category, text, faded?, calendar? } |
| `defaultActiveId` | `string` | "c" | Row that starts active |
| `openInLabel` | `string` | "Open in" | Label of the calendar pill on a row |
| `voiceStart / voiceLength` | `number` | 4 / 24 | Voice note seconds |
| `voicePlaying` | `boolean` | true | Starts playing |
| `calendarTitle / confirmLabel / cancelLabel` | `string` | "Start Project" / "Confirm" / "Cancel" | Modal text |
| `markedDay` | `number` | 18 | Day with the blue dot |
| `accent` | `string` | "#3251f2" | Blue accent |
| `onBack` | `() => void` |  | Back arrow |
| `onFilterChange` | `(f) => void` |  | Filter pill |
| `onItemClick` | `(item) => void` |  | Row tapped |
| `onPlayChange / onSeek / onDeleteVoice / onSendVoice` | `` |  | Voice pill actions |
| `onCalendarOpen` | `(from) => void` |  | "item" or "voice" |
| `onRangeChange / onConfirm` | `(range) => void` |  | { start: Date, end: Date | null } or null |
| `onCancel` | `() => void` |  | Cancel or click outside |
| `backdrop` | `boolean` | true | Demo grey page + rounded screen; pass false in your app |
| `frameColor / radius` | `` | "#f3f3f1" / 14 | Demo page colour and screen radius |
| `autoplay / autoplayIdle` | `` | = backdrop / 6000 | Demo tour |
| `className / style` | `` |  | On the root |

## The code

```tsx
"use client";
/**
 * DayPlanner (Voice-Wired Day Planner Card): a 310px tasks & events card with filter pills, a timeline whose rows are
 * completed / active / faded / upcoming (tap a row to make it the current one), a dashed blue connector from the last
 * done row, a floating voice-note pill with a waveform that fills while it plays, and a month calendar modal with
 * real month arithmetic and range select (React 18/19 + TypeScript, no dependencies, Inter).
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page, on its dot-grid
 * paper, and the calendar opens inside that screen (a demo tour runs until you touch it). In your app pass
 * backdrop={false}: you get just the card + voice pill (310px wide column) and the calendar covers the window.
 * Nothing is sent anywhere: the on* callbacks give you every action.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .dpl with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type PlannerItem = { id: string; time: string; category: string; text: string; faded?: boolean; calendar?: boolean };
export type PlannerRange = { start: Date; end: Date | null };

export type DayPlannerProps = {
  date?: string;
  title?: string;
  filters?: string[];
  items?: PlannerItem[];
  defaultActiveId?: string;
  openInLabel?: string;
  voiceStart?: number;
  voiceLength?: number;
  voicePlaying?: boolean;
  calendarTitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  markedDay?: number;
  accent?: string;
  onBack?: () => void;
  onFilterChange?: (f: string) => void;
  onItemClick?: (item: PlannerItem) => void;
  onPlayChange?: (playing: boolean) => void;
  onSeek?: (seconds: number) => void;
  onDeleteVoice?: () => void;
  onSendVoice?: (seconds: number) => void;
  onCalendarOpen?: (from: "item" | "voice") => void;
  onRangeChange?: (r: PlannerRange | null) => void;
  onConfirm?: (r: PlannerRange | null) => void;
  onCancel?: () => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

export const PLANNER_ITEMS: PlannerItem[] = [
  { id: "a", time: "07:51", category: "Life", text: "Journal for 3 min" },
  { id: "b", time: "09:00", category: "Work", text: "Sync with team" },
  { id: "c", time: "11:39", category: "Life", text: "Finish book (only 64 pages left!!)" },
  { id: "d", time: "11:39", category: "Life", text: "From voice note...", faded: true },
  { id: "e", time: "14:00", category: "Home & Family", text: "Grocery shopping" },
  { id: "f", time: "15:30", category: "Life", text: "Workout" },
  { id: "g", time: "16:30", category: "Work", text: "Review PRs" },
  { id: "h", time: "19:00", category: "Home & Family", text: "Dinner at Lucca", calendar: true },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const S = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const Chev = ({ d }: { d: "l" | "r" | "d" }) => <svg {...S} width={d === "d" ? 12 : 16} height={d === "d" ? 12 : 16} strokeWidth="2.5"><polyline points={d === "l" ? "15 18 9 12 15 6" : d === "r" ? "9 18 15 12 9 6" : "6 9 12 15 18 9"} /></svg>;
const CalIcon = ({ s = 13 }: { s?: number }) => <svg {...S} width={s} height={s} strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
const BARS = [[2, 8, 12], [7, 4, 16], [12, 6, 14], [17, 2, 18], [22, 7, 13], [27, 5, 15]];
const Wave = ({ c }: { c: string }) => (
  <svg width="66" height="20" viewBox="0 0 66 20" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
    {BARS.map(([x, a, b]) => <line key={x} x1={x} y1={a} x2={x} y2={b} />)}
    <line x1="33" y1="10" x2="66" y2="10" strokeDasharray="2 4" />
  </svg>
);

export default function DayPlanner({
  date = "November 11, 2025", title = "Tasks & Events", filters = ["All", "Life", "Home & Family", "Work"],
  items = PLANNER_ITEMS, defaultActiveId = "c", openInLabel = "Open in", voiceStart = 4, voiceLength = 24, voicePlaying = true,
  calendarTitle = "Start Project", confirmLabel = "Confirm", cancelLabel = "Cancel", markedDay = 18, accent = "#3251f2",
  onBack, onFilterChange, onItemClick, onPlayChange, onSeek, onDeleteVoice, onSendVoice, onCalendarOpen, onRangeChange, onConfirm, onCancel,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: DayPlannerProps) {
  const [filter, setFilterS] = useState(filters[0] ?? "All");
  const [filterTick, setFilterTick] = useState(0);
  const [activeId, setActiveId] = useState(defaultActiveId);
  const [popId, setPopId] = useState<string | null>(null);
  const [t, setT] = useState(voiceStart);
  const [playing, setPlaying] = useState(voicePlaying);
  const [voice, setVoice] = useState<"on" | "out" | "gone">("on");
  const [cal, setCal] = useState(false);
  const now = useRef(new Date());
  const [ym, setYm] = useState<[number, number]>([now.current.getMonth(), now.current.getFullYear()]);
  const [range, setRange] = useState<[number | null, number | null]>([null, null]);
  const [pop, setPop] = useState<"m" | "y" | null>(null);
  const touring = useRef(false), rootRef = useRef<HTMLDivElement>(null), started = useRef(Date.now());
  const q = () => touring.current;

  useEffect(() => {
    if (document.querySelector("link[data-dpl-fonts]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-dpl-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"; document.head.appendChild(l);
  }, []);

  // voice clock (the demo keeps the first 5s still)
  useEffect(() => {
    if (!playing || voice !== "on") return;
    let iv = 0;
    const delay = backdrop ? Math.max(0, 5000 - (Date.now() - started.current)) : 0;
    const to = window.setTimeout(() => {
      iv = window.setInterval(() => setT((x) => { if (x >= voiceLength) { setPlaying(false); return x; } return x + 1; }), 1000);
    }, delay);
    return () => { clearTimeout(to); clearInterval(iv); };
  }, [playing, voice, voiceLength, backdrop]);
  useEffect(() => { if (t >= voiceLength && playing) setPlaying(false); }, [t, voiceLength, playing]);

  const visible = items.filter((it) => filter === filters[0] || it.category === filter);
  const idx = visible.findIndex((it) => it.id === activeId);
  const stateOf = (i: number, it: PlannerItem) => (idx >= 0 && i < idx ? "completed" : i === idx ? "active" : it.faded ? "faded" : "upcoming");

  const setFilter = (f: string) => { setFilterS(f); setFilterTick((n) => n + 1); if (!q()) onFilterChange?.(f); };
  const clickItem = (it: PlannerItem) => { setActiveId(it.id); setPopId(it.id + Date.now()); if (!q()) onItemClick?.(it); };
  const togglePlay = () => { const n = !playing; if (n && t >= voiceLength) setT(0); setPlaying(n); if (!q()) onPlayChange?.(n); };
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(); const s = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * voiceLength);
    setT(s); if (!q()) onSeek?.(s);
  };
  const del = () => { setVoice("out"); setPlaying(false); window.setTimeout(() => setVoice("gone"), 400); if (!q()) onDeleteVoice?.(); };
  const openCal = (from: "item" | "voice", e?: React.MouseEvent) => { e?.stopPropagation(); setCal(true); if (!q()) onCalendarOpen?.(from); };

  // calendar
  const [m, y] = ym;
  const first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate(), dprev = new Date(y, m, 0).getDate();
  const startIdx = first === 0 ? 6 : first - 1;
  const cells: { d: number; faded: boolean }[] = [];
  for (let i = startIdx - 1; i >= 0; i--) cells.push({ d: dprev - i, faded: true });
  for (let i = 1; i <= dim; i++) cells.push({ d: i, faded: false });
  const rem = Math.ceil(cells.length / 7) * 7 - cells.length;
  for (let i = 1; i <= rem; i++) cells.push({ d: i, faded: true });
  const rangeObj = (a: number | null, b: number | null): PlannerRange | null => a === null ? null : { start: new Date(y, m, cells[a].d), end: b === null ? null : new Date(y, m, cells[b].d) };
  const go = (dir: number) => { setYm(([mm, yy]) => { let n = mm + dir, ny = yy; if (n < 0) { n = 11; ny--; } if (n > 11) { n = 0; ny++; } return [n, ny]; }); setRange([null, null]); setPop(null); };
  const pickCell = (i: number) => {
    if (cells[i].faded) return;
    const [a, b] = range; let next: [number | null, number | null];
    if (a === null || b !== null) next = [i, null]; else next = i < a ? [i, a] : [a, i];
    setRange(next); if (!q()) onRangeChange?.(rangeObj(next[0], next[1]));
  };
  const sel = (i: number) => { const [a, b] = range; if (a === null || cells[i].faded) return false; return b === null ? i === a : i >= a && i <= b; };
  const closeCal = (ok: boolean) => { setCal(false); setPop(null); if (!q()) (ok ? onConfirm?.(rangeObj(range[0], range[1])) : onCancel?.()); };

  // demo tour
  const play = (autoplay ?? backdrop) && backdrop;
  useEffect(() => {
    if (!play || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current; if (!root) return;
    let run = 0, idle = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(5500, me);
        setActiveId("e"); setPopId("e" + Date.now()); await wait(1300, me);
        setActiveId("f"); setPopId("f" + Date.now()); await wait(1300, me);
        setFilterS("Work"); setFilterTick((n) => n + 1); await wait(1500, me);
        setFilterS(filters[0]); setFilterTick((n) => n + 1); await wait(1300, me);
        setCal(true); await wait(900, me);
        const base = new Date(); const s0 = (new Date(base.getFullYear(), base.getMonth(), 1).getDay() + 6) % 7;
        setRange([s0 + 11, null]); await wait(600, me); setRange([s0 + 11, s0 + 15]); await wait(1500, me);
        setCal(false); await wait(600, me); setRange([null, null]);
        setActiveId(defaultActiveId); await wait(1800, me);
        touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; run++; touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => root.addEventListener(ev, stop, { passive: true, capture: true }));
    return () => { run++; touring.current = false; clearTimeout(idle); evs.forEach((ev) => root.removeEventListener(ev, stop, { capture: true })); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, autoplayIdle]);

  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setCal(false); setPop(null); } }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, []);

  // demo: shrink the column a little so the whole card + voice pill fit the screen (never below 80%)
  const colRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const col = colRef.current; if (!backdrop || !col) return;
    const scr = col.closest(".dpl-screen") as HTMLElement;
    const fit = () => { (col.style as any).zoom = "1"; const h = col.offsetHeight + 64; (col.style as any).zoom = String(Math.max(0.72, Math.min(1, scr.clientHeight / h))); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(scr); document.fonts?.ready.then(fit); const t2 = window.setTimeout(fit, 1200); return () => { ro.disconnect(); clearTimeout(t2); };
  }, [backdrop, voice]);

  const remainPct = 100 - (t / voiceLength) * 100;
  const card = (
    <div ref={colRef} className="dpl-col">
      <div className="dpl-card">
        <button type="button" className="dpl-back" aria-label="Back" onClick={() => { if (!q()) onBack?.(); }}>
          <svg {...S} width="20" height="20" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
        </button>
        <div className="dpl-date">{date}</div>
        <h1 className="dpl-title">{title}</h1>
        <div className="dpl-filters" role="tablist">
          {filters.map((f) => (
            <button type="button" key={f} role="tab" aria-selected={filter === f} className={"dpl-pill" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
              {f === "Life" && <svg {...S} width="14" height="14" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>}
              {f}
            </button>
          ))}
        </div>
        <div className="dpl-tl" key={filterTick}>
          {visible.map((it, i) => {
            const st = stateOf(i, it);
            const dash = st === "completed" && i < visible.length - 1 && stateOf(i + 1, visible[i + 1]) !== "completed";
            return (
              <div key={it.id} className="dpl-item" style={{ animationDelay: (filterTick ? i * 0.1 : (i + 1) * 0.1) + "s" }} onClick={() => clickItem(it)} role="button" tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); clickItem(it); } }}>
                <div className={"dpl-time " + st}>{st === "active" && <span className="dpl-bul">•</span>}{it.time}</div>
                <div className={"dpl-node " + st} key={st === "active" ? popId ?? "n" : "n"}>
                  {st === "completed" && <svg {...S} width="9" height="9" strokeWidth="4"><polyline points="20 6 9 17 4 12" /></svg>}
                  {dash && <div className="dpl-dash" />}
                </div>
                <div className={"dpl-content " + st}>
                  <span>{it.text}</span>
                  {it.calendar && <button type="button" className="dpl-open" onClick={(e) => openCal("item", e)}>{openInLabel}<CalIcon /></button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {voice !== "gone" && (
        <div className={"dpl-player" + (voice === "out" ? " out" : "")}>
          <div className="dpl-pl">
            <div className="dpl-notes"><svg {...S} width="18" height="18" strokeWidth="2"><rect x="5" y="3" width="14" height="18" rx="2" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="12" y2="16" /></svg></div>
            <div className="dpl-ptime">
              <span className="dpl-bul" style={{ opacity: playing ? 1 : 0.4 }}>•</span>
              <span className="dpl-tt">{Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")}</span>
              <div className="dpl-wave" onClick={seek} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={voiceLength} aria-valuenow={t}>
                <Wave c="#d4d4d8" />
                <div className="dpl-wover" style={{ clipPath: `inset(0 ${remainPct}% 0 0)` }}><Wave c={accent} /></div>
              </div>
            </div>
          </div>
          <div className="dpl-acts">
            <button type="button" className="dpl-ab" aria-label="Delete voice note" onClick={del}><svg {...S} width="15" height="15" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg></button>
            <button type="button" className="dpl-ab" aria-label={playing ? "Pause" : "Play"} onClick={togglePlay}>
              {playing ? <svg {...S} width="14" height="14" strokeWidth="2.6"><line x1="9" y1="6" x2="9" y2="18" /><line x1="15" y1="6" x2="15" y2="18" /></svg>
                : <svg {...S} width="13" height="13" strokeWidth="2.4" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>}
            </button>
            <button type="button" className="dpl-ab pri" aria-label="Send" onClick={() => { if (!q()) onSendVoice?.(t); }}><svg {...S} width="15" height="15" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg></button>
            <button type="button" className="dpl-ab tr" aria-label="Add to calendar" onClick={(e) => openCal("voice", e)}><svg {...S} width="17" height="17" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="12" y1="14" x2="12" y2="18" /><line x1="10" y1="16" x2="14" y2="16" /></svg></button>
          </div>
        </div>
      )}
    </div>
  );

  const modal = (
    <div className={"dpl-ov" + (cal ? " show" : "")} onClick={(e) => { if (e.target === e.currentTarget) closeCal(false); }} aria-hidden={!cal}>
      <div className="dpl-modal" role="dialog" aria-label={calendarTitle}>
        <div className="dpl-mh"><span>{calendarTitle}</span><div className="dpl-mhc"><button type="button" aria-label="Previous month" onClick={() => go(-1)}><Chev d="l" /></button><button type="button" aria-label="Next month" onClick={() => go(1)}><Chev d="r" /></button></div></div>
        <div className="dpl-nav">
          <button type="button" className="dpl-arr" aria-label="Previous month" onClick={() => go(-1)}><Chev d="l" /></button>
          <div className="dpl-dds">
            <div className="dpl-ddw"><button type="button" className="dpl-dd" onClick={() => setPop(pop === "m" ? null : "m")}>{MONTHS[m]}<Chev d="d" /></button>
              {pop === "m" && <div className="dpl-pop dpl-mpop">{MONTHS.map((mn, i) => <button type="button" key={mn} className={i === m ? "on" : ""} onClick={() => { setYm([i, y]); setRange([null, null]); setPop(null); }}>{mn}</button>)}</div>}</div>
            <div className="dpl-ddw"><button type="button" className="dpl-dd" onClick={() => setPop(pop === "y" ? null : "y")}>{y}<Chev d="d" /></button>
              {pop === "y" && <div className="dpl-pop dpl-ypop">{Array.from({ length: 9 }, (_, k) => y - 4 + k).map((yy) => <button type="button" key={yy} className={yy === y ? "on" : ""} onClick={() => { setYm([m, yy]); setRange([null, null]); setPop(null); }}>{yy}</button>)}</div>}</div>
          </div>
          <button type="button" className="dpl-arr" aria-label="Next month" onClick={() => go(1)}><Chev d="r" /></button>
        </div>
        <div className="dpl-dow">{["MO", "TU", "WE", "TH", "FR", "SA", "SU"].map((d) => <div key={d}>{d}</div>)}</div>
        <div className="dpl-grid">
          {cells.map((c, i) => (
            <div key={i} className={(c.faded ? "faded" : "") + (sel(i) ? " selected" : "")} onClick={() => pickCell(i)}>
              {c.d}{!c.faded && c.d === markedDay && <div className="dot" />}
            </div>
          ))}
        </div>
        <div className="dpl-mf">
          <button type="button" className="dpl-cf" onClick={() => closeCal(true)}>{confirmLabel}</button>
          <button type="button" className="dpl-cc" onClick={() => closeCal(false)}>{cancelLabel}</button>
        </div>
      </div>
    </div>
  );

  const vars = { "--accent-blue": accent, "--dpl-frame": frameColor, "--dpl-rad": radius + "px" } as CSSProperties;
  return (
    <div ref={rootRef} className={"dpl" + (backdrop ? " dpl-bd" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="dpl-screen"><div className="dpl-scroll"><div className="dpl-center">{card}</div></div>{modal}</div> : <>{card}{modal}</>}
    </div>
  );
}

const CSS = `
:where(.dpl) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.dpl) :where(*), :where(.dpl) :where(*)::before, :where(.dpl) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.dpl) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.dpl) :where(img, svg, canvas) { display: block; max-width: none; }
.dpl {
  box-sizing: border-box; font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased;
  --bg-color: #f7f7f9; --card-bg: #ffffff; --text-main: #111111; --text-secondary: #71717a; --text-tertiary: #a1a1aa;
  --accent-blue-light: #eef1fe; --line-color: #e4e4e7;
  width: 310px; max-width: 100%;
}
.dpl.dpl-bd { display: grid; place-items: center; width: 100%; max-width: none; min-height: 100dvh; padding: 32px; background: var(--dpl-frame); }
.dpl .dpl-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; border-radius: var(--dpl-rad); box-shadow: inset 0 0 0 1px rgba(0,0,0,.1);
  background-color: #f4f4f7; background-image: radial-gradient(#d4d4d8 1px, transparent 1px); background-size: 20px 20px; }
.dpl .dpl-scroll { position: absolute; inset: 0; overflow-y: auto; scrollbar-width: none; }
.dpl .dpl-scroll::-webkit-scrollbar { display: none; }
.dpl .dpl-center { min-height: 100%; display: flex; align-items: center; justify-content: center; padding: 28px 20px; }
@media (max-width: 640px) {
  .dpl.dpl-bd { padding: 16px; }
  .dpl .dpl-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
  .dpl .dpl-center { padding: 20px 12px; }
}
.dpl .dpl-col { width: 310px; max-width: 100%; display: flex; flex-direction: column; gap: 12px; }
.dpl .dpl-card { background: var(--card-bg); border-radius: 28px; padding: 24px 20px; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.05), 0 0 1px rgba(0,0,0,0.1); }
.dpl .dpl-back { cursor: pointer; color: var(--text-main); margin-bottom: 24px; display: flex; align-items: center; opacity: .7; transition: opacity .2s; }
.dpl .dpl-back:hover { opacity: 1; }
.dpl .dpl-date { font-size: 13px; color: var(--text-secondary); font-weight: 500; margin-bottom: 8px; }
.dpl .dpl-title { font-size: 24px; font-weight: 700; color: var(--text-main); margin-bottom: 20px; letter-spacing: -0.5px; line-height: 1.2; }
.dpl .dpl-filters { display: flex; gap: 8px; margin: 0 -20px 32px; padding: 0 20px 6px; overflow-x: auto; scrollbar-width: none; }
.dpl .dpl-filters::-webkit-scrollbar { display: none; }
.dpl .dpl-pill { padding: 7px 14px; border-radius: 20px; font-size: 13px; font-weight: 500; background: #f4f4f5; color: var(--text-secondary); cursor: pointer; white-space: nowrap; display: flex; align-items: center; gap: 6px; transition: all .2s; }
.dpl .dpl-pill:hover { background: #e4e4e7; }
.dpl .dpl-pill.on { background: var(--accent-blue); color: #fff; box-shadow: 0 4px 12px rgba(50,81,242,0.25); }
.dpl .dpl-tl { position: relative; display: flex; flex-direction: column; gap: 24px; }
.dpl .dpl-tl::before { content: ''; position: absolute; left: 59.5px; top: 10px; bottom: 10px; width: 1px; background: var(--line-color); z-index: 1; }
.dpl .dpl-item { display: flex; align-items: flex-start; gap: 12px; position: relative; z-index: 2; opacity: 0; animation: dplUp .6s cubic-bezier(.16,1,.3,1) forwards; cursor: pointer; padding: 8px; margin: -8px; border-radius: 12px; transition: transform .2s, background .2s; outline: none; }
.dpl .dpl-item:hover, .dpl .dpl-item:focus-visible { background: rgba(0,0,0,0.02); }
.dpl .dpl-time { width: 40px; font-size: 13.5px; font-weight: 500; color: var(--text-secondary); flex-shrink: 0; display: flex; align-items: center; white-space: nowrap; }
.dpl .dpl-time.active { color: var(--accent-blue); }
.dpl .dpl-time.faded { color: #d4d4d8; }
.dpl .dpl-time.active { margin-left: -10px; width: 50px; }
.dpl .dpl-bul { margin-right: 4px; font-size: 16px; line-height: 1; }
.dpl .dpl-node { width: 15px; height: 15px; border-radius: 50%; background: #fff; border: 2px solid var(--line-color); flex-shrink: 0; display: flex; justify-content: center; align-items: center; margin-top: 1.5px; position: relative; }
.dpl .dpl-node.completed { background: var(--accent-blue); border-color: var(--accent-blue); color: #fff; }
.dpl .dpl-node.active { border-color: var(--accent-blue); animation: dplPop .3s cubic-bezier(.175,.885,.32,1.275); }
.dpl .dpl-node.faded { background: #e4e4e7; border-color: #e4e4e7; }
.dpl .dpl-dash { position: absolute; top: 13px; left: 5px; width: 1px; height: 38px; background: repeating-linear-gradient(to bottom, var(--accent-blue) 0, var(--accent-blue) 4px, transparent 4px, transparent 8px); z-index: 3; }
.dpl .dpl-content { font-size: 14px; font-weight: 500; color: var(--text-main); display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-width: 0; line-height: 1.35; }
.dpl .dpl-content.completed { color: var(--text-secondary); text-decoration: line-through; }
.dpl .dpl-content.faded { color: var(--text-tertiary); }
.dpl .dpl-open { background: var(--accent-blue-light); color: var(--accent-blue); padding: 6px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; display: flex; align-items: center; gap: 4px; cursor: pointer; transition: opacity .2s; white-space: nowrap; flex: none; margin: -6px 0; }
.dpl .dpl-open:hover { opacity: .8; }
@keyframes dplUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes dplPop { 0%,100% { transform: scale(1); } 50% { transform: scale(1.3); } }
@keyframes dplOut { to { transform: scale(.8); opacity: 0; } }
.dpl .dpl-player { background: var(--card-bg); border-radius: 100px; padding: 10px 12px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 10px 30px -10px rgba(0,0,0,0.08), 0 0 1px rgba(0,0,0,0.05); width: 100%; opacity: 0; animation: dplUp .6s cubic-bezier(.16,1,.3,1) .6s forwards; }
.dpl .dpl-player.out { opacity: 1; animation: dplOut .4s cubic-bezier(.16,1,.3,1) forwards; }
.dpl .dpl-pl { display: flex; align-items: center; gap: 8px; }
.dpl .dpl-notes { width: 28px; height: 28px; display: flex; justify-content: center; align-items: center; color: var(--text-tertiary); }
.dpl .dpl-ptime { font-size: 13.5px; font-weight: 500; color: var(--accent-blue); display: flex; align-items: center; font-variant-numeric: tabular-nums; }
.dpl .dpl-wave { position: relative; width: 66px; height: 20px; margin-left: 8px; cursor: pointer; }
.dpl .dpl-wover { position: absolute; inset: 0; transition: clip-path .9s linear; }
.dpl .dpl-acts { display: flex; align-items: center; gap: 4px; }
.dpl .dpl-ab { width: 32px; height: 32px; border-radius: 50%; background: #f4f4f5; display: flex; justify-content: center; align-items: center; cursor: pointer; color: var(--text-secondary); transition: all .2s; }
.dpl .dpl-ab:hover { background: #e4e4e7; }
.dpl .dpl-ab.pri { background: var(--accent-blue); color: #fff; box-shadow: 0 4px 10px rgba(50,81,242,0.3); }
.dpl .dpl-ab.pri:hover { filter: brightness(.9); }
.dpl .dpl-ab.tr { background: transparent; width: 28px; height: 28px; }
.dpl .dpl-ab.tr:hover { color: var(--text-main); }
.dpl .dpl-ov { position: fixed; inset: 0; background: rgba(0,0,0,0.15); backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px); display: flex; justify-content: center; align-items: center; z-index: 100; opacity: 0; pointer-events: none; transition: opacity .3s; }
.dpl .dpl-screen .dpl-ov { position: absolute; }
.dpl .dpl-ov.show { opacity: 1; pointer-events: auto; }
.dpl .dpl-modal { width: 320px; max-width: calc(100% - 24px); background: #fff; border-radius: 28px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.03); transform: translateY(20px) scale(.95); transition: transform .3s cubic-bezier(.16,1,.3,1); }
.dpl .dpl-ov.show .dpl-modal { transform: translateY(0) scale(1); }
@media (min-width: 800px) {
  .dpl:not(.dpl-bd) .dpl-modal { transform: translate(350px, 20px) scale(.95); }
  .dpl:not(.dpl-bd) .dpl-ov.show .dpl-modal { transform: translate(350px, 0) scale(1); }
}
.dpl .dpl-mh { display: flex; align-items: center; justify-content: space-between; font-size: 16px; font-weight: 700; color: var(--text-main); margin-bottom: 20px; }
.dpl .dpl-mhc { display: flex; gap: 2px; color: var(--text-tertiary); }
.dpl .dpl-mhc button, .dpl .dpl-arr { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .2s, color .2s; }
.dpl .dpl-mhc button:hover, .dpl .dpl-arr:hover { background: #f4f4f5; color: var(--text-main); }
.dpl .dpl-arr { color: var(--text-secondary); }
.dpl .dpl-nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.dpl .dpl-dds { display: flex; gap: 6px; }
.dpl .dpl-ddw { position: relative; }
.dpl .dpl-dd { display: flex; align-items: center; gap: 4px; padding: 6px 10px; border-radius: 10px; background: #f4f4f5; font-size: 13.5px; font-weight: 600; color: var(--text-main); cursor: pointer; transition: background .2s; }
.dpl .dpl-dd:hover { background: #e4e4e7; }
.dpl .dpl-pop { position: absolute; top: calc(100% + 6px); left: 50%; transform: translateX(-50%); z-index: 5; background: #fff; border-radius: 14px; padding: 6px; box-shadow: 0 12px 30px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.05); display: grid; gap: 2px; }
.dpl .dpl-mpop { grid-template-columns: repeat(3, 52px); }
.dpl .dpl-ypop { grid-template-columns: repeat(3, 58px); }
.dpl .dpl-pop button { height: 30px; border-radius: 8px; font-size: 13px; font-weight: 500; color: #3f3f46; cursor: pointer; }
.dpl .dpl-pop button:hover { background: #f4f4f5; }
.dpl .dpl-pop button.on { background: var(--accent-blue); color: #fff; }
.dpl .dpl-dow { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: 11px; font-weight: 600; color: var(--text-tertiary); letter-spacing: .3px; margin-bottom: 8px; }
.dpl .dpl-grid { display: grid; grid-template-columns: repeat(7, 1fr); row-gap: 6px; column-gap: 4px; text-align: center; font-size: 13.5px; font-weight: 600; margin-bottom: 24px; }
.dpl .dpl-grid > div { height: 32px; display: flex; justify-content: center; align-items: center; border-radius: 12px; cursor: pointer; position: relative; color: #3f3f46; transition: .2s; }
.dpl .dpl-grid > div:hover:not(.faded):not(.selected) { background: #f4f4f5; }
.dpl .dpl-grid > div.faded { color: #d4d4d8; cursor: default; }
.dpl .dpl-grid > div.selected { background: var(--accent-blue); color: #fff; }
.dpl .dpl-grid .dot { position: absolute; bottom: 3px; width: 4px; height: 4px; background: var(--accent-blue); border-radius: 50%; }
.dpl .dpl-grid > div.selected .dot { background: #fff; }
.dpl .dpl-mf { display: flex; gap: 8px; }
.dpl .dpl-cf, .dpl .dpl-cc { flex: 1; height: 42px; border-radius: 100px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s; }
.dpl .dpl-cf { background: var(--accent-blue); color: #fff; box-shadow: 0 4px 12px rgba(50,81,242,0.25); }
.dpl .dpl-cf:hover { filter: brightness(.92); }
.dpl .dpl-cc { color: var(--text-secondary); }
.dpl .dpl-cc:hover { background: #f4f4f5; color: var(--text-main); }
@media (prefers-reduced-motion: reduce) {
  .dpl .dpl-item, .dpl .dpl-player, .dpl .dpl-node.active, .dpl .dpl-player.out { animation: none !important; opacity: 1 !important; }
}
`;
```
