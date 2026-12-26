"use client";
// Cue: Line-By-Line Scroll Reveal, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.

/**
 * LineReveal — a paragraph that reveals line by line as it scrolls into view (React 18/19 + TypeScript, no dependencies).
 *
 *  - The text is split into its real lines (as the browser wraps it). Each line sits in its own slot (overflow hidden)
 *    and rises into it, one after another, tinted while it travels (`fromColor`) and settling to `color`.
 *  - After the lines, a small caption fades up.
 *  - Scroll back above it and the lines drop back into their slots (bottom line first), ready to play again
 *    (`replay`, default on). Lines are measured again when the width changes.
 *  - `autoplay` (default on with backdrop): the demo scrolls through its pages by itself, in a loop; used alone it
 *    reveals, holds, hides and reveals again. The first scroll, touch, click or key hands it to you.
 *  - Reduced motion: the text is simply there, no movement.
 *  - `backdrop` (default true) is ONLY the demo: a rounded "screen" in Cue's grey frame, holding three pages that scroll
 *    inside it (Page 1 over a photo, Page 2 on sand with a red paragraph, Page 3 on near-black with an off-white one).
 *    `backdrop={false}` = just the paragraph and caption, for your page (sizes then follow the page width, vw).
 *
 * Kit-ready: "use client", SSR-safe (the text renders whole on the server; lines are measured after mount).
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type LineRevealProps = {
  text?: string;                     // the paragraph
  caption?: string;                  // the small line under it ("" = none)
  color?: string;                    // the text once revealed
  fromColor?: string;                // its tint while a line rises
  captionColor?: string;             // default: color
  align?: "center" | "left";
  fontFamily?: string;               // default Inter Tight
  fontSize?: string;                 // CSS size (default clamp(32px, 5.1vw, 110px); in the demo screen 5.1cqw)
  fontWeight?: number;               // default 400
  tracking?: string;                 // letter-spacing (default -0.045em)
  lineHeight?: number;               // default 1.04
  maxWidth?: string;                 // the paragraph's width (default 80vw; in the demo screen 80cqw)
  stagger?: number;                  // ms between lines (default 110)
  duration?: number;                 // ms for one line to rise (default 1000)
  threshold?: number;                // how much must be in view to play, 0–1 (default 0.4)
  replay?: boolean;                  // hide again when scrolled back above it (default true)
  autoplay?: boolean;                // plays by itself (default: on with backdrop): the demo scrolls its pages; alone, it reveals,
                                     // holds, hides and reveals again. The first scroll, touch, click or key stops it.
  holdMs?: number;                   // autoplay: how long the text stays before the next step (default 4500)
  onReveal?: () => void;             // the lines started rising
  onHide?: () => void;               // they went back down
  loadFont?: boolean;                // add Inter Tight from Google Fonts (default true)
  backdrop?: boolean;                // the demo pages (default true); false = just the paragraph
  heroImage?: string;                // the demo's Page 1 photo
  frameColor?: string;               // the grey demo frame around the screen (default #f3f3f1)
  radius?: number;                   // corner radius of the demo screen, px (default 14)
  className?: string;
  style?: CSSProperties;
};

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.lrv) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.lrv) :where(*), :where(.lrv) :where(*)::before, :where(.lrv) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.lrv) :where(ol, ul, menu) { list-style: revert; }
:where(.lrv) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.lrv) :where(a) { color: revert; text-decoration: revert; }
:where(.lrv) :where(b, strong) { font-weight: revert; }
:where(.lrv) :where(small, sub, sup) { font-size: revert; }
:where(.lrv) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.lrv) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.lrv) :where(img, video) { max-width: revert; height: revert; }
:where(.lrv) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.lrv) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.lrv) :where(textarea) { resize: revert; }
:where(.lrv) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.lrv) :where(summary) { display: revert; }
:where(.lrv) ::placeholder { color: revert; opacity: revert; }

.lrv { --lrv-ink: #b2190a; --lrv-soft: #dea597; --lrv-cap: var(--lrv-ink); font-family: var(--lrv-font); }
.lrv-p { margin: 0; color: var(--lrv-ink); }
.lrv-p .lrv-line { display: block; overflow: hidden; padding-bottom: 0.1em; margin-bottom: -0.1em; }
.lrv-p .lrv-line > span { display: block; transform: translateY(110%); color: var(--lrv-soft);
  transition: transform var(--lrv-dur) cubic-bezier(.19,1,.22,1), color calc(var(--lrv-dur) * 1.2) ease;
  transition-delay: calc(var(--i) * var(--lrv-stagger)); }
.lrv.is-in .lrv-p .lrv-line > span { transform: none; color: var(--lrv-ink); }
.lrv.is-out .lrv-p .lrv-line > span { transition-duration: calc(var(--lrv-dur) * .6), calc(var(--lrv-dur) * .4); transition-delay: calc(var(--r) * 60ms); }
.lrv-p.is-whole { opacity: 0; }
.lrv-cap { margin: 4.6vh auto 0; max-width: 26vw; min-width: 240px; font: 400 clamp(12px, 1.12vw, 20px)/1.18 var(--lrv-font); letter-spacing: -0.01em; color: var(--lrv-cap);
  opacity: 0; transform: translateY(8px); transition: opacity .7s ease, transform .9s cubic-bezier(.19,1,.22,1); }
.lrv[data-align=left] .lrv-cap { margin-left: 0; }
.lrv.is-in .lrv-cap { opacity: 1; transform: none; transition-delay: calc(var(--n) * var(--lrv-stagger) + 350ms); }
@media (prefers-reduced-motion: reduce) {
  .lrv-p .lrv-line > span, .lrv-cap { transition: none !important; transform: none !important; color: var(--lrv-ink) !important; opacity: 1 !important; }
  .lrv-p.is-whole { opacity: 1; }
}
/* the demo: a rounded screen in a grey frame, three pages scrolling inside it */
.lrv-frame { box-sizing: border-box; min-height: 100vh; min-height: 100dvh; display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; padding: clamp(16px, 6vw, 72px) clamp(16px, 8vw, 104px); }
.lrv-demo { --font: "Inter Tight", Inter, system-ui, sans-serif; font-family: var(--font); background: #f6f2ef; position: relative; box-sizing: border-box;
  width: min(1180px, 100%); aspect-ratio: 16 / 10; max-height: calc(100dvh - 64px); overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;
  scrollbar-width: none; container-type: size; isolation: isolate; box-shadow: 0 0 0 1px rgba(0,0,0,.1); }
