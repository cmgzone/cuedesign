"use client";
// Cue: Sticker Collage Peel Footer, https://cuedesign.space
// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.
/**
 * StickerFooter — a scroll-peel footer with a sticker collage (React 18/19, no deps).
 *  Your page (white) covers the first screen. As you scroll, it slides up and uncovers a fixed blue footer
 *  underneath: a three-column contact block on top, a giant wordmark that pops in letter by letter, and playful
 *  stickers that wiggle on hover.
 *
 * What you get: the white page section (put your own content in with mainChildren) and the footer it reveals.
 * The footer is position: fixed to the viewport, so use it as the last thing on a page.
 *
 * Usage:
 *   <StickerFooter wordmark="studio" mainChildren={<YourPage />} />
 *
 * Kit-ready: "use client", SSR-safe (IntersectionObserver only in an effect), CSS in this file, scoped to .tz,
 * with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type StickerFooterProps = {
  wordmark?: string;                    // the giant word at the bottom of the footer
  mainChildren?: ReactNode;             // your page above the footer (replaces the "scroll down" note)
  navLogo?: string;
  navCenter?: string;
  contactEmail?: string;
  location?: [string, string];          // ["Street", "City ZIP"]
  mapsUrl?: string;
  socials?: { label: string; href: string }[];
  headline?: string;
  colors?: Partial<{ page: string; footer: string; ink: string; onFooter: string }>;
  onStickerClick?: (name: string) => void;
  // autoplay: the page peels up and back on its own (for previews and cards). "auto" (default) turns it on only
  // where the page can't scroll (e.g. a locked preview frame); true always; false never.
  autoplay?: boolean | "auto";
  autoplayHold?: number;                // ms the footer stays uncovered before the page slides back (3200)
  className?: string;
  style?: CSSProperties;
};

export default function StickerFooter({
  wordmark = "studio",
  mainChildren,
  navLogo = "studio",
  navCenter = "studio",
  contactEmail = "hello@youragency.com",
  location = ["123 Creative Street", "Design District, NY 10001"],
  mapsUrl = "https://maps.google.com",
  socials = [{ label: "in", href: "#" }, { label: "ig", href: "#" }, { label: "tk", href: "#" }],
  headline = "let's build something amazing together",
  colors,
  onStickerClick,
  autoplay = "auto",
  autoplayHold = 3200,
  className,
  style,
}: StickerFooterProps) {
  const spacerRef = useRef<HTMLDivElement>(null);
  const giantRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState(autoplay === true);

  // "auto": play on its own only where scrolling can't reveal the footer (a locked or card-sized frame)
  useEffect(() => {
    if (autoplay !== "auto") { setAuto(autoplay === true); return; }
    const de = document.documentElement, b = document.body;
    const locked = /[?&]card\b/.test(window.location.search) || getComputedStyle(de).overflowY === "hidden" || getComputedStyle(b).overflowY === "hidden";
    setAuto(locked);
  }, [autoplay]);

  // autoplay loop: rest → peel up → hold on the footer → slide back down → repeat
  useEffect(() => {
    if (!auto) return;
    const main = mainRef.current, giant = giantRef.current; if (!main || !giant) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const legs: [number, number, number][] = [[0, 0, 1400], [0, 1, 1700], [1, 1, autoplayHold], [1, 0, 1500]];
    let raf = 0, leg = 0, t0 = performance.now();
    const set = (p: number) => { main.style.transform = `translateY(${-p * 100}%)`; giant.classList.toggle("visible", p > 0.55); };
    const tick = (now: number) => {
      const [a, z, d] = legs[leg], k = reduce ? 1 : Math.min(1, (now - t0) / d);
      set(a + (z - a) * ease(k));
      if (k >= 1) { leg = (leg + 1) % legs.length; t0 = now; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); main.style.transform = ""; };
  }, [auto, autoplayHold]);

  // the wordmark pops in once the footer is showing
  useEffect(() => {
    if (auto) return;
    const spacer = spacerRef.current, giant = giantRef.current;
    if (!spacer || !giant || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => giant.classList.toggle("visible", e.isIntersecting));
    }, { threshold: 0.1 });
    io.observe(spacer);
    return () => io.disconnect();
  }, [auto]);

  const vars = {
    "--tz-page": colors?.page ?? "#ffffff",
    "--tz-footer": colors?.footer ?? "#4d66f0",
    "--tz-ink": colors?.ink ?? "#111111",
    "--tz-on": colors?.onFooter ?? "#ffffff",
  } as CSSProperties;
  const stick = (name: string) => () => onStickerClick?.(name);

  return (
    <div className={"tz" + (auto ? " tz-auto" : "") + (className ? " " + className : "")} style={{ ...vars, ...style }}>
      <style>{CSS}</style>

      <div className="tz-main" ref={mainRef}>
        <div className="tz-nav">
          <div className="tz-nav-left"><span className="tz-star" aria-hidden="true" />{navLogo}</div>
          <div className="tz-nav-center">{navCenter}</div>
          <div className="tz-nav-arrow" aria-hidden="true">→</div>
        </div>
        {mainChildren ?? <div className="tz-scroll">{auto ? "" : "scroll down"}</div>}
      </div>

      <div className="tz-spacer" ref={spacerRef} />

      <div className="tz-fixed">
        <footer className="tz-footer">
          <div className="tz-top">
            <div className="tz-col">
              <div className="tz-pill">start a project</div>
              <h2>{headline}</h2>
            </div>
            <div className="tz-col">
              <div className="tz-pill">location</div>
              <p>{location[0]}</p>
              <p>{location[1]}</p>
              <a className="tz-link" href={mapsUrl} target="_blank" rel="noreferrer">Google Maps</a>
            </div>
            <div className="tz-col">
              <div className="tz-pill">say hello</div>
              <a className="tz-mail" href={`mailto:${contactEmail}`}>{contactEmail}</a>
              <p>slide into our DMs*</p>
              <div className="tz-sub">*we're allergic to phone calls. just text us.</div>
              <div className="tz-socials">
                {socials.map((s) => <a key={s.label} className="tz-social" href={s.href}>{s.label}</a>)}
              </div>
            </div>
          </div>

          <div className="tz-bottom">
            <div className="tz-giant" ref={giantRef} aria-hidden="true">
              {[...wordmark].map((ch, i) => <span key={i} style={{ transitionDelay: `${i * 0.1}s` }}>{ch}</span>)}
            </div>
            <button type="button" className="tz-st tz-bam" onClick={stick("bam")} aria-label="BAM sticker"><span>BAM</span></button>
            <button type="button" className="tz-st tz-smiley" onClick={stick("smiley")} aria-label="Smiley sticker"><i className="tz-smile" /></button>
            <button type="button" className="tz-st tz-heart" onClick={stick("heart")} aria-label="Heart sticker">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path d="M50,90 Q50,90 20,60 A20,20 0 0,1 50,30 A20,20 0 0,1 80,60 Q80,60 50,90 Z" fill="#8b1e3f" stroke="#ffffff" strokeWidth="4" />
                <path d="M20,20 L25,10 L30,20 L40,25 L30,30 L25,40 L20,30 L10,25 Z" fill="#ffffff" />
              </svg>
            </button>
            <button type="button" className="tz-st tz-hands" onClick={stick("hands")} aria-label="Heart hands sticker"><i className="tz-inner" /></button>
            <button type="button" className="tz-st tz-100" onClick={stick("100")} aria-label="100 sticker">100</button>
            <button type="button" className="tz-st tz-camera" onClick={stick("camera")} aria-label="Camera sticker"><i className="tz-lens" /><i className="tz-flash" /></button>
          </div>
        </footer>
      </div>
    </div>
  );
}

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;800;900&family=Pacifico&display=swap');
/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.tz) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; }
:where(.tz) :where(*), :where(.tz) :where(*)::before, :where(.tz) :where(*)::after { box-sizing: border-box; margin: 0; padding: revert; border-width: revert; border-style: revert; border-color: revert; }
:where(.tz) :where(svg) { display: revert; vertical-align: revert; }

.tz { --tz-orange: #ff5722; --tz-pink: #eb8ba6; --tz-maroon: #8b1e3f; --tz-green: #1a644c;
  box-sizing: border-box; width: 100%; font-family: Inter, -apple-system, sans-serif; color: var(--tz-ink); -webkit-font-smoothing: antialiased; }

/* the page that peels away: full width (the old version had none, so a centring parent squeezed it into a strip) */
.tz .tz-main { position: relative; z-index: 10; width: 100%; min-height: 100vh; padding-bottom: 50px; background: var(--tz-page); border-bottom: 1px solid rgba(0,0,0,.06); }
.tz .tz-nav { display: flex; justify-content: space-between; align-items: center; padding: 30px 40px; font-weight: 900; font-size: 24px; letter-spacing: -1px; }
.tz .tz-nav-left { display: flex; align-items: center; position: relative; }
.tz .tz-star { position: absolute; left: -15px; top: -5px; z-index: -1; width: 30px; height: 30px; background: var(--tz-orange); clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }
.tz .tz-nav-center { font-family: 'Pacifico', cursive; font-size: 32px; font-weight: 400; letter-spacing: 0; }
.tz .tz-nav-arrow { width: 28px; height: 28px; border-radius: 50%; background: var(--tz-ink); color: var(--tz-page); display: flex; justify-content: center; align-items: center; font-size: 14px; }
.tz .tz-scroll { display: flex; justify-content: center; align-items: center; height: 100vh; font-size: 16px; font-weight: 500; opacity: .4; text-transform: lowercase; }

