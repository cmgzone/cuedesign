# Prompt: "HuddleCard", a live group-call card: see who is talking, join, and the Join button splits into the call controls

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `HuddleCard.tsx`, **pixel for pixel** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** a full-width section with one card centred in it. The light grey around the card (`#f2f2f0`, one screen tall) is **only the demo backdrop**; `backdrop={false}` = transparent, just the card. No packages.
> - **Card:** 380 wide (shrinks to fit), at least 430 tall, white, radius 28, padding 24, no shadow, no border. Inter: 400 for the big line, 500 for names and buttons.
> - **Header:** **# design-crit** (15px / 500) **· huddle** in grey, and on the right a live timer (**12:04**, 13px, tabular numbers) that counts up every second. No dots.
> - **People:** a centred row of round avatars (52px, 8px apart; 4 shown, then a plain grey **+3**). Each avatar has a **progressive blur around its edge**: sharp in the middle, softer towards the rim (1px → 3px → 6px in three radial masked layers, plus a faint white mist at the very edge). The person talking **grows to 66px** (spring); no ring, no glow. People take turns talking every 2.6s. Under the row: **Noor is talking** (14px, name in black).
> - **Invite:** **7 people are in the huddle** (22px / 400) and two buttons at the bottom (52 tall, radius 26): **Not now** (`#f3f3f2`) and **Join** (off-black `#1f1f22`).
> - **Join:** the Join button **splits into four** that spring apart (0.62s) into **mic, camera, share** (52px round, `#f3f3f2`) and **Leave** (96 × 52, dark red `#a8251a`, white text); the icons fade in as they land. Your avatar hops into the row from below. Avatars shrink to 46px (talker 60px) so everyone fits.
> - **In the call:** mic → muted (button turns off-black, a slash draws on the icon); camera → on (button off-black, a green ring on your avatar); share → a **You're sharing your screen** strip (44 tall, radius 22, blue dot) with **Stop** replaces the big line. **Leave** → the four buttons fold back into one full-width **Rejoin**, the line reads **You left the huddle**; Rejoin splits them out again.
> - **Not now:** the card folds into one line: **# design-crit · huddle**, **7 people** and a small **Join** (38 tall), which joins straight away.
> - **Demo (`simulate`, on by default):** joins, mutes, unmutes, shares, stops, leaves, and starts over. Any click, tap or key inside the card stops it. Reduced motion turns the demo and the animations off.
> - The channel, people, avatars and text are demo content: pass your own `channel`, `people`, `me` and `labels`.

## Props
| prop | default | what |
|---|---|---|
| channel | 'design-crit' | the channel name |
| people | 7 demo people | `{ id, name, avatar?, color? }[]` already in the call (no avatar → initials on `color`) |
| me | demo you | `{ id, name, avatar? }` |
| elapsed | 724 | seconds the call has run (724 = 12:04) |
| maxShown | 4 | avatars before "+N" |
| speakingLoop | true | people take turns talking (`false`: nobody grows) |
| width / radius | 380 / 28 | card width and corner radius |
| labels | see `LABELS` | kind, talking, inCall, join, notNow, joining, sharing, stop, leave, left, rejoin, quiet, compact (`{n}` = people) |
| colors | see `COLORS` | page, card, text, muted, soft, live, dark, leave, leaveText, share |
| simulate | true | the demo loop; any touch inside stops it |
| backdrop | true | the grey demo page (`false`: transparent) |
| fontFamily / loadFont | 'Inter' / true | loaded from Google Fonts |
| className / style | — | on the root |
| onJoin, onDecline, onMuteChange, onCameraChange, onShareChange, onLeave, onRejoin | — | one callback per action |

