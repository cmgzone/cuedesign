# Prompt: "CdPlayer", a music card with a CD peeking out of its top

Copy everything below the line into any AI coding agent.

---

> Kit-ready: the component file in this prompt is complete (CSS inside) and carries a small "kit-shield" block, so it renders the same on kit.cuedesign.space (Next.js + Tailwind) as on a plain page.

Build a React + TypeScript component, `CdPlayer.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides. No packages (plain React + CSS).

> **For the agent:** in a real page render only the card, with the user's own songs: `<CdPlayer backdrop={false} autoplay={false} tracks={myTracks} />`. Never ship the sample songs, covers or lyrics, and never ship the light demo page around the card.

> **What the user gets:** one white music card. The light page round it (`#f4f4f1`, min-height 100vh, card centred) is **only the demo backdrop**; `backdrop={false}` = just the card, sitting on your own page.
> - **Card:** 380 x 380 (`size`), corner radius 24% of the width, `#ffffff`, a 1px hairline `rgba(0,0,0,.06)` inside the edge. No shadow.
> - **The disc:** 90% of the card wide, its centre 3.5% of the width below the card's top edge, so only its lower half shows. The cover fills the disc; on top, fine pressed grooves (a ring every 3px, white at 3.5%, screen blend) and two soft light streaks (a conic sheen, 16% and 12% white). Centre hub: 34% of the disc, a clear ring (white 26%, 2px backdrop blur), a grey ring (`#ececea`, 64% of the hub, 1px white edge) and a hole the card's colour (30%).
> - **Turning:** one turn every 9s (`spinSeconds`) while playing; it stops in place on pause. **Speed blur:** six copies of the cover trail behind it, each turned a little more (0.7deg apart while playing, 3.6deg while it rolls or is dragged), opacity .5 / .38 / .28 / .2 / .13 / .08, each blurred 1.2px. Rotation moves the rim more than the centre, so the smear grows toward the edge. No speed blur while the disc is open.
> - **Under the disc:** four 2px bars (`#6b6b70`) that bounce while playing (tap = play / pause); the artist (Inter 400, 17px, `#8d8d92`); the song (Inter 500, 21px, -0.025em, `#0f0f10`); a 44 x 3px progress line; the time (Inter 500, 17px, tabular figures, the length in grey 400) and a plain grey text **"Lyrics"** next to it. No icons, no boxes.
> - **Tap the disc:** in 800ms (`cubic-bezier(.22,.9,.24,1)`) it moves to the card's centre and grows 1.62x so it covers the whole card. The hub stays its own size (it shrinks back by .62 as the disc grows). The text fades and drops 24px. **No text on the open disc.** The card's edges get a soft gaussian blur in two layers (5px from 68% of the radius out, 16px from 82%), fading in over 700ms. Tap the hub, or press Esc, to close; a tap anywhere else on the open disc plays / pauses.
> - **Changing song:** drag the disc sideways (open or closed). It follows your finger and leans (0.6deg per px). Past 70px (`swipeDistance`) it rolls off: 380ms out to 1.15 card widths and 230deg, then the next disc rolls in from the other side in 620ms with a soft stop. Left = next, right = previous. Arrow keys do the same. The new name rises in 8px.
> - **Lyrics:** "Lyrics" swaps the artist, song and progress line (they lift 6px and fade) for three lines in the same space: the line being sung in the middle (`#0f0f10`, 500), the lines around it light (`#b9b9bd`), fading out top and bottom. Lines are 27px tall and slide up as the song goes on (700ms). The text becomes "Hide". Lyrics are never shown on the open disc.
> - **Demo tour (`autoplay`, on with the backdrop):** while nobody touches the card it shows every move in a loop: open the disc (after 1.8s), roll to the next song (2.6s later), close (2.2s), show the lyrics on a fresh line (1.5s), hide them (4.6s), roll to the next song (1.3s), wait 2.4s, again. The first touch, click, key or scroll stops it at once; it starts again after `autoplayIdle` ms (6000) without a touch (`0` = never).
> - **Audio:** give a song `src` and it really plays (the length comes from the file). Without `src` the time is simulated, one second per second, paused while the tab is hidden.
> - **Reduced motion** (system setting): no demo tour, the disc doesn't turn, songs swap without rolling, no speed blur.
> - **Callbacks:** `onTrackChange(index, track)`, `onPlayChange(playing)`, `onOpenChange(open)`, `onLyricsChange(shown)`, `onSwipe(direction)`, `onTimeUpdate(time, duration)`.

## Using it

```tsx
// the demo: sample songs, tour on, light page around it
<CdPlayer />

// on your page, with your songs
const myTracks = [
  {
    title: "Your song",
    artist: "Your artist",
    cover: "/covers/song-1.jpg",
    duration: 184,
    src: "/audio/song-1.mp3",
    lyrics: [
      { time: 6, text: "First line" },
      { time: 11.5, text: "Second line" },
    ],
  },
]
<CdPlayer backdrop={false} autoplay={false} tracks={myTracks} onTrackChange={(i, t) => console.log(i, t.title)} />
```

