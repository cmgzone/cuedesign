# Prompt: "FAQGuide", an FAQ card: heading and a blue contact button on the left, numbered questions on the right

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `FAQGuide.tsx`, **exactly** as specified below. The complete file is in the last section: **use it as is**. Don't round, restyle or "improve" anything; only pass your own props.

> **What the user gets:** an FAQ section as one white card. Left: a small dot + "FAQ" label and the heading at the top; "Still have a question?", a line of text and a **blue button** at the bottom. Right: numbered questions in soft grey rows; + folds into − and the answer opens smoothly.
> - With `backdrop` (default) it also draws a grey demo page around the card, and `autoplay` opens the questions one by one. **Both are only the demo.**
> - In your app: `<FAQGuide backdrop={false} autoplay={false} items={[...]} onAsk={…} />`. The questions, answers and copy in the file are samples: pass your own.

## Behaviour
- **Questions**: one open at a time (`allowMultiple` for several). The answer opens with a grid-row height animation (0.45 s, `cubic-bezier(.16,1,.3,1)`), its text fades and slides 4px in; the + folds into − (its vertical bar scales to 0). Numbers 01, 02… come from the order, so they never repeat.
- **Blue button**: opens a short form in place of the help text (question + email, checked, then `onAsk`; "Sent" with "Done" to go back). Pass `contactHref` or `onContact` to send people elsewhere instead.
- **Keyboard**: ↑ ↓ move between questions, Enter / Space opens one. A link to `#faq-<id>` opens that question and scrolls to it.
- **Optional, off by default**: `search` (matches highlighted), `categories` (filter chips), `answerTools` ("Was this helpful?" + "Copy link").
- **Phones**: one column: heading, questions, then the help block.

## Exact measurements
| part | value |
|---|---|
| demo page | `#ebecef`, card centred, padding 64 24 |
| card | max 1040 wide, white, radius 28, padding 56 48 56 56, columns 5fr / 7fr, gap 48 |
| label | 6px dot `#2f54ff` with a 3px soft ring, Inter 600 12px `#15142b` |
| heading | Inter 400, clamp(32px, 3.4vw, 44px), line-height 1.12, tracking −0.03em, `#15142b`, 16 below the label |
| help | title Inter 600 18px; text 400 14px/1.55 `#5d5c70`; button 20 below |
| blue button | height 44, padding 0 20, radius 12, Inter 500 15px white, `linear-gradient(180deg, #5b78ff, #2f54ff)`, inner light rim on top + fine inner edge, no drop shadow; hover brightens, press scales to .97 |
| question rows | `#f7f7f9`, radius 14, 8 apart, padding 18 22, min-height 64; number Inter 400 15px `#8b8a9b` in a 36px column; question Inter 500 16px `#15142b`; ± icon 16px |
| answer | Inter 400 14px/1.6 `#5d5c70`, indented 68 to line up with the question, 20 bottom padding |

## Props
`items` · `allowMultiple` · `defaultOpen` · `contactHref` · `onContact` · `onAsk` · `onOpen` · `search` · `categories` · `answerTools` · `onFeedback` · `labels` · `colors` (page, card, ink, text, mute, row, rowOpen, line, accent, accentTop, accentText, dot, mark) · `fontFamily` · `loadFont` · `autoplay` · `backdrop` · `className` · `style`