## The code
```tsx
"use client";
/**
 * HuddleCard — a live group-call ("huddle") card: see who is in the call and who is talking, join with one click,
 *  then mute, turn the camera on, share your screen or leave, all inside the card (React 18/19, no packages).
 *  Each avatar has a progressive blur around its edge (sharp middle, soft rim).
 *  - Invite: channel name, a live timer, the people in the call (the one talking grows bigger),
 *    "Noor is talking", how many are in, and two buttons: Not now / Join.
 *  - Join: the Join button splits into four (mic, camera, share, Leave), your avatar hops into the row.
 *  - Mic: mute / unmute.  Camera: on / off (a green ring on your avatar).  Share: a "You're sharing your screen" strip
 *    with Stop.  Leave: the four buttons fold back into one "Rejoin".
 *  - Not now: the card folds into one line with a small Join.
 * Demo (simulate, on by default): joins, mutes, shares, leaves and starts over; any click, tap or key inside the card
 *  stops it. The people take turns talking all the time (speakingLoop).
 * What you get: a full-width section with the card centred. The light grey page colour around it is only the demo
 *  backdrop; backdrop={false} = transparent, just the card (380 wide, radius 28, white).
 * Kit-ready: "use client", SSR-safe (timers only inside effects), CSS scoped under .hdc with a kit-shield.
 *
 *   <HuddleCard channel="design-crit" people={people} me={me} simulate={false} onJoin={() => call.join()} />
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

// ---------------------------------------------------------------- content (demo data: swap for your own)
export type Member = { id: string; name: string; avatar?: string; color?: string };

const PEOPLE: Member[] = [
  { id: "noor", name: "Noor", avatar: "https://i.pinimg.com/736x/2a/97/46/2a974665b38d340161f5f322736532b4.jpg", color: "#ff7a4d" },
  { id: "arjun", name: "Arjun", avatar: "https://i.pinimg.com/1200x/be/cb/d6/becbd63ef8b2c8d75c5784f9aa063957.jpg", color: "#4a9cff" },
  { id: "kabir", name: "Kabir", avatar: "https://i.pinimg.com/1200x/8a/a2/ad/8aa2adec59dfad961ec44c2d3c3d4e81.jpg", color: "#b06cff" },
  { id: "tara", name: "Tara", avatar: "https://i.pinimg.com/1200x/11/d2/71/11d271057d7aa92e44bcd133754ead0a.jpg", color: "#2fbf71" },
  { id: "zoya", name: "Zoya", color: "#ff5c8a" },
  { id: "dev", name: "Dev", color: "#f2a83a" },
  { id: "isha", name: "Isha", color: "#38c2c8" },
];
const ME: Member = { id: "me", name: "You", avatar: "https://i.pinimg.com/736x/92/e3/1f/92e31f12883ffe47a228f75edeea5c00.jpg", color: "#2fbf71" };
const LABELS = {
  kind: "huddle", talking: "is talking", inCall: "{n} people are in the huddle", join: "Join", notNow: "Not now",
  joining: "Joining…", sharing: "You're sharing your screen", stop: "Stop", leave: "Leave", left: "You left the huddle",
  rejoin: "Rejoin", quiet: "No one is talking", compact: "{n} people",
};
const COLORS = {
  page: "#f2f2f0", card: "#ffffff", text: "#16171a", muted: "#8a8c91", soft: "#f3f3f2", live: "#2fbf71",   // your camera-on ring
  dark: "#1f1f22", leave: "#a8251a", leaveText: "#ffffff", share: "#2f7cf6",
};

export type HuddleCardProps = {
  channel?: string;
  people?: Member[];                     // everyone already in the call
  me?: Member;                           // you
  elapsed?: number;                      // seconds the call has been going (724 = 12:04)
  maxShown?: number;                     // avatars shown before "+N" (4)
  speakingLoop?: boolean;                // people take turns talking (true); false = nobody's ring shows
  width?: number;                        // card width (380); it shrinks to fit narrow screens
  radius?: number;                       // card corner radius (28)
  labels?: Partial<typeof LABELS>;       // {n} = number of people
  colors?: Partial<typeof COLORS>;
  simulate?: boolean;                    // demo: join, mute, share, leave, again; any touch inside stops it (true)
  backdrop?: boolean;                    // the grey demo page around the card (true)
  fontFamily?: string;                   // ("Inter")
  loadFont?: boolean;                    // load fontFamily from Google Fonts (true)
  className?: string;
  style?: CSSProperties;
  onJoin?: () => void;
  onDecline?: () => void;
  onMuteChange?: (muted: boolean) => void;
  onCameraChange?: (on: boolean) => void;
  onShareChange?: (sharing: boolean) => void;
  onLeave?: () => void;
  onRejoin?: () => void;
};

type Phase = "invite" | "split" | "call" | "fold" | "left" | "compact";
const fill = (s: string, n: number) => s.split("{n}").join(String(n));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const initials = (n: string) => n.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();

const Icon = {
  mic: (off: boolean) => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
      <path className="hdc-slash" d="M4 4l16 16" style={{ opacity: off ? 1 : 0 }} /></svg>),
  cam: (on: boolean) => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6.5" width="12.5" height="11" rx="3" /><path d="M15.5 10.5l5-3v9l-5-3" />
      <path className="hdc-slash" d="M4 4l16 16" style={{ opacity: on ? 0 : 1 }} /></svg>),
  share: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12.5" rx="2.5" /><path d="M8.5 20.5h7M12 13.5V8M9.5 10.5L12 8l2.5 2.5" /></svg>),
};

export default function HuddleCard({
  channel = "design-crit", people = PEOPLE, me = ME, elapsed = 724, maxShown = 4, speakingLoop = true,
  width = 380, radius = 28, labels, colors, simulate = true, backdrop = true, fontFamily = "Inter", loadFont = true,
  className, style, onJoin, onDecline, onMuteChange, onCameraChange, onShareChange, onLeave, onRejoin,
}: HuddleCardProps) {
  const L = { ...LABELS, ...labels };
  const C = { ...COLORS, ...colors };
  const [phase, setPhase] = useState<Phase>("invite");
  const [secs, setSecs] = useState(elapsed);
  const [speaker, setSpeaker] = useState(0);
  const [muted, setMuted] = useState(false);
  const [cam, setCam] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [sim, setSim] = useState(simulate);
  const timers = useRef<number[]>([]);
  const cb = useRef({ onJoin, onDecline, onMuteChange, onCameraChange, onShareChange, onLeave, onRejoin });
  cb.current = { onJoin, onDecline, onMuteChange, onCameraChange, onShareChange, onLeave, onRejoin };
  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };

  useEffect(() => {
    if (!loadFont || !fontFamily || typeof document === "undefined") return;
    const id = "hdc-font-" + fontFamily.replace(/\s+/g, "-");
    if (document.getElementById(id)) return;
    const l = document.createElement("link"); l.id = id; l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily)}:wght@400;500&display=swap`;
    document.head.appendChild(l);
  }, [fontFamily, loadFont]);

  // live timer + people taking turns
  useEffect(() => {
    const t = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    if (!speakingLoop || people.length < 1) return;
    const t = window.setInterval(() => setSpeaker((s) => (s + 1) % Math.min(people.length, maxShown)), 2600);
    return () => window.clearInterval(t);
  }, [speakingLoop, people.length, maxShown]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const inCall = phase === "split" || phase === "call";
  const join = () => {
    if (phase === "split" || phase === "call") return;
    const wasLeft = phase === "left";
    setPhase("split");
    // one frame at the Join button's place, then the four pieces spring to their slots
    later(30, () => setPhase("call"));
    (wasLeft ? cb.current.onRejoin : cb.current.onJoin)?.();
  };
  const decline = () => { setPhase("compact"); cb.current.onDecline?.(); };
  const leave = () => {
    if (phase !== "call") return;
    setSharing(false); setCam(false); setPhase("fold");
    later(520, () => setPhase("left"));
    cb.current.onLeave?.();
  };
  const toggleMute = () => { const v = !muted; setMuted(v); cb.current.onMuteChange?.(v); };
  const toggleCam = () => { const v = !cam; setCam(v); cb.current.onCameraChange?.(v); };
  const toggleShare = () => { const v = !sharing; setSharing(v); cb.current.onShareChange?.(v); };

  // demo loop
  const live = useRef({ join, toggleMute, toggleShare, leave }); live.current = { join, toggleMute, toggleShare, leave };
  useEffect(() => {
    if (!sim || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true; const ts: number[] = [];
    const at = (ms: number, f: () => void) => ts.push(window.setTimeout(() => alive && f(), ms));
    const loop = () => {
      at(2600, () => live.current.join());
      at(4800, () => live.current.toggleMute());
      at(6400, () => live.current.toggleMute());
      at(7800, () => live.current.toggleShare());
      at(10200, () => live.current.toggleShare());
      at(11800, () => live.current.leave());
      at(14600, () => { setPhase("invite"); setMuted(false); loop(); });
    };
    loop();
    return () => { alive = false; ts.forEach((t) => window.clearTimeout(t)); };
  }, [sim]);   // eslint-disable-line react-hooks/exhaustive-deps
  const stopSim = () => { if (sim) setSim(false); };

  const shown = people.slice(0, maxShown);
  const total = people.length + (inCall ? 1 : 0);
  const more = people.length - shown.length;
  const talker = speakingLoop ? shown[speaker] : undefined;
  const meTalking = false;

  const ff = `${fontFamily ? `"${fontFamily}", ` : ""}InterVariable, system-ui, -apple-system, sans-serif`;
  const vars = {
    "--hdc-page": backdrop ? C.page : "transparent", "--hdc-card": C.card, "--hdc-text": C.text, "--hdc-muted": C.muted,
    "--hdc-soft": C.soft, "--hdc-live": C.live, "--hdc-dark": C.dark, "--hdc-leave": C.leave, "--hdc-leave-text": C.leaveText,
    "--hdc-share": C.share, "--hdc-w": `${width}px`, "--hdc-r": `${radius}px`, fontFamily: ff,
  } as CSSProperties;

  const face = (m: Member, talk?: boolean, cls = "") => (
    <span key={m.id} className={`hdc-av${talk ? " is-talk" : ""}${cls}`} style={{ "--hdc-c": m.color || C.live } as CSSProperties} title={m.name}>
      {m.avatar ? <img src={m.avatar} alt="" draggable={false} loading="lazy" decoding="async" />
        : <span className="hdc-ini" style={{ background: m.color }}>{initials(m.name)}</span>}
      <span className="hdc-pb" aria-hidden="true"><i /><i /><i /></span>
    </span>
  );

  const pieceCls = `hdc-pieces is-${phase === "split" ? "packed" : phase === "fold" ? "fold" : phase === "call" ? "open" : "hidden"}`;

  return (
    <div className={`hdc${backdrop ? " hdc-bd" : ""}${className ? " " + className : ""}`} style={{ ...vars, ...style }}
      onPointerDownCapture={stopSim} onKeyDownCapture={stopSim}>
      <style>{CSS}</style>
      <section className={`hdc-card${phase === "compact" ? " is-compact" : ""}`} aria-label={`${channel} ${L.kind}`}>
        {phase === "compact" ? (
          <div className="hdc-line">
            <span className="hdc-ch"># {channel} <span>· {L.kind}</span></span>
            <span className="hdc-lmeta">{fill(L.compact, total)}</span>
            <button type="button" className="hdc-mini" onClick={join}>{L.join}</button>
          </div>
        ) : (<>
          <header className="hdc-hd">
            <span className="hdc-ch"># {channel} <span>· {L.kind}</span></span>
            <span className="hdc-live">{clock(secs)}</span>
          </header>
          <div className={`hdc-row${inCall || phase === "fold" ? " is-full" : ""}`}>
            {shown.map((m) => face(m, talker === m))}
            {(inCall || phase === "fold") && face(me, meTalking, ` is-me${cam ? " is-cam" : ""}`)}
            {more > 0 && <span className="hdc-more">+{more}</span>}
          </div>
          <p className="hdc-talk" aria-live="polite">
            {phase === "split" ? <span className="hdc-faint">{L.joining}</span>
              : phase === "left" ? <span>{L.left}</span>
              : talker ? <><b>{talker.name}</b> {L.talking}</> : <span>{L.quiet}</span>}
          </p>
          <div className={`hdc-mid${sharing && phase === "call" ? " is-share" : ""}`}>
            <p className="hdc-title">{fill(L.inCall, total)}</p>
            <div className={`hdc-share${sharing && phase === "call" ? " is-on" : ""}`}>
              <span><i />{L.sharing}</span>
              <button type="button" tabIndex={sharing ? 0 : -1} onClick={toggleShare}>{L.stop}</button>
            </div>
          </div>
          <div className="hdc-foot">
            <div className={`hdc-btns${phase === "invite" || phase === "left" ? "" : " is-gone"}`}>
              {phase === "left"
                ? <button type="button" className="hdc-join is-full" onClick={join}>{L.rejoin}</button>
                : <><button type="button" className="hdc-no" onClick={decline}>{L.notNow}</button>
                  <button type="button" className="hdc-join" onClick={join}>{L.join}</button></>}
            </div>
            <div className={pieceCls} aria-hidden={phase !== "call"}>
              <button type="button" className={`hdc-p hdc-p1${muted ? " is-dark" : ""}`} aria-pressed={muted} aria-label={muted ? "Unmute" : "Mute"}
                tabIndex={phase === "call" ? 0 : -1} onClick={toggleMute}>{Icon.mic(muted)}</button>
              <button type="button" className={`hdc-p hdc-p2${cam ? " is-dark" : ""}`} aria-pressed={cam} aria-label={cam ? "Turn camera off" : "Turn camera on"}
                tabIndex={phase === "call" ? 0 : -1} onClick={toggleCam}>{Icon.cam(cam)}</button>
              <button type="button" className={`hdc-p hdc-p3${sharing ? " is-dark" : ""}`} aria-pressed={sharing} aria-label={sharing ? "Stop sharing" : "Share screen"}
                tabIndex={phase === "call" ? 0 : -1} onClick={toggleShare}>{Icon.share()}</button>
              <button type="button" className="hdc-p hdc-p4" tabIndex={phase === "call" ? 0 : -1} onClick={leave}><span>{L.leave}</span></button>
            </div>
          </div>
        </>)}
      </section>
    </div>
  );
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.hdc) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.hdc) :where(*), :where(.hdc) :where(*)::before, :where(.hdc) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.hdc) :where(ol, ul, menu) { list-style: revert; }
:where(.hdc) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.hdc) :where(a) { color: revert; text-decoration: revert; }
:where(.hdc) :where(b, strong) { font-weight: revert; }
:where(.hdc) :where(small, sub, sup) { font-size: revert; }
:where(.hdc) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.hdc) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.hdc) :where(img, video) { max-width: revert; height: revert; }
:where(.hdc) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.hdc) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.hdc) :where(textarea) { resize: revert; }
:where(.hdc) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.hdc) :where(summary) { display: revert; }
:where(.hdc) ::placeholder { color: revert; opacity: revert; }

