# Prompt: Like Heart

Copy everything below the line into your AI tool (Claude, Cursor, v0, Lovable…).

---

Build a React + TypeScript component called **LikeHeart**, exactly as described here. No libraries: React only, "use client", all CSS inside the file (scoped under `.lkh`), SSR-safe (no window/document during render).

> **What the user gets:** a like button. The soft grey page around it is only the demo backdrop (`backdrop={true}`, the default). `backdrop={false}` gives just the button on a transparent box, so it sits on your own page.

## Look
- Font: Inter (fallback system-ui). Count weight 500, tabular numbers.
- Size: `size` 1 = a 36 px button with a 20 px heart; everything is in `em` off `font-size: size × 16px`. Demo uses size 2.
- Button: height 2.25em, padding 0 .5em, fully rounded. No border, no shadow.
- Rest: grey outline heart `#5f5f66`, stroke 2 (24 × 24 viewBox), no fill.
- Hover / focus: a soft pink circle `#fde3ee` scales in behind it (opacity 0 → 1, scale .7 → 1, .32s with a tiny overshoot) and the outline turns pink `#f5157a`. After 350 ms a small dark tip shows under the button: `#1b1b1e` fill, white text, .72em, weight 500, radius .45em, fades and slides up .25em. It says "Like", or "Unlike" while liked (it keeps its words while it fades out).
- Focus ring: 2 px `#f5157a`.

## The heart (draw it with these six curves, so it can morph)
Heart points (start at the tip, then six cubic curves, close):
`12 20.6 | 6 16 2.3 12.3 2.3 8.1 | 2.3 5.1 4.6 2.8 7.6 2.8 | 9.3 2.8 10.9 3.6 12 4.9 | 13.1 3.6 14.7 2.8 16.4 2.8 | 19.4 2.8 21.7 5.1 21.7 8.1 | 21.7 12.3 18 16 12 20.6`
Drop points (same structure, one lobe tucked in, round top):
`12 20.6 | 9.2 17.4 6.6 13.6 6.6 9.6 | 6.6 6 8.8 2.8 11.8 2.8 | 12.9 2.8 13.9 3.1 14.8 3.7 | 15.7 4.3 16.4 5.1 16.8 6.1 | 17.2 7.1 17.4 8.3 17.4 9.6 | 17.4 13.6 14.8 17.4 12 20.6`
`shape(m)` = every number blended heart → drop by m (0 = heart, 1 = drop). Use shape(0) for the outline too.

## Click to like (the pop, 640 ms, measured frame by frame at 30 fps = 19 frames)
- The outline hides; a filled pink heart appears on top of it, in its own span, `transform-origin: 50% 84%`, CSS animation `linear both`.
- Per frame (scale, lean in degrees; percent = frame / 19):
  0: .12, 0 · 1: .3, 0 · 2: .75, 2 · 3: 1.15, 7 · 4: 1.45, 14 · 5: 1.6, 16 · 6: 1.7, 15 · 7: 1.8, 12 · 8: 1.85, 10 · 9: 1.85, 9 · 10: 1.82, 8 · 11: 1.76, 7 · 12: 1.66, 6 · 13: 1.5, 5 · 14: 1.28, 3 · 15: 1.1, 1 · 16: .98, 0 · 17: .95, 0 · 18: .98, 0 · 19: 1, 0
  transform = `rotate(lean × dir) scale(1 + (s − 1) × swell)`. All 2D: no rotateY, no perspective, it must never look like a spin.
- Shape on the same clock: a requestAnimationFrame loop reads the span's animation `currentTime / duration` and sets the path `d` to `shape(drop × amount)`, amount per frame: 0–2: 0 · 3: .45 · 4: .85 · 5: 1 · 6: .75 · 7: .4 · 8: .15 · 9+: 0 (linear between). Stop when the animation finishes and leave shape(0).
  So: dot → small heart → one lobe tucks in and it becomes a drop → it opens back into a big heart leaning over → dips just under full size → settles.
- **Alternating side:** every like counts up a `pop` number. Odd pops: dir = 1. Even pops: dir = −1, and the svg inside gets `scaleX(-1)`, so the drop tucks in from the other side and it leans the other way. Left, right, left…
- Unlike: the filled heart goes, the outline is back (pink while hovered). No pop.

## Sound
On a real like (a click or key, not the autoplay demo, not unlike) play **"Pop and shine" from Cue Sounds** (sounds.cuedesign.space), made in Web Audio, no file:
- A sine "bloop" 420 → 860 Hz (glide over 64 ms, peak .3, attack 4 ms, decay 80 ms), then 60 ms later two quiet sines 2093 and 2637 Hz, 40 ms apart, panned −.35 / +.35 (peak .035, attack 2 ms, decay 350 ms). Sound level 1.07.
- Through Cue Sounds' output chain: low shelf +3 dB at 220 Hz → high shelf −6 dB at 5.5 kHz → low-pass 11 kHz → tanh saturation (1.6) → mix; two early reflections (11 ms right .2, 19 ms left .16, low-passed 3.5 kHz); a 1.1 s generated noise room (decay ^4) through a 3.2 kHz low-pass at wet .2; then a compressor (−18 dB, 2.5:1, 4 ms / 120 ms) and the volume.
- Make the AudioContext on the first like (never during render) and resume it if suspended. Props: `sound` (true), `volume` 0–1 (0.9).

## The count
- Shown number = `count` + 1 while liked; 0 shows no number.
- It sits right of the heart in a grid column that opens `0fr → 1fr` with `margin-left: 0 → .4em` (.34s `cubic-bezier(.22,1,.36,1)`), so the circle stretches into a pill when a number appears and closes back when it goes.
- Rolls: going up, the new number slides in from below (`translateY(100%) → 0`, fade in, .38s) while the old one slides out the top (.3s). Going down, the reverse (new from above, old out downward, .24s). Both numbers overlap in one grid cell (`grid-area: 1/1`), clipped by `overflow: hidden`, line-height 1.4em, .95em, pink when liked, else the button colour.

## Autoplay demo
On by default: every 2.4 s it hovers, likes (420 ms later), leaves (1.5 s); next round unlikes, and so on. It stops for good on any pointer down or key press (unless `simulate`). `autoplay={false}` on your own page.

## Props (all optional)
`liked` (controlled), `defaultLiked` false, `count` 0, `size` 2, `label` "Like", `likedLabel` "Unlike", `showTip` true, `tipDelay` 350, `popDuration` 640, `swell` 1 (0 = no swell), `drop` 1 (0 = never becomes a drop), `sound` true, `volume` 0.9, `colors` { page `#f4f4f5`, idle `#5f5f66`, heart `#f5157a`, halo `#fde3ee`, tip `#1b1b1e`, tipText `#ffffff`, focus `#f5157a` }, `backdrop` true, `autoplay` true, `interval` 2400, `simulate` false, `disabled`, `className`, `style`, `onChange(liked, count)`, `onLike(count)`, `onUnlike(count)`.

## Accessibility
Native `<button>`, `aria-pressed`, `aria-label` like "Unlike, 6 likes". Enter / Space work. The tip is `role="tooltip"`. `prefers-reduced-motion`: pop and rolls finish in 1 ms (no motion), the heart just appears.

## Kit
Add a small kit-shield block at the top of the CSS (`:where(.lkh)` resets for box-sizing, margins, borders, svg display, button font) so Tailwind preflight can't change it. The backdrop is `min-height: 100vh`, full width, centred.
