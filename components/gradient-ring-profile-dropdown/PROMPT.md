# Prompt: "Gradient-Ring Profile Dropdown", a theme toggle and a gradient-ring avatar whose menu slides in on hover

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `ProfileDropdown.tsx`, **exactly** as specified below. React 18/19, no dependencies, Inter from Google Fonts (injected once). The complete file is in the last section. **Use it as is.**

## Read this first

- All demo content (text, photos, items) is example data. Ask the user for their own and pass it in through the props.
- **In the user's app, always pass `backdrop={false}`.** The grey page and the rounded screen are ONLY the demo backdrop. Without it you get just the action bar (theme button + avatar + menu) to put in a header.
- Connect the `on*` callbacks to the user's own logic. The component never sends data anywhere.
- `autoplay` runs a short demo tour (only with the backdrop); the first real touch stops it.

## What it is

- Round 44px theme button: sun in dark mode, moon in light, springy rotate swap. Light and dark are full CSS-variable themes on the component root.
- 48px avatar inside a fixed 3-stop gradient ring (#FF9A9E, #FECFEF, #A1C4FD) with a 2.5px gap that follows the theme.
- Hover (mouse) or tap (touch) opens a 250px menu: Profile, Community, Subscription (PRO badge), Settings, divider, Help center, Sign out. Items slide in from -6px with a 30ms stagger.
- Click outside or Escape closes it. With backdrop={false} the theme is saved in localStorage under storageKey.
- Respects prefers-reduced-motion.

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `avatar` | `string` | Alok's demo photo | Avatar image URL |
| `avatarAlt` | `string` | "Profile" | Alt text |
| `ring` | `[string,string,string]` | pink, pink, blue | Ring gradient stops |
| `topItems / bottomItems` | `ProfileMenuItem[]` | the 6 items | { id, label, icon?, badge?, href? }; a divider sits between the groups |
| `defaultTheme` | `"light" | "dark"` | "light" | Starting theme |
| `storageKey` | `string | null` | "mode" | localStorage key (only without backdrop); null = no saving |
| `openOnHover` | `boolean` | true | Mouse hover opens the menu (taps always toggle) |
| `menuWidth` | `number` | 250 | Menu width in px |
| `onSelect` | `(item) => void` |  | A menu item was clicked |
| `onThemeChange` | `(theme) => void` |  | Theme toggled |
| `onOpenChange` | `(open) => void` |  | Menu opened / closed |
| `backdrop` | `boolean` | true | Demo grey page + rounded screen; pass false in your app |
| `frameColor` | `string` | "#f3f3f1" | Demo page colour |
| `radius` | `number` | 14 | Demo screen corner radius |
| `autoplay` | `boolean` | = backdrop | Demo tour |
| `autoplayIdle` | `number` | 6000 | Ms after the last touch before the tour comes back |
| `className / style` | `` |  | On the root |

## The code

```tsx
"use client";
/**
 * ProfileDropdown (Gradient-Ring Profile Dropdown): an action bar with a round sun/moon theme toggle and a
 * gradient-ring avatar. Hover (or tap) the avatar to open a 250px menu with staggered slide-in items, a PRO badge
 * on Subscription and a hairline divider before Help center / Sign out. Light and dark themes via CSS variables
 * (React 18/19 + TypeScript, no dependencies, Inter).
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page (a short demo tour
 * runs until you touch it). In your app pass backdrop={false}: you get just the action bar (toggle + avatar +
 * dropdown) to put in your header; the theme is kept in localStorage under `storageKey` and reported by onThemeChange.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .pfd with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type ProfileTheme = "light" | "dark";
export type ProfileMenuItem = { id: string; label: string; icon?: ReactNode; badge?: string; href?: string };

export type ProfileDropdownProps = {
  avatar?: string;
  avatarAlt?: string;
  ring?: [string, string, string];
  topItems?: ProfileMenuItem[];
  bottomItems?: ProfileMenuItem[];
  defaultTheme?: ProfileTheme;
  storageKey?: string | null;
  openOnHover?: boolean;
  menuWidth?: number;
  onSelect?: (item: ProfileMenuItem) => void;
  onThemeChange?: (t: ProfileTheme) => void;
  onOpenChange?: (open: boolean) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

const ic = (d: ReactNode) => <svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>;
export const PROFILE_TOP: ProfileMenuItem[] = [
  { id: "profile", label: "Profile", icon: ic(<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>) },
  { id: "community", label: "Community", icon: ic(<><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2z" /><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" /></>) },
  { id: "subscription", label: "Subscription", badge: "PRO", icon: ic(<><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></>) },
  { id: "settings", label: "Settings", icon: ic(<><rect x="2" y="7" width="20" height="10" rx="5" ry="5" /><circle cx="8" cy="12" r="2" /></>) },
];
export const PROFILE_BOTTOM: ProfileMenuItem[] = [
  { id: "help", label: "Help center", icon: ic(<><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></>) },
  { id: "signout", label: "Sign out", icon: ic(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>) },
];

export default function ProfileDropdown({
  avatar = "https://i.pinimg.com/736x/da/03/5c/da035cb2cb2ec2f97248cc8a85187542.jpg", avatarAlt = "Profile",
  ring = ["#FF9A9E", "#FECFEF", "#A1C4FD"], topItems = PROFILE_TOP, bottomItems = PROFILE_BOTTOM,
  defaultTheme = "light", storageKey = "mode", openOnHover = true, menuWidth = 250,
  onSelect, onThemeChange, onOpenChange,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: ProfileDropdownProps) {
  const [theme, setThemeS] = useState<ProfileTheme>(defaultTheme);
  const [open, setOpenS] = useState(false);
  const [hot, setHot] = useState<string | null>(null);
  const touring = useRef(false), rootRef = useRef<HTMLDivElement>(null), wrapRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open); openRef.current = open;

  useEffect(() => {
    if (document.querySelector("link[data-pfd-fonts]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-pfd-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"; document.head.appendChild(l);
  }, []);
  // real app: read the saved theme (the demo always starts in defaultTheme)
  useEffect(() => {
    if (backdrop || !storageKey) return;
    try { const v = localStorage.getItem(storageKey); if (v === "dark" || v === "light") setThemeS(v); } catch { /* blocked */ }
  }, [backdrop, storageKey]);

  const ptr = useRef("");
  const setOpen = (o: boolean) => { if (o === openRef.current) return; openRef.current = o; setOpenS(o); if (!touring.current) onOpenChange?.(o); };
  const toggleTheme = () => {
    const n: ProfileTheme = theme === "dark" ? "light" : "dark"; setThemeS(n);
    if (touring.current) return;
    if (!backdrop && storageKey) try { localStorage.setItem(storageKey, n); } catch { /* blocked */ }
    onThemeChange?.(n);
  };
  const pick = (it: ProfileMenuItem, e: React.MouseEvent) => {
    if (!it.href) e.preventDefault();
    if (!touring.current) onSelect?.(it);
    setOpen(false);
  };
  // close on outside click / Escape
  useEffect(() => {
    const d = (e: PointerEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", d); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", d); document.removeEventListener("keydown", k); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const play = (autoplay ?? backdrop) && backdrop;
  useEffect(() => {
    if (!play || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current; if (!root) return;
    let run = 0, idle = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const all = [...topItems, ...bottomItems];
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(5500, me); setOpenS(true); await wait(700, me);
        for (const it of all.slice(0, 4)) { setHot(it.id); await wait(420, me); }
        setHot(null); await wait(500, me); setOpenS(false); await wait(700, me);
        setThemeS("dark"); await wait(1200, me); setOpenS(true); await wait(700, me);
        for (const it of all.slice(3)) { setHot(it.id); await wait(420, me); }
        setHot(null); await wait(600, me); setOpenS(false); await wait(800, me);
        setThemeS(defaultTheme); await wait(1800, me);
        touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => {
      if (!e.isTrusted) return;
      if (touring.current) { setHot(null); setOpenS(false); setThemeS(defaultTheme); }
      run++; touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle);
    };
    tour();
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => root.addEventListener(ev, stop, { passive: true, capture: true }));
    return () => { run++; touring.current = false; clearTimeout(idle); evs.forEach((ev) => root.removeEventListener(ev, stop, { capture: true })); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, autoplayIdle]);

  const vars = { "--pfd-r1": ring[0], "--pfd-r2": ring[1], "--pfd-r3": ring[2], "--pfd-w": menuWidth + "px", "--pfd-frame": frameColor, "--pfd-rad": radius + "px" } as CSSProperties;
  const item = (it: ProfileMenuItem, i: number) => (
    <a key={it.id} href={it.href ?? "#"} className={"pfd-item" + (hot === it.id ? " hot" : "")} style={{ animationDelay: (i + 1) * 0.03 + "s" }} onClick={(e) => pick(it, e)} role="menuitem">
      {it.icon}{it.label}
      {it.badge && <span className="pfd-pro"><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>{it.badge}</span>}
    </a>
  );
  const bar = (
    <div className="pfd-bar">
      <button type="button" className="pfd-theme" aria-label="Toggle theme" onClick={toggleTheme}>
        <svg className="pfd-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><line x1="12" y1="2" x2="12" y2="4" /><line x1="12" y1="20" x2="12" y2="22" /><line x1="4.93" y1="4.93" x2="6.34" y2="6.34" /><line x1="17.66" y1="17.66" x2="19.07" y2="19.07" /><line x1="2" y1="12" x2="4" y2="12" /><line x1="20" y1="12" x2="22" y2="12" /><line x1="4.93" y1="19.07" x2="6.34" y2="17.66" /><line x1="17.66" y1="6.34" x2="19.07" y2="4.93" /></svg>
        <svg className="pfd-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
      </button>
      <div ref={wrapRef} className={"pfd-wrap" + (open ? " open" : "")}
        onPointerEnter={(e) => { if (openOnHover && e.pointerType === "mouse") setOpen(true); }}
        onPointerLeave={(e) => { if (openOnHover && e.pointerType === "mouse") setOpen(false); }}>
        <button type="button" className="pfd-ring" aria-haspopup="menu" aria-expanded={open} aria-label="Open profile menu" onPointerDown={(e) => { ptr.current = e.pointerType; }} onClick={() => setOpen(openOnHover && ptr.current === "mouse" ? true : !openRef.current)}>
          <span className="pfd-inner"><img src={avatar} alt={avatarAlt} /></span>
        </button>
        <div className="pfd-menu" role="menu">
          <div className="pfd-group">{topItems.map((it, i) => item(it, i))}</div>
          {bottomItems.length > 0 && <div className="pfd-div" />}
          <div className="pfd-group">{bottomItems.map((it, i) => item(it, topItems.length + i))}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={"pfd" + (backdrop ? " pfd-bd" : "") + (className ? " " + className : "")} data-mode={theme} style={{ ...vars, ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="pfd-screen"><div className="pfd-stage">{bar}</div></div> : bar}
    </div>
  );
}

const CSS = `
:where(.pfd) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.pfd) :where(*), :where(.pfd) :where(*)::before, :where(.pfd) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.pfd) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.pfd) :where(img, svg, canvas) { display: block; max-width: none; }
.pfd {
  box-sizing: border-box; font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased;
  --bg: #F8F9FA; --card-bg: #FFFFFF; --text-main: #111111; --text-secondary: #555555; --hover-bg: #F4F4F5; --border: #E5E5E5;
  --pro-bg: #FDF4FF; --pro-text: #D946EF; --toggle-bg: #EAEAEA; --toggle-bg-hover: #E0E0E0;
  --shadow-1: 0 16px 40px rgba(0,0,0,0.06); --shadow-2: 0 4px 12px rgba(0,0,0,0.03); --shadow-hair: 0 0 0 1px rgba(0,0,0,0.02);
  display: inline-block;
}
.pfd[data-mode="dark"] {
  --bg: #0B0B0D; --card-bg: #17171A; --text-main: #FFFFFF; --text-secondary: #A0A0A8; --hover-bg: #23232A; --border: #2A2A31;
  --pro-bg: #2A1132; --pro-text: #E879F9; --toggle-bg: #23232A; --toggle-bg-hover: #2E2E36;
  --shadow-1: 0 16px 40px rgba(0,0,0,0.5); --shadow-2: 0 4px 12px rgba(0,0,0,0.35); --shadow-hair: 0 0 0 1px rgba(255,255,255,0.05);
}
.pfd.pfd-bd { display: grid; place-items: center; width: 100%; min-height: 100dvh; padding: 32px; background: var(--pfd-frame); }
.pfd .pfd-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; border-radius: var(--pfd-rad); box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); background: var(--bg); transition: background-color .35s ease; }
.pfd .pfd-stage { position: absolute; inset: 0; display: flex; align-items: flex-start; justify-content: center; padding-top: 120px; }
@media (max-width: 640px) {
  .pfd.pfd-bd { padding: 16px; }
  .pfd .pfd-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
  .pfd .pfd-stage { padding-top: 60px; justify-content: flex-end; padding-right: 20px; }
}
.pfd .pfd-bar { display: flex; align-items: center; gap: 16px; }
.pfd .pfd-theme { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; background: var(--toggle-bg); border-radius: 999px; cursor: pointer; position: relative; overflow: hidden; transition: background .25s ease, transform .1s; }
.pfd .pfd-theme:hover { background: var(--toggle-bg-hover); }
.pfd .pfd-theme:active { transform: scale(.94); }
.pfd .pfd-theme svg { position: absolute; width: 18px; height: 18px; stroke: var(--text-main); stroke-width: 1.8; fill: none; stroke-linecap: round; stroke-linejoin: round; transition: transform .5s cubic-bezier(.34,1.56,.64,1), opacity .35s ease; }
.pfd[data-mode="dark"] .pfd-sun { opacity: 1; transform: rotate(0); }
.pfd[data-mode="dark"] .pfd-moon { opacity: 0; transform: rotate(90deg) scale(.6); }
.pfd:not([data-mode="dark"]) .pfd-sun { opacity: 0; transform: rotate(-90deg) scale(.6); }
.pfd:not([data-mode="dark"]) .pfd-moon { opacity: 1; transform: rotate(0); }
.pfd .pfd-wrap { position: relative; }
.pfd .pfd-ring { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, var(--pfd-r1), var(--pfd-r2), var(--pfd-r3)); display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 2.5px; transition: transform .3s cubic-bezier(.34,1.56,.64,1); }
.pfd .pfd-wrap.open .pfd-ring { transform: scale(1.05); }
.pfd .pfd-inner { width: 100%; height: 100%; background: var(--card-bg); border-radius: 50%; padding: 2.5px; display: flex; transition: background .35s ease; }
.pfd .pfd-inner img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.pfd .pfd-menu { position: absolute; top: calc(100% + 14px); right: 0; width: var(--pfd-w); z-index: 20; background: var(--card-bg); border-radius: 16px; box-shadow: var(--shadow-1), var(--shadow-2), var(--shadow-hair); padding: 8px; opacity: 0; visibility: hidden; transform: scale(.96) translateY(-10px); transform-origin: top right; pointer-events: none;
  transition: opacity .3s cubic-bezier(.22,1,.36,1), visibility .3s cubic-bezier(.22,1,.36,1), transform .3s cubic-bezier(.22,1,.36,1), background .35s ease, box-shadow .35s ease; }
