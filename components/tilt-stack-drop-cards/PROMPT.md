# Prompt: "Tilt Stack Drop Cards", seven profile cards with alternating tilts; the front one drops off and rejoins at the back

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `TiltDrop.tsx`, **exactly** as specified below. No extra libraries (no GSAP, no Tailwind). The complete file is in the last section. **Use it as is.**

## Read this first

- The names, photos and text are example data. Ask the user for their own and pass them as props.
- **In the user's app, always pass `backdrop={false}`.** The grey page with the rounded screen is ONLY the demo backdrop.
- Connect the `on*` callbacks to the user's own logic. The component never sends data anywhere.

## What it is

- 7 portrait cards, 320 x 420, sharp 4px corners, white with a left-falling shadow. Front card straight, the ones behind peek up 20px each, 5% smaller, tilted -6 / +6 / -6...
- Click the stack (or wait for the 2.5s tick): the front card drops down off the screen with a 15 degree clockwise tumble, the stack moves forward, and the dropped card silently re-appears above and settles at the back.
- Each card: name + status with a sun-rays icon over the photo (top gradient), then avatar, handle, time and a dark "+ Add member" button.
- "+ Add member" toggles to "Added" and calls onAddMember; it does not deal the card.
- Inter; Bodoni Moda is loaded as in the original. Auto tick stops when you touch it and comes back after autoplayIdle.

## Props

| Prop | Type | Default |
|---|---|---|
| `cards` | {name, image, handle, status, time}[] | 7 people |
| `ctaLabel / addedLabel` | string | + Add member / Added |
| `tilt / peek / scaleStep` | number | 6 / 20 / 0.05 |
| `dropRotate` | deg | 15 |
| `duration / interval` | ms | 600 / 2500 |
| `pageColor / cardColor` | string | #f4f4f5 / #ffffff |
| `buttonColor / buttonText` | string | #111 / #fff |
| `fullHeight` | boolean | true |
| `autoplay` | boolean | true (the original auto tick) |
| `onDeal(card, nextFront)` | callback | the front card was dealt by a click or key |
| `onAddMember(card, added)` | callback | the button was pressed |
| `autoplayIdle` | ms | 6000 |
| `backdrop` | boolean | true (demo only: grey page + rounded screen) |
| `frameColor / radius` | string / number | #f3f3f1 / 14 |

## The code