## The complete file (`FAQGuide.tsx`)
```tsx
"use client";
/**
 * FAQGuide: an FAQ card. Left: a small label, the heading, and at the bottom "Still have a question?" with a blue
 *  button. Right: numbered questions in soft rows; + turns to − and the answer opens with a smooth height animation.
 *  React 18/19, no dependencies, Inter 400/500/600.
 *  - The blue button opens a short form right there in the card (question + email → onAsk), or calls onContact /
 *    goes to contactHref if you pass one.
 *  - Keyboard: ↑ ↓ move between questions, Enter / Space opens one. A link to #faq-<id> opens that question.
 *  - Optional (off by default, so the card stays as clean as the design): search with highlighted matches,
 *    category filters, "Was this helpful?" + "Copy link" under each answer.
 * What you get: the FAQ card. backdrop={true} (default) puts it on a grey demo page, and autoplay opens the questions
 *  one by one; both are only the demo. In your app: <FAQGuide backdrop={false} autoplay={false} items={…} onAsk={…} />.
 *  All questions, answers and copy are sample data.
 * Kit-ready: the CSS lives in this file (scoped under .fqg) and starts with a small kit-shield block.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from "react";

// ---------------------------------------------------------------- types
export type FAQItem = { id: string; question: string; answer: string; category?: string };   // answer: blank line = new paragraph
export type FAQCategory = { id: string; label: string };
export type FAQGuideLabels = {
  eyebrow: string; title: string; helpTitle: string; helpText: string; contact: string;
  search: string; all: string; helpful: string; yes: string; no: string; thanks: string; copyLink: string; copied: string;
  emptyTitle: string; emptyText: string;
  formQuestion: string; formEmail: string; formSend: string; formCancel: string; formSent: string; formError: string; formDone: string;
};
export type FAQGuideColors = {
  page: string; card: string; ink: string; text: string; mute: string; row: string; rowOpen: string; line: string;
  accent: string; accentTop: string; accentText: string; dot: string; mark: string;
};
export type FAQGuideProps = {
  items?: FAQItem[];
  allowMultiple?: boolean;            // several answers open at once (false: one at a time, like the design)
  defaultOpen?: string[];             // ids open on load
  contactHref?: string;               // the blue button goes here instead of opening the form
  onContact?: () => void;             // …or runs this
  onAsk?: (q: { question: string; email: string }) => void | Promise<void>;
  onOpen?: (id: string, open: boolean) => void;
  search?: boolean;                   // a search field above the questions (false)
  categories?: FAQCategory[] | null;  // filter chips; items need `category` (null = none)
  answerTools?: boolean;              // "Was this helpful?" + "Copy link" under each answer (false)
  onFeedback?: (id: string, helpful: boolean) => void;
  labels?: Partial<FAQGuideLabels>;
  colors?: Partial<FAQGuideColors>;
  fontFamily?: string;
  loadFont?: boolean;                 // load Inter from Google Fonts (true)
  autoplay?: boolean;                 // demo: opens the questions one by one; stops on the first real input (true)
  backdrop?: boolean;                 // the grey demo page round the card (true); false = only the card
  className?: string;
  style?: CSSProperties;
};

const DEFAULT_ITEMS: FAQItem[] = [
  { id: "free-tier", question: "Can I start without paying?", answer: "Yes. The starter tier is free for as long as you like, with three projects and every core feature. Upgrade only when you need more room." },
  { id: "teammates", question: "How do I bring my team in?", answer: "Send invites from Settings, then People. Everyone gets their own login and a role you choose, and edits show up for the whole team as they happen." },
  { id: "connect", question: "Will it work with the tools we already use?", answer: "It connects to the usual suspects: Slack, Notion, GitHub, Google Drive and Figma, plus an open API and webhooks for anything else." },
  { id: "plans", question: "Can I change plans later?", answer: "Any time. Moving up starts straight away and you pay only the difference; moving down takes effect when the current period ends." },
  { id: "security", question: "How is my data kept safe?", answer: "Everything is encrypted in transit and at rest, backed up daily, and you can export or delete your data whenever you want." },
];
const L0: FAQGuideLabels = {
  eyebrow: "FAQ", title: "Questions people often ask",
  helpTitle: "Still have a question?", helpText: "Write to us and a real person will get back to you, usually within a day.", contact: "Contact us",
  search: "Search questions", all: "All", helpful: "Was this helpful?", yes: "Yes", no: "No", thanks: "Thanks for telling us.", copyLink: "Copy link", copied: "Link copied",
  emptyTitle: "No answer yet", emptyText: "Nothing matches that. Ask us below and we’ll add it.",
  formQuestion: "Your question", formEmail: "Email for the reply", formSend: "Send", formCancel: "Cancel",
  formSent: "Sent. We’ll reply by email, usually within a day.", formError: "Add your question and a valid email.", formDone: "Done",
};
const C0: FAQGuideColors = {
  page: "#ebecef", card: "#ffffff", ink: "#15142b", text: "#5d5c70", mute: "#8b8a9b", row: "#f7f7f9", rowOpen: "#f7f7f9", line: "rgba(21,20,43,.08)",
  accent: "#2f54ff", accentTop: "#5b78ff", accentText: "#ffffff", dot: "#2f54ff", mark: "#e2e8ff",
};

// ---------------------------------------------------------------- helpers
function highlight(text: string, q: string): ReactNode {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{highlight(text.slice(i + q.length), q)}</>;
}
// + that turns into −: the vertical bar folds flat
const PlusMinus = () => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path className="fqg-v" d="M8 2.5v11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
const SearchIco = () => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M10.6 10.6l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
const LinkIco = () => <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.6 9.4l2.8-2.8M7.2 4.6l1.1-1.1a2.6 2.6 0 0 1 3.7 3.7l-1.1 1.1M8.8 11.4l-1.1 1.1a2.6 2.6 0 0 1-3.7-3.7l1.1-1.1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
const Thumb = ({ down }: { down?: boolean }) => <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" style={down ? { transform: "rotate(180deg)" } : undefined}><path d="M5 14V7.2M5 7.2l2.6-5a1.4 1.4 0 0 1 2.6.8L9.6 6h3.1a1.4 1.4 0 0 1 1.4 1.6l-.8 5a1.4 1.4 0 0 1-1.4 1.2H5zM2 7.2h3V14H2z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>;

// ---------------------------------------------------------------- component
export default function FAQGuide({
  items = DEFAULT_ITEMS, allowMultiple = false, defaultOpen = ["teammates"], contactHref, onContact, onAsk, onOpen,
  search = false, categories = null, answerTools = false, onFeedback,
  labels, colors, fontFamily = "Inter, ui-sans-serif, system-ui, sans-serif", loadFont = true,
  autoplay = true, backdrop = true, className, style,
}: FAQGuideProps) {
  const L = { ...L0, ...labels }, C = { ...C0, ...colors };
  const [open, setOpen] = useState<Set<string>>(() => new Set(defaultOpen));
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState("");
  const [asking, setAsking] = useState(false);
  const [form, setForm] = useState({ question: "", email: "" });
  const [formState, setFormState] = useState<"idle" | "error" | "sending" | "sent">("idle");
  const [demo, setDemo] = useState(autoplay);
  const listRef = useRef<HTMLDivElement>(null);
  const askRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!loadFont || typeof document === "undefined" || document.getElementById("fqg-inter")) return;
    const l = document.createElement("link"); l.id = "fqg-inter"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"; document.head.appendChild(l);
  }, [loadFont]);

  const toggle = useCallback((id: string, force?: boolean) => {
    setOpen((prev) => {
      const isOpen = prev.has(id), next = force ?? !isOpen;
      if (next === isOpen) return prev;
      const s = allowMultiple ? new Set(prev) : new Set<string>();
      if (next) s.add(id); else s.delete(id);
      onOpen?.(id, next);
      return s;
    });
  }, [allowMultiple, onOpen]);

  // a link to #faq-<id> opens that question and scrolls to it
  useEffect(() => {
    if (typeof window === "undefined") return;
    const go = () => {
      const m = window.location.hash.match(/^#faq-(.+)$/); if (!m) return;
      const id = decodeURIComponent(m[1]); if (!items.some((x) => x.id === id)) return;
      setDemo(false); setCat("all"); setQuery(""); toggle(id, true);
      requestAnimationFrame(() => document.getElementById("faq-" + id)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    };
    go(); window.addEventListener("hashchange", go); return () => window.removeEventListener("hashchange", go);
  }, [items, toggle]);

  // demo: open the questions one by one — until the first real input
  useEffect(() => {
    if (!demo || !items.length) return;
    let i = items.findIndex((x) => defaultOpen.includes(x.id)), alive = true;
    const t = setInterval(() => { if (!alive) return; i = (i + 1) % items.length; toggle(items[i].id, true); }, 2400);
    return () => { alive = false; clearInterval(t); };
  }, [demo]); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = () => { if (demo) setDemo(false); };

  const q = search ? query.trim() : "";
  const shown = useMemo(() => items.filter((it) => (cat === "all" || it.category === cat) && (!q || (it.question + " " + it.answer).toLowerCase().includes(q.toLowerCase()))), [items, cat, q]);
  const number = (id: string) => String(items.findIndex((x) => x.id === id) + 1).padStart(2, "0");   // stable, never repeated

  const onRowKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const btns = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>(".fqg-q") ?? []);
    const i = btns.indexOf(e.currentTarget); if (i < 0) return;
    e.preventDefault(); btns[(i + (e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length]?.focus();
  };
  const copyLink = async (id: string) => {
    const url = `${location.origin}${location.pathname}${location.search}#faq-${encodeURIComponent(id)}`;
    try { await navigator.clipboard.writeText(url); } catch { /* the label still confirms */ }
    setCopied(id); setTimeout(() => setCopied((c) => (c === id ? "" : c)), 1600);
  };
  const contact = () => {
    stop();
    if (onContact) { onContact(); return; }
    setAsking(true); setFormState("idle");
    if (q && !form.question) setForm((f) => ({ ...f, question: q }));
    requestAnimationFrame(() => askRef.current?.focus());
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.question.trim().length < 4 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) { setFormState("error"); return; }
    setFormState("sending");
    try { await onAsk?.({ question: form.question.trim(), email: form.email.trim() }); setFormState("sent"); setForm({ question: "", email: "" }); }
    catch { setFormState("error"); }
  };

  const vars = {
    "--fqg-page": C.page, "--fqg-card": C.card, "--fqg-ink": C.ink, "--fqg-text": C.text, "--fqg-mute": C.mute, "--fqg-row": C.row, "--fqg-row-open": C.rowOpen,
    "--fqg-line": C.line, "--fqg-accent": C.accent, "--fqg-accent-top": C.accentTop, "--fqg-accent-text": C.accentText, "--fqg-dot": C.dot, "--fqg-mark": C.mark, "--fqg-font": fontFamily,
  } as CSSProperties;

  const card = (
    <section className="fqg-card" onPointerDown={stop} onKeyDown={stop}>
      <div className="fqg-side">
        <div className="fqg-head">
          <p className="fqg-eyebrow"><span className="fqg-dot" aria-hidden="true" />{L.eyebrow}</p>
          <h2 className="fqg-title">{L.title}</h2>
        </div>

        <div className="fqg-help">
          {!asking ? (
            <>
              <p className="fqg-help-title">{L.helpTitle}</p>
              <p className="fqg-help-text">{L.helpText}</p>
              {contactHref
                ? <a className="fqg-cta" href={contactHref} onClick={() => onContact?.()}>{L.contact}</a>
                : <button type="button" className="fqg-cta" onClick={contact}>{L.contact}</button>}
            </>
          ) : formState === "sent" ? (
            <div className="fqg-sent" role="status">
              <p>{L.formSent}</p>
              <button type="button" className="fqg-ghost" onClick={() => { setAsking(false); setFormState("idle"); }}>{L.formDone}</button>
            </div>
          ) : (
            <form className="fqg-form" onSubmit={submit} noValidate>
              <label><span>{L.formQuestion}</span><textarea ref={askRef} rows={3} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></label>
              <label><span>{L.formEmail}</span><input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
              {formState === "error" ? <p className="fqg-err" role="alert">{L.formError}</p> : null}
              <div className="fqg-form-actions">
                <button type="submit" className="fqg-cta" disabled={formState === "sending"}>{formState === "sending" ? L.formSend + "…" : L.formSend}</button>
                <button type="button" className="fqg-ghost" onClick={() => { setAsking(false); setFormState("idle"); }}>{L.formCancel}</button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="fqg-main">
        {search || (categories && categories.length) ? (
          <div className="fqg-tools">
            {search ? (
              <label className="fqg-search"><SearchIco /><span className="fqg-vh">{L.search}</span>
                <input type="search" placeholder={L.search + "…"} value={query} onChange={(e) => { stop(); setQuery(e.target.value); }} />
              </label>
            ) : null}
            {categories && categories.length ? (
              <div className="fqg-filters" role="group" aria-label="Topics">
                {[{ id: "all", label: L.all }, ...categories].map((c) => (
                  <button key={c.id} type="button" aria-pressed={cat === c.id} className={"fqg-filter" + (cat === c.id ? " is-on" : "")} onClick={() => { stop(); setCat(c.id); }}>{c.label}</button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="fqg-list" ref={listRef}>
          {shown.map((it) => {
            const isOpen = open.has(it.id);
            return (
              <div key={it.id} id={"faq-" + it.id} className={"fqg-item" + (isOpen ? " is-open" : "")}>
                <h3 className="fqg-h">
                  <button type="button" className="fqg-q" aria-expanded={isOpen} aria-controls={"faq-a-" + it.id} onClick={() => { stop(); toggle(it.id); }} onKeyDown={onRowKey}>
                    <span className="fqg-n">{number(it.id)}</span>
                    <span className="fqg-qt">{highlight(it.question, q)}</span>
                    <span className="fqg-pm"><PlusMinus /></span>
                  </button>
                </h3>
                <div className="fqg-a" id={"faq-a-" + it.id} role="region" aria-hidden={!isOpen}>
                  <div className="fqg-a-in">
                    {it.answer.split(/\n\s*\n/).map((para, k) => <p key={k}>{highlight(para, q)}</p>)}
                    {answerTools ? (
                      <div className="fqg-foot">
                        {it.id in voted
                          ? <span className="fqg-thanks" role="status">{L.thanks}</span>
                          : <span className="fqg-vote">{L.helpful}
                              <button type="button" tabIndex={isOpen ? 0 : -1} aria-label={L.yes} onClick={() => { setVoted({ ...voted, [it.id]: true }); onFeedback?.(it.id, true); }}><Thumb /></button>
                              <button type="button" tabIndex={isOpen ? 0 : -1} aria-label={L.no} onClick={() => { setVoted({ ...voted, [it.id]: false }); onFeedback?.(it.id, false); }}><Thumb down /></button>
                            </span>}
                        <button type="button" className="fqg-copy" tabIndex={isOpen ? 0 : -1} onClick={() => copyLink(it.id)}><LinkIco />{copied === it.id ? L.copied : L.copyLink}</button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
          {!shown.length ? (
            <div className="fqg-empty"><p className="fqg-empty-title">{L.emptyTitle}</p><p className="fqg-empty-text">{L.emptyText}</p></div>
          ) : null}
        </div>
      </div>
    </section>
  );

  return (
    <div className={"fqg" + (backdrop ? " fqg-backdrop" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }}>
      <style>{CSS}</style>
      {card}
    </div>
  );
}

// ---------------------------------------------------------------- styles
const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.fqg) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.fqg) :where(*), :where(.fqg) :where(*)::before, :where(.fqg) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.fqg) :where(h1, h2, h3) { font-size: revert; font-weight: revert; }
:where(.fqg) :where(a) { color: revert; text-decoration: revert; }
:where(.fqg) :where(svg) { display: revert; vertical-align: revert; }
:where(.fqg) :where(button, input, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; appearance: revert; }

.fqg { box-sizing: border-box; font-family: var(--fqg-font); color: var(--fqg-ink); -webkit-font-smoothing: antialiased; }
.fqg *, .fqg *::before, .fqg *::after { box-sizing: border-box; }
:where(.fqg) p, :where(.fqg) h2, :where(.fqg) h3 { margin: 0; }
:where(.fqg) button { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.fqg.fqg-backdrop { min-height: 100vh; display: grid; place-items: center; padding: 64px 24px; background: var(--fqg-page); }
.fqg mark { background: var(--fqg-mark); color: inherit; border-radius: 3px; padding: 0 1px; }
.fqg-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* the card: white, 28 corners, left text column and the questions on the right */
.fqg-card { width: min(1040px, 100%); display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 48px; padding: 56px 48px 56px 56px; border-radius: 28px; background: var(--fqg-card); }
.fqg-side, .fqg-main, .fqg-head, .fqg-help { min-width: 0; }
.fqg-side { display: flex; flex-direction: column; justify-content: space-between; gap: 40px; padding-top: 4px; }
.fqg-eyebrow { display: inline-flex; align-items: center; gap: 8px; font: 600 12px/1 var(--fqg-font); color: var(--fqg-ink); }
.fqg-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fqg-dot); box-shadow: 0 0 0 3px color-mix(in srgb, var(--fqg-dot) 16%, transparent); }
.fqg-title { margin-top: 16px; font: 400 clamp(32px, 3.4vw, 44px)/1.12 var(--fqg-font); letter-spacing: -0.03em; color: var(--fqg-ink); max-width: 11em; text-wrap: balance; }

.fqg-help-title { font: 600 18px/1.3 var(--fqg-font); color: var(--fqg-ink); letter-spacing: -0.01em; }
.fqg-help-text { margin-top: 8px; font: 400 14px/1.55 var(--fqg-font); color: var(--fqg-text); max-width: 24em; }
/* the blue button: a top-lit blue fill with a fine inner edge and a light rim on top, no drop shadow */
.fqg-cta { margin-top: 20px; display: inline-flex; align-items: center; justify-content: center; height: 44px; padding: 0 20px; border-radius: 12px; text-decoration: none;
  font: 500 15px/1 var(--fqg-font); color: var(--fqg-accent-text); background: linear-gradient(180deg, var(--fqg-accent-top) 0%, var(--fqg-accent) 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.32), inset 0 0 0 1px rgba(10,20,90,.18), inset 0 -2px 0 rgba(10,20,90,.12);
  transition: filter .2s cubic-bezier(.16,1,.3,1), transform .12s cubic-bezier(.16,1,.3,1); }
@media (hover: hover) { .fqg-cta:hover { filter: brightness(1.06) saturate(1.05); } }
.fqg-cta:active { transform: scale(.97); filter: brightness(.96); }
.fqg-cta:focus-visible, .fqg-ghost:focus-visible { outline: 2px solid var(--fqg-accent); outline-offset: 3px; }
.fqg-cta:disabled { opacity: .7; cursor: default; }
.fqg-ghost { height: 44px; padding: 0 16px !important; border-radius: 12px; font: 500 15px/1 var(--fqg-font); color: var(--fqg-text); transition: background-color .15s; }
@media (hover: hover) { .fqg-ghost:hover { background: var(--fqg-row); color: var(--fqg-ink); } }
.fqg-form { display: grid; gap: 12px; animation: fqg-in .35s cubic-bezier(.16,1,.3,1); }
.fqg-form label { display: grid; gap: 6px; font: 500 13px/1 var(--fqg-font); color: var(--fqg-mute); }
.fqg-form textarea, .fqg-form input { width: 100%; padding: 11px 12px; border: 0; border-radius: 12px; background: var(--fqg-row); font: 400 15px/1.45 var(--fqg-font); color: var(--fqg-ink); resize: vertical; outline: none; box-shadow: inset 0 0 0 1px transparent; transition: box-shadow .15s; }
.fqg-form textarea:focus, .fqg-form input:focus { box-shadow: inset 0 0 0 1.5px var(--fqg-accent); }
.fqg-form-actions { display: flex; align-items: center; gap: 8px; }
.fqg-form-actions .fqg-cta { margin-top: 0; }
.fqg-err { font: 400 13px/1.4 var(--fqg-font); color: #c0262d; }
.fqg-sent { animation: fqg-in .35s cubic-bezier(.16,1,.3,1); }
.fqg-sent p { font: 400 15px/1.5 var(--fqg-font); color: var(--fqg-text); }
.fqg-sent .fqg-ghost { margin-top: 12px; margin-left: -16px; }
@keyframes fqg-in { from { opacity: 0; transform: translateY(-4px); } }

/* optional tools */
.fqg-tools { display: grid; gap: 12px; margin-bottom: 12px; min-width: 0; }
.fqg-search { display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 16px; border-radius: 12px; background: var(--fqg-row); color: var(--fqg-mute); box-shadow: inset 0 0 0 1px transparent; transition: box-shadow .15s; }
.fqg-search:focus-within { box-shadow: inset 0 0 0 1.5px var(--fqg-accent); }
.fqg-search input { flex: 1; min-width: 0; height: 100%; border: 0; background: none; outline: none; font: 400 15px/1 var(--fqg-font); color: var(--fqg-ink); }
.fqg-filters { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; min-width: 0; }
.fqg-filters::-webkit-scrollbar { display: none; }
.fqg-filter { flex: none; height: 34px; padding: 0 12px !important; border-radius: 999px; font: 500 14px/1 var(--fqg-font); color: var(--fqg-mute); transition: background-color .2s, color .2s; }
.fqg-filter.is-on { background: var(--fqg-ink); color: #fff; }

/* the questions: soft rows 8 apart; + folds into − as the answer opens */
.fqg-list { display: grid; gap: 8px; }
.fqg-item { border-radius: 14px; background: var(--fqg-row); transition: background-color .3s cubic-bezier(.16,1,.3,1); }
.fqg-item.is-open { background: var(--fqg-row-open); }
.fqg-h { margin: 0; font: inherit; }
.fqg-q { width: 100%; display: grid; grid-template-columns: 36px 1fr 20px; align-items: center; gap: 10px; min-height: 64px; padding: 18px 22px !important; text-align: left; border-radius: 14px; }
.fqg-q:focus-visible { outline: 2px solid var(--fqg-accent); outline-offset: -2px; }
.fqg-n { font: 400 15px/1 var(--fqg-font); color: var(--fqg-mute); font-variant-numeric: tabular-nums; }
.fqg-qt { font: 500 16px/1.4 var(--fqg-font); color: var(--fqg-ink); letter-spacing: -0.01em; }
.fqg-pm { display: inline-grid; place-items: center; color: var(--fqg-ink); }
.fqg-pm .fqg-v { transform-origin: 8px 8px; transition: transform .4s cubic-bezier(.16,1,.3,1); }
.fqg-item.is-open .fqg-pm .fqg-v { transform: scaleY(0); }
@media (hover: hover) { .fqg-item:not(.is-open):hover { background: color-mix(in srgb, var(--fqg-row) 70%, var(--fqg-line)); } }
/* smooth height: a grid row from 0fr to 1fr, no measuring */
.fqg-a { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .45s cubic-bezier(.16,1,.3,1); }
.fqg-item.is-open .fqg-a { grid-template-rows: 1fr; }
.fqg-a-in { overflow: hidden; padding: 0 56px 0 68px; opacity: 0; transform: translateY(-4px); transition: opacity .25s, transform .4s cubic-bezier(.16,1,.3,1), padding .45s cubic-bezier(.16,1,.3,1); }
.fqg-item.is-open .fqg-a-in { opacity: 1; transform: none; padding-bottom: 20px; transition-delay: .05s; }
.fqg-a-in p { margin-top: -6px; font: 400 14px/1.6 var(--fqg-font); color: var(--fqg-text); max-width: 60ch; text-wrap: pretty; }
.fqg-a-in p + p { margin-top: 10px; }
.fqg-foot { margin-top: 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font: 500 13px/1 var(--fqg-font); color: var(--fqg-mute); }
.fqg-vote { display: inline-flex; align-items: center; gap: 6px; }
.fqg-vote button, .fqg-copy { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px !important; border-radius: 999px; color: var(--fqg-mute); transition: background-color .15s, color .15s; }
.fqg-vote button { width: 30px; padding: 0 !important; justify-content: center; }
@media (hover: hover) { .fqg-vote button:hover, .fqg-copy:hover { background: color-mix(in srgb, var(--fqg-ink) 7%, transparent); color: var(--fqg-ink); } }
.fqg-thanks { color: var(--fqg-ink); }
.fqg-empty { padding: 40px 16px; text-align: center; }
.fqg-empty-title { font: 500 16px/1.3 var(--fqg-font); }
.fqg-empty-text { margin-top: 6px !important; font: 400 14px/1.5 var(--fqg-font); color: var(--fqg-text); }

@media (max-width: 860px) {
  .fqg-card { grid-template-columns: minmax(0, 1fr); gap: 32px; padding: 32px 20px; border-radius: 24px; }
  .fqg-side { display: contents; }
  .fqg-head { order: 1; } .fqg-main { order: 2; } .fqg-help { order: 3; padding-top: 8px; }
  .fqg-q { padding: 16px 16px !important; grid-template-columns: 30px 1fr 18px; }
  .fqg-a-in { padding: 0 16px 0 56px; }
}
@media (max-width: 860px) { .fqg.fqg-backdrop { padding: 32px 12px; } }
@media (max-width: 420px) { .fqg-a-in { padding-left: 16px; } .fqg-n { font-size: 13px; } }
@media (prefers-reduced-motion: reduce) { .fqg-a, .fqg-a-in, .fqg-pm .fqg-v, .fqg-item { transition: none; } }
`;

```