.pfd .pfd-wrap.open .pfd-menu { opacity: 1; visibility: visible; transform: scale(1) translateY(0); pointer-events: auto; }
.pfd .pfd-wrap.open .pfd-menu::before { content: ""; position: absolute; left: 0; right: 0; top: -14px; height: 14px; }
.pfd .pfd-item { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 10px; text-decoration: none; color: var(--text-main); font-size: 14.5px; font-weight: 500; cursor: pointer; transition: background .15s, transform .1s, color .2s; }
.pfd .pfd-item:hover, .pfd .pfd-item.hot { background: var(--hover-bg); }
.pfd .pfd-item:active { transform: scale(.98); }
.pfd .pfd-item svg { width: 18px; height: 18px; flex: none; stroke: var(--text-secondary); stroke-width: 1.5; fill: none; stroke-linecap: round; stroke-linejoin: round; transition: stroke .2s; }
.pfd .pfd-item:hover svg, .pfd .pfd-item.hot svg { stroke: var(--text-main); }
.pfd .pfd-wrap.open .pfd-item { opacity: 0; animation: pfdIn .4s cubic-bezier(.22,1,.36,1) forwards; }
@keyframes pfdIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }
.pfd .pfd-pro { margin-left: auto; display: flex; align-items: center; gap: 4px; background: var(--pro-bg); color: var(--pro-text); padding: 4px 8px; border-radius: 6px; font-size: 10.5px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; transition: background .35s ease, color .35s ease; }
.pfd .pfd-pro svg { width: 10px; height: 10px; stroke: none; fill: var(--pro-text); }
.pfd .pfd-div { height: 1px; background: var(--border); margin: 8px 14px; transition: background .35s ease; }
@media (max-width: 480px) { .pfd .pfd-menu { width: min(var(--pfd-w), calc(100vw - 40px)); } }
@media (prefers-reduced-motion: reduce) {
  .pfd .pfd-wrap.open .pfd-item { animation: none !important; opacity: 1 !important; }
  .pfd .pfd-theme svg { transition: opacity .2s ease !important; transform: none !important; }
}
`;
```