```tsx
"use client";
/**
 * TiltDrop (Tilt Stack Drop Cards): seven portrait profile cards stacked with alternating tilts (React 18/19 +
 * TypeScript, no deps). The front card is straight, the ones behind peek up above it at -6 / +6 / -6... degrees,
 * 5% smaller each. Click the stack (or wait for the 2.5s tick) and the front card drops down off the screen with a
 * 15 degree clockwise tumble, the stack moves forward, and the dropped card quietly rejoins at the back from above.
 *  - Sharp 4px corners, name + status over the photo, avatar + handle + time + "+ Add member" at the bottom. Inter.
 *  - "+ Add member" works on its own: it switches to "Added" and calls onAddMember (it does not deal the card).
 *
 * What you get: with backdrop (default) it plays inside a rounded screen on Cue's grey demo page (the auto tick
 * starts after 5.5s, stops when you touch it and comes back after autoplayIdle). In your app pass backdrop={false}:
 * the stack sits centred in a full-height section (or fills its parent with fullHeight={false}).
 * Nothing is sent anywhere: onDeal / onAddMember give you the actions.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .tdc with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type TiltDropCard = { name: string; image: string; handle: string; status: string; time: string };

export type TiltDropProps = {
  cards?: TiltDropCard[];
  ctaLabel?: string; addedLabel?: string;
  tilt?: number; peek?: number; scaleStep?: number;
  dropRotate?: number; duration?: number; interval?: number;
  pageColor?: string; cardColor?: string; buttonColor?: string; buttonText?: string;
  fullHeight?: boolean;
  onDeal?: (card: TiltDropCard, nextFront: TiltDropCard) => void;
  onAddMember?: (card: TiltDropCard, added: boolean) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

const CARDS: TiltDropCard[] = [
  { name: "Sienna Brooks", image: "https://i.pinimg.com/736x/76/b2/44/76b2445d7cdbe9273341688dd1e097f1.jpg", handle: "@sienna32", status: "Connecting", time: "12m ago" },
  { name: "Marcus Chen", image: "https://i.pinimg.com/736x/93/5a/bb/935abbc2c7027fa606dba7152c73c59e.jpg", handle: "@m.chen", status: "Available", time: "1h ago" },
  { name: "Elena Rodriguez", image: "https://i.pinimg.com/736x/65/1e/ab/651eabe69d4f0ba9a072f801641b35eb.jpg", handle: "@elena.r", status: "On Call", time: "Just now" },
  { name: "David Kim", image: "https://i.pinimg.com/736x/42/ca/eb/42caeb53f9351f4f5a9b6e11187fc08a.jpg", handle: "@dkim", status: "Offline", time: "2h ago" },
  { name: "Sarah Jenkins", image: "https://i.pinimg.com/736x/44/bd/18/44bd1829f0d6373fa75796e739bce4c5.jpg", handle: "@s.jenkins", status: "Connecting", time: "23m ago" },
  { name: "Julian Foster", image: "https://i.pinimg.com/736x/84/6b/a0/846ba0e5a646232bf161e1a8ab2eca2d.jpg", handle: "@julianf", status: "Available", time: "5m ago" },
  { name: "Priya Sharma", image: "https://i.pinimg.com/736x/02/aa/40/02aa408f3dbad1ae0ec817140976d74a.jpg", handle: "@priya.s", status: "In Meeting", time: "4h ago" },
];

const CSS = `
:where(.tdc) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.tdc) :where(*), :where(.tdc) :where(*)::before, :where(.tdc) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.tdc) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.tdc) :where(img, svg, canvas) { display: block; max-width: none; }
.tdc { box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.tdc.tdc-bd { width: 100%; min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.tdc .tdc-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.tdc .tdc-page { position: relative; width: 100%; display: flex; justify-content: center; align-items: center; overflow: hidden; container-type: size; }
.tdc.tdc-bd .tdc-page { position: absolute; inset: 0; height: 100%; }
.tdc.tdc-full .tdc-page { height: 100dvh; }
.tdc:not(.tdc-bd):not(.tdc-full) .tdc-page { height: 100%; min-height: 560px; }
.tdc .tdc-stack { position: relative; width: 320px; height: 420px; perspective: 1200px; margin-top: 70px; }
.tdc .tdc-card { position: absolute; inset: 0; border-radius: 4px; padding: 12px; display: flex; flex-direction: column; box-shadow: -10px 10px 30px rgba(0,0,0,0.15);
  cursor: pointer; user-select: none; -webkit-user-select: none; transform-origin: center 120%; will-change: transform;
  transition: transform var(--dur) cubic-bezier(0.22,1,0.36,1), opacity var(--dur) cubic-bezier(0.22,1,0.36,1); }
.tdc .tdc-card.out { opacity: 0; pointer-events: none; }
.tdc .tdc-card.re { transition: none !important; opacity: 0; }
.tdc .tdc-img { flex: 1; width: 100%; border-radius: 4px; position: relative; background-size: cover; background-position: center; background-color: #f0f0f0; overflow: hidden; }
.tdc .tdc-img::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 120px; background: linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%); pointer-events: none; }
.tdc .tdc-top { position: absolute; top: 24px; left: 0; width: 100%; text-align: center; color: #fff; text-shadow: 0 2px 10px rgba(0,0,0,0.3); }
.tdc .tdc-name { font-size: 26px; font-weight: 500; letter-spacing: -1px; margin-bottom: 4px; }
.tdc .tdc-status { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.85); display: flex; align-items: center; justify-content: center; gap: 6px; }
.tdc .tdc-bottom { display: flex; justify-content: space-between; align-items: center; padding: 16px 8px 8px 8px; }
.tdc .tdc-user { display: flex; align-items: center; gap: 12px; min-width: 0; }
.tdc .tdc-avatar { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; flex: none; }
.tdc .tdc-info { display: flex; flex-direction: column; min-width: 0; }
.tdc .tdc-handle { font-size: 14px; font-weight: 600; color: #111; }
.tdc .tdc-time { font-size: 12px; font-weight: 500; color: #888; }
.tdc .tdc-btn { padding: 10px 16px; border-radius: 12px; font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: opacity .2s; }
.tdc .tdc-btn:hover { opacity: .85; }
@media (max-width: 639px) {
  .tdc.tdc-bd { padding: 16px; }
  .tdc .tdc-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
}
@media (max-width: 500px) {
  .tdc .tdc-stack { width: 280px; height: 380px; }
  .tdc .tdc-name { font-size: 22px; letter-spacing: -0.5px; }
  .tdc .tdc-status { font-size: 12px; }
  .tdc .tdc-btn { padding: 8px 12px; font-size: 12px; }
  .tdc .tdc-avatar { width: 28px; height: 28px; }
}
@media (max-width: 380px) { .tdc .tdc-stack { width: 240px; height: 320px; } .tdc .tdc-name { font-size: 20px; } }
@media (prefers-reduced-motion: reduce) { .tdc .tdc-card { transition-duration: .2s !important; } }
`;

const Rays = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" />
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
    <line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" />
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
  </svg>
);

export default function TiltDrop({
  cards = CARDS, ctaLabel = "+ Add member", addedLabel = "Added",
  tilt = 6, peek = 20, scaleStep = 0.05, dropRotate = 15, duration = 600, interval = 2500,
  pageColor = "#f4f4f5", cardColor = "#ffffff", buttonColor = "#111", buttonText = "#fff", fullHeight = true,
  onDeal, onAddMember,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: TiltDropProps) {
  const n = cards.length;
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [out, setOut] = useState<number | null>(null);
  const [re, setRe] = useState<number | null>(null);
  const [added, setAdded] = useState<Record<number, boolean>>({});
  const busy = useRef(false), touring = useRef(false), orderRef = useRef(order), rootRef = useRef<HTMLDivElement>(null);
  orderRef.current = order;

  useEffect(() => { setOrder(cards.map((_, i) => i)); setAdded({}); }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (document.querySelector("link[data-tdc-fonts]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-tdc-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900&family=Inter:wght@300;400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);

  const deal = () => {
    if (busy.current || n < 2) return;
    busy.current = true;
    const cur = orderRef.current, front = cur[0], next = [...cur.slice(1), front];
    setOut(front); setOrder(next);
    if (!touring.current) onDeal?.(cards[front], cards[next[0]]);
    window.setTimeout(() => {
      setRe(front); setOut(null);
      requestAnimationFrame(() => requestAnimationFrame(() => { setRe(null); busy.current = false; }));
    }, duration);
  };
  const dealRef = useRef(deal); dealRef.current = deal;

  // auto tick (the original's 2.5s loop); first tick after 5.5s, stops on a real touch, back after autoplayIdle
  const play = autoplay ?? true;
  useEffect(() => {
    if (!play || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current; if (!root) return;
    let t = 0, iv = 0;
    const start = (delay: number) => { clearTimeout(t); clearInterval(iv); t = window.setTimeout(() => {
      const tick = () => { touring.current = true; dealRef.current(); touring.current = false; };
      tick(); iv = window.setInterval(tick, interval);
    }, delay); };
    const stop = (e: Event) => { if (!e.isTrusted) return; start(autoplayIdle); };
    start(backdrop ? 5500 : interval);
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => root.addEventListener(ev, stop, { passive: true, capture: true }));
    return () => { clearTimeout(t); clearInterval(iv); evs.forEach((ev) => root.removeEventListener(ev, stop, { capture: true })); };
  }, [play, interval, autoplayIdle, backdrop]);

  const page = (
    <div className="tdc-page" style={{ background: pageColor, ...(backdrop ? { borderRadius: radius } : null) }}>
      <div className="tdc-stack" role="button" tabIndex={0} aria-label="Next card" style={{ "--dur": duration + "ms" } as CSSProperties}
        onClick={deal} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); deal(); } }}>
        {cards.map((c, ci) => {
          const i = order.indexOf(ci);
          const rot = i === 0 ? 0 : i % 2 === 1 ? -tilt : tilt;
          let transform = `translateX(0px) translateY(${-i * peek}px) scale(${1 - i * scaleStep}) rotateZ(${rot}deg)`;
          if (out === ci) transform = `translateY(120cqh) rotateZ(${dropRotate}deg)`;
          if (re === ci) transform = "translateY(-50px) scale(0.8)";
          const on = !!added[ci];
          return (
            <div key={ci} className={"tdc-card" + (out === ci ? " out" : "") + (re === ci ? " re" : "")} aria-hidden={i !== 0}
              style={{ zIndex: out === ci ? n + 1 : n - i, transform, background: cardColor }}>
              <div className="tdc-img" style={{ backgroundImage: `url("${c.image}")` }}>
                <div className="tdc-top"><div className="tdc-name">{c.name}</div><div className="tdc-status"><Rays />{c.status}</div></div>
              </div>
              <div className="tdc-bottom">
                <div className="tdc-user">
                  <img src={c.image} alt="" className="tdc-avatar" />
                  <div className="tdc-info"><div className="tdc-handle">{c.handle}</div><div className="tdc-time">{c.time}</div></div>
                </div>
                <button type="button" className="tdc-btn" tabIndex={i === 0 ? 0 : -1} style={{ background: buttonColor, color: buttonText }}
                  onClick={(e) => { e.stopPropagation(); const v = !on; setAdded((a) => ({ ...a, [ci]: v })); onAddMember?.(c, v); }}>
                  {on ? addedLabel : ctaLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <div ref={rootRef} className={"tdc" + (backdrop ? " tdc-bd" : fullHeight ? " tdc-full" : "") + (className ? " " + className : "")}
      style={{ ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="tdc-screen" style={{ borderRadius: radius }}>{page}</div> : page}
    </div>
  );
}
```
