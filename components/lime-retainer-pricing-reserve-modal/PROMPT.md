# Prompt: "Lime Retainer Pricing & Reserve Modal", a two-tab pricing block with a budget slider and a modal that drifts in

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `LimePricing.tsx`, **exactly** as specified below. No dependencies (React 18/19). Don't restyle or "improve" anything. The complete file is in the last section. **Use it as is.**

## Read this first

- **The prices, plans, features, chips, quote and avatars are demo content.** Ask the user for theirs and pass `monthly`, `custom`, `budget`, `tiers`, `chips`, `quote`, `avatars`.
- **In the user's app, always pass `backdrop={false}`.** It then becomes a normal section of the page and the modal covers the window. With the backdrop (default) the page plays in a rounded screen on a grey demo page. That grey page is ONLY the demo backdrop.
- **Nothing is sent anywhere.** Connect `onReserve` (it gets plan, phone, email, plus budget, chips and brief for a custom project) to the user's backend or form tool, and connect the other callbacks too.

## What it is

- **Editorial layout:** on the left, the tag, a big two-line heading, the quote, avatars, lime stars and a trust line. On the right, two tabs (Monthly with lime fill, Custom Project) over a sharp-cornered card.
- **Monthly:** the title, a note, a $3,000/m price, the lime "Reserve your spot" button with a pulsing dot note, and 8 features in two columns.
- **Custom project:** a budget slider (lime fill, square thumb) with a live value and a scope label that changes, multi-select chips, a brief box, and "Start the project".
- **Reserve modal:** both buttons open it. It drifts in with a rotate and a scale, then floats slowly. It has phone and email fields with inline errors, then "You're on the list", and it closes by itself. ×, a click outside or Escape closes it.
- **Demo** (only with the backdrop): it switches tabs, moves the slider, picks chips, then opens and closes the modal. It stops on the first touch and never calls your callbacks.

## Props

| prop | default | what it does |
|---|---|---|
| `tag`, `heading`, `quote`, `trust`, `avatars` | demo | left column |
| `tabs` | Monthly / Custom Project | tab labels |
| `monthly`, `custom` | demo | `{ title, desc, cta, note, features, price?, period? }` |
| `budget` | 5,000 to 50,000, step 500, 12,000, `$` | `{ min, max, step, value, currency }` |
| `tiers` | 5 bands | `{ upTo, label }[]` |
| `chips` | 6 | scope chips |
| `modal` | demo | `{ eyebrow, title, desc, submit, footer, doneTitle, doneText }` |
| `accent` | `#d2fc68` | the lime |
| `defaultPlan` | `"monthly"` | starting tab |
| `onPlanChange`, `onBudgetChange`, `onChipsChange`, `onOpen`, `onClose`, `onReserve` | | callbacks |
| `backdrop` | `true` | the grey demo page + rounded screen. Pass `false` in your app |
| `frameColor`, `radius` | `#f3f3f1`, `14` | the demo page and screen corner |
| `autoplay`, `autoplayIdle` | on with backdrop, `6000` | the demo tour |
| `className`, `style` | | on the outer element |

## The code

