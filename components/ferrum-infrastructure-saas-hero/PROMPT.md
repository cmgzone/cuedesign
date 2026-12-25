# Prompt: "Ferrum Infrastructure SaaS Hero", a brushed steel-blue hero with a grey content card that scrolls over it

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `Ferrum.tsx`, **exactly** as specified below. No extra libraries (no Tailwind, GSAP or Lenis). The complete file is in the last section. **Use it as is.**

## Read this first

- All text, people and photos are example data. Ask the user for their own and pass them as props.
- **In the user's app, always pass `backdrop={false}`.** The grey page and the rounded screen are ONLY the demo backdrop, and the demo tour runs only with it.
- Connect the `on*` callbacks to the user's real actions (routes, analytics, forms). The component never sends data anywhere.

## What it is

- A brushed steel-blue hero (5 stacked gradients, 3px brushed grain, a diagonal light sweep that starts after 5s) with logo, nav, a GET ACCESS button, a micro-label, a 2-line H1 and a trust row.
- Every H1 character blurs in on load (22ms stagger); header atoms rise in.
- A soft-grey card with 56px top corners (40px on narrow) scrolls up over the hero: intro and mission paragraphs reveal word by word when they come into view, two 4px-corner CTAs, hairline dividers with mint dots, and a 4-column stat strip (2 columns on narrow).
- GET ACCESS scrolls to the CTAs. Inter 400/500/600. Reduced motion shows everything at once.
- Without backdrop the hero is fixed at the top (85vh) and the card scrolls with the page.

## Props

| Prop | What it does |
|---|---|
| `logo` | wordmark text, mint period added |
| `nav` | centre links (desktop) |
| `accessLabel` | header button |
| `eyebrow` | micro-label above the H1 |
| `titleLine1 / titleLine2` | H1 lines (second is softer) |
| `avatars` | 3 trust-row photos |
| `trustText` | trust-row text |
| `introLabel / intro / sub` | card intro |
| `primaryLabel / secondaryLabel` | the two CTAs |
| `missionLabel / mission` | mission block |
| `stats` | [{value,label}] x4 |
| `colors` | steel1-3, ink, ink2, mint, card, btn2, btn2Hover |
| `onNavClick(label,i) / onGetAccess / onPrimary / onSecondary` | click callbacks |
| `backdrop` | demo page + screen (true); pass false in your app |
| `frameColor / radius` | demo page grey / screen corner |
| `autoplay / autoplayIdle` | demo scroll tour / ms before it restarts |

## The code

```tsx
"use client";
/**
 * Ferrum (Ferrum Infrastructure SaaS Hero): a brushed steel-blue hero with a moving light sweep, a character-blur H1
 * and a soft-grey rounded card that scrolls up over it. The card reveals the intro and mission word by word, holds two
 * square-cornered CTAs and a 4-column stat strip (React 18/19 + TypeScript, no dependencies).
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page; the screen scrolls
 * inside itself and a short demo tour scrolls it until you touch it. In your app pass backdrop={false}: the hero is
 * fixed at the top of the page (85vh) and the card scrolls over it as part of your normal page scroll.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .fe with a small kit-shield block.
 */
import { useEffect, useRef, type CSSProperties } from "react";

export type FerrumStat = { value: string; label: string };
export type FerrumProps = {
  logo?: string;                         // wordmark text ("ferrum"), drawn with a mint period
  nav?: string[];                        // centre links (desktop only)
  accessLabel?: string;                  // header CTA
  eyebrow?: string;                      // micro-label above the H1
  titleLine1?: string;
  titleLine2?: string;                   // softer second line
  avatars?: string[];                    // trust row (3)
  trustText?: string;
  introLabel?: string;
  intro?: string;                        // big intro paragraph (word reveal)
  sub?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  missionLabel?: string;
  mission?: string;                      // mission paragraph (word reveal)
  stats?: FerrumStat[];
  colors?: Partial<{ steel1: string; steel2: string; steel3: string; ink: string; ink2: string; mint: string; card: string; btn2: string; btn2Hover: string }>;
  onNavClick?: (label: string, index: number) => void;
  onGetAccess?: () => void;
  onPrimary?: () => void;
  onSecondary?: () => void;
  backdrop?: boolean;                    // grey demo page + rounded screen (true). Pass false in your app.
  frameColor?: string;                   // demo page grey (#f3f3f1)
  radius?: number;                       // demo screen corner (14)
  autoplay?: boolean;                    // demo scroll tour (default: on with the backdrop)
  autoplayIdle?: number;                 // ms after the last touch before the tour starts again (6000)
  className?: string;
  style?: CSSProperties;
};

const AV = [
  "https://i.pinimg.com/1200x/26/67/67/2667678a2b041ee166092d2c1dd68f74.jpg",
  "https://i.pinimg.com/1200x/cd/e8/c3/cde8c3cf8bb2ea80438defb45ef7cca0.jpg",
  "https://i.pinimg.com/1200x/6b/ba/b7/6bbab70458840c99cfdeca8c901bed0f.jpg",
];
const STATS: FerrumStat[] = [
  { value: "200+", label: "startups shipping on Ferrum" },
  { value: "14B", label: "jobs processed monthly" },
  { value: "18", label: "regions with sub-40ms edge" },
  { value: "99.99%", label: "SLA across every region" },
];

const CSS = `
:where(.fe) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.fe) :where(*), :where(.fe) :where(*)::before, :where(.fe) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.fe) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.fe) :where(img, svg, canvas) { display: block; max-width: none; }
.fe { box-sizing: border-box; position: relative; width: 100%; font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; font-feature-settings: "cv02","cv11"; --ease: cubic-bezier(0.16,1,0.3,1); --H: 100vh; color: var(--ink); }
.fe button { cursor: pointer; }
.fe.fe-bd { min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.fe .fe-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); container-type: size; isolation: isolate; transform: translateZ(0); }
.fe.fe-bd .fe-wrap { --H: 100cqh; }
.fe .fe-wrap { position: relative; width: 100%; }
.fe .fe-hero, .fe .fe-card { container-type: inline-size; container-name: fe; }
.fe.fe-bd .fe-wrap { position: absolute; inset: 0; }
@media (max-width: 639px) { .fe.fe-bd { padding: 16px; } .fe .fe-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); } }