`lyrics` can also be plain lines (`string[]`): they run every `lyricEvery` seconds from `lyricStart`, repeating through the song. Leave `lyrics` out and the "Lyrics" text is hidden.

## Make it yours

- The light page round the card is only the demo backdrop: `backdrop={false}` gives just the card, on your own page.
- The four songs, covers and lyrics are samples (`SAMPLE_TRACKS`): pass your own `tracks`.
- Turn the demo tour off with `autoplay={false}`; it is off by default when `backdrop={false}`.
- Drive it from your app with the controlled props `index`, `playing`, `open`, `lyrics` (plus their callbacks).

## Props

| Prop | Default | What it does |
|---|---|---|
| `tracks` | four sample songs | `{ title, artist, cover, duration, src?, lyrics? }[]` |
| `index` / `defaultIndex` | (uncontrolled) / `0` | Current song |
| `playing` / `defaultPlaying` | (uncontrolled) / `true` | Playing or paused |
| `open` / `defaultOpen` | (uncontrolled) / `false` | Disc grown over the card |
| `lyrics` / `defaultLyrics` | (uncontrolled) / `false` | Lyrics in place of the name |
| `startAt` | `75` | Where the first song starts, in seconds (demo) |
| `autoNext` | `true` | Next song when one ends |
| `autoplay` | same as `backdrop` | Demo tour while nobody touches it |
| `autoplayIdle` | `6000` | ms without a touch before the tour comes back (`0` = never) |
| `size` | `380` | Card width and height, px |
| `spinSeconds` | `9` | Seconds per turn of the disc |
| `speedBlur` | `true` | Speed blur on the turning disc |
| `edgeBlur` | `true` | Soft blur at the card's edges while open |
| `lyricEvery` / `lyricStart` | `6` / `4` | Timing for plain-text lyrics, seconds |
| `swipeDistance` | `70` | Px to drag before the song changes |
| `lyricsLabel` / `hideLabel` | `"Lyrics"` / `"Hide"` | The lyrics text |
| `playLabel` / `pauseLabel` | `"Play"` / `"Pause"` | Screen-reader labels of the bars |
| `cardColor` | `#ffffff` | Card and the hub's hole |
| `textColor` / `mutedColor` | `#0f0f10` / `#8d8d92` | Song and time / artist and grey text |
| `lyricColor` | `#b9b9bd` | Lyric lines around the sung one |
| `barColor` / `trackColor` | `#6b6b70` / `#e6e6e3` | Bars and progress fill / progress track |
| `hubColor` | `#ececea` | The hub's grey ring |
| `backdrop` / `background` | `true` / `#f4f4f1` | Demo page round the card |
| `fontFamily` / `loadFont` | Inter / `true` | Font; loads Inter 400 + 500 from Google Fonts |
| `className` / `style` | | On the root |
| `onTrackChange(index, track)` | | A new song is on |
| `onPlayChange(playing)` | | Play / pause changed |
| `onOpenChange(open)` | | Disc opened / closed |
| `onLyricsChange(shown)` | | Lyrics shown / hidden |
| `onSwipe(direction)` | | Disc swiped (1 next, -1 previous) |
| `onTimeUpdate(time, duration)` | | Every second while playing |

## The complete file: `CdPlayer.tsx`

