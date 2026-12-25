# Prompt: "Upward Profile Menu", an account row that a menu melts up out of, with a Light / Dark / System switch

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `ProfileMenu.tsx`, **exactly** as specified below. No dependencies (React 18/19). Don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.**

## Read this first

- **The name, email, badge, avatar and menu rows are example data.** Ask the user for theirs and pass `name`, `email`, `badge`, `avatarSrc`, `sections`.
- **In the user's app, always pass `backdrop={false}`.** It gives just the card and turns off the demo tour. The grey page around it is ONLY the demo backdrop.
- Connect `onItemClick` (or each row's `onClick`), `onThemeChange` and `onExpandedChange`. `applyThemeToBody` toggles `dark-mode` on `<body>` for you.

## What it is

- **Closed:** one soft rounded row (radius 20) with the avatar, the name, a role with a small dot, the email, and a chevron.
- **Open (click the row):** the menu melts up out of the row like a drop of liquid, then lets go and floats 10px above it. An SVG goo filter on two shapes under the content does this, so the text stays sharp. The rows rise in one after another, and the chevron turns.
- **Menu:** plain text rows (14px, 400), a hairline between groups, Sign out in red. A soft highlight slides from row to row under the pointer.
- **Theme switch:** "Light · Dark · System", with a white thumb that slides. The whole card follows the theme, and System follows the device.
- **Closing:** click outside, press Escape or pick a row. The menu sinks back and melts into the row.
- **Demo tour** (only with the backdrop): it opens, the highlight walks the rows, the theme goes Dark and back, then it closes. It stops on the first touch, starts again after `autoplayIdle` ms, and never calls your callbacks.

## Props

| prop | default | what it does |
|---|---|---|
| `name`, `email`, `badge`, `avatarSrc` | example | the person (`badge=""` hides the role) |
| `sections` | 2 groups | `{ label, onClick?, danger?, icon? }[][]` |
| `showIcons` | `false` | line icons before the rows |
| `defaultTheme` / `theme` | `"light"` | starting theme / control it |
| `onThemeChange` | | `(theme) => void` |
| `defaultExpanded` / `expanded` | `false` | starting state / control it |
| `onExpandedChange`, `onItemClick` | | callbacks |
| `closeOnSelect` | `true` | close after a row is picked |
| `applyThemeToBody` | `false` | toggle `body.dark-mode` |
| `width` | `280` | card width, px |
| `colors`, `cardBackground` | | colours |
| `backdrop` | `true` | the grey demo page. Pass `false` in your app |
| `autoplay`, `autoplayIdle` | on with backdrop, `6000` | the demo tour |

## The code

```tsx
"use client";
/**
 * ProfileMenu — an account card that opens upward into a menu and a Light / Dark / System switch (React 18/19, no deps).
 *  Click the profile row and the menu melts up out of it like a drop of liquid, then lets go and floats just above; a soft highlight slides from row to row under the
 *  pointer, the theme thumb slides between the three options, and the whole card follows the theme you pick.
 *  Click outside, press Escape or pick a row to close it.
 *
 * What you get: the card. The grey page around it is ONLY the demo backdrop. In your app pass backdrop={false} to get
 * just the card (it keeps its own border either way).
 * Demo tour (autoplay, on with the backdrop): it opens, the highlight walks down the rows, the theme switches to Dark
 * and back, then it closes. Stops on the first touch, starts again after `autoplayIdle` ms, never calls your callbacks.
 *
 * Real use: pass your user (name, email, badge, avatarSrc), your sections, and onItemClick / item.onClick for the rows
 * and onThemeChange for the switch. applyThemeToBody toggles `dark-mode` on <body> for you.
 *
 * Kit-ready: "use client", SSR-safe (document / matchMedia only in effects and handlers), CSS in this file with a
 * small kit-shield block.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type ProfileMenuItem = {
  label: string;
  icon?: ReactNode;                  // shown only with showIcons
  onClick?: () => void;
  danger?: boolean;                 // red row (Sign out)
};

export type ProfileMenuTheme = "light" | "dark" | "system";

export type ProfileMenuColors = {
  card: string;          // the outer card, light (#f6f6f7)
  panel: string;         // the menu panel, light (#ffffff)
  ink: string;           // row text, light (#2b2b30)
  muted: string;         // icons, email, role (#8b8b93)
  hover: string;         // the sliding row highlight, light (#f3f3f5)
  danger: string;        // Sign out, light (#d93f3f)
  accent: string;        // the dot before the badge (#3d50e8)
  cardDark: string;      // outer card, dark (#161618)
  panelDark: string;     // menu panel, dark (#1f1f22)
  inkDark: string;       // row text, dark (#dcdce0)
  hoverDark: string;     // row highlight, dark (#2a2a2e)
  dangerDark: string;    // Sign out, dark (#f2706e)
  backdrop: string;      // demo page, light (#e6e6e9)
  backdropDark: string;  // demo page, dark (#0b0b0c)
};

export type ProfileMenuProps = {
  name?: string;                          // bold name on the card
  email?: string;                         // grey line under the name
  badge?: string;                         // role after the name, with a small dot ("" hides it)
  avatarSrc?: string;                     // avatar image URL
  sections?: ProfileMenuItem[][];         // menu groups, a divider between each
  defaultTheme?: ProfileMenuTheme;        // starting theme (uncontrolled) ("light")
  theme?: ProfileMenuTheme;               // control the theme from outside instead
  onThemeChange?: (theme: ProfileMenuTheme) => void;
  applyThemeToBody?: boolean;             // toggle body.dark-mode with the theme (false)
  defaultExpanded?: boolean;              // start open (uncontrolled) (false)
  expanded?: boolean;                     // control open / closed from outside instead
  onExpandedChange?: (expanded: boolean) => void;
  onItemClick?: (item: ProfileMenuItem) => void; // any row clicked
  closeOnSelect?: boolean;                // close after a row is picked (true)
  width?: number;                         // card width in px (300)
  colors?: Partial<ProfileMenuColors>;
  cardBackground?: string;                // shorthand for colors.card
  showIcons?: boolean;                    // line icons before the rows (false: plain text rows)
  backdrop?: boolean;                     // the grey demo page around the card (true). Pass false in your app.
  autoplay?: boolean;                     // the demo tour (default: on with the backdrop)
  autoplayIdle?: number;                  // ms after the last touch before the tour starts again (6000)
  className?: string;
  style?: CSSProperties;
};

const ic = (d: ReactNode) => <svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>;
const iconHome = ic(<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />);
const iconPages = ic(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>);
const iconActivity = ic(<><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>);
const iconSite = ic(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>);
const iconUser = ic(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>);
const iconDocs = ic(<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H11v18H5.5A1.5 1.5 0 0 1 4 19.5zM20 4.5A1.5 1.5 0 0 0 18.5 3H13v18h5.5a1.5 1.5 0 0 0 1.5-1.5z" />);
const iconSignout = ic(<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9" />);
const iconSun = ic(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>);
const iconMoon = ic(<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />);
const iconMonitor = ic(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>);

const DEFAULT_SECTIONS: ProfileMenuItem[][] = [
  [
    { label: "Home", icon: iconHome },
    { label: "Pages", icon: iconPages },
    { label: "Activity stream", icon: iconActivity },
    { label: "Site settings", icon: iconSite },
  ],
  [
    { label: "My preferences & profile", icon: iconUser },
    { label: "Documentations", icon: iconDocs },
    { label: "Sign out", icon: iconSignout, danger: true },
  ],
];

const DEFAULTS: ProfileMenuColors = {
  card: "#ffffff", panel: "#ffffff", ink: "#1d1d1f", muted: "#86868b", hover: "#f2f2f4", danger: "#d93f3f", accent: "#3d50e8",
  cardDark: "#1c1c1e", panelDark: "#1c1c1e", inkDark: "#f5f5f7", hoverDark: "#2c2c2e", dangerDark: "#ff6961",
  backdrop: "#f3f3f1", backdropDark: "#0b0b0c",
};

const THEMES: { t: ProfileMenuTheme; icon: ReactNode; label: string; word: string }[] = [
  { t: "light", icon: iconSun, label: "Light theme", word: "Light" },
  { t: "dark", icon: iconMoon, label: "Dark theme", word: "Dark" },
  { t: "system", icon: iconMonitor, label: "System theme", word: "System" },
];

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function ProfileMenu({
  name = "Rohan Mehra",
  email = "rohan@northwind.studio",
  badge = "Admin",
  avatarSrc = "https://i.pinimg.com/1200x/26/67/67/2667678a2b041ee166092d2c1dd68f74.jpg",
  sections = DEFAULT_SECTIONS,
  defaultTheme = "light",
  theme: themeProp,
  onThemeChange,
  applyThemeToBody = false,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  onItemClick,
  closeOnSelect = true,
  width = 280,
  colors,
  cardBackground,
  backdrop = true,
  showIcons = false,
  autoplay,
  autoplayIdle = 6000,
  className,
  style,
}: ProfileMenuProps = {}) {
  const C = { ...DEFAULTS, ...(cardBackground ? { card: cardBackground } : null), ...colors };

  // open / closed, controlled or not
  const [openState, setOpenState] = useState(defaultExpanded);
  const open = expandedProp ?? openState;
  const openRef = useRef(open); openRef.current = open;
  const touring = useRef(false);
  const setOpen = (v: boolean) => {
    if (v === openRef.current) return;
    openRef.current = v;
    if (expandedProp === undefined) setOpenState(v);
    if (!touring.current) onExpandedChange?.(v);
  };
  const setOpenRef = useRef(setOpen); setOpenRef.current = setOpen;

  // theme, controlled or not; "system" resolves through prefers-color-scheme
  const [themeState, setThemeState] = useState<ProfileMenuTheme>(defaultTheme);
  const theme = themeProp ?? themeState;
  const [sysDark, setSysDark] = useState(false);
  const pickTheme = (t: ProfileMenuTheme) => { if (themeProp === undefined) setThemeState(t); if (!touring.current) onThemeChange?.(t); };
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSysDark(mq.matches);
    const on = () => setSysDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [theme]);
  const dark = theme === "dark" || (theme === "system" && sysDark);
  useEffect(() => {
    if (!applyThemeToBody) return;
    document.body.classList.toggle("dark-mode", dark);
  }, [dark, applyThemeToBody]);

  // close on a click outside or Escape
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: PointerEvent) => { if (cardRef.current && !cardRef.current.contains(e.target as Node)) setOpenRef.current(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenRef.current(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, []);

  // the sliding row highlight: follows the hovered (or focused) row
  const panelRef = useRef<HTMLDivElement>(null);
  const [hl, setHl] = useState<{ top: number; height: number; on: boolean; danger: boolean }>({ top: 0, height: 36, on: false, danger: false });
  const [hlReady, setHlReady] = useState(false);       // no slide on the very first show, it appears in place
  const moveTo = (el: HTMLElement, danger: boolean) => {
    setHl((h) => { if (!h.on) setHlReady(false); return { top: el.offsetTop + ((el.parentElement as HTMLElement | null)?.offsetTop || 0), height: el.offsetHeight, on: true, danger }; });
  };
  const moveRef = useRef(moveTo); moveRef.current = moveTo;
  const pickRef = useRef(pickTheme); pickRef.current = pickTheme;
  useIso(() => { if (hl.on && !hlReady) { const id = requestAnimationFrame(() => setHlReady(true)); return () => cancelAnimationFrame(id); } }, [hl.on, hlReady]);
  useEffect(() => { if (!open) setHl((h) => ({ ...h, on: false })); }, [open]);

  // demo tour: open, walk the rows, switch theme and back, close; the first real touch stops it
  const play = autoplay ?? backdrop;
  useEffect(() => {
    if (!play || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let run = 0, idle = 0;
    const card = cardRef.current; if (!card) return;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(1200, me); setOpenRef.current(true); await wait(700, me);
        const rows = Array.from(card.querySelectorAll<HTMLElement>(".pm-row"));
        for (const el of rows.slice(0, 5)) { moveRef.current(el, el.classList.contains("pm-danger")); await wait(420, me); }
        setHl((h) => ({ ...h, on: false })); await wait(300, me);
        pickRef.current("dark"); await wait(1500, me); pickRef.current("light"); await wait(900, me);
        setOpenRef.current(false); await wait(2600, me); touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => {
      if (!e.isTrusted) return; run++; touring.current = false; clearTimeout(idle);
      idle = window.setTimeout(tour, autoplayIdle);
    };
    tour();
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    evs.forEach((ev) => window.addEventListener(ev, stop, { capture: true, passive: true }));
    return () => { run++; touring.current = false; clearTimeout(idle); evs.forEach((ev) => window.removeEventListener(ev, stop, { capture: true } as EventListenerOptions)); };
  }, [play, autoplayIdle]);

  // the liquid: two soft shapes under the content follow the menu and the profile row; a goo filter melts them
  // together while they are close, so the menu pulls away from the row like a drop and lets go
  const shPanel = useRef<HTMLDivElement>(null), shMe = useRef<HTMLDivElement>(null);
  const growRef = useRef<HTMLDivElement>(null), meRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const card = cardRef.current; if (!card) return;
    const place = () => {
      const c = card.getBoundingClientRect(), set = (sh: HTMLDivElement | null, el: Element | null) => {
        if (!sh || !el) return; const b = el.getBoundingClientRect();
        sh.style.transform = `translate(${b.left - c.left}px,${b.top - c.top}px)`; sh.style.width = b.width + "px"; sh.style.height = b.height + "px";
      };
      set(shPanel.current, growRef.current); set(shMe.current, meRef.current);
    };
    // follow every frame until nothing has moved for a while (the open / close transitions have ended)
    let raf = 0, still = 0, last = "";
    const loop = () => { place(); const k = (shPanel.current?.style.cssText || "") + (shMe.current?.style.cssText || ""); still = k === last ? still + 1 : 0; last = k; if (still < 20) raf = requestAnimationFrame(loop); };
    loop();
    const ro = new ResizeObserver(place); ro.observe(card);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [open, dark]);

  const themeIdx = Math.max(0, THEMES.findIndex((x) => x.t === theme));
  const vars = {
    "--pm-card": dark ? C.cardDark : C.card, "--pm-panel": dark ? C.panelDark : C.panel, "--pm-ink": dark ? C.inkDark : C.ink,
    "--pm-muted": C.muted, "--pm-hover": dark ? C.hoverDark : C.hover, "--pm-danger": dark ? C.dangerDark : C.danger,
    "--pm-accent": C.accent, "--pm-bg": dark ? C.backdropDark : C.backdrop, "--pm-w": `${width}px`,
  } as CSSProperties;

  return (
    <div className={"pm" + (backdrop ? " pm-backdrop" : "") + (dark ? " pm-dark" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }}>
      <style>{CSS}</style>
      <div ref={cardRef} className={"pm-card" + (open ? " pm-open" : "")}>
        <svg className="pm-defs" aria-hidden="true"><filter id="pm-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" /></filter></svg>
        <div className="pm-shapes" aria-hidden="true"><div ref={shPanel} className="pm-sh" /><div ref={shMe} className="pm-sh" /></div>
        <div ref={growRef} className="pm-grow" aria-hidden={!open}>
          <div className="pm-grow-in">
            <div className="pm-content">
              <div className="pm-panel" ref={panelRef} role="menu" onPointerLeave={() => setHl((h) => ({ ...h, on: false }))}>
                <div className={"pm-hl" + (hl.on ? " on" : "") + (hlReady ? " ready" : "") + (hl.danger ? " danger" : "")} style={{ transform: `translateY(${hl.top}px)`, height: hl.height }} />
                {sections.map((sec, si) => (
                  <div key={si} className="pm-group">
                    {si > 0 && <div className="pm-sep" />}
                    {sec.map((it, ii) => (
                      <button
                        key={ii}
                        style={{ "--d": `${(sections.length - si) * 30 + (sec.length - ii) * 26}ms` } as CSSProperties}
                        type="button"
                        role="menuitem"
                        tabIndex={open ? 0 : -1}
                        className={"pm-row" + (it.danger ? " pm-danger" : "")}
                        onPointerEnter={(e) => moveTo(e.currentTarget, !!it.danger)}
                        onFocus={(e) => moveTo(e.currentTarget, !!it.danger)}
                        onClick={() => { it.onClick?.(); onItemClick?.(it); if (closeOnSelect) setOpen(false); }}
                      >
                        {showIcons && it.icon}
                        <span>{it.label}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>

              <div className="pm-seg" role="radiogroup" aria-label="Theme">
                <div className="pm-thumb" style={{ transform: `translateX(${themeIdx * 100}%)` }} />
                {THEMES.map((x) => (
                  <button key={x.t} type="button" role="radio" aria-checked={theme === x.t} aria-label={x.label} tabIndex={open ? 0 : -1}
                    className={"pm-seg-btn" + (theme === x.t ? " on" : "")} onClick={() => pickTheme(x.t)}>
                    {x.word}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pm-gap" />
        <button ref={meRef} type="button" className="pm-me" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!openRef.current)}>
          {avatarSrc ? <span className="pm-avatar" role="img" aria-label={name} style={{ backgroundImage: `url("${avatarSrc}")` }} /> : <span className="pm-avatar pm-initial">{name.charAt(0)}</span>}
          <span className="pm-info">
            <span className="pm-name-row">
              <span className="pm-name">{name}</span>
              {badge && <span className="pm-role"><i />{badge}</span>}
            </span>
            {email && <span className="pm-email">{email}</span>}
          </span>
          <svg className="pm-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 10 8 6.5l3.5 3.5" /></svg>
        </button>
      </div>
    </div>
  );
}

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.pm) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; }
:where(.pm) :where(*), :where(.pm) :where(*)::before, :where(.pm) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.pm) :where(svg) { display: revert; vertical-align: revert; }
:where(.pm) :where(img) { display: block; max-width: none; height: auto; }
:where(.pm) :where(button) { font: inherit; color: inherit; background: none; cursor: pointer; text-align: left; }

.pm { box-sizing: border-box; font-family: Inter, ui-sans-serif, system-ui, sans-serif; -webkit-font-smoothing: antialiased; color: var(--pm-ink); display: inline-block; max-width: 100%; }
.pm.pm-backdrop { display: grid; place-items: end center; width: 100%; min-height: 100vh; padding: 48px 16px 64px; background: var(--pm-bg); transition: background-color .35s ease; }
@media (min-height: 700px) { .pm.pm-backdrop { place-items: center; } }

.pm .pm-card { position: relative; width: var(--pm-w); max-width: calc(100vw - 32px); isolation: isolate; }
.pm .pm-defs { position: absolute; width: 0; height: 0; }
.pm .pm-shapes { position: absolute; inset: -40px; left: 0; top: 0; right: 0; bottom: 0; z-index: -1; filter: url(#pm-goo); pointer-events: none; }
.pm .pm-sh { position: absolute; left: 0; top: 0; border-radius: 20px; background: var(--pm-card); transition: background-color .35s ease; will-change: transform; }
.pm .pm-gap { height: 0; transition: height .55s cubic-bezier(.34,1.4,.5,1); }
.pm .pm-open .pm-gap { height: 10px; transition-delay: .16s; }

/* open upward: the grid row grows from 0fr to 1fr above the profile row */
.pm .pm-grow { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .5s cubic-bezier(.16,1,.3,1); }
.pm .pm-open .pm-grow { grid-template-rows: 1fr; }
.pm .pm-grow-in { overflow: hidden; min-height: 0; }
.pm .pm-content { padding: 6px; opacity: 0; transform: translateY(10px); transition: opacity .25s ease, transform .5s cubic-bezier(.16,1,.3,1); }
.pm .pm-open .pm-content { opacity: 1; transform: none; transition-delay: .03s; }
.pm .pm-row, .pm .pm-seg { transition-property: color, opacity, transform; }
.pm .pm-card:not(.pm-open) .pm-row { opacity: 0; transform: translateY(6px); }
.pm .pm-open .pm-row { opacity: 1; transform: none; transition: color .18s ease, opacity .3s ease var(--d, 0ms), transform .5s cubic-bezier(.16,1,.3,1) var(--d, 0ms); }

.pm .pm-panel { position: relative; padding: 2px 0 6px; }
.pm .pm-hl { position: absolute; left: 0; right: 0; top: 0; border-radius: 10px; background: var(--pm-hover); opacity: 0; pointer-events: none; transition: opacity .18s ease; }
.pm .pm-hl.on { opacity: 1; }
.pm .pm-hl.ready { transition: opacity .18s ease, transform .3s cubic-bezier(.22,.8,.24,1), height .3s cubic-bezier(.22,.8,.24,1), background-color .2s ease; }
.pm .pm-hl.danger { background: color-mix(in srgb, var(--pm-danger) 8%, transparent); }
.pm .pm-group { position: relative; z-index: 1; }
.pm .pm-sep { height: 1px; margin: 6px 12px; background: rgba(0,0,0,.07); }
.pm.pm-dark .pm-sep { background: rgba(255,255,255,.08); }
.pm .pm-row { position: relative; display: flex; align-items: center; gap: 10px; width: 100%; height: 36px; padding: 0 12px; border-radius: 10px; font: 400 14px/1 Inter, sans-serif; letter-spacing: -.006em; color: var(--pm-ink); outline: none; }
.pm .pm-row span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pm .pm-row svg { width: 16px; height: 16px; flex: none; fill: none; stroke: var(--pm-muted); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; transition: stroke .18s ease; }
.pm .pm-row:active { transform: scale(.985); }
.pm .pm-row:focus-visible { box-shadow: inset 0 0 0 2px rgba(0,125,250,.6); }
.pm .pm-row.pm-danger { color: var(--pm-danger); }
.pm .pm-row.pm-danger svg { stroke: var(--pm-danger); }

.pm .pm-seg { position: relative; display: flex; margin: 0 0 6px; padding: 2px; border-radius: 10px; background: rgba(0,0,0,.05); }
.pm.pm-dark .pm-seg { background: rgba(255,255,255,.07); }
.pm .pm-thumb { position: absolute; top: 2px; bottom: 2px; left: 2px; width: calc((100% - 4px) / 3); border-radius: 8px; background: #fff; box-shadow: inset 0 0 0 1px rgba(0,0,0,.06); transition: transform .4s cubic-bezier(.22,.8,.24,1), background-color .3s ease; }
.pm.pm-dark .pm-thumb { background: #3a3a3c; box-shadow: none; }
.pm .pm-seg-btn { position: relative; z-index: 1; flex: 1; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 8px; font: 500 12.5px/1 Inter, sans-serif; letter-spacing: -.003em; color: var(--pm-muted); outline: none; transition: color .25s ease; }
@media (hover: hover) { .pm .pm-seg-btn:hover { color: var(--pm-ink); } }
.pm .pm-seg-btn.on { color: var(--pm-ink); }
.pm .pm-seg-btn:focus-visible { box-shadow: inset 0 0 0 2px rgba(0,125,250,.6); }

.pm .pm-me { display: flex; align-items: center; gap: 11px; width: 100%; padding: 12px 14px 12px 12px; border-radius: 20px; outline: none; transition: background-color .2s ease, transform .16s ease; }
@media (hover: hover) { .pm .pm-me:hover .pm-chev { stroke: var(--pm-ink); } }
.pm .pm-me:active { transform: scale(.985); }
.pm .pm-me:focus-visible { box-shadow: inset 0 0 0 2px rgba(0,125,250,.6); }
.pm .pm-avatar { width: 36px; height: 36px; flex: none; border-radius: 50%; background: #e8e8ed center / cover no-repeat; box-shadow: inset 0 0 0 1px rgba(0,0,0,.06); }
.pm .pm-initial { display: grid; place-items: center; font: 500 14px Inter, sans-serif; color: #fff; background: var(--pm-accent); }
.pm .pm-info { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }
.pm .pm-name-row { display: flex; align-items: center; gap: 7px; min-width: 0; }
.pm .pm-name { font: 500 14px/1.2 Inter, sans-serif; letter-spacing: -.01em; color: var(--pm-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color .35s ease; }
.pm .pm-role { display: inline-flex; align-items: center; gap: 5px; flex: none; font: 400 12px/1 Inter, sans-serif; color: var(--pm-muted); }
.pm .pm-role i { width: 5px; height: 5px; border-radius: 50%; background: var(--pm-accent); }
.pm .pm-email { font: 400 12.5px/1.2 Inter, sans-serif; color: var(--pm-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pm .pm-chev { width: 16px; height: 16px; flex: none; fill: none; stroke: var(--pm-muted); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; transition: transform .4s cubic-bezier(.22,.8,.24,1); transform: rotate(180deg); }
.pm .pm-open .pm-chev { transform: none; }

@media (prefers-reduced-motion: reduce) {
  .pm .pm-grow, .pm .pm-content, .pm .pm-row, .pm .pm-hl.ready, .pm .pm-thumb, .pm .pm-chev { transition: none !important; }
}
`;
```