.lrv-demo::-webkit-scrollbar { display: none; }
@media (max-width: 640px) { .lrv-demo { aspect-ratio: 9 / 16; } }
.lrv-page { position: relative; min-height: 100cqh; }
.lrv-demo .lrv-cap { margin-top: 4.6cqh; max-width: 26cqw; min-width: 200px; font-size: clamp(12px, 1.12cqw, 20px); }
.lrv-page .lrv-tag, .lrv-page .lrv-num { position: absolute; top: 2cqw; font: 400 13px var(--font); letter-spacing: -0.01em; }
.lrv-page .lrv-tag { left: 2cqw; opacity: .7; }
.lrv-page .lrv-num { right: 2cqw; opacity: .5; font-variant-numeric: tabular-nums; }
.lrv-p1 { display: grid; place-items: center; color: #fff; background: #1b1b1b center / cover no-repeat; }
.lrv-p1 h1 { margin: 0; font: 400 14px var(--font); letter-spacing: -0.01em; }
.lrv-p2 { background: #ecdfd5; color: #b2190a; }
.lrv-p3 { background: #161212; color: #f4ede8; }
.lrv-sec { display: grid; justify-items: center; align-content: start; padding: 38cqh 6cqw 22cqh; }
`;

export default function LineReveal({
  text = "Lumen is a pocket film camera made for people who want better photos and real prints they can keep.",
  caption = "Film photography made simple, with a sharp lens, honest colour, and prints worth keeping.",
  color = "#b2190a",
  fromColor = "#dea597",
  captionColor,
  align = "center",
  fontFamily = '"Inter Tight", Inter, system-ui, sans-serif',
  fontSize,
  fontWeight = 400,
  tracking = "-0.045em",
  lineHeight = 1.04,
  maxWidth,
  stagger = 110,
  duration = 1000,
  threshold = 0.4,
  replay = true,
  autoplay,
  holdMs = 4500,
  onReveal,
  onHide,
  loadFont = true,
  backdrop = true,
  heroImage = "https://i.pinimg.com/736x/f5/a0/c5/f5a0c54f21ba632f36d73256bc2d9526.jpg",
  frameColor = "#f3f3f1",
  radius = 14,
  className,
  style,
}: LineRevealProps) {
  useEffect(() => {
    if (!loadFont || typeof document === "undefined" || document.getElementById("lrv-font")) return;
    const l = document.createElement("link");
    l.id = "lrv-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500&display=swap";
    document.head.appendChild(l);
  }, [loadFont]);

  // inside the demo screen sizes follow the screen (cqw); on your page they follow the page (vw)
  const u = backdrop ? "cqw" : "vw";
  const fs = fontSize ?? `clamp(${backdrop ? 22 : 32}px, 5.1${u}, 110px)`, mw = maxWidth ?? `80${u}`;
  const screen = useRef<HTMLDivElement>(null);
  const one = (t: string, c: string, ink: string, soft: string) => (
    <Reveal text={t} caption={c} color={ink} fromColor={soft} captionColor={captionColor} align={align} fontFamily={fontFamily} fontSize={fs}
      fontWeight={fontWeight} tracking={tracking} lineHeight={lineHeight} maxWidth={mw} stagger={stagger} duration={duration}
      threshold={threshold} replay={replay} onReveal={onReveal} onHide={onHide} loop={!backdrop && (autoplay ?? false)} holdMs={holdMs} />
  );

  // the demo plays by itself: it scrolls to the next page, waits, and goes round; any input from you stops it
  const play = backdrop && (autoplay ?? true);
  useEffect(() => {
    if (!play || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false, k = 0, t = 0;
    const pages = () => Array.from(screen.current?.querySelectorAll<HTMLElement>(".lrv-page") ?? []);
    // a slow, soft scroll of our own (the browser's smooth scroll is too quick to read along)
    let raf = 0;
    const glide = (to: number, ms: number) => {
      cancelAnimationFrame(raf);
      const sc = screen.current; if (!sc) return; const from = sc.scrollTop, t0 = performance.now();
      const step = (now: number) => {
        if (stopped) return;
        const x = Math.min(1, (now - t0) / ms), e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
        sc.scrollTop = from + (to - from) * e;
        if (x < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const next = () => {
      if (stopped) return;
      const ps = pages(); if (!ps.length) return;
      k = (k + 1) % ps.length;
      glide(ps[k].offsetTop, k === 0 ? 2800 : 2200);
      t = window.setTimeout(next, k === 0 ? 3000 + 2800 : 2200 + holdMs);
    };
    t = window.setTimeout(next, 3000);
    const stop = () => { stopped = true; clearTimeout(t); cancelAnimationFrame(raf); off(); };
    const evs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, stop));
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => { stopped = true; clearTimeout(t); cancelAnimationFrame(raf); off(); };
  }, [play, holdMs]);

  if (!backdrop) {
    return (
      <div className={className} style={style}>
        <style>{CSS}</style>
        {one(text, caption, color, fromColor)}
      </div>
    );
  }
  // the demo: a rounded screen in Cue's grey frame, three pages scrolling inside it
  return (
    <div className={"lrv-frame" + (className ? " " + className : "")} style={{ background: frameColor, ...style }}>
    <div ref={screen} className="lrv-demo" style={{ borderRadius: radius }}>
      <style>{CSS}</style>
      <header className="lrv-page lrv-p1" style={{ backgroundImage: `url("${heroImage}")` }}>
        <h1>Page 1</h1>
        <span className="lrv-num">01 / 03</span>
      </header>
      <section className="lrv-page lrv-p2 lrv-sec">
        <span className="lrv-tag">Page 2</span><span className="lrv-num">02 / 03</span>
        {one(text, caption, color, fromColor)}
      </section>
      <section className="lrv-page lrv-p3 lrv-sec">
        <span className="lrv-tag">Page 3</span><span className="lrv-num">03 / 03</span>
        {one("Twelve frames a roll, so every shot gets a second look before you press the shutter.", "Slow down, look again, then take the picture.", "#f4ede8", "#5a4f4b")}
      </section>
    </div>
    </div>
  );
}

// one paragraph with its caption: measured into lines after mount, played by an IntersectionObserver
function Reveal(p: Required<Omit<LineRevealProps, "autoplay" | "frameColor" | "radius" | "captionColor" | "onReveal" | "onHide" | "loadFont" | "backdrop" | "heroImage" | "className" | "style">> & {
  captionColor?: string; onReveal?: () => void; onHide?: () => void; loop?: boolean; holdMs?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const para = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [state, setState] = useState<"" | "in" | "out">("");
  const cb = useRef({ onReveal: p.onReveal, onHide: p.onHide }); cb.current = { onReveal: p.onReveal, onHide: p.onHide };

  // split into the lines the browser makes: measure each word's top, group by it; again when the width changes
  useEffect(() => {
    const el = para.current; if (!el) return;
    let w = -1, raf = 0;
    const measure = () => {
      const words = p.text.split(" ");
      const probe = document.createElement("p");
      probe.className = "lrv-p"; probe.setAttribute("aria-hidden", "true");
      Object.assign(probe.style, { position: "absolute", visibility: "hidden", left: "0", top: "0", width: el.clientWidth + "px", font: getComputedStyle(el).font,
        letterSpacing: getComputedStyle(el).letterSpacing, textAlign: getComputedStyle(el).textAlign, margin: "0" });
      probe.innerHTML = words.map((x) => `<span>${x.replace(/</g, "&lt;")}</span>`).join(" ");
      el.parentElement!.appendChild(probe);
      const out: string[][] = []; let top: number | null = null;
      probe.querySelectorAll("span").forEach((s, i) => { const t = (s as HTMLElement).offsetTop; if (t !== top) { out.push([]); top = t; } out[out.length - 1].push(words[i]); });
      probe.remove();
      setLines(out.map((ws) => ws.join(" ")));
    };
    const ro = new ResizeObserver(() => { if (el.clientWidth === w) return; w = el.clientWidth; cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); });
    ro.observe(el);
    (document as Document & { fonts?: FontFaceSet }).fonts?.ready.then(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); });
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [p.text]);

  // alone with autoplay: reveal, hold, hide, again (until you touch it)
  useEffect(() => {
    if (!p.loop || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false, t = 0;
    const cycle = (show: boolean) => {
      if (stopped) return;
      setState(show ? "in" : "out"); if (show) cb.current.onReveal?.(); else cb.current.onHide?.();
      t = window.setTimeout(() => cycle(!show), show ? (p.holdMs ?? 2600) + p.duration + (lines?.length ?? 3) * p.stagger : 1100);
    };
    t = window.setTimeout(() => cycle(true), 600);
    const stop = () => { stopped = true; clearTimeout(t); setState("in"); off(); };
    const evs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, stop));
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => { stopped = true; clearTimeout(t); off(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.loop]);

  // play when it comes into view; put away when it goes back below the view
  useEffect(() => {
    const el = root.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setState((s) => { if (s !== "in") cb.current.onReveal?.(); return "in"; }); }
      else if (p.replay && e.boundingClientRect.top > 0) { setState((s) => { if (s === "in") cb.current.onHide?.(); return s === "" ? "" : "out"; }); }
    }, { threshold: p.threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [p.threshold, p.replay]);

  const vars = { "--lrv-ink": p.color, "--lrv-soft": p.fromColor, "--lrv-cap": p.captionColor || p.color, "--lrv-font": p.fontFamily,
    "--lrv-stagger": `${p.stagger}ms`, "--lrv-dur": `${p.duration}ms`, "--n": lines ? lines.length : 1 } as CSSProperties;
  const pStyle: CSSProperties = { font: `${p.fontWeight} ${p.fontSize}/${p.lineHeight} ${p.fontFamily}`, letterSpacing: p.tracking, textAlign: p.align };
  return (
    <div ref={root} className={"lrv" + (state === "in" ? " is-in" : state === "out" ? " is-out" : "")} data-align={p.align}
      style={{ ...vars, width: p.maxWidth, maxWidth: "100%", textAlign: p.align }}>
      <p ref={para} className={"lrv-p" + (lines ? "" : " is-whole")} style={pStyle} aria-label={p.text}>
        {lines
          ? lines.map((l, i) => (
              <span key={i} className="lrv-line" aria-hidden="true"><span style={{ "--i": i, "--r": lines.length - 1 - i } as CSSProperties}>{l}</span></span>
            ))
          : p.text}
      </p>
      {p.caption && <p className="lrv-cap">{p.caption}</p>}
    </div>
  );
}