```tsx
"use client"
/**
 * CdPlayer: a music card with a CD peeking out of its top (React 18/19 + TypeScript, no dependencies).
 *
 * A white rounded card. The top half of a CD sticks out of the card's top edge and turns while the song plays
 * (with a light speed blur, like a real spinning disc). Under it: four small bars (play / pause), the artist,
 * the song, a short progress line and the time, with a plain "Lyrics" text next to the time.
 *   - Tap the disc: it grows over the whole card (no text on top, a soft blur at the card's edges).
 *     Tap the centre hub (or press Esc) to close it.
 *   - Swipe the disc left / right (open or closed), or press the arrow keys: it rolls off and the next song
 *     rolls in.
 *   - Tap the bars (or Space, or the open disc): play / pause.
 *   - Tap "Lyrics": the artist and song make way for three lines of lyrics, the line being sung in the middle,
 *     moving up as the song goes on. "Hide" brings the name back.
 *
 * Demo tour (autoplay, on by default with the backdrop): while nobody touches it, the card shows everything by
 * itself: opens the disc, rolls to the next song, closes, shows the lyrics, rolls again, and loops. The first
 * touch, click or key stops the tour; it starts again after `autoplayIdle` ms without any touch.
 *
 * What you get: the card itself. The light page round it is only the demo backdrop (min-height 100vh,
 * card centred); backdrop={false} = just the card, sitting on your own page. The four songs, covers and
 * lyrics are sample data: pass your own `tracks` (with `src` for real audio). Without `src`, time is simulated.
 * Reduced motion (system setting): no demo tour, the disc does not turn, songs swap without rolling, no blur.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

export type LyricLine = { time: number; text: string }

export type CdTrack = {
  title: string
  artist: string
  /** Picture on the disc (a square-ish image works best). */
  cover: string
  /** Length in seconds (used when there's no `src`, or until the audio reports its own length). */
  duration: number
  /** Audio file. Leave out to simulate the time. */
  src?: string
  /** Timed lines ({ time in seconds, text }), or plain lines that run every `lyricEvery` seconds. */
  lyrics?: LyricLine[] | string[]
}

export type CdPlayerProps = {
  /** The songs. Default: four sample songs with lyrics. */
  tracks?: CdTrack[]
  /** Controlled: index of the current song. */
  index?: number
  /** Uncontrolled: song to start on. */
  defaultIndex?: number
  /** Controlled: playing or paused. */
  playing?: boolean
  defaultPlaying?: boolean
  /** Controlled: disc grown over the card. */
  open?: boolean
  defaultOpen?: boolean
  /** Controlled: lyrics shown in place of the name. */
  lyrics?: boolean
  defaultLyrics?: boolean
  /** Where the first song starts, in seconds (demo). */
  startAt?: number
  /** Go to the next song when one ends. */
  autoNext?: boolean
  /** Demo tour while nobody touches the card. Default: on when `backdrop` is on. */
  autoplay?: boolean
  /** ms without a touch before the tour starts again (0 = never after the first touch). */
  autoplayIdle?: number
  /** Card width in px (height is the same). */
  size?: number
  /** Seconds per turn of the disc. */
  spinSeconds?: number
  /** Light speed blur on the turning disc (stronger while it rolls). Off while the disc is open. */
  speedBlur?: boolean
  /** Soft blur at the card's edges while the disc is open. */
  edgeBlur?: boolean
  /** Plain lyric lines: seconds per line, and when the first one starts. */
  lyricEvery?: number
  lyricStart?: number
  /** Px the disc must be dragged to change song. */
  swipeDistance?: number
  /** Texts. */
  lyricsLabel?: string
  hideLabel?: string
  playLabel?: string
  pauseLabel?: string
  /** Colours. */
  cardColor?: string
  textColor?: string
  mutedColor?: string
  lyricColor?: string
  barColor?: string
  trackColor?: string
  hubColor?: string
  /** Light page round the card (demo only). false = just the card on your page. */
  backdrop?: boolean
  background?: string
  fontFamily?: string
  /** Load Inter from Google Fonts. */
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  /** A new song is on (index, song). */
  onTrackChange?: (index: number, track: CdTrack) => void
  /** Play / pause changed. */
  onPlayChange?: (playing: boolean) => void
  /** Disc opened / closed. */
  onOpenChange?: (open: boolean) => void
  /** Lyrics shown / hidden. */
  onLyricsChange?: (shown: boolean) => void
  /** The disc was swiped (1 = next, -1 = previous). */
  onSwipe?: (direction: 1 | -1) => void
  /** Every second while playing: current time and length, in seconds. */
  onTimeUpdate?: (time: number, duration: number) => void
}

const IMG = [
  "https://i.pinimg.com/736x/7d/32/70/7d3270bf0136a1b42b6b4f5e73c05ebc.jpg",
  "https://i.pinimg.com/736x/9b/20/c7/9b20c7e85d96d3485020e2333cb95373.jpg",
  "https://i.pinimg.com/736x/92/e3/1f/92e31f12883ffe47a228f75edeea5c00.jpg",
  "https://i.pinimg.com/736x/2a/97/46/2a974665b38d340161f5f322736532b4.jpg",
]

export const SAMPLE_TRACKS: CdTrack[] = [
  { title: "Slow Orbit", artist: "Mira Vale", duration: 146, cover: IMG[0], lyrics: ["Hold the light a little longer", "we were drifting past the moon", "every window turning amber", "every street a quiet tune", "spin me slow, don't let it end", "the night is round and so are we", "spin me slow, around again", "and leave the morning out at sea"] },
  { title: "Paper Tides", artist: "June Hollow", duration: 203, cover: IMG[1], lyrics: ["Folded notes along the shoreline", "every word gets washed away", "I keep writing you in pencil", "so the rain can have its say", "paper tides, paper tides", "carry me where the ink runs blue", "paper tides, paper tides", "I'll fold another one for you"] },
  { title: "Neon Pastures", artist: "Otto Fern", duration: 178, cover: IMG[2], lyrics: ["Green lights humming in the meadow", "cattle sleeping under signs", "we ran barefoot through the glow", "counting cars instead of time", "oh, the fields are lit tonight", "every flower plugged into the sky", "oh, the fields are lit tonight", "and nobody asks us why"] },
  { title: "Late Ferry", artist: "Sable Twin", duration: 231, cover: IMG[3], lyrics: ["Missed the last one by a minute", "watched it shrinking on the bay", "you said stay, the dog said stay", "so we sat and let it fade", "late ferry, take your time", "we've got coffee and a coat", "late ferry, take your time", "we'll be on the morning boat"] },
]

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.cdp) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.cdp) :where(*), :where(.cdp) :where(*)::before, :where(.cdp) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.cdp) :where(ol, ul, menu) { list-style: revert; }
:where(.cdp) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.cdp) :where(a) { color: revert; text-decoration: revert; }
:where(.cdp) :where(b, strong) { font-weight: revert; }
:where(.cdp) :where(small, sub, sup) { font-size: revert; }
:where(.cdp) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.cdp) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.cdp) :where(img, video) { max-width: revert; height: revert; }
:where(.cdp) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.cdp) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.cdp) :where(textarea) { resize: revert; }
:where(.cdp) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.cdp) :where(summary) { display: revert; }
:where(.cdp) ::placeholder { color: revert; opacity: revert; }

.cdp{width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-family:var(--cdp-font);-webkit-font-smoothing:antialiased}
.cdp.cdp-bd{min-height:100vh;padding:40px 20px;background:var(--cdp-page)}
.cdp-card{--ease:cubic-bezier(.22,.9,.24,1);position:relative;width:var(--W);height:var(--W);max-width:100%;border-radius:calc(var(--W)*.24);
  background:var(--cdp-card);overflow:hidden;isolation:isolate;user-select:none;-webkit-user-select:none;
  outline:1px solid rgba(0,0,0,.06);outline-offset:-1px;flex:none}
.cdp-card:focus-visible{outline:2px solid var(--cdp-text);outline-offset:3px}
.cdp-pos{position:absolute;left:50%;top:50%;width:calc(var(--W)*.9);aspect-ratio:1;
  transform:translate(-50%,-50%) translateY(calc(var(--W)*-.5 + var(--W)*.035)) scale(1);
  transition:transform .8s var(--ease);z-index:1;cursor:pointer;touch-action:pan-y}
.cdp-card.cdp-open .cdp-pos{transform:translate(-50%,-50%) scale(1.62)}
.cdp-roll{width:100%;height:100%;will-change:transform}
.cdp-spin{position:relative;width:100%;height:100%;border-radius:50%;overflow:hidden;background:#1a1a1c;
  animation:cdp-turn var(--spin) linear infinite;animation-play-state:paused}
.cdp-card.cdp-on .cdp-spin{animation-play-state:running}
@keyframes cdp-turn{to{transform:rotate(360deg)}}
.cdp-spin .cdp-im{position:absolute;inset:0;background-position:center;background-size:cover;background-repeat:no-repeat;pointer-events:none}
.cdp-spin .cdp-g{opacity:0;filter:blur(1.2px);transition:opacity .5s ease,transform .5s var(--ease)}
.cdp-card{--mb:0deg}
.cdp-card.cdp-sb.cdp-on{--mb:.7deg}
.cdp-card.cdp-sb.cdp-fast{--mb:3.6deg}
.cdp-card.cdp-sb.cdp-on .cdp-spin .cdp-g,.cdp-card.cdp-sb.cdp-fast .cdp-spin .cdp-g{opacity:var(--go)}
.cdp-card.cdp-open .cdp-spin .cdp-g{opacity:0}
.cdp-spin .cdp-g1{--go:.5;transform:rotate(calc(var(--mb)*-1))}
.cdp-spin .cdp-g2{--go:.38;transform:rotate(calc(var(--mb)*-2))}
.cdp-spin .cdp-g3{--go:.28;transform:rotate(calc(var(--mb)*-3))}
.cdp-spin .cdp-g4{--go:.2;transform:rotate(calc(var(--mb)*-4))}
.cdp-spin .cdp-g5{--go:.13;transform:rotate(calc(var(--mb)*-5))}
.cdp-spin .cdp-g6{--go:.08;transform:rotate(calc(var(--mb)*-6))}
.cdp-spin::before{content:"";position:absolute;inset:0;border-radius:50%;
  background:repeating-radial-gradient(circle at 50% 50%,rgba(255,255,255,0) 0 2px,rgba(255,255,255,.035) 2px 3px);mix-blend-mode:screen}
.cdp-spin::after{content:"";position:absolute;inset:0;border-radius:50%;
  background:conic-gradient(from 20deg,rgba(255,255,255,0) 0deg,rgba(255,255,255,.16) 30deg,rgba(255,255,255,0) 70deg,rgba(255,255,255,0) 180deg,rgba(255,255,255,.12) 215deg,rgba(255,255,255,0) 255deg)}
.cdp-hub{position:absolute;left:50%;top:50%;width:34%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;
  background:rgba(255,255,255,.26);z-index:2;display:grid;place-items:center;
  -webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);transition:transform .8s var(--ease)}
.cdp-card.cdp-open .cdp-hub{transform:translate(-50%,-50%) scale(.62)}
.cdp-hub::before{content:"";width:64%;aspect-ratio:1;border-radius:50%;background:var(--cdp-hub);box-sizing:border-box;border:1px solid rgba(255,255,255,.7)}
.cdp-hub::after{content:"";position:absolute;width:30%;aspect-ratio:1;border-radius:50%;background:var(--cdp-card);border:1px solid rgba(0,0,0,.06);box-sizing:border-box}
.cdp-info{position:absolute;left:0;right:0;bottom:calc(var(--W)*.1);text-align:center;z-index:0;transition:opacity .45s ease,transform .8s var(--ease)}
.cdp-card.cdp-open .cdp-info{opacity:0;transform:translateY(24px);pointer-events:none}
.cdp-eq{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:3.5px;height:18px;padding:6px 10px;margin-bottom:14px}
.cdp-eq:focus-visible{outline:2px solid var(--cdp-text);border-radius:6px}
.cdp-eq i{display:block;width:2px;border-radius:1px;background:var(--cdp-bar);height:9px;transition:height .3s}
.cdp-eq i:nth-child(1){height:10px}.cdp-eq i:nth-child(2){height:16px}.cdp-eq i:nth-child(3){height:7px}.cdp-eq i:nth-child(4){height:13px}
.cdp-card.cdp-on .cdp-eq i{animation:cdp-bar .9s ease-in-out infinite alternate}
.cdp-card.cdp-on .cdp-eq i:nth-child(2){animation-delay:-.3s}.cdp-card.cdp-on .cdp-eq i:nth-child(3){animation-delay:-.55s}.cdp-card.cdp-on .cdp-eq i:nth-child(4){animation-delay:-.15s}
@keyframes cdp-bar{0%{height:4px}100%{height:17px}}
.cdp-stage{position:relative;height:74px}
.cdp-meta{position:absolute;inset:0;transition:opacity .35s ease,transform .5s var(--ease)}
.cdp-artist{font-size:17px;color:var(--cdp-muted);letter-spacing:-.015em;line-height:1.2}
.cdp-title{margin-top:8px;font-size:21px;font-weight:500;color:var(--cdp-text);letter-spacing:-.025em;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 calc(var(--W)*.1)}
.cdp-prog{width:44px;height:3px;border-radius:2px;background:var(--cdp-track);margin:12px auto 0;overflow:hidden}
.cdp-prog b{display:block;height:100%;background:var(--cdp-bar);border-radius:2px;transition:width .9s linear}
.cdp-swap .cdp-artist,.cdp-swap .cdp-title{animation:cdp-in .5s var(--ease)}
@keyframes cdp-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.cdp-lyr{position:absolute;left:calc(var(--W)*.1);right:calc(var(--W)*.1);top:-4px;bottom:-4px;overflow:hidden;opacity:0;pointer-events:none;
  transform:translateY(6px);transition:opacity .35s ease,transform .5s var(--ease);
  -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 30%,#000 70%,transparent 100%);
          mask-image:linear-gradient(180deg,transparent 0,#000 30%,#000 70%,transparent 100%)}
.cdp-info.cdp-ly .cdp-meta{opacity:0;transform:translateY(-6px);pointer-events:none}
.cdp-info.cdp-ly .cdp-lyr{opacity:1;transform:none}
.cdp-lines{transition:transform .7s var(--ease)}
.cdp-lines p{margin:0;height:27px;line-height:27px;font-size:16px;letter-spacing:-.015em;color:var(--cdp-lyric);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .5s ease}
.cdp-lines p.cdp-cur{color:var(--cdp-text);font-weight:500}
.cdp-time{margin-top:10px;font-size:17px;font-weight:500;color:var(--cdp-text);font-variant-numeric:tabular-nums;letter-spacing:-.01em;line-height:1.2}
.cdp-time span{color:var(--cdp-muted);font-weight:400}
.cdp-lt{all:unset;cursor:pointer;margin-left:12px;font-size:14px;font-weight:400;color:var(--cdp-muted);letter-spacing:-.01em;transition:color .2s}
.cdp-lt:hover,.cdp-info.cdp-ly .cdp-lt{color:var(--cdp-text)}
.cdp-lt:focus-visible{outline:2px solid var(--cdp-text);border-radius:4px}
.cdp-edge{position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .7s ease .1s;
  -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  -webkit-mask-image:radial-gradient(closest-side,transparent 82%,rgba(0,0,0,.6) 100%,#000 120%);
          mask-image:radial-gradient(closest-side,transparent 82%,rgba(0,0,0,.6) 100%,#000 120%)}
.cdp-edge.cdp-e2{-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);
  -webkit-mask-image:radial-gradient(closest-side,transparent 68%,#000 100%);mask-image:radial-gradient(closest-side,transparent 68%,#000 100%)}
.cdp-card.cdp-open.cdp-eb .cdp-edge{opacity:1}
@media (prefers-reduced-motion: reduce){
  .cdp-spin{animation:none}
  .cdp-spin .cdp-g{display:none}
  .cdp-pos,.cdp-hub,.cdp-info,.cdp-lines,.cdp-meta,.cdp-lyr{transition-duration:.01s}
  .cdp-card.cdp-on .cdp-eq i{animation:none}
}
`

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
const LINE_H = 27

