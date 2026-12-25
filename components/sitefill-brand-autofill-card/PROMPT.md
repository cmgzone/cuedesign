Build this component exactly: SiteFill, a "fill it from my website" form card.

WHAT IT IS
A white form card where the user types their website and presses "Fill it for me". Every field turns into a soft grey shimmer while the site is read. Then the brand lands: the logo sharpens out of big pixel blocks, the name and handle fade in, and the fields fill one by one: each value types itself in left to right, the next few letters showing first as light pixel blocks (░▒) that resolve into the real letters, and a small "from site" appears next to its label. Fields that weren't found stay empty with the placeholder "Not found, add it yourself". Every field stays editable, and clicking a brand colour removes it.

WHAT THE USER GETS
Only the white card is the component. The grey page around it is just the demo backdrop: pass backdrop={false} to get the card alone (full width up to 600px, in your own layout).

LOOK (keep it exactly)
- Inter: 500 for the title and buttons, 400 for everything else. No shadows, no icons except the close ✕.
- Card: white, 1px #e6e6e6 border, 28px radius, max-width 600px.
- Header: "Add your brand" (22px) + ✕ button; subline "Paste your website and we'll fill in the rest." in grey.
- Website field: a #f2f2f2 pill with the input and a black "Fill it for me" pill button inside it.
- Status line under it: "Reading lumenstudio.co…" then "Filled 7 of 8 from lumenstudio.co · Clear" (Clear is an underlined link).
- Brand row: 52px round logo + name (18px) and @handle (grey). Grey placeholders "Your brand" / "@handle" when empty.
- Fields in a 2-column grid (1 column under 560px): small grey label on top, a white box with 1px border and 12px radius. Brand name, Category, Tagline (full row), About (textarea, full row), Email, X, Brand colours (round swatches; three dashed empty circles when empty), LinkedIn.
- Footer: a thin line, then "Cancel" (grey pill, left) and "Continue" (black pill, right).

BEHAVIOUR
- Empty URL + Fill = focus the URL field.
- Fill: all fields + logo + name shimmer for readDuration (1300ms) → logo pixel-sharpens (block sizes 3,5,8,13,21,34,full, 85ms apart), name/handle pixel-decode in → each field lands fieldDelay (220ms) apart and pixel-decodes its text (a 3-character ░▒ trail, 28ms per step, at most ~26 steps per field so long text stays quick).
- Editing a field updates data; editing Brand name or X also updates the header.
- Clear, Cancel and ✕ reset everything (Cancel also stops a fill in progress).
- Continue shows "Saved. On to the next step." and calls onContinue(data).
- Autoplay (on by default, for previews): types demoUrl ("lumenstudio.co") letter by letter, fills, holds autoplayHold (3500ms), clears, repeats. It never takes focus, and the first real click or key stops it for good and hands the card to the user.
- prefers-reduced-motion: no shimmer, no decode, no delays.

