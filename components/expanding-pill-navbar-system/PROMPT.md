# Prompt: "Expanding Pill Navbar System", a top-centre capsule navbar that opens into a menu, with a theme switch and a live clock

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `PillNav.tsx`, **exactly** as specified below. No extra libraries (no GSAP, no Tailwind). The complete file is in the last section. **Use it as is.**

## Read this first

- The names, photos and text are example data. Ask the user for their own and pass them as props.
- **In the user's app, always pass `backdrop={false}`.** The grey page with the rounded screen is ONLY the demo backdrop.
- Connect the `on*` callbacks to the user's own logic. The component never sends data anywhere.

## What it is

- A compact pill at the top centre: burger + Menu label on the left, a sun/moon theme toggle and a live HH:MM clock on the right.
- Click the burger: the pill widens 280 to 360px and expands down into Menu links, Legal links and social icons. Click outside or press Escape to close.
- The theme toggle swaps light and dark with a sun/moon crossfade and remembers the choice in localStorage (key pill-nav-theme).
- A V1 / V2 switch in the top right swaps the plain off-white page for a full-bleed photo with only the navbar on it.
- Inter 400/500/600, one expo-out curve cubic-bezier(0.22, 1, 0.36, 1) for all motion.

## Props

| Prop | Type | Default |
|---|---|---|
| `menuLabel / closeLabel` | string | Menu / Close |
| `menuTag / legalTag / socialTag` | string | Menu / Legal / Social media |
| `links` | {label, href?}[] | About, Pricing, Resources, Our features |
| `legal` | {label, href?}[] | Privacy Policy, Terms & Conditions |
| `socials` | {name: instagram|x|tiktok|youtube, href?}[] | all four |
| `heading / text` | string | demo page text (V1) |
| `image` | string | V2 background photo |
| `defaultTheme` | light | dark | light |
| `persistTheme` | boolean | true |
| `defaultMode` | v1 | v2 | v1 |
| `showModeSwitch / showClock` | boolean | true |
| `onToggle(open)` | callback | menu opened or closed |
| `onNavigate(link, section)` | callback | a menu, legal or social item was clicked |
| `onThemeChange(theme)` | callback | theme switched |
| `onModeChange(mode)` | callback | V1/V2 switched |
| `autoplay / autoplayIdle` | boolean / ms | = backdrop / 6000 |
| `backdrop` | boolean | true (demo only: grey page + rounded screen) |
| `frameColor / radius` | string / number | #f3f3f1 / 14 |

## The code