function useControl<T>(value: T | undefined, initial: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = useState<T>(initial)
  const controlled = value !== undefined
  const cur = controlled ? (value as T) : inner
  const set = useCallback((v: T) => { if (!controlled) setInner(v); onChange?.(v) }, [controlled, onChange])
  return [cur, set]
}

export default function CdPlayer({
  tracks = SAMPLE_TRACKS,
  index,
  defaultIndex = 0,
  playing,
  defaultPlaying = true,
  open,
  defaultOpen = false,
  lyrics,
  defaultLyrics = false,
  startAt = 75,
  autoNext = true,
  autoplay,
  autoplayIdle = 6000,
  size = 380,
  spinSeconds = 9,
  speedBlur = true,
  edgeBlur = true,
  lyricEvery = 6,
  lyricStart = 4,
  swipeDistance = 70,
  lyricsLabel = "Lyrics",
  hideLabel = "Hide",
  playLabel = "Play",
  pauseLabel = "Pause",
  cardColor = "#ffffff",
  textColor = "#0f0f10",
  mutedColor = "#8d8d92",
  lyricColor = "#b9b9bd",
  barColor = "#6b6b70",
  trackColor = "#e6e6e3",
  hubColor = "#ececea",
  backdrop = true,
  background = "#f4f4f1",
  fontFamily = "Inter, ui-sans-serif, system-ui, sans-serif",
  loadFont = true,
  className,
  style,
  onTrackChange,
  onPlayChange,
  onOpenChange,
  onLyricsChange,
  onSwipe,
  onTimeUpdate,
}: CdPlayerProps) {
  const list = tracks.length ? tracks : SAMPLE_TRACKS
  const tour = autoplay ?? backdrop

  const [cur, setCur] = useControl<number>(index, Math.min(defaultIndex, list.length - 1), undefined)
  const [isPlaying, setPlaying] = useControl<boolean>(playing, defaultPlaying, onPlayChange)
  const [isOpen, setOpen] = useControl<boolean>(open, defaultOpen, onOpenChange)
  const [showLyrics, setLyrics] = useControl<boolean>(lyrics, defaultLyrics, onLyricsChange)
  const [t, setT] = useState(startAt)
  const [dur, setDur] = useState(list[0]?.duration ?? 0)
  const [fast, setFast] = useState(false)
  const [swapKey, setSwapKey] = useState(0)

  const idx = ((cur % list.length) + list.length) % list.length
  const track = list[idx]

  const cardRef = useRef<HTMLDivElement>(null)
  const rollRef = useRef<HTMLDivElement>(null)
  const linesRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const busy = useRef(false)
  const idxRef = useRef(idx); idxRef.current = idx
  const dragX = useRef(0)
  const down = useRef<{ x: number; dx: number; hub: boolean; moved: boolean } | null>(null)
  const touched = useRef(0)
  const reduced = useRef(false)
  const live = useRef({ isOpen, isPlaying, showLyrics }); live.current = { isOpen, isPlaying, showLyrics }

  useEffect(() => { reduced.current = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches }, [])

  useEffect(() => {
    if (!loadFont || typeof document === "undefined" || !/Inter/.test(fontFamily)) return
    const id = "cdp-inter"
    if (document.getElementById(id)) return
    const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"
    document.head.appendChild(l)
  }, [loadFont, fontFamily])

  useEffect(() => { list.forEach((tr) => { const i = new Image(); i.src = tr.cover }) }, [list])

  // a new song: reset its time, length and the name's little rise
  const first = useRef(true)
  useEffect(() => {
    setDur(track.duration)
    if (first.current) { first.current = false; return }
    setT(0); setSwapKey((k) => k + 1)
  }, [idx]) // eslint-disable-line react-hooks/exhaustive-deps

  // real audio when the song has a src
  useEffect(() => {
    const a = audioRef.current
    if (!a || !track.src) return
    if (isPlaying) a.play().catch(() => {})
    else a.pause()
  }, [isPlaying, track.src, idx])

  // simulated clock (no src): one tick a second, quiet while the tab is hidden
  const go = useRef<(d: 1 | -1) => void>(() => {})
  useEffect(() => {
    if (track.src || !isPlaying) return
    const id = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return
      setT((s) => s + 1)
    }, 1000)
    return () => clearInterval(id)
  }, [isPlaying, track.src])

  useEffect(() => {
    onTimeUpdate?.(t, dur)
    if (dur && t >= dur) { if (autoNext) go.current(1); else { setT(dur); setPlaying(false) } }
  }, [t]) // eslint-disable-line react-hooks/exhaustive-deps

  const changeTo = useCallback((d: 1 | -1) => {
    const n = (idxRef.current + d + list.length) % list.length
    setCur(n); onTrackChange?.(n, list[n])
  }, [list, setCur, onTrackChange])

  // the disc rolls off one side and the next one rolls in
  const change = useCallback(async (d: 1 | -1) => {
    const el = rollRef.current, card = cardRef.current
    if (busy.current || !el || !card) return
    if (reduced.current || typeof el.animate !== "function") { changeTo(d); return }
    busy.current = true; setFast(true)
    const W = card.offsetWidth, from = dragX.current
    const out = el.animate([
      { transform: `translateX(${from}px) rotate(${from * 0.6}deg)` },
      { transform: `translateX(${-d * W * 1.15}px) rotate(${-d * 230}deg)` },
    ], { duration: 380, easing: "cubic-bezier(.5,0,.75,.3)", fill: "forwards" })
    try { await out.finished } catch { /* cancelled */ }
    changeTo(d)
    const inn = el.animate([
      { transform: `translateX(${d * W * 1.15}px) rotate(${d * 230}deg)` },
      { transform: "translateX(0) rotate(0)" },
    ], { duration: 620, easing: "cubic-bezier(.2,.9,.25,1)", fill: "forwards" })
    out.cancel()
    try { await inn.finished } catch { /* cancelled */ }
    inn.cancel(); el.style.transform = ""; dragX.current = 0
    busy.current = false; setFast(false)
  }, [changeTo])
  go.current = change

  // lyrics: timed lines, or plain lines spread every `lyricEvery` seconds through the song
  const lines = useMemo<LyricLine[]>(() => {
    const L = track.lyrics || []
    if (!L.length) return []
    if (typeof L[0] !== "string") return L as LyricLine[]
    const plain = L as string[], out: LyricLine[] = []
    const n = Math.max(plain.length, Math.ceil((track.duration - lyricStart) / lyricEvery))
    for (let i = 0; i < n; i++) out.push({ time: lyricStart + i * lyricEvery, text: plain[i % plain.length] })
    return out
  }, [track, lyricEvery, lyricStart])
  let lineAt = -1
  for (let i = 0; i < lines.length; i++) { if (lines[i].time <= t) lineAt = i; else break }

  const [boxH, setBoxH] = useState(82)
  useEffect(() => { const b = linesRef.current?.parentElement; if (b && b.offsetHeight) setBoxH(b.offsetHeight) }, [showLyrics])
  const linesY = boxH / 2 - LINE_H / 2 - Math.max(lineAt, 0) * LINE_H

  const markTouch = () => { touched.current = Date.now() }

  // pointer on the disc: tap opens / closes / pauses, a sideways drag changes the song
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    markTouch()
    if (busy.current) return
    down.current = { x: e.clientX, dx: 0, hub: !!(e.target as HTMLElement).closest(".cdp-hub"), moved: false }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = down.current; if (!d) return
    d.dx = e.clientX - d.x
    if (Math.abs(d.dx) > 6) d.moved = true
    if (d.moved && rollRef.current) {
      setFast(true)
      const x = d.dx * 0.9
      rollRef.current.style.transform = `translateX(${x}px) rotate(${x * 0.6}deg)`; dragX.current = x
    }
  }
  const onUp = () => {
    const d = down.current; if (!d) return
    down.current = null
    if (!d.moved) {
      if (!live.current.isOpen) setOpen(true)
      else if (d.hub) setOpen(false)
      else setPlaying(!live.current.isPlaying)
      return
    }
    if (Math.abs(d.dx) > swipeDistance) { const dir: 1 | -1 = d.dx < 0 ? 1 : -1; onSwipe?.(dir); change(dir); return }
    setFast(false)
    const el = rollRef.current, x = dragX.current
    if (el) {
      if (typeof el.animate === "function") el.animate([{ transform: `translateX(${x}px) rotate(${x * 0.6}deg)` }, { transform: "translateX(0) rotate(0)" }], { duration: 420, easing: "cubic-bezier(.2,.9,.25,1)" })
      el.style.transform = ""
    }
    dragX.current = 0
  }

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    markTouch()
    if (e.key === "Escape") setOpen(false)
    else if (e.key === "ArrowRight") { onSwipe?.(1); change(1) }
    else if (e.key === "ArrowLeft") { onSwipe?.(-1); change(-1) }
    else if (e.key === " " && e.target === e.currentTarget) { e.preventDefault(); setPlaying(!isPlaying) }
  }

  // demo tour: shows every move while nobody touches the card; any touch stops it, it returns after autoplayIdle
  useEffect(() => {
    if (!tour) return
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let stop = false
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
    const idle = () => touched.current === 0 || (autoplayIdle > 0 && Date.now() - touched.current >= autoplayIdle)
    const step = async (ms: number) => {
      const end = Date.now() + ms
      while (Date.now() < end) { await sleep(120); if (stop) return false; if (!idle()) return false }
      return !stop && idle()
    }
    ;(async () => {
      while (!stop) {
        if (!idle()) { await sleep(400); continue }
        if (live.current.isOpen) setOpen(false)
        if (live.current.showLyrics) setLyrics(false)
        if (!live.current.isPlaying) setPlaying(true)
        if (!(await step(1800))) continue
        setOpen(true)
        if (!(await step(2600))) continue
        await go.current(1)
        if (!(await step(2200))) continue
        setOpen(false)
        if (!(await step(1500))) continue
        const L = linesRefData.current
        const nxt = L.find((l) => l.time > tRef.current + 1)
        if (nxt) setT(Math.max(0, nxt.time - 1))
        setLyrics(true)
        if (!(await step(4600))) continue
        setLyrics(false)
        if (!(await step(1300))) continue
        await go.current(1)
        if (!(await step(2400))) continue
      }
    })()
    return () => { stop = true }
  }, [tour, autoplayIdle]) // eslint-disable-line react-hooks/exhaustive-deps
  const tRef = useRef(t); tRef.current = t
  const linesRefData = useRef(lines); linesRefData.current = lines

  const vars = {
    "--W": `${size}px`, "--spin": `${spinSeconds}s`, "--cdp-font": fontFamily, "--cdp-page": background,
    "--cdp-card": cardColor, "--cdp-text": textColor, "--cdp-muted": mutedColor, "--cdp-lyric": lyricColor,
    "--cdp-bar": barColor, "--cdp-track": trackColor, "--cdp-hub": hubColor,
  } as React.CSSProperties

  const cardCls = ["cdp-card", isPlaying && "cdp-on", isOpen && "cdp-open", fast && "cdp-fast", speedBlur && "cdp-sb", edgeBlur && "cdp-eb"].filter(Boolean).join(" ")

  return (
    <div className={["cdp", backdrop && "cdp-bd", className].filter(Boolean).join(" ")} style={{ ...vars, ...style }}
      onPointerDownCapture={markTouch} onWheel={markTouch}>
      <style>{CSS}</style>
      <div ref={cardRef} className={cardCls} tabIndex={0} onKeyDown={onKey} role="group" aria-label={`${track.title} by ${track.artist}`}>
        <div className={"cdp-info" + (showLyrics ? " cdp-ly" : "")}>
          <button type="button" className="cdp-eq" aria-label={isPlaying ? pauseLabel : playLabel} onClick={() => setPlaying(!isPlaying)}><i /><i /><i /><i /></button>
          <div className="cdp-stage">
            <div className={"cdp-meta" + (swapKey > 0 ? " cdp-swap" : "")} key={`m${swapKey}`}>
              <div className="cdp-artist">{track.artist}</div>
              <div className="cdp-title">{track.title}</div>
              <div className="cdp-prog"><b style={{ width: `${dur ? Math.min(100, (t / dur) * 100) : 0}%` }} /></div>
            </div>
            <div className="cdp-lyr" aria-live="polite">
              <div className="cdp-lines" ref={linesRef} style={{ transform: `translateY(${linesY}px)` }}>
                {lines.map((l, i) => <p key={i} className={i === lineAt ? "cdp-cur" : undefined}>{l.text}</p>)}
              </div>
            </div>
          </div>
          <div className="cdp-time">{fmt(Math.min(t, dur || t))} <span>/ {fmt(dur)}</span>
            {lines.length > 0 && (
              <button type="button" className="cdp-lt" aria-pressed={showLyrics} onClick={() => setLyrics(!showLyrics)}>{showLyrics ? hideLabel : lyricsLabel}</button>
            )}
          </div>
        </div>

        <div className="cdp-pos" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <div className="cdp-roll" ref={rollRef}>
            <div className="cdp-spin">
              <div className="cdp-im" style={{ backgroundImage: `url("${track.cover}")` }} />
              {[1, 2, 3, 4, 5, 6].map((g) => <div key={g} className={`cdp-im cdp-g cdp-g${g}`} style={{ backgroundImage: `url("${track.cover}")` }} />)}
            </div>
            <div className="cdp-hub" />
          </div>
        </div>

        <div className="cdp-edge cdp-e2" />
        <div className="cdp-edge" />
        {track.src && (
          <audio ref={audioRef} src={track.src} preload="metadata"
            onLoadedMetadata={(e) => { const d = e.currentTarget.duration; if (isFinite(d)) setDur(Math.round(d)) }}
            onTimeUpdate={(e) => setT(Math.floor(e.currentTarget.currentTime))}
            onEnded={() => { if (autoNext) change(1); else setPlaying(false) }} />
        )}
      </div>
    </div>
  )
}
```