.fe .fe-hero { position: fixed; top: 0; left: 0; right: 0; height: calc(var(--H) * .85); z-index: 0; display: flex; flex-direction: column; overflow: hidden;
  background:
    radial-gradient(1400px 700px at 50% -5%, rgba(255,255,255,0.22), transparent 60%),
    linear-gradient(90deg, rgba(0,0,0,0.22) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.22) 100%),
    linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 12%, rgba(0,0,0,0.06) 32%, rgba(255,255,255,0.06) 55%, rgba(0,0,0,0.10) 78%, rgba(0,0,0,0.18) 100%),
    repeating-linear-gradient(90deg, transparent, transparent 79px, rgba(255,255,255,0.055) 79px, rgba(255,255,255,0.055) 80px),
    linear-gradient(180deg, var(--s1) 0%, var(--s2) 45%, var(--s3) 100%);
  background-blend-mode: normal, normal, overlay, normal, normal; }
.fe.fe-bd .fe-hero { position: absolute; }
.fe .fe-hero::before { content: ''; position: absolute; inset: -20% -10%; background: linear-gradient(105deg, transparent 42%, rgba(255,255,255,0.10) 49%, rgba(255,255,255,0.20) 50%, rgba(255,255,255,0.10) 51%, transparent 58%); filter: blur(4px); opacity: 0; animation: fe-sweep 9s cubic-bezier(0.6,0,0.4,1) 5s infinite; mix-blend-mode: overlay; pointer-events: none; z-index: 0; }
.fe .fe-hero::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(255,255,255,0.020) 0px, rgba(255,255,255,0.020) 1px, transparent 1px, transparent 3px); mix-blend-mode: overlay; pointer-events: none; z-index: 0; opacity: .9; }
@keyframes fe-sweep { 0% { transform: translateX(-60%) skewX(-8deg); opacity: 0; } 30% { opacity: .9; } 70% { opacity: .9; } 100% { transform: translateX(60%) skewX(-8deg); opacity: 0; } }
.fe .fe-hero > * { position: relative; z-index: 1; }