.tz .tz-spacer { height: 100vh; pointer-events: none; }

/* the footer underneath */
.tz .tz-fixed { position: fixed; left: 0; right: 0; bottom: 0; z-index: 1; width: 100%; height: 100vh; background: var(--tz-page); display: flex; flex-direction: column; }
.tz .tz-footer { position: relative; flex: 1; margin: 40px 6px 6px; padding: 60px 40px; border-radius: 32px; background: var(--tz-footer); color: var(--tz-on); overflow: hidden; display: flex; flex-direction: column; }
.tz .tz-top { position: relative; z-index: 20; display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; }
.tz .tz-col { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; }
.tz .tz-pill { margin-bottom: 20px; padding: 8px 16px; border-radius: 20px; background: #fff; color: var(--tz-ink); font-size: 14px; font-weight: 800; }
.tz .tz-col h2, .tz .tz-col p, .tz .tz-mail { margin: 0; font-size: clamp(20px, 2.5vw, 28px); font-weight: 800; line-height: 1.2; letter-spacing: -.5px; color: var(--tz-on); text-decoration: none; }
.tz .tz-link { margin-top: 20px; font-size: 16px; font-weight: 500; color: var(--tz-on); text-decoration: underline; text-underline-offset: 4px; }
.tz .tz-sub { margin-top: 15px; font-size: 11px; font-weight: 500; opacity: .9; }
.tz .tz-socials { display: flex; gap: 10px; margin-top: 15px; }
.tz .tz-social { width: 28px; height: 28px; border: 2px solid var(--tz-on); border-radius: 5px; display: flex; justify-content: center; align-items: center; font-size: 12px; font-weight: 800; color: var(--tz-on); text-decoration: none; }

.tz .tz-bottom { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.tz .tz-giant { position: absolute; bottom: -5vw; left: 50%; z-index: 1; transform: translateX(-50%) rotate(-4deg); font-family: 'Pacifico', cursive; font-size: 32vw; font-weight: 400; letter-spacing: -2vw; line-height: 1; white-space: nowrap; color: var(--tz-page); }
.tz .tz-giant span { display: inline-block; opacity: 0; transform: translateY(100px) scale(.8) rotate(10deg); transition: opacity .8s cubic-bezier(.175,.885,.32,1.275), transform .8s cubic-bezier(.175,.885,.32,1.275); }
.tz .tz-giant.visible span { opacity: 1; transform: none; }

.tz .tz-st { position: absolute; z-index: 5; padding: 0; border: 0; background: none; font: inherit; pointer-events: auto; cursor: pointer; transition: transform .3s cubic-bezier(.175,.885,.32,1.275); }
.tz .tz-st:hover { transform: scale(1.15) rotate(5deg); }
.tz .tz-bam { bottom: 8%; left: 3%; width: 100px; height: 100px; background: var(--tz-orange); clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); display: flex; justify-content: center; align-items: center; transform: rotate(-15deg); }
.tz .tz-bam span { color: #fff; font-weight: 900; font-size: 17px; letter-spacing: -.5px; transform: rotate(15deg) translateY(3px); }
.tz .tz-smiley { bottom: 25%; left: 22%; width: 90px; height: 90px; border-radius: 50%; background: #8fa5f2; border: 4px solid #fff; }
.tz .tz-smiley::before, .tz .tz-smiley::after { content: ''; position: absolute; top: 25px; width: 10px; height: 18px; border: 3px solid #fff; border-bottom: 0; border-radius: 50%; }
.tz .tz-smiley::before { left: 20px; } .tz .tz-smiley::after { right: 20px; }
.tz .tz-smile { position: absolute; bottom: 15px; left: 15px; right: 15px; height: 35px; border: 3px solid #fff; border-top: 0; border-radius: 0 0 40px 40px; }
.tz .tz-heart { bottom: 12%; left: 45%; width: 90px; height: 80px; transform: rotate(10deg); }
.tz .tz-heart svg { width: 100%; height: 100%; }
.tz .tz-hands { bottom: 3%; left: 55%; width: 90px; height: 70px; border-radius: 40px; background: var(--tz-green); border: 4px solid #fff; transform: rotate(-10deg); display: flex; justify-content: center; align-items: center; }
.tz .tz-inner { position: relative; width: 25px; height: 25px; margin-top: 10px; border: 3px solid #fff; border-bottom: 0; border-left: 0; border-radius: 50% 50% 0 0; transform: rotate(45deg); }
.tz .tz-inner::before { content: ''; position: absolute; top: -3px; left: -22px; width: 25px; height: 25px; border: 3px solid #fff; border-bottom: 0; border-right: 0; border-radius: 50% 50% 0 0; }
.tz .tz-100 { bottom: 30%; right: 25%; width: 80px; height: 60px; border-radius: 15px; background: var(--tz-pink); border: 4px solid #fff; transform: rotate(-15deg); display: flex; justify-content: center; align-items: center; font-style: italic; font-weight: 900; font-size: 34px; color: var(--tz-maroon); }
.tz .tz-camera { bottom: 10%; right: 10%; width: 90px; height: 70px; border-radius: 15px; background: #111; border: 4px solid #fff; transform: rotate(15deg); }
.tz .tz-camera::before { content: ''; position: absolute; top: -30px; left: -20px; z-index: -1; width: 50px; height: 50px; background: #f1c40f; clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); transform: rotate(-20deg); }
.tz .tz-lens { position: absolute; top: 50%; left: 50%; width: 35px; height: 35px; border: 3px solid #fff; border-radius: 50%; transform: translate(-50%, -50%); }
.tz .tz-flash { position: absolute; top: 10px; right: 15px; width: 10px; height: 10px; border-radius: 2px; background: #fff; }

/* autoplay: one screen-tall box; the page sits on top and slides away to show the footer under it */
.tz.tz-auto { position: relative; height: 100vh; overflow: hidden; }
.tz.tz-auto .tz-main { position: absolute; inset: 0; min-height: 0; height: 100%; will-change: transform; }
.tz.tz-auto .tz-spacer { display: none; }
.tz.tz-auto .tz-fixed { position: absolute; }

@media (max-width: 900px) { .tz .tz-top { flex-direction: column; gap: 28px; } }
@media (max-width: 600px) {
  .tz .tz-nav { padding: 22px 20px; }
  .tz .tz-st { scale: .75; }
  .tz .tz-footer { padding: 36px 22px; }
  .tz .tz-giant { font-size: 40vw; }
}
@media (prefers-reduced-motion: reduce) {
  .tz .tz-giant span { transition: none; opacity: 1; transform: none; }
  .tz .tz-st { transition: none; }
}
`;