PROPS
fields, labels (every piece of text), colors (card, ink, muted, line, soft, button, buttonText, backdrop), defaultUrl, simulate (true: makes up demo data from the domain when there's no onFetch), demoLogo, onFetch(url) => Promise<SiteData> for real use, readDuration, fieldDelay, autoplay (true), demoUrl, autoplayHold, onFill, onFieldChange, onClear, onContinue, onCancel, onClose, backdrop (true), className, style.

Use this exact code (React 18/19, no dependencies, "use client", SSR-safe, CSS inside the file):

"use client";
/**
 * SiteFill — a "fill it from my website" form card (React 18/19, no deps).
 *  The user types their website and presses "Fill it for me". Every field turns into a soft shimmer while the site is
 *  read, then the brand lands: the logo sharpens out of big pixel blocks, the name and handle fade in, and the fields
 *  fill one by one (each fades up out of a light blur, with "from site" next to its label). Anything that wasn't found
 *  stays empty with "Not found, add it yourself". Every field stays editable; a click on a colour removes it.
 *
 * What you get: the white card. The grey page around it is only the demo backdrop — pass backdrop={false} to get
 * just the card (it then sits in your own layout, full width up to 600px).
 *
 * Real use: pass onFetch(url) and return what your scraper / AI found (any SiteData keys). Without onFetch,
 * simulate (on by default) makes up believable demo data from the domain so the card works anywhere.
 *
 * Kit-ready: "use client", SSR-safe (window/document only in effects and handlers), CSS in this file with a small
 * kit-shield block.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

export type SiteData = {
  host?: string;
  logo?: string;          // image URL, shown round
  name?: string;
  category?: string;
  tagline?: string;
  about?: string;
  email?: string;
  x?: string;             // also shown as the handle under the name
  colors?: string[];      // hex colours
  linkedin?: string;
  [key: string]: unknown;
};

export type SiteFillField = {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "area" | "colors";
  full?: boolean;         // take the whole row
};

export type SiteFillColors = {
  card: string;           // card background (#ffffff)
  ink: string;            // text (#111111)
  muted: string;          // labels, sub text (#8a8a8a)
  line: string;           // borders (#e6e6e6)
  soft: string;           // the URL pill + secondary buttons (#f2f2f2)
  button: string;         // main button (#111111)
  buttonText: string;     // main button text (#ffffff)
  backdrop: string;       // demo page behind the card (#ececec)
};

export type SiteFillLabels = {
  title: string;
  subtitle: string;
  urlPlaceholder: string;
  fill: string;
  cancel: string;
  continue: string;
  clear: string;
  reading: string;        // "{host}" is replaced
  filled: string;         // "{got}", "{total}", "{host}" are replaced
  fromSite: string;
  notFound: string;
  namePlaceholder: string;
  handlePlaceholder: string;
  saved: string;
  failed: string;
};

export type SiteFillProps = {
  fields?: SiteFillField[];
  labels?: Partial<SiteFillLabels>;
  colors?: Partial<SiteFillColors>;
  defaultUrl?: string;
  simulate?: boolean;                                        // demo data when there's no onFetch (true)
  demoLogo?: string;                                         // logo the demo "finds"
  onFetch?: (url: string) => Promise<SiteData>;              // your real lookup
  readDuration?: number;                                     // simulate only: ms spent "reading" (1300)
  fieldDelay?: number;                                       // ms between fields landing (220)
  onFill?: (data: SiteData) => void;                         // every field has landed
  onFieldChange?: (key: string, value: unknown, data: SiteData) => void;
  onClear?: () => void;
  onContinue?: (data: SiteData) => void;
  onCancel?: () => void;
  onClose?: () => void;
  autoplay?: boolean;                                        // demo loop: types demoUrl, fills, holds, clears, repeats; stops for good on the first click or key (true)
  demoUrl?: string;                                          // what autoplay types ("lumenstudio.co")
  autoplayHold?: number;                                     // ms the filled card stays before the loop restarts (3500)
  backdrop?: boolean;                                        // the grey demo page around the card (true)
  className?: string;
  style?: CSSProperties;
};

const DEFAULT_FIELDS: SiteFillField[] = [
  { key: "name", label: "Brand name", placeholder: "Acme Studio" },
  { key: "category", label: "Category", placeholder: "Design agency" },
  { key: "tagline", label: "Tagline", placeholder: "What you do, in one line", full: true },
  { key: "about", label: "About", placeholder: "A few lines about your brand", type: "area", full: true },
  { key: "email", label: "Email", placeholder: "hello@yoursite.com" },
  { key: "x", label: "X", placeholder: "@handle" },
  { key: "colors", label: "Brand colours", type: "colors" },
  { key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/company/…" },
];

const DEFAULT_LABELS: SiteFillLabels = {
  title: "Add your brand",
  subtitle: "Paste your website and we'll fill in the rest.",
  urlPlaceholder: "yourwebsite.com",
  fill: "Fill it for me",
  cancel: "Cancel",
  continue: "Continue",
  clear: "Clear",
  reading: "Reading {host}…",
  filled: "Filled {got} of {total} from {host}",
  fromSite: "from site",
  notFound: "Not found, add it yourself",
  namePlaceholder: "Your brand",
  handlePlaceholder: "@handle",
  saved: "Saved. On to the next step.",
  failed: "Couldn't read that site. Fill it in yourself.",
};

const DEFAULT_COLORS: SiteFillColors = {
  card: "#ffffff", ink: "#111111", muted: "#8a8a8a", line: "#e6e6e6", soft: "#f2f2f2",
  button: "#111111", buttonText: "#ffffff", backdrop: "#ececec",
};

const DEMO_LOGO = "https://i.pinimg.com/1200x/11/d2/71/11d271057d7aa92e44bcd133754ead0a.jpg";

const hostOf = (url: string) => url.trim().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].toLowerCase();

// demo data, made up from the domain
function simulateSite(url: string, logo: string): SiteData {
  const host = hostOf(url), base = host.split(".")[0] || "studio";
  const words = base.replace(/(studio|labs|design|hq|app)$/, " $1").trim().split(/[\s_-]+/).filter(Boolean);
  const name = words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return {
    host, logo, name, category: "Design agency",
    tagline: "Brands and websites for small, ambitious teams.",
    about: `${name} designs brands, websites and launch campaigns for early-stage teams.`,
    email: `hello@${host}`, x: `@${base}`, colors: ["#1f3d2b", "#e9d8b4", "#f26b3a"], linkedin: "",
  };
}

type Phase = "idle" | "filling" | "land";
const has = (v: unknown) => (Array.isArray(v) ? v.length > 0 : !!v);
const fmt = (s: string, m: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(m[k] ?? ""));

// the logo: lands as big pixel blocks and sharpens step by step
function PixelLogo({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const x = cv.getContext("2d"); if (!x) return;
    let alive = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = new Image();
    img.onload = async () => {
      const S = cv.width, tmp = document.createElement("canvas"), tx = tmp.getContext("2d"); if (!tx) return;
      const s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2;
      for (const r of [3, 5, 8, 13, 21, 34, S]) {
        if (!alive) return;
        tmp.width = tmp.height = r; tx.drawImage(img, sx, sy, s, s, 0, 0, r, r);
        x.imageSmoothingEnabled = r === S; x.clearRect(0, 0, S, S); x.drawImage(tmp, 0, 0, r, r, 0, 0, S, S);
        if (r !== S && !reduce) await new Promise((res) => setTimeout(res, 85));
      }
    };
    img.src = src;
    return () => { alive = false; };
  }, [src]);
  return <canvas ref={ref} width={128} height={128} aria-hidden="true" />;
}

export default function SiteFill({
  fields = DEFAULT_FIELDS, labels, colors, defaultUrl = "", simulate = true, demoLogo = DEMO_LOGO, onFetch,
  readDuration = 1300, fieldDelay = 220, onFill, onFieldChange, onClear, onContinue, onCancel, onClose,
  autoplay = true, demoUrl = "lumenstudio.co", autoplayHold = 3500, backdrop = true, className, style,
}: SiteFillProps) {
  const L = { ...DEFAULT_LABELS, ...labels };
  const C = { ...DEFAULT_COLORS, ...colors };
  const [url, setUrl] = useState(defaultUrl);
  const [data, setData] = useState<SiteData>({});
  const [phase, setPhase] = useState<Record<string, Phase>>({});
  const [found, setFound] = useState<Record<string, boolean>>({});
  const [head, setHead] = useState<Phase>("idle");
  const [disp, setDisp] = useState<Record<string, string>>({});   // text mid-decode, by key ("h:name" etc. for the header)
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; clear?: boolean }>({ text: "" });
  const run = useRef(0);
  const urlRef = useRef<HTMLInputElement>(null);
  const cb = useRef({ onFill, onFieldChange, onClear, onContinue, onCancel, onClose });
  cb.current = { onFill, onFieldChange, onClear, onContinue, onCancel, onClose };
  useEffect(() => () => { run.current++; }, []);

  const wait = (ms: number) => new Promise<void>((r) => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(r, reduce ? 0 : ms);
  });

  // pixel decode: the text appears left to right; the next few letters show as pixel blocks first, then resolve
  const decode = (key: string, text: string, me: number) => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!text || reduce) return;
    const BLOCKS = "░▒░", TRAIL = 3, step = Math.max(1, Math.ceil(text.length / 26));
    let i = 0;
    const tick = () => {
      if (me !== run.current) return;
      if (i >= text.length) { setDisp((d) => { const n = { ...d }; delete n[key]; return n; }); return; }
      let trail = "";
      for (let k = 0; k < Math.min(TRAIL, text.length - i); k++) trail += text[i + k] === " " ? " " : BLOCKS[(Math.random() * BLOCKS.length) | 0];
      setDisp((d) => ({ ...d, [key]: text.slice(0, i) + trail }));
      i += step; setTimeout(tick, 28);
    };
    tick();
  };

  const fill = useCallback(async (given?: string) => {
    const raw = (given ?? url).trim();
    if (!raw) { urlRef.current?.focus(); return; }
    const me = ++run.current, host = hostOf(raw);
    setBusy(true); setData({}); setFound({}); setHead("filling");
    setPhase(Object.fromEntries(fields.map((f) => [f.key, "filling" as Phase])));
    setStatus({ text: fmt(L.reading, { host }) });
    let res: SiteData;
    try {
      res = onFetch ? await onFetch(raw) : simulate ? (await wait(readDuration), simulateSite(raw, demoLogo)) : {};
    } catch {
      if (me !== run.current) return;
      setHead("idle"); setPhase({}); setBusy(false); setStatus({ text: L.failed });
      return;
    }
    if (me !== run.current) return;
    res = { host, ...res };
    // the identity lands first: logo, name, handle
    setData({ host: res.host, logo: res.logo, name: res.name, x: res.x }); setHead("land");
    decode("h:name", String(res.name || ""), me); decode("h:x", String(res.x || ""), me);
    await wait(360);
    let got = 0;
    for (const f of fields) {
      if (me !== run.current) return;
      const v = res[f.key];
      setData((d) => ({ ...d, [f.key]: v }));
      if (typeof v === "string") decode(f.key, v, me);
      setPhase((p) => ({ ...p, [f.key]: "land" }));
      if (has(v)) { got++; setFound((s) => ({ ...s, [f.key]: true })); }
      await wait(fieldDelay);
    }
    if (me !== run.current) return;
    setData(res); setBusy(false);
    setStatus({ text: fmt(L.filled, { got, total: fields.length, host: res.host || host }), clear: true });
    cb.current.onFill?.(res);
    return true;
  }, [url, fields, onFetch, simulate, readDuration, demoLogo, fieldDelay, L.reading, L.failed, L.filled]);

  const reset = (focus = true) => {
    run.current++; setDisp({}); setData({}); setPhase({}); setFound({}); setHead("idle"); setBusy(false); setStatus({ text: "" }); setUrl("");
    if (focus) urlRef.current?.focus();
  };

  // autoplay: a demo loop for previews; the first real click or key ends it for good
  const user = useRef(false);
  const fillRef = useRef(fill); fillRef.current = fill;
  useEffect(() => {
    if (!autoplay) return;
    let alive = true;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const live = () => alive && !user.current;
    (async () => {
      while (live()) {
        await sleep(900); if (!live()) return;
        for (let i = 1; i <= demoUrl.length; i++) { setUrl(demoUrl.slice(0, i)); await sleep(70); if (!live()) return; }
        await sleep(350); if (!live()) return;
        const ok = await fillRef.current(demoUrl); if (!live()) return;
        await sleep(ok ? autoplayHold : 1200); if (!live()) return;
        reset(false);
      }
    })();
    return () => { alive = false; };
  }, [autoplay, demoUrl, autoplayHold]); // eslint-disable-line react-hooks/exhaustive-deps
  const takeOver = () => { if (!autoplay || user.current) return; user.current = true; reset(false); };
  const change = (key: string, value: unknown) => {
    setDisp((d) => { if (!(key in d)) return d; const n = { ...d }; delete n[key]; return n; });
    setData((d) => { const n = { ...d, [key]: value }; cb.current.onFieldChange?.(key, value, n); return n; });
  };

  const vars = {
    "--sf-card": C.card, "--sf-ink": C.ink, "--sf-muted": C.muted, "--sf-line": C.line, "--sf-soft": C.soft,
    "--sf-btn": C.button, "--sf-btn-ink": C.buttonText, "--sf-bg": C.backdrop,
  } as CSSProperties;

  const card = (
    <div className="sf-card">
      <div className="sf-body">
        <div className="sf-top">
          <h2>{L.title}</h2>
          <button className="sf-x" type="button" aria-label="Close" onClick={() => { reset(); cb.current.onClose?.(); }}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
        <p className="sf-sub">{L.subtitle}</p>

        <form className="sf-url" onSubmit={(e) => { e.preventDefault(); fill(); }}>
          <input ref={urlRef} value={url} onChange={(e) => setUrl(e.target.value)} placeholder={L.urlPlaceholder}
            autoComplete="off" spellCheck={false} aria-label="Website" />
          <button className="sf-pill dark" type="submit" disabled={busy}>{L.fill}</button>
        </form>
        <div className="sf-status" aria-live="polite">
          {status.text}
          {status.clear && <> · <button className="sf-link" type="button" onClick={() => { reset(); cb.current.onClear?.(); }}>{L.clear}</button></>}
        </div>

        <div className="sf-id">
          <div className="sf-logo">
            {head === "filling" ? <span className="sf-shim round" /> : typeof data.logo === "string" && data.logo ? <PixelLogo src={data.logo} /> : null}
          </div>
          <div className="sf-id-t">
            {head === "filling" ? <span className="sf-shim" style={{ width: 140, height: 18 }} />
              : <div className={"sf-name" + (head === "land" ? " land-t" : "")}>{disp["h:name"] ?? (data.name ? String(data.name) : null) ?? <span className="ph">{L.namePlaceholder}</span>}</div>}
            {head === "filling" ? <span className="sf-shim" style={{ width: 90, height: 12, marginTop: 6 }} />
              : <div className={"sf-handle" + (head === "land" ? " land-t" : "")}>{disp["h:x"] ?? (data.x ? String(data.x) : null) ?? <span className="ph">{L.handlePlaceholder}</span>}</div>}
          </div>
        </div>

        <div className="sf-fields">
          {fields.map((f) => {
            const ph = phase[f.key] || "idle", v = data[f.key];
            const cls = "sf-f" + (f.full ? " full" : "") + (ph !== "idle" ? " " + ph : "") + (found[f.key] ? " got" : "");
            const place = ph === "land" && !has(v) ? L.notFound : f.placeholder || "";
            return (
              <div key={f.key} className={cls}>
                <label htmlFor={"sf-" + f.key}>{f.label}<em>{L.fromSite}</em></label>
                {f.type === "colors" ? (
                  <div className="sf-colors" id={"sf-" + f.key}>
                    {Array.isArray(v) && v.length
                      ? (v as string[]).map((c) => (
                        <button key={c} className="sf-sw" type="button" style={{ background: c }} title={`Remove ${c}`} aria-label={`Remove ${c}`}
                          onClick={() => change(f.key, (v as string[]).filter((x) => x !== c))} />
                      ))
                      : ph === "land" ? <span className="none" /> : <><span className="none" /><span className="none" /><span className="none" /></>}
                  </div>
                ) : f.type === "area" ? (
                  <textarea id={"sf-" + f.key} rows={2} value={disp[f.key] ?? (typeof v === "string" ? v : "")} placeholder={place}
                    onChange={(e) => change(f.key, e.target.value)} />
                ) : (
                  <input id={"sf-" + f.key} value={disp[f.key] ?? (typeof v === "string" ? v : "")} placeholder={place}
                    onChange={(e) => change(f.key, e.target.value)} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="sf-foot">
        <button className="sf-pill" type="button" onClick={() => { reset(); cb.current.onCancel?.(); }}>{L.cancel}</button>
        <button className="sf-pill dark" type="button" disabled={busy}
          onClick={() => { setStatus({ text: L.saved }); cb.current.onContinue?.(data); }}>{L.continue}</button>
      </div>
    </div>
  );

  return (
    <div className={"sf" + (backdrop ? " sf-backdrop" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }}
      onPointerDownCapture={takeOver} onKeyDownCapture={takeOver}>
      <style>{CSS}</style>
      {card}
    </div>
  );
}

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.sf) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; }
:where(.sf) :where(*), :where(.sf) :where(*)::before, :where(.sf) :where(*)::after { box-sizing: border-box; margin: 0; padding: revert; border-width: revert; border-style: revert; border-color: revert; }
:where(.sf) :where(img, svg, canvas) { display: revert; vertical-align: revert; max-width: revert; height: revert; }

.sf { box-sizing: border-box; width: 100%; font-family: Inter, ui-sans-serif, system-ui, sans-serif; -webkit-font-smoothing: antialiased; color: var(--sf-ink); }
.sf.sf-backdrop { min-height: 100vh; background: var(--sf-bg); display: grid; place-items: center; padding: 40px 16px; }
.sf .sf-card { width: 100%; max-width: 600px; margin: 0 auto; background: var(--sf-card); border: 1px solid var(--sf-line); border-radius: 28px; overflow: hidden; text-align: left; }
.sf .sf-body { padding: 28px 30px 26px; }
.sf .sf-top { display: flex; align-items: center; justify-content: space-between; }
.sf .sf-top h2 { font-size: 22px; font-weight: 500; letter-spacing: -.02em; line-height: 1.2; color: var(--sf-ink); }
.sf .sf-x { width: 34px; height: 34px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--sf-muted); cursor: pointer; display: grid; place-items: center; transition: background .2s; }
.sf .sf-x:hover { background: var(--sf-soft); }
.sf .sf-sub { margin-top: 6px; font-size: 15px; line-height: 1.5; color: var(--sf-muted); }

.sf .sf-url { margin-top: 22px; display: flex; align-items: center; gap: 8px; padding: 5px 5px 5px 18px; border-radius: 999px; background: var(--sf-soft); }
.sf .sf-url input { flex: 1; min-width: 0; border: 0; outline: 0; padding: 0; background: transparent; font: 400 16px Inter, sans-serif; color: var(--sf-ink); }
.sf .sf-url input::placeholder { color: #9a9a9a; }
.sf .sf-pill { border: 0; cursor: pointer; border-radius: 999px; padding: 12px 20px; font: 500 15px Inter, sans-serif; background: var(--sf-soft); color: var(--sf-ink); transition: filter .2s, opacity .2s; white-space: nowrap; }
.sf .sf-pill:hover { filter: brightness(.96); }
.sf .sf-pill.dark { background: var(--sf-btn); color: var(--sf-btn-ink); }
.sf .sf-pill.dark:hover { filter: brightness(1.25); }
.sf .sf-pill:disabled { opacity: .45; cursor: default; }
.sf .sf-status { margin-top: 10px; padding-left: 18px; font-size: 13px; color: var(--sf-muted); min-height: 18px; }
.sf .sf-link { padding: 0; color: var(--sf-ink); text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; cursor: pointer; background: none; border: 0; font: inherit; }

.sf .sf-id { margin-top: 18px; display: flex; align-items: center; gap: 14px; }
.sf .sf-logo { width: 52px; height: 52px; flex: none; border-radius: 50%; background: var(--sf-soft); overflow: hidden; }
.sf .sf-logo canvas { width: 100%; height: 100%; display: block; }
.sf .sf-id-t { display: flex; flex-direction: column; }
.sf .sf-name { font-size: 18px; font-weight: 500; letter-spacing: -.02em; color: var(--sf-ink); min-height: 24px; }
.sf .sf-handle { font-size: 14px; color: var(--sf-muted); min-height: 20px; }
.sf .ph { color: #c8c8c8; }

.sf .sf-fields { margin-top: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px 12px; }
.sf .sf-f { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.sf .sf-f.full { grid-column: 1 / -1; }
.sf .sf-f label { font-size: 13px; color: var(--sf-muted); display: flex; justify-content: space-between; gap: 8px; }
.sf .sf-f label em { font-style: normal; color: #b4b4b4; opacity: 0; transition: opacity .4s; }
.sf .sf-f.got label em { opacity: 1; }
.sf .sf-f input, .sf .sf-f textarea, .sf .sf-colors { width: 100%; border: 1px solid var(--sf-line); border-radius: 12px; padding: 11px 14px; font: 400 15px/1.5 Inter, sans-serif; color: var(--sf-ink); background: var(--sf-card); outline: 0; resize: none; transition: border-color .2s; }
.sf .sf-f input:focus, .sf .sf-f textarea:focus { border-color: #b8b8b8; }
.sf .sf-f input::placeholder, .sf .sf-f textarea::placeholder { color: #c2c2c2; }
.sf .sf-colors { display: flex; gap: 8px; align-items: center; min-height: 47px; padding: 0 12px; }
.sf .sf-sw { width: 24px; height: 24px; padding: 0; border-radius: 50%; border: 0; cursor: pointer; }
.sf .sf-colors .none { width: 24px; height: 24px; border-radius: 50%; border: 1px dashed #d4d4d4; }

/* reading: each box turns into a soft moving shimmer */
.sf .sf-f.filling input, .sf .sf-f.filling textarea, .sf .sf-f.filling .sf-colors { color: transparent; border-color: transparent; background: linear-gradient(90deg, #f4f4f4 0%, #e9e9e9 40%, #f4f4f4 80%) 0 0 / 200% 100%; animation: sfShim 1.1s linear infinite; }
.sf .sf-f.filling input::placeholder, .sf .sf-f.filling textarea::placeholder { color: transparent; }
.sf .sf-f.filling .sf-colors > * { opacity: 0; }
.sf .sf-shim { display: block; border-radius: 6px; background: linear-gradient(90deg, #f4f4f4 0%, #e9e9e9 40%, #f4f4f4 80%) 0 0 / 200% 100%; animation: sfShim 1.1s linear infinite; }
.sf .sf-shim.round { width: 100%; height: 100%; border-radius: 50%; }
@keyframes sfShim { to { background-position: -200% 0; } }
/* landing: the value fades up out of a light blur */
.sf .sf-f.land .sf-colors > * { animation: sfLand .55s cubic-bezier(.2,.7,.2,1) both; }
@keyframes sfLand { from { opacity: 0; filter: blur(6px); transform: translateY(3px); } to { opacity: 1; filter: blur(0); transform: none; } }
@media (prefers-reduced-motion: reduce) { .sf .sf-shim, .sf .sf-f.filling input, .sf .sf-f.filling textarea, .sf .sf-f.filling .sf-colors, .sf .sf-f.land .sf-colors > * { animation: none; } }

.sf .sf-foot { border-top: 1px solid #eeeeee; padding: 18px 30px; display: flex; justify-content: space-between; align-items: center; }

@media (max-width: 560px) {
  .sf.sf-backdrop { padding: 16px 12px; }
  .sf .sf-body { padding: 22px 18px 20px; } .sf .sf-foot { padding: 16px 18px; }
  .sf .sf-fields { grid-template-columns: 1fr; }
  .sf .sf-pill { padding: 11px 16px; }
}
`;