.fe .fe-head { position: absolute; top: 0; left: 0; right: 0; max-width: 1360px; margin: 0 auto; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; z-index: 2; }
.fe .fe-logo { color: #fff; font-size: 22px; font-weight: 500; letter-spacing: -0.04em; text-transform: lowercase; }
.fe .fe-logo span { color: var(--mint); }
.fe .fe-nav { display: none; gap: 32px; }
.fe .fe-nav button { color: rgba(255,255,255,.9); font-weight: 500; font-size: 13px; letter-spacing: -0.005em; transition: color .2s; }
.fe .fe-nav button:hover { color: #fff; }
.fe .fe-pill { display: flex; align-items: center; border-radius: 4px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; white-space: nowrap; }
.fe .fe-pill .fe-ic { border-radius: 3px; display: flex; align-items: center; justify-content: center; flex: none; }
.fe .fe-pill svg { transition: transform .4s var(--ease); }
.fe .fe-pill:hover svg { transform: translateX(3px); }
.fe .fe-access { background: #fff; color: var(--ink); padding: 6px 12px 6px 6px; font-size: 10px; gap: 10px; }
.fe .fe-access .fe-ic { width: 26px; height: 26px; background: #F1F3F0; }

.fe .fe-hc { flex-grow: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px 16px 0; width: 100%; text-align: center; }
.fe .fe-eye { display: flex; align-items: center; gap: 10px; font-size: 10px; font-weight: 600; letter-spacing: 0.24em; text-transform: uppercase; color: rgba(255,255,255,.7); margin-bottom: 22px; }
.fe .fe-dot { width: 5px; height: 5px; flex: none; background: var(--mint); box-shadow: 0 0 8px rgba(177,242,209,0.7); border-radius: 999px; }
.fe .fe-h1 { font-size: 44px; line-height: 1.02; letter-spacing: -0.035em; color: #fff; font-weight: 400; max-width: 880px; }
.fe .fe-h1 .fe-soft { color: rgba(255,255,255,.85); }
.fe .fe-trust { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; margin-top: 26px; color: rgba(255,255,255,.85); font-size: 13px; font-weight: 500; }
.fe .fe-avs { display: flex; }
.fe .fe-avs img { width: 24px; height: 24px; border-radius: 999px; border: 2px solid var(--s2); object-fit: cover; margin-left: -8px; }
.fe .fe-avs img:first-child { margin-left: 0; }

.fe .fe-scroll { position: relative; z-index: 10; width: 100%; pointer-events: none; }
.fe .fe-card { pointer-events: auto; }
.fe.fe-bd .fe-scroll { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: none; overscroll-behavior: contain; }
.fe .fe-scroll::-webkit-scrollbar { display: none; }
.fe .fe-spacer { height: calc(var(--H) * .85); pointer-events: none; }
.fe .fe-card { position: relative; width: 100%; background: var(--card); border-radius: 40px 40px 0 0; padding-bottom: 160px; overflow: hidden; box-shadow: 0 -30px 80px rgba(0,0,0,0.18), 0 -2px 0 rgba(255,255,255,0.5) inset; }
.fe .fe-cd { position: absolute; top: 36px; }
.fe .fe-cd.l { left: 36px; } .fe .fe-cd.r { right: 36px; }
.fe .fe-intro { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 110px 32px 80px; }
.fe .fe-lbl { display: flex; align-items: center; gap: 10px; font-size: 10px; font-weight: 600; letter-spacing: 0.24em; text-transform: uppercase; color: color-mix(in srgb, var(--ink) 60%, transparent); }
.fe .fe-intro .fe-lbl { margin-bottom: 28px; }
.fe .fe-h2 { font-size: 24px; line-height: 1.28; font-weight: 400; letter-spacing: -0.02em; max-width: 1000px; color: var(--ink); }
.fe .fe-sub { margin-top: 28px; color: color-mix(in srgb, var(--ink) 85%, transparent); font-size: 15.5px; font-weight: 500; max-width: 560px; line-height: 1.55; }
.fe .fe-ctas { margin-top: 32px; display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 320px; }
.fe .fe-cta { padding: 6px 22px 6px 6px; font-size: 11px; gap: 12px; transition: background-color .2s; }
.fe .fe-cta .fe-ic { width: 30px; height: 30px; }
.fe .fe-cta.p { background: var(--ink); color: #fff; } .fe .fe-cta.p:hover { background: var(--ink2); }
.fe .fe-cta.p .fe-ic { background: rgba(255,255,255,.15); }
.fe .fe-cta.s { background: var(--btn2); color: var(--ink); } .fe .fe-cta.s:hover { background: var(--btn2h); }
.fe .fe-cta.s .fe-ic { background: rgba(25,57,105,.08); }
.fe .fe-div { position: relative; width: 100%; padding: 0 48px; margin: 32px 0; }
.fe .fe-div i { display: block; width: 100%; height: 1px; background: color-mix(in srgb, var(--ink) 10%, transparent); }
.fe .fe-div .fe-dot { position: absolute; top: 50%; transform: translateY(-50%); width: 4px; height: 4px; }
.fe .fe-div .fe-dot.l { left: 48px; } .fe .fe-div .fe-dot.r { right: 48px; }
.fe .fe-mis { display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; padding: 96px 32px; gap: 24px; max-width: 1360px; margin: 0 auto; }
.fe .fe-mis .fe-lbl { flex: none; color: var(--ink); }
.fe .fe-mp { font-size: 19px; line-height: 1.45; max-width: 850px; font-weight: 400; letter-spacing: -0.015em; color: var(--ink); }
.fe .fe-stats { max-width: 1360px; margin: 0 auto; padding: 72px 32px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 40px 32px; }
.fe .fe-sv { font-size: 36px; font-weight: 400; letter-spacing: -0.03em; line-height: 1; color: var(--ink); }
.fe .fe-sl { margin-top: 8px; font-size: 12px; line-height: 1.4; max-width: 130px; color: color-mix(in srgb, var(--ink) 60%, transparent); }

@container fe (max-width: 420px) { .fe .fe-h1 { font-size: 30px; padding: 0 20px; } }
@container fe (min-width: 640px) {
  .fe .fe-ctas { flex-direction: row; width: auto; max-width: none; }
  .fe .fe-access { padding-right: 16px; font-size: 10.5px; }
}
@container fe (min-width: 768px) {
  .fe .fe-nav { display: flex; }
  .fe .fe-h1 { font-size: 64px; }
  .fe .fe-card { border-radius: 56px 56px 0 0; }
  .fe .fe-cd { top: 48px; } .fe .fe-cd.l { left: 48px; } .fe .fe-cd.r { right: 48px; }
  .fe .fe-h2 { font-size: 38px; }
  .fe .fe-sub { font-size: 17px; }
  .fe .fe-div { padding: 0 96px; } .fe .fe-div .fe-dot.l { left: 96px; } .fe .fe-div .fe-dot.r { right: 96px; }
  .fe .fe-mis { flex-direction: row; padding: 96px 96px; gap: 80px; }
  .fe .fe-mp { font-size: 24px; }
  .fe .fe-stats { grid-template-columns: repeat(4, 1fr); padding: 72px 96px; }
  .fe .fe-sv { font-size: 44px; }
}
@container fe (min-width: 1024px) { .fe .fe-h1 { font-size: 72px; } }

.fe .fe-ch { display: inline-block; opacity: 0; transform: translateY(14px); filter: blur(8px); transition: opacity .7s var(--ease), transform .7s var(--ease), filter .7s var(--ease); }
.fe .fe-w { display: inline-block; opacity: 0; transform: translateY(10px); filter: blur(4px); transition: opacity .6s var(--ease), transform .6s var(--ease), filter .6s var(--ease); }
.fe .fe-rise { opacity: 0; transform: translateY(10px); transition: opacity .7s var(--ease), transform .7s var(--ease); }
.fe .fe-on .fe-ch, .fe .fe-ch.on, .fe .fe-w.on, .fe .fe-rise.on { opacity: 1; transform: none; filter: none; }
@media (prefers-reduced-motion: reduce) {
  .fe .fe-ch, .fe .fe-w, .fe .fe-rise { opacity: 1 !important; transform: none !important; filter: none !important; transition: none !important; }
  .fe .fe-hero::before { animation: none !important; }
}
`;

function Chars({ text, start }: { text: string; start: number }) {
  let i = start;
  return <>{text.split(" ").map((w, k) => <span key={k} style={{ whiteSpace: "nowrap" }}>{k > 0 ? " " : null}{[...w].map((ch, j) => <span key={j} className="fe-ch" style={{ transitionDelay: `${0.06 + (i++) * 0.022}s` }}>{ch}</span>)}</span>)}</>;
}
function Words({ text }: { text: string }) {
  return <>{text.split(/(\s+)/).map((p, i) => /^\s+$/.test(p) ? p : p ? <span key={i} className="fe-w" style={{ transitionDelay: `${i * 0.02}s` }}>{p}</span> : null)}</>;
}
const Arrow = ({ s = 11 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>;

export default function Ferrum({
  logo = "ferrum",
  nav = ["Platform", "Solutions", "Docs", "Changelog"],
  accessLabel = "Get access",
  eyebrow = "Ferrum Platform · Production-ready",
  titleLine1 = "Infrastructure without",
  titleLine2 = "the surprises.",
  avatars = AV,
  trustText = "Shipped by engineering teams at 200+ startups",
  introLabel = "Our mission",
  intro = "ferrum is the infrastructure layer startups shouldn't have to think about — queues, caches, jobs, and observability that ship durable, secure, and predictable from your first deploy.",
  sub = "One platform. All the plumbing. Focus on your product — we'll handle the on-call.",
  primaryLabel = "Start building",
  secondaryLabel = "Read the docs",
  missionLabel = "Engineering first",
  mission = "We build the layer between your code and the cloud. From queues to caches to observability, Ferrum ships production-grade infrastructure through a single config file — so your team spends its time on features, not on 2am pages.",
  stats = STATS,
  colors,
  onNavClick, onGetAccess, onPrimary, onSecondary,
  backdrop = true,
  frameColor = "#f3f3f1",
  radius = 14,
  autoplay,
  autoplayIdle = 6000,
  className, style,
}: FerrumProps) {
  const C = { steel1: "#3E82DB", steel2: "#2D6CCB", steel3: "#1F55A9", ink: "#193969", ink2: "#112A52", mint: "#B1F2D1", card: "#F3F4F6", btn2: "#EAEBE8", btn2Hover: "#D8D9D5", ...colors };
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const touring = useRef(false);
  const play = autoplay ?? backdrop;

  // fonts
  useEffect(() => {
    if (document.querySelector("link[data-fe-fonts]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-fe-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"; document.head.appendChild(l);
  }, []);

  // entrance: chars + rise, words on view
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const t1 = setTimeout(() => root.querySelectorAll(".fe-ch").forEach((c) => c.classList.add("on")), 60);
    const ts = [...root.querySelectorAll<HTMLElement>(".fe-rise")].map((el) => setTimeout(() => el.classList.add("on"), parseInt(el.dataset.delay || "0", 10) + 200));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.querySelectorAll(".fe-w").forEach((w) => w.classList.add("on")); io.unobserve(e.target); } }), { threshold: 0.25 });
    root.querySelectorAll(".fe-wr").forEach((el) => io.observe(el));
    return () => { clearTimeout(t1); ts.forEach(clearTimeout); io.disconnect(); };
  }, [intro, mission, titleLine1, titleLine2]);

  // demo tour: scroll the screen down through the card and back up
  useEffect(() => {
    const sc = scrollRef.current; if (!play || !backdrop || !sc) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, timer: any = 0, alive = true;
    const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const glide = (to: number, ms: number) => new Promise<void>((res) => {
      const from = sc.scrollTop, t0 = performance.now();
      const step = (n: number) => { if (!touring.current) return res(); const k = Math.min(1, (n - t0) / ms); sc.scrollTop = from + (to - from) * ease(k); k < 1 ? (raf = requestAnimationFrame(step)) : res(); };
      raf = requestAnimationFrame(step);
    });
    const wait = (ms: number) => new Promise<void>((r) => { timer = setTimeout(r, ms); });
    const tour = async () => {
      touring.current = true;
      while (touring.current && alive) {
        const max = sc.scrollHeight - sc.clientHeight, h = sc.clientHeight;
        await glide(Math.min(max, h * 0.85), 2200); if (!touring.current) break; await wait(1800);
        await glide(Math.min(max, h * 1.9), 2400); if (!touring.current) break; await wait(1800);
        await glide(max, 2000); if (!touring.current) break; await wait(2000);
        await glide(0, 2600); if (!touring.current) break; await wait(2500);
      }
    };
    const stop = (e: Event) => {
      if (!e.isTrusted) return;
      touring.current = false; cancelAnimationFrame(raf); clearTimeout(timer);
      timer = setTimeout(() => { if (alive) tour(); }, autoplayIdle);
    };
    timer = setTimeout(tour, 5500);
    const ev = ["pointerdown", "wheel", "touchstart", "keydown"];
    ev.forEach((n) => window.addEventListener(n, stop, { passive: true }));
    return () => { alive = false; touring.current = false; cancelAnimationFrame(raf); clearTimeout(timer); ev.forEach((n) => window.removeEventListener(n, stop)); };
  }, [play, backdrop, autoplayIdle]);

  // demo: the hero sits under the scroll layer, so pass wheel / touch drags on it to the screen's scroller
  useEffect(() => {
    const sc = scrollRef.current, hero = rootRef.current?.querySelector<HTMLElement>(".fe-hero"); if (!backdrop || !sc || !hero) return;
    let y = 0;
    const wh = (e: WheelEvent) => { sc.scrollTop += e.deltaY; e.preventDefault(); };
    const ts = (e: TouchEvent) => { y = e.touches[0].clientY; };
    const tm = (e: TouchEvent) => { const ny = e.touches[0].clientY; sc.scrollTop += y - ny; y = ny; e.preventDefault(); };
    hero.addEventListener("wheel", wh, { passive: false }); hero.addEventListener("touchstart", ts, { passive: true }); hero.addEventListener("touchmove", tm, { passive: false });
    return () => { hero.removeEventListener("wheel", wh); hero.removeEventListener("touchstart", ts); hero.removeEventListener("touchmove", tm); };
  }, [backdrop]);

  const fire = (f?: () => void) => { if (!touring.current) f?.(); };
  const toCtas = () => {
    fire(onGetAccess);
    const el = ctaRef.current; if (!el) return;
    if (backdrop && scrollRef.current) scrollRef.current.scrollTo({ top: el.offsetTop + (el.offsetParent as HTMLElement).offsetTop - scrollRef.current.clientHeight / 2, behavior: "smooth" });
    else el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const vars = { "--s1": C.steel1, "--s2": C.steel2, "--s3": C.steel3, "--ink": C.ink, "--ink2": C.ink2, "--mint": C.mint, "--card": C.card, "--btn2": C.btn2, "--btn2h": C.btn2Hover } as CSSProperties;

  const page = (
    <div className="fe-wrap">
      <section className="fe-hero">
        <header className="fe-head">
          <div className="fe-logo fe-rise" data-delay="0">{logo}<span>.</span></div>
          <nav className="fe-nav fe-rise" data-delay="80">
            {nav.map((n, i) => <button key={n + i} type="button" onClick={() => { if (!touring.current) onNavClick?.(n, i); }}>{n}</button>)}
          </nav>
          <button type="button" className="fe-pill fe-access fe-rise" data-delay="160" onClick={toCtas}><span className="fe-ic"><Arrow /></span>{accessLabel}</button>
        </header>
        <div className="fe-hc">
          <div className="fe-eye fe-rise" data-delay="100"><i className="fe-dot" />{eyebrow}</div>
          <h1 className="fe-h1">
            <div><Chars text={titleLine1} start={0} /></div>
            <div className="fe-soft"><Chars text={titleLine2} start={titleLine1.replace(/ /g, "").length} /></div>
          </h1>
          <div className="fe-trust fe-rise" data-delay="500">
            <div className="fe-avs">{avatars.slice(0, 3).map((a, i) => <img key={i} src={a} alt="" />)}</div>
            <span>{trustText}</span>
          </div>
        </div>
      </section>
      <div className="fe-scroll" ref={scrollRef}>
        <div className="fe-spacer" />
        <main className="fe-card">
          <i className="fe-dot fe-cd l" /><i className="fe-dot fe-cd r" />
          <section className="fe-intro">
            <div className="fe-lbl"><i className="fe-dot" />{introLabel}</div>
            <h2 className="fe-h2 fe-wr"><Words text={intro} /></h2>
            <p className="fe-sub">{sub}</p>
            <div className="fe-ctas" ref={ctaRef}>
              <button type="button" className="fe-pill fe-cta p" onClick={() => fire(onPrimary)}>
                <span className="fe-ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.5" /></svg></span>{primaryLabel}
              </button>
              <button type="button" className="fe-pill fe-cta s" onClick={() => fire(onSecondary)}>
                <span className="fe-ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2" /><path d="M3 9h18" /><circle cx="6.5" cy="6.8" r=".4" fill="currentColor" /><circle cx="9" cy="6.8" r=".4" fill="currentColor" /></svg></span>{secondaryLabel}
              </button>
            </div>
          </section>
          <div className="fe-div"><i /><span className="fe-dot l" /><span className="fe-dot r" /></div>
          <section className="fe-mis">
            <div className="fe-lbl">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="9" cy="12" r="6" /><circle cx="15" cy="12" r="6" /></svg>
              {missionLabel}
            </div>
            <p className="fe-mp fe-wr"><Words text={mission} /></p>
          </section>
          <div className="fe-div"><i /><span className="fe-dot l" /><span className="fe-dot r" /></div>
          <section className="fe-stats">
            {stats.map((s, i) => <div key={i}><div className="fe-sv">{s.value}</div><div className="fe-sl">{s.label}</div></div>)}
          </section>
        </main>
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={`fe${backdrop ? " fe-bd" : ""}${className ? " " + className : ""}`} style={{ ...vars, ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="fe-screen" style={{ borderRadius: radius }}>{page}</div> : page}
    </div>
  );
}
```