```tsx
"use client";
/**
 * LimePricing (Lime Retainer Pricing & Reserve Modal): an editorial pricing block with two tabs - a fixed monthly
 * retainer and a custom project with a budget slider, scope chips and a brief - and a reserve modal that drifts in
 * (React 18/19 + TypeScript, no dependencies).
 *  - Sharp corners, system font, tight display type; lime only on the active tab, the main button, the slider fill and
 *    the pulse dot.
 *  - Both main buttons open the same modal: phone + email with inline checks, then "You're on the list". Nothing is
 *    sent anywhere: onReserve gives you the values (and the plan, budget, chips and brief) to send yourself.
 *
 * What you get: with backdrop (default) the page plays inside a rounded screen on Cue's grey demo page and scrolls
 * inside it (a demo tour runs until you touch it). In your app pass backdrop={false}: it is a normal section of your
 * page and the modal covers the window.
 * Kit-ready: "use client", SSR-safe, CSS scoped under .lmp with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";

export type LimePlan = "monthly" | "custom";
export type LimeReserve = { plan: LimePlan; phone: string; email: string; budget?: number; chips?: string[]; brief?: string };

export type LimePricingProps = {
  tag?: string; heading?: string; quote?: string; trust?: string;
  avatars?: string[];
  monthly?: { title: string; desc: string; price: string; period: string; cta: string; note: string; features: string[] };
  custom?: { title: string; desc: string; cta: string; note: string; features: string[] };
  tabs?: { monthly: string; custom: string };
  budget?: { min: number; max: number; step: number; value: number; currency: string };
  tiers?: { upTo: number; label: string }[];
  chips?: string[];
  modal?: { eyebrow: string; title: string; desc: string; submit: string; footer: string; doneTitle: string; doneText: string };
  accent?: string;
  defaultPlan?: LimePlan;
  onPlanChange?: (p: LimePlan) => void;
  onBudgetChange?: (n: number) => void;
  onChipsChange?: (chips: string[]) => void;
  onOpen?: (p: LimePlan) => void;
  onClose?: () => void;
  onReserve?: (data: LimeReserve) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

const AV = [
  "https://i.pinimg.com/1200x/26/67/67/2667678a2b041ee166092d2c1dd68f74.jpg",
  "https://i.pinimg.com/1200x/cd/e8/c3/cde8c3cf8bb2ea80438defb45ef7cca0.jpg",
  "https://i.pinimg.com/1200x/6b/ba/b7/6bbab70458840c99cfdeca8c901bed0f.jpg",
  "https://i.pinimg.com/1200x/ee/b3/2c/eeb32c6c03fc580b89c460053b61e37d.jpg",
];
const MONTHLY = { title: "Monthly retainer", desc: "A senior design team on call. One project at a time, shipped in weekly drops, paused or scaled whenever you like.", price: "$3,000", period: "/m", cta: "Reserve your spot", note: "2 spots open for Sep '25",
  features: ["25 hours of design + motion time", "1 project active at a time", "Priority in our production queue", "Flexible scope: websites, landing pages, etc.", "Slack channel for direct communication", "Audit + performance improvements", "Roll-over hours (valid for 1 month)", "Cancel, pause, or scale anytime"] };
const CUSTOM = { title: "Custom project", desc: "A fixed-scope project with a clear start and finish. Tell us the budget and what you are building.", cta: "Start the project", note: "6–8 week average delivery",
  features: ["Kickoff workshop + creative territories", "Dedicated art director + producer", "3 concept directions, 2 revision rounds", "Production-ready files + component library", "Motion prototypes for hand-off", "2 weeks post-launch bug support", "Fixed price, no surprise invoices", "50% on signing, 50% on delivery"] };
const TIERS = [{ upTo: 8000, label: "Landing page or short brand system" }, { upTo: 15000, label: "Full website or mid-scope rebrand" }, { upTo: 25000, label: "Full brand + website + motion" }, { upTo: 40000, label: "Product launch with production support" }, { upTo: Infinity, label: "Enterprise-scale scope" }];
const CHIPS = ["Landing page", "Full website", "Rebrand", "Product UI", "Motion & video", "Pitch deck"];
const MODAL = { eyebrow: "2 SPOTS · SEP '25", title: "Reserve your spot", desc: "Drop your phone and email. We'll reach out within 24 hours with a scoping call.", submit: "Reserve my spot", footer: "By reserving, you agree to a short intro call. No commitment until scope is signed.", doneTitle: "You're on the list", doneText: "We'll reach out within 24 hours to schedule your scoping call." };

const Arrow = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" /></svg>;

export default function LimePricing({
  tag = "[OUR PRICING]", heading = "Personalized\nplans and pricing",
  quote = "Confidence attracts confidence. From disruptive startups to global brands, our clients share one thing: they wanted bold, not safe. And we delivered",
  trust = "Trusted by clients worldwide", avatars = AV, monthly = MONTHLY, custom = CUSTOM,
  tabs = { monthly: "Monthly", custom: "Custom Project" },
  budget = { min: 5000, max: 50000, step: 500, value: 12000, currency: "$" }, tiers = TIERS, chips = CHIPS, modal = MODAL,
  accent = "#d2fc68", defaultPlan = "monthly",
  onPlanChange, onBudgetChange, onChipsChange, onOpen, onClose, onReserve,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: LimePricingProps) {
  const [plan, setPlanS] = useState<LimePlan>(defaultPlan);
  const [amt, setAmt] = useState(budget.value);
  const [sel, setSel] = useState<string[]>([]);
  const [brief, setBrief] = useState("");
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [phone, setPhone] = useState(""); const [email, setEmail] = useState("");
  const [err, setErr] = useState<{ phone?: string; email?: string }>({});
  const touring = useRef(false), rootRef = useRef<HTMLDivElement>(null), phoneRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const quiet = () => touring.current;

  const setPlan = (p: LimePlan) => { setPlanS(p); if (!quiet()) onPlanChange?.(p); };
  const setBudget = (n: number) => { setAmt(n); if (!quiet()) onBudgetChange?.(n); };
  const toggleChip = (c: string) => setSel((s) => { const n = s.includes(c) ? s.filter((x) => x !== c) : [...s, c]; if (!quiet()) onChipsChange?.(n); return n; });
  const openModal = () => { setOpen(true); if (!quiet()) { onOpen?.(plan); later(() => phoneRef.current?.focus(), 500); } };
  const closeModal = () => { setOpen(false); if (!quiet()) onClose?.(); later(() => { setDone(false); setPhone(""); setEmail(""); setErr({}); }, 500); };
  const closeRef = useRef(closeModal); closeRef.current = closeModal;
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: typeof err = {};
    if (phone.replace(/\D/g, "").length < 7) er.phone = "Enter a valid phone number";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) er.email = "Enter a valid email address";
    setErr(er); if (er.phone || er.email) return;
    setDone(true);
    if (!quiet()) onReserve?.({ plan, phone, email, ...(plan === "custom" ? { budget: amt, chips: sel, brief } : null) });
    later(() => closeRef.current(), 2600);
  };

  // demo tour: custom tab, slide the budget, pick chips, open the modal, close; first real touch stops it
  const play = (autoplay ?? backdrop) && backdrop;
  useEffect(() => {
    if (!play || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current; if (!root) return;
    let run = 0, idle = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(5500, me); setPlanS("custom"); await wait(900, me);
        for (let v = budget.value; v <= 26000; v += 1000) { setAmt(v); await wait(70, me); }
        await wait(500, me); setSel(["Full website"]); await wait(450, me); setSel(["Full website", "Motion & video"]); await wait(1100, me);
        setOpen(true); await wait(2600, me); setOpen(false); await wait(900, me);
        setSel([]); setAmt(budget.value); setPlanS("monthly"); await wait(1800, me);
        touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; run++; touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => root.addEventListener(ev, stop, { passive: true }));
    return () => { run++; touring.current = false; clearTimeout(idle); evs.forEach((ev) => root.removeEventListener(ev, stop)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, autoplayIdle]);

  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pg = pageRef.current; if (!backdrop || !pg) return;
    const scr = pg.parentElement!.parentElement as HTMLElement;
    const fit = () => { const w = scr.clientWidth; const z = w >= 640 ? w / 1200 : 1; (pg.style as any).zoom = String(z); pg.style.width = w >= 640 ? "1200px" : ""; };
    fit(); const ro = new ResizeObserver(fit); ro.observe(scr); return () => ro.disconnect();
  }, [backdrop]);

  const pct = ((amt - budget.min) / (budget.max - budget.min)) * 100;
  const tier = (tiers.find((t) => amt <= t.upTo) ?? tiers[tiers.length - 1])?.label;
  const card = plan === "monthly" ? monthly : custom;

  const page = (
    <div ref={pageRef} className="lmp-page">
      <div className="lmp-main">
        <div className="lmp-left">
          <div>
            <div className="lmp-tag">{tag}</div>
            <h2 className="lmp-h">{heading.split("\n").map((l, i) => <span key={i}>{l}</span>)}</h2>
          </div>
          <div className="lmp-lb">
            <p className="lmp-quote">"{quote}"</p>
            <div className="lmp-proof">
              <div className="lmp-avs">{avatars.slice(0, 4).map((a, i) => <img key={i} src={a} alt="" />)}</div>
              <div className="lmp-stars" aria-label="5 stars">{[0, 1, 2, 3, 4].map((i) => <svg key={i} viewBox="0 0 24 24" width="14" height="14"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18.3 5.5 22l1.7-7.4L1.5 9.6 9 8.9z" /></svg>)}</div>
            </div>
            <div className="lmp-trust">{trust}</div>
          </div>
        </div>
        <div className="lmp-right">
          <div className="lmp-tabs" role="tablist">
            {(["monthly", "custom"] as LimePlan[]).map((p) => (
              <button key={p} type="button" role="tab" aria-selected={plan === p} className={"lmp-tab" + (plan === p ? " on" : "")} onClick={() => setPlan(p)}>
                {p === "monthly"
                  ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" /></svg>
                  : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>}
                {tabs[p]}
              </button>
            ))}
          </div>
          <div className="lmp-card" key={plan}>
            <h3 className="lmp-ct">{card.title}</h3>
            <p className="lmp-cd">{card.desc}</p>
            {plan === "monthly" ? (
              <div className="lmp-price"><span>{monthly.price}</span><em>{monthly.period}</em></div>
            ) : (
              <>
                <div className="lmp-field">
                  <div className="lmp-fh"><span className="lmp-fl">Your budget</span><span className="lmp-fv"><i>{budget.currency}</i>{amt.toLocaleString("en-US")}{amt >= budget.max ? "+" : ""}</span></div>
                  <input type="range" className="lmp-range" min={budget.min} max={budget.max} step={budget.step} value={amt} onChange={(e) => setBudget(+e.target.value)} style={{ background: `linear-gradient(to right, var(--lime) ${pct}%, var(--line) ${pct}%)` }} aria-label="Your budget" />
                  <div className="lmp-hint"><span>{budget.currency}{budget.min.toLocaleString("en-US")}</span><span className="lmp-tier">{tier}</span><span>{budget.currency}{budget.max.toLocaleString("en-US")}+</span></div>
                </div>
                <div className="lmp-field">
                  <div className="lmp-fh"><span className="lmp-fl">What are you building?</span></div>
                  <div className="lmp-chips">{chips.map((c) => <button key={c} type="button" aria-pressed={sel.includes(c)} className={"lmp-chip" + (sel.includes(c) ? " on" : "")} onClick={() => toggleChip(c)}>{c}</button>)}</div>
                  <textarea className="lmp-ta" value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="Tell us the scope, timeline, and any references. The clearer, the sharper our first response." aria-label="Project brief" />
                </div>
              </>
            )}
            <div className="lmp-act">
              <button type="button" className="lmp-btn" onClick={openModal}>{card.cta}<Arrow /></button>
              <span className="lmp-note">{plan === "monthly" && <i className="lmp-dot" />}{card.note}</span>
            </div>
            <div className="lmp-div" />
            <div className="lmp-ft">What's included</div>
            <ul className="lmp-feat">{card.features.map((f) => <li key={f}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>{f}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );

  const overlay = (
    <div className={"lmp-ov" + (open ? " on" : "")} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }} aria-hidden={!open}>
      <div className={"lmp-modal" + (done ? " done" : "")} role="dialog" aria-modal="true" aria-label={modal.title}>
        <button type="button" className="lmp-x" aria-label="Close" onClick={closeModal}><svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
        {!done ? (
          <form onSubmit={submit} noValidate>
            <div className="lmp-eye"><i className="lmp-dot" />{modal.eyebrow}</div>
            <h4 className="lmp-mt">{modal.title}</h4>
            <p className="lmp-md">{modal.desc}</p>
            <label className="lmp-ff"><span className="lmp-flb">Phone number</span>
              <input ref={phoneRef} className={"lmp-in" + (err.phone ? " err" : "")} type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => { setPhone(e.target.value); setErr((x) => ({ ...x, phone: undefined })); }} />
              {err.phone && <span className="lmp-et">{err.phone}</span>}</label>
            <label className="lmp-ff"><span className="lmp-flb">Email</span>
              <input className={"lmp-in" + (err.email ? " err" : "")} type="email" autoComplete="email" placeholder="you@studio.com" value={email} onChange={(e) => { setEmail(e.target.value); setErr((x) => ({ ...x, email: undefined })); }} />
              {err.email && <span className="lmp-et">{err.email}</span>}</label>
            <button type="submit" className="lmp-btn lmp-full">{modal.submit}<Arrow /></button>
            <p className="lmp-mf">{modal.footer}</p>
          </form>
        ) : (
          <div className="lmp-ok">
            <span className="lmp-tick"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
            <h4 className="lmp-mt">{modal.doneTitle}</h4>
            <p className="lmp-md">{modal.doneText}</p>
          </div>
        )}
      </div>
    </div>
  );

  const vars = { "--lime": accent } as CSSProperties;
  return (
    <div ref={rootRef} className={"lmp" + (backdrop ? " lmp-demo" : "") + (className ? " " + className : "")} style={{ ...vars, ...(backdrop ? { background: frameColor } : null), ...style }}>
      {backdrop
        ? <div className="lmp-screen" style={{ borderRadius: radius }}><div className="lmp-scroll">{page}</div>{overlay}</div>
        : <>{page}{overlay}</>}
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.lmp) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.lmp) :where(*), :where(.lmp) :where(*)::before, :where(.lmp) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.lmp) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.lmp) :where(button) { cursor: pointer; }
:where(.lmp) :where(img, svg) { display: block; max-width: none; }
:where(.lmp) :where(ul) { list-style: none; }

.lmp { --line: #e8e8e8; box-sizing: border-box; position: relative; width: 100%; color: #111; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
.lmp.lmp-demo { min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.lmp .lmp-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16 / 10; max-height: calc(100dvh - 160px); overflow: hidden; background: #fff; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); isolation: isolate; container-type: inline-size; }
@media (max-width: 640px) { .lmp.lmp-demo { padding: 16px; } .lmp .lmp-screen { width: 100%; aspect-ratio: 9 / 16; max-height: calc(100dvh - 32px); } }
.lmp .lmp-scroll { position: absolute; inset: 0; overflow-y: auto; scrollbar-width: none; overscroll-behavior: contain; }
.lmp .lmp-scroll::-webkit-scrollbar { display: none; }
.lmp .lmp-page { background: #fff; padding: 80px 40px; container-type: inline-size; }
.lmp.lmp-demo .lmp-page { padding: 80px 40px; }
.lmp .lmp-main { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 360px 1fr; gap: 100px; }
.lmp .lmp-left { display: flex; flex-direction: column; justify-content: space-between; gap: 48px; }
.lmp .lmp-tag { font-size: 11px; font-weight: 600; letter-spacing: 1.5px; color: #333; margin-bottom: 18px; }
.lmp .lmp-h { font-size: 52px; font-weight: 400; line-height: 1.1; letter-spacing: -2px; color: #000; display: flex; flex-direction: column; }
.lmp .lmp-quote { font-size: 14px; color: #555; line-height: 1.6; margin-bottom: 20px; }
.lmp .lmp-proof { display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }
.lmp .lmp-avs { display: flex; }
.lmp .lmp-avs img { width: 32px; height: 32px; border-radius: 50%; border: 2px solid #fff; margin-right: -12px; object-fit: cover; }
.lmp .lmp-avs img:last-child { margin-right: 0; }
.lmp .lmp-stars { display: flex; gap: 2px; margin-left: 12px; }
.lmp .lmp-stars svg { fill: var(--lime); stroke: #000; stroke-width: .6; }
.lmp .lmp-trust { font-size: 12px; color: #888; }

.lmp .lmp-tabs { display: flex; gap: 0; margin-bottom: -1px; }
.lmp .lmp-tab { display: flex; align-items: center; gap: 8px; padding: 10px 18px; font-size: 14px; font-weight: 500; color: #555; background: #fff; border: 1px solid var(--line); transition: background-color .2s, color .2s, border-color .2s; }
.lmp .lmp-tab + .lmp-tab { border-left: 0; }
.lmp .lmp-tab svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.lmp .lmp-tab.on { background: var(--lime); color: #000; border-color: var(--lime); }
@media (hover: hover) { .lmp .lmp-tab:not(.on):hover { color: #000; } }
.lmp .lmp-card { border: 1px solid var(--line); padding: 48px; background: #fff; animation: lmp-in .4s cubic-bezier(.2,.8,.2,1); }
@keyframes lmp-in { from { opacity: 0; transform: translateY(6px); } }
.lmp .lmp-ct { font-size: 26px; font-weight: 400; letter-spacing: -.5px; color: #000; margin-bottom: 14px; }
.lmp .lmp-cd { font-size: 13px; color: #666; line-height: 1.6; max-width: 420px; margin-bottom: 32px; }
.lmp .lmp-price { display: flex; align-items: baseline; margin-bottom: 28px; }
.lmp .lmp-price span { font-size: 56px; font-weight: 400; letter-spacing: -2px; color: #000; line-height: 1; }
.lmp .lmp-price em { font-style: normal; font-size: 24px; color: #000; }
.lmp .lmp-field { margin-bottom: 28px; }
.lmp .lmp-fh { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px; }
.lmp .lmp-fl { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: #333; }
.lmp .lmp-fv { font-size: 26px; letter-spacing: -.5px; font-variant-numeric: tabular-nums; }
.lmp .lmp-fv i { font-style: normal; color: #999; }
.lmp .lmp-range { width: 100%; height: 3px; outline: none; cursor: pointer; -webkit-appearance: none; }
.lmp .lmp-range::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; background: #000; cursor: grab; transition: transform .15s ease; }
.lmp .lmp-range:active::-webkit-slider-thumb { cursor: grabbing; transform: scale(1.15); }
.lmp .lmp-range::-moz-range-thumb { width: 18px; height: 18px; background: #000; border: 0; border-radius: 0; cursor: grab; }
.lmp .lmp-range:focus-visible { outline: 2px solid #000; outline-offset: 6px; }
@media (pointer: coarse) { .lmp .lmp-range::-webkit-slider-thumb { width: 26px; height: 26px; } }
.lmp .lmp-hint { display: flex; justify-content: space-between; gap: 10px; margin-top: 12px; font-size: 12px; color: #888; }
.lmp .lmp-tier { color: #111; text-align: center; }
.lmp .lmp-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.lmp .lmp-chip { padding: 6px 12px; font-size: 12px; font-weight: 500; color: #555; background: #fff; border: 1px solid var(--line); user-select: none; transition: all .2s ease; }
@media (hover: hover) { .lmp .lmp-chip:hover { border-color: #999; color: #000; } }
.lmp .lmp-chip.on { background: #000; color: #fff; border-color: #000; }
.lmp .lmp-ta { display: block; width: 100%; min-height: 96px; resize: vertical; background: #fff; border: 1px solid var(--line); padding: 14px 16px; font-size: 13px; line-height: 1.55; color: #111; outline: none; transition: border-color .2s, background .2s; }
.lmp .lmp-ta:hover { border-color: #ccc; }
.lmp .lmp-ta:focus { border-color: #000; background: #fafafa; }
.lmp .lmp-act { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
.lmp .lmp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 14px 24px; background: var(--lime); color: #000; font-size: 14px; font-weight: 500; transition: background-color .2s ease, transform .12s ease; }
.lmp .lmp-btn svg { transition: transform .25s ease; }
@media (hover: hover) { .lmp .lmp-btn:hover { background: color-mix(in srgb, var(--lime) 88%, #000); } .lmp .lmp-btn:hover svg { transform: translate(2px, -2px); } }
.lmp .lmp-btn:active { transform: scale(.98); }
.lmp .lmp-btn:focus-visible { outline: 2px solid #000; outline-offset: 3px; }
.lmp .lmp-note { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: #555; }
.lmp .lmp-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--lime); box-shadow: 0 0 0 3px color-mix(in srgb, var(--lime) 25%, transparent); animation: lmp-pulse 1.8s ease-in-out infinite; }
@keyframes lmp-pulse { 50% { opacity: .5; } }
.lmp .lmp-div { height: 1px; background: var(--line); margin: 36px 0; }
.lmp .lmp-ft { font-size: 14px; color: #777; margin-bottom: 18px; }
.lmp .lmp-feat { display: grid; grid-template-columns: 1fr 1fr; column-gap: 32px; row-gap: 18px; }
.lmp .lmp-feat li { display: flex; gap: 10px; font-size: 13px; line-height: 1.5; }
.lmp .lmp-feat svg { width: 16px; height: 16px; flex: none; margin-top: 1px; fill: none; stroke: #000; stroke-width: 1.6; }

.lmp .lmp-ov { position: fixed; inset: 0; z-index: 1000; display: flex; justify-content: center; align-items: center; background: rgba(15,15,15,.35); backdrop-filter: blur(6px) saturate(1.05); -webkit-backdrop-filter: blur(6px) saturate(1.05); opacity: 0; pointer-events: none; transition: opacity .45s cubic-bezier(.22,1,.36,1); }
.lmp.lmp-demo .lmp-ov { position: absolute; }
.lmp .lmp-ov.on { opacity: 1; pointer-events: auto; }
.lmp .lmp-modal { position: relative; width: 92%; max-width: 420px; max-height: calc(100% - 32px); overflow: auto; scrollbar-width: none; background: #fff; border: 1px solid var(--line); padding: 36px; opacity: 0; transform: translateY(-60px) rotate(-4deg) scale(.94); transition: transform .7s cubic-bezier(.22,1,.36,1), opacity .55s cubic-bezier(.22,1,.36,1); }
.lmp .lmp-ov.on .lmp-modal { opacity: 1; transform: none; animation: lmp-drift 6s ease-in-out .8s infinite alternate; }
@keyframes lmp-drift { from { transform: translateY(0) rotate(0deg); } to { transform: translateY(-6px) rotate(.4deg); } }
.lmp .lmp-x { position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; display: grid; place-items: center; color: #666; transition: color .2s, background-color .2s; }
.lmp .lmp-x path { fill: none; stroke: currentColor; stroke-width: 1.6; }
@media (hover: hover) { .lmp .lmp-x:hover { color: #000; background: #f5f5f5; } }
.lmp .lmp-eye { display: flex; align-items: center; gap: 10px; font-size: 11px; font-weight: 600; letter-spacing: 1.5px; color: #333; margin-bottom: 16px; }
.lmp .lmp-mt { font-size: 30px; font-weight: 400; letter-spacing: -1px; color: #000; margin-bottom: 10px; }
.lmp .lmp-md { font-size: 13px; color: #666; line-height: 1.55; margin-bottom: 26px; }
.lmp .lmp-ff { display: block; margin-bottom: 16px; }
.lmp .lmp-flb { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #555; margin-bottom: 8px; }
.lmp .lmp-in { display: block; width: 100%; border: 1px solid var(--line); padding: 13px 14px; font-size: 14px; outline: none; transition: border-color .2s, background .2s; }
.lmp .lmp-in:hover { border-color: #ccc; }
.lmp .lmp-in:focus { border-color: #000; background: #fafafa; }
.lmp .lmp-in.err { border-color: #e04040; background: #fef8f8; }
.lmp .lmp-et { display: block; margin-top: 6px; font-size: 11px; color: #e04040; }
.lmp .lmp-full { width: 100%; margin-top: 8px; }
.lmp .lmp-mf { margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 11px; color: #888; line-height: 1.5; }
.lmp .lmp-ok { text-align: center; padding: 18px 0 6px; }
.lmp .lmp-ok .lmp-md { margin-bottom: 0; }
.lmp .lmp-tick { width: 48px; height: 48px; margin: 0 auto 18px; display: grid; place-items: center; border-radius: 50%; background: var(--lime); animation: lmp-pop .5s cubic-bezier(.34,1.56,.64,1); }
.lmp .lmp-tick path { fill: none; stroke: #000; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
@keyframes lmp-pop { from { transform: scale(.4); } }
.lmp .lmp-ok .lmp-mt { font-size: 24px; letter-spacing: -.5px; }

@container (max-width: 760px) {
  .lmp .lmp-main { grid-template-columns: 1fr; gap: 48px; }
  .lmp .lmp-h { font-size: 38px; letter-spacing: -1.5px; }
  .lmp .lmp-feat { grid-template-columns: 1fr; }
  .lmp .lmp-card { padding: 30px 22px; }
  .lmp .lmp-price span { font-size: 44px; }
}
@container (max-width: 500px) {
  .lmp .lmp-page, .lmp.lmp-demo .lmp-page { padding: 32px 18px; }
  .lmp .lmp-h { font-size: 32px; }
  .lmp .lmp-ct { font-size: 22px; }
  .lmp .lmp-price span { font-size: 38px; letter-spacing: -1.5px; }
  .lmp .lmp-modal { padding: 28px 22px; }
  .lmp .lmp-mt { font-size: 24px; }
  .lmp .lmp-hint { font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) { .lmp .lmp-ov.on .lmp-modal, .lmp .lmp-card, .lmp .lmp-dot { animation: none; } }
`;
```