```tsx
"use client";
/**
 * PillNav (Expanding Pill Navbar System): a compact top-centre capsule navbar (React 18/19 + TypeScript, no deps).
 *  - Closed: burger + "Menu" on the left, a sun/moon theme toggle and a live HH:MM clock on the right.
 *  - Click the burger: the pill widens 280 -> 360 and expands down into a panel with Menu links, Legal links and
 *    social icons. Click outside or press Escape to close.
 *  - The theme toggle swaps light/dark with a sun/moon crossfade and remembers the choice (localStorage).
 *  - A V1 / V2 switch (top right) swaps a plain off-white page for a full-bleed photo with only the navbar on it.
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page (a demo tour runs
 * until you touch it). In your app pass backdrop={false}: the navbar is fixed to the top of the window over your page.
 * Nothing is sent anywhere: onNavigate / onThemeChange / onToggle / onModeChange give you the actions.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .pnv with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type PillNavTheme = "light" | "dark";
export type PillNavMode = "v1" | "v2";
export type PillNavLink = { label: string; href?: string };
export type PillNavSocial = { name: "instagram" | "x" | "tiktok" | "youtube"; href?: string };

export type PillNavProps = {
  menuLabel?: string; closeLabel?: string;
  menuTag?: string; legalTag?: string; socialTag?: string;
  links?: PillNavLink[]; legal?: PillNavLink[]; socials?: PillNavSocial[];
  heading?: string; text?: string;
  image?: string;
  defaultTheme?: PillNavTheme; persistTheme?: boolean;
  defaultMode?: PillNavMode; showModeSwitch?: boolean;
  showClock?: boolean;
  onToggle?: (open: boolean) => void;
  onNavigate?: (link: PillNavLink, section: "menu" | "legal" | "social") => void;
  onThemeChange?: (t: PillNavTheme) => void;
  onModeChange?: (m: PillNavMode) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

const LINKS: PillNavLink[] = [{ label: "About" }, { label: "Pricing" }, { label: "Resources" }, { label: "Our features" }];
const LEGAL: PillNavLink[] = [{ label: "Privacy Policy" }, { label: "Terms & Conditions" }];
const SOCIALS: PillNavSocial[] = [{ name: "instagram" }, { name: "x" }, { name: "tiktok" }, { name: "youtube" }];
const IMG = "https://i.pinimg.com/736x/83/8f/ac/838facdfae4ce6e213e42c94fb5931eb.jpg";
const KEY = "pill-nav-theme";

const Icon = ({ n }: { n: PillNavSocial["name"] }) => {
  const p = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (n === "instagram") return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>;
  if (n === "x") return <svg {...p}><path d="M4 4l16 16M20 4L4 20" /></svg>;
  if (n === "tiktok") return <svg {...p}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.6 2.3 4.3 5 4.5" /></svg>;
  return <svg {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor" /></svg>;
};
const LABEL: Record<PillNavSocial["name"], string> = { instagram: "Instagram", x: "X", tiktok: "TikTok", youtube: "YouTube" };

const CSS = `
:where(.pnv) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.pnv) :where(*), :where(.pnv) :where(*)::before, :where(.pnv) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.pnv) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.pnv) :where(img, svg, canvas) { display: block; max-width: none; }
.pnv { box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.pnv.pnv-bd { width: 100%; min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.pnv .pnv-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.pnv .pnv-page {
  --page-bg: #f4f2ed; --shell-bg: #ffffff; --control-bg: #0a0a0a; --control-fg: #ffffff; --control-fg-dim: rgba(255,255,255,0.55);
  --border: rgba(255,255,255,0.28); --hover: rgba(255,255,255,0.10); --panel-fg: #0a0a0a; --panel-tag: rgba(0,0,0,0.4); --panel-divider: rgba(0,0,0,0.08);
  position: relative; background: var(--page-bg); transition: background-color .6s cubic-bezier(0.22,1,0.36,1); color: var(--panel-fg);
}
.pnv .pnv-page[data-theme="dark"] {
  --page-bg: #1a1a1c; --shell-bg: #0a0a0a; --control-bg: #f7f6f3; --control-fg: #0a0a0a; --control-fg-dim: rgba(10,10,10,0.5);
  --border: rgba(0,0,0,0.20); --hover: rgba(0,0,0,0.08); --panel-fg: #ffffff; --panel-tag: rgba(255,255,255,0.4); --panel-divider: rgba(255,255,255,0.08);
}
.pnv.pnv-bd .pnv-page { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
.pnv:not(.pnv-bd) .pnv-page { min-height: 100dvh; }
.pnv .pnv-bgimg { position: absolute; inset: 0; background-position: center; background-size: cover; background-repeat: no-repeat; opacity: 0; transition: opacity .6s cubic-bezier(0.22,1,0.36,1); pointer-events: none; }
.pnv:not(.pnv-bd) .pnv-bgimg { position: fixed; }
.pnv .pnv-page.v2 .pnv-bgimg { opacity: 1; }
.pnv .pnv-demo { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 14px; padding: 0 24px; transition: opacity .4s ease; }
.pnv:not(.pnv-bd) .pnv-demo { position: relative; min-height: 100dvh; }
.pnv .pnv-page.v2 .pnv-demo { opacity: 0; visibility: hidden; }
.pnv .pnv-demo h1 { font-size: clamp(28px, 4.4vw, 52px); font-weight: 400; letter-spacing: -0.035em; line-height: 1.05; color: var(--panel-fg); }
.pnv .pnv-demo p { font-size: 15px; line-height: 1.5; max-width: 420px; color: var(--panel-tag); }
.pnv .pnv-shell { position: absolute; top: 32px; left: 50%; transform: translateX(-50%); width: 280px; padding: 8px; border-radius: 24px; background: var(--shell-bg); overflow: hidden; z-index: 50;
  transition: width .6s cubic-bezier(0.22,1,0.36,1), background-color .6s cubic-bezier(0.22,1,0.36,1); }
.pnv:not(.pnv-bd) .pnv-shell { position: fixed; }
.pnv .pnv-shell.open { width: 360px; }
.pnv .pnv-bar { display: flex; justify-content: space-between; align-items: center; padding: 8px 8px 8px 20px; border-radius: 18px; background: var(--control-bg); color: var(--control-fg); transition: background-color .6s cubic-bezier(0.22,1,0.36,1), color .6s; }
.pnv .pnv-burger { display: flex; align-items: center; gap: 10px; height: 36px; cursor: pointer; color: var(--control-fg); font-size: 14px; font-weight: 500; }
.pnv .pnv-lines { position: relative; width: 20px; height: 20px; transition: transform .5s cubic-bezier(0.22,1,0.36,1); }
.pnv .pnv-lines i { position: absolute; left: 1px; width: 18px; height: 1px; border-radius: 2px; background: var(--control-fg); transition: top .5s cubic-bezier(0.22,1,0.36,1), transform .5s cubic-bezier(0.22,1,0.36,1); }
.pnv .pnv-lines i:nth-child(1) { top: 6px; } .pnv .pnv-lines i:nth-child(2) { top: 12px; }
.pnv .open .pnv-lines { transform: rotate(90deg); }
.pnv .open .pnv-lines i:nth-child(1) { top: 9px; transform: rotate(45deg); }
.pnv .open .pnv-lines i:nth-child(2) { top: 9px; transform: rotate(-45deg); }
.pnv .pnv-label { position: relative; overflow: hidden; height: 18px; width: 44px; }
.pnv .pnv-label span { position: absolute; left: 0; top: 0; line-height: 18px; transition: transform .5s cubic-bezier(0.22,1,0.36,1), opacity .5s cubic-bezier(0.22,1,0.36,1); }
.pnv .pnv-label span:nth-child(2) { transform: translateY(110%); opacity: 0; }
.pnv .open .pnv-label span:nth-child(1) { transform: translateY(-110%); opacity: 0; }
.pnv .open .pnv-label span:nth-child(2) { transform: translateY(0); opacity: 1; }
.pnv .pnv-right { display: flex; align-items: center; gap: 4px; }
.pnv .pnv-theme { position: relative; width: 36px; height: 36px; border-radius: 100px; box-shadow: inset 0 0 0 1px var(--border); cursor: pointer; color: var(--control-fg); transition: background-color .3s; }
.pnv .pnv-theme:hover { background: var(--hover); }
.pnv .pnv-theme svg { position: absolute; left: 9px; top: 9px; transition: opacity .5s cubic-bezier(0.22,1,0.36,1), transform .5s cubic-bezier(0.22,1,0.36,1); }
.pnv .pnv-moon { opacity: 0; transform: rotate(-120deg); }
.pnv [data-theme="dark"] .pnv-sun { opacity: 0; transform: rotate(120deg); }
.pnv [data-theme="dark"] .pnv-moon { opacity: 1; transform: rotate(0); }
.pnv .pnv-time { height: 36px; display: flex; align-items: center; padding: 0 6px; font-size: 13px; color: var(--control-fg-dim); font-variant-numeric: tabular-nums; opacity: .8; }
.pnv .pnv-panel { max-height: 0; overflow: hidden; transition: max-height .6s cubic-bezier(0.22,1,0.36,1); }
.pnv .open .pnv-panel { max-height: 620px; }
.pnv .pnv-inner { padding: 32px 18px 24px; display: flex; flex-direction: column; gap: 19px; opacity: 0; transform: translateY(6px); transition: opacity .3s, transform .3s; color: var(--panel-fg); }
.pnv .open .pnv-inner { opacity: 1; transform: none; transition: opacity .55s cubic-bezier(0.22,1,0.36,1) .1s, transform .55s cubic-bezier(0.22,1,0.36,1) .1s; }
.pnv .pnv-tag { font-size: 13px; color: var(--panel-tag); margin-bottom: 6px; }
.pnv .pnv-list { display: flex; flex-direction: column; }
.pnv .pnv-link { display: block; text-align: left; cursor: pointer; padding: 8px 0; font-size: 16px; font-weight: 500; letter-spacing: -0.01em; color: var(--panel-fg); transition: transform .4s cubic-bezier(0.22,1,0.36,1), opacity .4s cubic-bezier(0.22,1,0.36,1); }
.pnv .pnv-link:hover { transform: translateX(4px); opacity: .7; }
.pnv .pnv-legal .pnv-link { padding: 5px 0; font-size: 14px; font-weight: 400; opacity: .75; }
.pnv .pnv-legal .pnv-link:hover { opacity: .5; }
.pnv .pnv-div { height: 1px; background: var(--panel-divider); }
.pnv .pnv-socials { display: flex; gap: 5px; }
.pnv .pnv-soc { width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; cursor: pointer; color: var(--panel-fg); transition: background-color .3s ease, transform .3s ease; }
.pnv .pnv-soc:hover { background: var(--panel-divider); transform: translateY(-1px); }
.pnv .pnv-mode { position: absolute; top: 32px; right: 32px; z-index: 60; display: flex; padding: 4px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25); background: rgba(0,0,0,0.45); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-radius: 999px; }
.pnv:not(.pnv-bd) .pnv-mode { position: fixed; }
.pnv .pnv-mode button { font-size: 10px; letter-spacing: .24em; text-transform: uppercase; font-weight: 500; padding: 6px 14px; border-radius: 999px; color: rgba(255,255,255,0.6); cursor: pointer; transition: background-color .3s, color .3s; }
.pnv .pnv-mode button.on { background: #fff; color: #0a0a0a; }
@media (max-width: 639px) {
  .pnv.pnv-bd { padding: 16px; }
  .pnv .pnv-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
  .pnv .pnv-shell { top: 76px; }
  .pnv .pnv-mode { top: 20px; right: 50%; transform: translateX(50%); }
}
@media (max-width: 400px) { .pnv .pnv-shell { width: min(280px, calc(100% - 24px)); } .pnv .pnv-shell.open { width: min(360px, calc(100% - 24px)); } }
@media (prefers-reduced-motion: reduce) { .pnv *, .pnv *::before, .pnv *::after { transition-duration: .01ms !important; } }
`;

const hhmm = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };

export default function PillNav({
  menuLabel = "Menu", closeLabel = "Close", menuTag = "Menu", legalTag = "Legal", socialTag = "Social media",
  links = LINKS, legal = LEGAL, socials = SOCIALS,
  heading = "Minimal Pill Navbar", text = "A compact capsule that opens into a menu, with a theme switch and a live clock.",
  image = IMG, defaultTheme = "light", persistTheme = true, defaultMode = "v1", showModeSwitch = true, showClock = true,
  onToggle, onNavigate, onThemeChange, onModeChange,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: PillNavProps) {
  const [open, setOpenS] = useState(false);
  const [theme, setThemeS] = useState<PillNavTheme>(defaultTheme);
  const [mode, setModeS] = useState<PillNavMode>(defaultMode);
  const [time, setTime] = useState("");
  const touring = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null), shellRef = useRef<HTMLDivElement>(null), burgerRef = useRef<HTMLButtonElement>(null);

  const setOpen = (v: boolean) => { setOpenS(v); if (!touring.current) onToggle?.(v); };
  const setTheme = (t: PillNavTheme) => {
    setThemeS(t);
    if (touring.current) return;
    if (persistTheme) try { localStorage.setItem(KEY, t); } catch { /* ignore */ }
    onThemeChange?.(t);
  };
  const setMode = (m: PillNavMode) => { setModeS(m); if (!touring.current) onModeChange?.(m); };
  const nav = (l: PillNavLink, s: "menu" | "legal" | "social") => { if (!touring.current) onNavigate?.(l, s); };

  useEffect(() => {
    if (!document.querySelector("link[data-pnv-fonts]")) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-pnv-fonts", "");
      l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"; document.head.appendChild(l);
    }
    if (persistTheme) try { const t = localStorage.getItem(KEY); if (t === "light" || t === "dark") setThemeS(t); } catch { /* ignore */ }
    setTime(hhmm()); const id = window.setInterval(() => setTime(hhmm()), 30000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // click outside + Escape
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (shellRef.current && !shellRef.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); burgerRef.current?.focus(); } };
    document.addEventListener("pointerdown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // demo tour: open menu, dark theme, V2 photo, light, close, back to V1; first real touch stops it
  const play = (autoplay ?? backdrop) && backdrop;
  useEffect(() => {
    if (!play || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current; if (!root) return;
    let run = 0, idle = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(5500, me); setOpenS(true); await wait(2200, me);
        setThemeS("dark"); await wait(1800, me);
        setModeS("v2"); await wait(2000, me);
        setThemeS("light"); await wait(1800, me);
        setOpenS(false); await wait(1600, me);
        setModeS("v1"); await wait(1600, me);
        touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; run++; touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => root.addEventListener(ev, stop, { passive: true, capture: true }));
    return () => { run++; touring.current = false; clearTimeout(idle); evs.forEach((ev) => root.removeEventListener(ev, stop, { capture: true })); };
  }, [play, autoplayIdle]);

  const page = (
    <div className={"pnv-page" + (mode === "v2" ? " v2" : "")} data-theme={theme} style={backdrop ? { borderRadius: radius } : undefined}>
      <div className="pnv-bgimg" style={{ backgroundImage: `url("${image}")` }} />
      <div className="pnv-demo"><h1>{heading}</h1>{text && <p>{text}</p>}</div>
      <nav ref={shellRef} className={"pnv-shell" + (open ? " open" : "")}>
        <div className="pnv-bar">
          <button ref={burgerRef} type="button" className="pnv-burger" aria-expanded={open} aria-label={open ? closeLabel : menuLabel} onClick={() => setOpen(!open)}>
            <span className="pnv-lines"><i /><i /></span>
            <span className="pnv-label"><span>{menuLabel}</span><span>{closeLabel}</span></span>
          </button>
          <div className="pnv-right">
            <button type="button" className="pnv-theme" aria-label="Toggle theme" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
              <svg className="pnv-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              <svg className="pnv-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
            </button>
            {showClock && <span className="pnv-time">{time || "\u00a0"}</span>}
          </div>
        </div>
        <div className="pnv-panel" aria-hidden={!open}>
          <div className="pnv-inner">
            <div><div className="pnv-tag">{menuTag}</div>
              <div className="pnv-list">{links.map((l) => <button key={l.label} type="button" tabIndex={open ? 0 : -1} className="pnv-link" onClick={() => nav(l, "menu")}>{l.label}</button>)}</div></div>
            <div className="pnv-div" />
            <div className="pnv-legal"><div className="pnv-tag">{legalTag}</div>
              <div className="pnv-list">{legal.map((l) => <button key={l.label} type="button" tabIndex={open ? 0 : -1} className="pnv-link" onClick={() => nav(l, "legal")}>{l.label}</button>)}</div></div>
            <div><div className="pnv-tag">{socialTag}</div>
              <div className="pnv-socials">{socials.map((s) => <button key={s.name} type="button" tabIndex={open ? 0 : -1} className="pnv-soc" aria-label={LABEL[s.name]} onClick={() => nav({ label: LABEL[s.name], href: s.href }, "social")}><Icon n={s.name} /></button>)}</div></div>
          </div>
        </div>
      </nav>
      {showModeSwitch && <div className="pnv-mode">
        <button type="button" className={mode === "v1" ? "on" : ""} onClick={() => setMode("v1")}>V1</button>
        <button type="button" className={mode === "v2" ? "on" : ""} onClick={() => setMode("v2")}>V2</button>
      </div>}
    </div>
  );

  return (
    <div ref={rootRef} className={"pnv" + (backdrop ? " pnv-bd" : "") + (className ? " " + className : "")} style={{ ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="pnv-screen" style={{ borderRadius: radius }}>{page}</div> : page}
    </div>
  );
}
```