.hdc { position: relative; box-sizing: border-box; width: 100%; display: flex; align-items: center; justify-content: center;
  background: var(--hdc-page); color: var(--hdc-text); -webkit-font-smoothing: antialiased; letter-spacing: -0.01em; }
.hdc.hdc-bd { padding: 64px 16px; min-height: 100vh; }
.hdc * { box-sizing: border-box; margin: 0; }
.hdc button { font: inherit; border: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.hdc button:focus-visible { outline: 2px solid rgba(22,23,26,.3); outline-offset: 2px; }
.hdc-card { position: relative; width: min(var(--hdc-w), 100%); min-height: 430px; background: var(--hdc-card); border-radius: var(--hdc-r);
  padding: 24px; display: flex; flex-direction: column; overflow: hidden; container-type: inline-size; transition: min-height .45s cubic-bezier(.2,.8,.2,1); }
.hdc-card.is-compact { min-height: 0; padding: 14px 14px 14px 22px; }
.hdc-hd, .hdc-line { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.hdc-ch { font-size: 15px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hdc-ch span { color: var(--hdc-muted); font-weight: 400; }
.hdc-live, .hdc-lmeta { display: flex; align-items: center; gap: 7px; font-size: 13px; color: #6b6d73; font-variant-numeric: tabular-nums; flex: none; }
.hdc-lmeta { margin-left: auto; }
.hdc-mini { height: 38px; padding: 0 18px; border-radius: 19px; background: var(--hdc-dark); color: #fff; font-size: 14px; font-weight: 500; }
.hdc-line { animation: hdc-in .35s ease both; }
@keyframes hdc-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.hdc-row { display: flex; align-items: center; justify-content: center; gap: 8px; height: 120px; margin: 22px 0 8px; }
.hdc-av { position: relative; width: 52px; height: 52px; flex: none; border-radius: 50%;
  transition: width .45s cubic-bezier(.3,1.4,.5,1), height .45s cubic-bezier(.3,1.4,.5,1), margin .45s cubic-bezier(.3,1.4,.5,1); }
.hdc-av img, .hdc-ini { position: relative; z-index: 1; width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: flex;
  align-items: center; justify-content: center; color: #fff; font-size: 15px; font-weight: 500; }
/* progressive blur around each avatar's edge: sharp in the middle, softer towards the rim */
.hdc-pb { position: absolute; inset: 0; z-index: 2; border-radius: 50%; overflow: hidden; pointer-events: none; }
.hdc-pb i { position: absolute; inset: 0; border-radius: 50%; }
.hdc-pb i:nth-child(1) { backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px);
  -webkit-mask: radial-gradient(closest-side, transparent 58%, #000 74%); mask: radial-gradient(closest-side, transparent 58%, #000 74%); }
.hdc-pb i:nth-child(2) { backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px);
  -webkit-mask: radial-gradient(closest-side, transparent 72%, #000 87%); mask: radial-gradient(closest-side, transparent 72%, #000 87%); }
.hdc-pb i:nth-child(3) { backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  -webkit-mask: radial-gradient(closest-side, transparent 84%, #000 97%); mask: radial-gradient(closest-side, transparent 84%, #000 97%);
  background: radial-gradient(closest-side, transparent 82%, rgba(255,255,255,.16)); }
.hdc-av::before, .hdc-av::after { content: ""; position: absolute; border-radius: 50%; opacity: 0; transition: opacity .3s ease; }
.hdc-av::before { inset: -5px; border: 2.5px solid var(--hdc-c); }
.hdc-av::after { inset: -13px; background: var(--hdc-c); }
.hdc-av.is-talk { width: 66px; height: 66px; margin: 0 6px; }
.hdc-av.is-me { animation: hdc-hop .6s cubic-bezier(.3,1.5,.5,1) both; }
@keyframes hdc-hop { 0% { transform: translateY(46px) scale(.5); opacity: 0; } 100% { transform: none; opacity: 1; } }
.hdc-av.is-me::before { inset: -4px; border: 2px solid var(--hdc-live); }
.hdc-av.is-me.is-cam::before { opacity: 1; }
.hdc-row.is-full { gap: 6px; }
.hdc-row.is-full .hdc-av { width: 46px; height: 46px; }
.hdc-row.is-full .hdc-av.is-talk { width: 60px; height: 60px; margin: 0 5px; }
@container (max-width: 330px) {
  .hdc-row .hdc-av { width: 44px; height: 44px; } .hdc-row .hdc-av.is-talk { width: 56px; height: 56px; margin: 0 4px; }
  .hdc-row.is-full .hdc-av { width: 38px; height: 38px; } .hdc-row.is-full .hdc-av.is-talk { width: 50px; height: 50px; }
  .hdc-row.is-full { gap: 5px; } .hdc-share span { font-size: 13px; }
}
.hdc-more { font-size: 14px; font-weight: 500; color: var(--hdc-muted); margin-left: 4px; }
.hdc-talk { text-align: center; font-size: 14px; color: var(--hdc-muted); min-height: 20px; }
.hdc-talk b { font-weight: 500; color: var(--hdc-text); }
.hdc-faint { opacity: .6; }
.hdc-mid { position: relative; height: 62px; margin-top: 8px; }
.hdc-title { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-size: 22px; font-weight: 400; letter-spacing: -0.02em;
  transition: opacity .3s ease, transform .4s cubic-bezier(.2,.8,.2,1); }
.hdc-mid.is-share .hdc-title { opacity: 0; transform: translateY(-6px); }
.hdc-share { position: absolute; left: 0; right: 0; top: 10px; display: flex; align-items: center; justify-content: space-between;
  height: 44px; padding: 0 6px 0 16px; border-radius: 22px; background: var(--hdc-soft); font-size: 14px; color: #3a3b40;
  opacity: 0; transform: translateY(8px) scale(.98); pointer-events: none; transition: opacity .3s ease, transform .4s cubic-bezier(.3,1.4,.5,1); }
.hdc-share.is-on { opacity: 1; transform: none; pointer-events: auto; }
.hdc-share span { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.hdc-share span i { width: 7px; height: 7px; border-radius: 50%; background: var(--hdc-share); }
.hdc-share button { height: 32px; padding: 0 14px; border-radius: 16px; background: #fff; font-size: 13px; font-weight: 500; color: var(--hdc-text); }
.hdc-foot { position: relative; height: 52px; margin-top: auto; }
.hdc-btns { position: absolute; inset: 0; display: flex; gap: 10px; transition: opacity .2s ease; }
.hdc-btns.is-gone { opacity: 0; pointer-events: none; transition: none; }
.hdc-btns button { flex: 1; height: 52px; border-radius: 26px; font-size: 15px; font-weight: 500; transition: transform .2s ease; }
.hdc-btns button:active { transform: scale(.97); }
.hdc-no { background: var(--hdc-soft); color: #3a3b40; }
.hdc-join { background: var(--hdc-dark); color: #fff; }
.hdc-join.is-full { animation: hdc-in .3s ease both; }
/* the four pieces: packed = sitting exactly on the Join button; open = mic, camera, share, Leave */
.hdc-pieces { position: absolute; inset: 0; }
.hdc-p { position: absolute; top: 0; height: 52px; border-radius: 26px; padding: 0; display: flex; align-items: center; justify-content: center;
  background: var(--hdc-soft); color: var(--hdc-text);
  transition: left .62s cubic-bezier(.3,1.35,.45,1), width .62s cubic-bezier(.3,1.35,.45,1), background .35s ease, color .35s ease, opacity .2s ease; }
.hdc-p svg { width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;
  transition: opacity .25s ease .25s; overflow: visible; }
.hdc-slash { transition: opacity .2s ease; }
.hdc-p span { font-size: 15px; font-weight: 500; white-space: nowrap; transition: opacity .25s ease .25s; }
.hdc-p.is-dark { background: var(--hdc-dark); color: #fff; }
.hdc-p4 { background: var(--hdc-leave); color: var(--hdc-leave-text); }
.hdc-p:active { transform: scale(.95); }
.hdc-pieces.is-open .hdc-p1 { left: calc(50% - 144px); width: 52px; }
.hdc-pieces.is-open .hdc-p2 { left: calc(50% - 80px); width: 52px; }
.hdc-pieces.is-open .hdc-p3 { left: calc(50% - 16px); width: 52px; }
.hdc-pieces.is-open .hdc-p4 { left: calc(50% + 48px); width: 96px; }
.hdc-pieces.is-packed .hdc-p, .hdc-pieces.is-hidden .hdc-p { left: calc(50% + 5px); width: calc(50% - 5px); background: var(--hdc-dark); color: #fff; }
.hdc-pieces.is-packed .hdc-p svg, .hdc-pieces.is-packed .hdc-p span, .hdc-pieces.is-hidden .hdc-p svg, .hdc-pieces.is-hidden .hdc-p span { opacity: 0; transition-delay: 0s; }
.hdc-pieces.is-fold .hdc-p { left: 0; width: 100%; background: var(--hdc-dark); color: #fff; }
.hdc-pieces.is-fold .hdc-p svg, .hdc-pieces.is-fold .hdc-p span { opacity: 0; transition-delay: 0s; }
.hdc-pieces.is-hidden { visibility: hidden; }
.hdc-pieces.is-hidden .hdc-p { transition: none; }
@media (prefers-reduced-motion: reduce) { .hdc *, .hdc *::before, .hdc *::after { transition-duration: .01ms !important; animation-duration: .01ms !important; } }
`;
```
