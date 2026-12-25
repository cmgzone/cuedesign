# Prompt: "LayerMenu", a right-click layer menu with a live preview of every action

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `LayerMenu.tsx`, **pixel for pixel** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** a canvas with a photo layer and its dark right-click menu.
> - With `backdrop` (default), the light grey `#f5f5f6` page behind it is drawn. **That grey page is only the demo backdrop.**
> - `backdrop={false}` leaves it clear, so you get just the component.
> - The photo is a demo picture (a public link in the file). **Pass your own `image`.**
> - Every action really changes the layer here. Wire `onAction` / `onChange` / `onExport` to your editor to do the same to your own objects.

## What it is
- **Dependencies:** React 18/19 only. One file; the CSS is inside it, scoped under `.lmn`.
- **Font:** Inter 400 / 500 / 600, loaded from Google Fonts (`loadFont={false}` to skip).
- **No drop shadows. No visible scrollbar.**
- **Colours:**
  - menu panel `#232325`, radius 18
  - tab well `#1a1a1b`, active tab and row highlight `#2f2f32`
  - text `#d9d9dd`, white when highlighted
  - icons `#a8a8ae`, shortcuts `#6f6f75`
  - accent `#2d9cff`

## The menu
- **Size:** 284 wide, with 6px padding.
- **Tabs:** Basics / Pro, 34 tall, on a 3px well. The active tab is a pill that slides (320ms).
- **Rows:**
  - 37 tall, radius 10, at 14.5/500
  - left to right: an 18px stroked icon, the name, the shortcut on the right
  - Basics: Resize, Crop, Rotate, Flip, Duplicate, Align left, Opacity, Round corners, Group, Hide, Lock
  - Pro: Mask, Blur, Outline, Auto layout, Export
- **Highlight:** one soft block that slides to the hovered (or ↑ ↓) row in 220ms.
- **Height:** the list shows up to 8.2 rows, then scrolls. A 5px grey indicator on the right shows its place; there's no system scrollbar.
- **Opening and closing:**
  - Right-click or click the layer: the menu opens where you clicked (fade + scale from .96).
  - Esc or a click outside closes it.
- **Keys:** ← → switch tabs.

## The preview card
- **Size and place:** 136 wide, radius 14. It sits 10px left of the menu (right of it if there's no room) and slides to the highlighted row's height (260ms).
- **Top:** ⓘ and the action's name in caps (10.5px, letter-spacing .06em).
- **Middle:** a 136×62 dotted grid where a blue loop (2.2s, `previewSpeed`) shows the action:
  - Resize: a box grows from its corner handle
  - Crop: the dashed frame closes in
  - Rotate: the box turns 28°
  - Flip: a triangle mirrors
  - Duplicate: a copy slides out
  - Align left: bars snap to a line
  - Opacity: the fill fades
  - Round corners: the corners round off
  - Group: two boxes meet in a dashed frame
  - Hide: the box fades out
  - Lock: the shackle drops
  - Mask: a circle reveals a picture
  - Blur: the box goes soft
  - Outline: a white stroke grows
  - Auto layout: three boxes even out
  - Export: an arrow rises
- **Bottom:** one line at 12px.
- **Phones:** the card is left out under 640px wide.

## The actions really happen
- **Amount actions:** Resize (25–160%), Rotate (−180–180°), Opacity (0–100%), Round corners (0–40px) and Blur (0–20px) open a ruler under their row, which slides open 112px tall:
  - **Value:** big at 22/600 on the left, **Reset** on the right.
  - **Ruler:** a tick tape, 6px per unit, with a major tick every 10 and a fixed blue centre line. The edges fade out.
    - Drag the tape (or wheel it) and the layer changes live.
  - **Presets:** five of them, plain text. The one in use turns blue.
  - **Keys:** ← → nudge it (Shift = 10), Enter keeps it, Esc puts it back.
  - **Closing:** moving to another row keeps the value.
- **On/off actions:**
  - Crop, Flip, Duplicate, Align left, Group, Hide, Lock, Mask, Outline and Auto layout switch on and off.
  - Export calls `onExport` and says "Saved layer@2x.png".
- **What's in effect shows in the menu:** a blue ✓ (18px, pops in) in place of the shortcut, or the value in blue for the amount actions (for example **25°**).
- **The toast:** each change shows a black toast ("Flip applied", "Rotate · 25°") with **Undo**. Every change is one undo step.
- **A locked layer** refuses everything except Lock.
- **On the canvas:**
  - The selected layer has a 1.5px blue frame with four corner handles: drag one to resize it, keeping the photo's shape.
  - A round handle 34px above it rotates it as you drag. Shift snaps the angle to 15°.
  - A click anywhere else deselects it.

## Autoplay
`autoplay` (on by default) walks the highlight down the list every 1.5s and across the tabs. Any touch, click, key or wheel stops it at once; it picks up 6s after the last one.

## Props
| prop | default | |
|---|---|---|
| `image` / `imageAlt` | demo photo | the layer's picture |
| `tabs` | Basics + Pro | `{ label, items: { id, label, description, icon?, shortcut?, preview? }[] }[]`. Built-in ids act on the layer; any other id only calls `onAction` |
| `defaultTab` / `defaultOpen` | `0` / `true` | |
| `colors` | see the file | `page, panel, well, tab, row, ink, text, mute, icon, accent, toast` |
| `labels` | see the file | every word: hint, Undo, Reset, the toasts |
| `previewSpeed` | `2.2` | seconds per preview loop |
| `fontFamily` / `loadFont` | Inter / `true` | |
| `backdrop` / `autoplay` | `true` / `true` | |
| `onAction(id, state)` · `onChange(state)` · `onExport(state)` · `onTabChange(i)` · `onOpen` · `onClose` · `onUndo(state)` | | |

## The code
```tsx
"use client";
/**
 * LayerMenu — a dark right-click menu for a canvas layer, with a live preview card that shows what each action does
 *  before you pick it (React 18/19, no deps).
 *  The menu: Basics / Pro tabs on a sliding pill, the rows below (icon, name, shortcut). Hover or ↑ ↓ moves a soft
 *   highlight; the preview card rides beside the highlighted row and plays a small blue loop of that action on a dotted
 *   grid, with one line under it. A thin custom indicator shows when the list scrolls (no system scrollbar).
 *  Every action really happens to the layer (a photo on the canvas):
 *   · Resize, Rotate, Opacity, Round corners, Blur open a ruler under the row: the value in big numbers, Reset, a tick
 *     ruler you drag (or wheel), and five presets. ← → nudge it (Shift = 10), Enter keeps it, Esc puts it back.
 *   · Crop, Flip, Duplicate, Align left, Group, Hide, Lock, Mask, Outline, Auto layout switch on and off; Export saves.
 *   · On the canvas: drag a corner handle to resize, the round handle above the layer to rotate (Shift snaps 15°).
 *   · Whatever is in effect gets a blue ✓ in the menu (or its value, like 25°). Each change is one Undo step in the toast.
 *   · A locked layer refuses everything but Unlock.
 *  Right-click (or click) the layer opens the menu where you clicked; Esc or a click outside closes it.
 *  Under 640px wide the menu sits under the layer and the preview card is left out.
 * autoplay (on by default, so a preview shows it): the highlight walks down the list and across the tabs. Any touch,
 *  click, key or wheel stops it at once; it picks up 6s after the last one. autoplay={false} turns it off.
 * What you get: the canvas with the layer and the menu. backdrop={true} (default) paints the light grey page behind it, as
 *  in the preview (that grey page is only the demo backdrop); backdrop={false} leaves it clear. The photo is a demo
 *  picture (a public link): pass your own `image`.
 * Kit-ready: the CSS lives in this file (scoped under .lmn) and starts with a small kit-shield block.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";

// ---------------------------------------------------------------- types
export type LayerState = {
  rot: number; flip: 1 | -1; alignLeft: boolean; op: number; round: number; w: number; blur: number;
  hidden: boolean; locked: boolean; mask: boolean; outline: boolean; crop: boolean; copies: number; grouped: boolean; auto: boolean;
};
export type LayerAction = {
  id: string;              // built-in ids act on the layer (see ACTIONS); any other id only calls onAction
  label: string;
  description: string;    // the line on the preview card
  icon?: string | ReactNode;   // an SVG's inner markup on a 24 grid (stroked), or your own node
  shortcut?: string;
  preview?: string;       // SVG inner markup on a 136×62 grid for the preview card (built-in ids have one)
};
export type LayerTab = { label: string; items: LayerAction[] };
export type LayerMenuColors = { page: string; panel: string; well: string; tab: string; row: string; ink: string; text: string; mute: string; icon: string; accent: string; toast: string };
export type LayerMenuLabels = { hintStrong: string; hint: string; undo: string; reset: string; locked: string; exported: string; applied: string; removed: string; resized: string };
export type LayerMenuProps = {
  image?: string;
  imageAlt?: string;
  tabs?: LayerTab[];
  defaultTab?: number;
  defaultOpen?: boolean;         // the menu is open when it loads (true)
  colors?: Partial<LayerMenuColors>;
  labels?: Partial<LayerMenuLabels>;
  previewSpeed?: number;         // seconds per preview loop (2.2)
  fontFamily?: string;           // ("Inter")
  loadFont?: boolean;            // load Inter from Google Fonts (true)
  backdrop?: boolean;            // the light grey demo page behind it (true)
  autoplay?: boolean;            // the highlight walks the list on its own; stops on any use (true)
  onAction?: (id: string, state: LayerState) => void;
  onChange?: (state: LayerState) => void;
  onExport?: (state: LayerState) => void;
  onTabChange?: (index: number) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onUndo?: (state: LayerState) => void;
  className?: string;
  style?: CSSProperties;
};

// ---------------------------------------------------------------- demo content
const IMAGE = "https://i.pinimg.com/736x/bb/94/d5/bb94d5cb6601e65cbef392c605180d2b.jpg";
const BASE_W = 230, RATIO = 156 / 230, TICK = 6, ADJ_H = 112, ROW = 37;
const ICONS: Record<string, string> = {
  resize: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  flip: '<path d="M12 3v18"/><path d="M8 7 3 17h5z"/><path d="m16 7 5 10h-5z" fill="currentColor" stroke="none"/>',
  dup: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8"/>',
  align: '<path d="M3 3v18"/><rect x="7" y="6" width="13" height="4" rx="1.5"/><rect x="7" y="14" width="8" height="4" rx="1.5"/>',
  opacity: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
  round: '<path d="M4 20V11a7 7 0 0 1 7-7h9"/>',
  group: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M15 3h4a2 2 0 0 1 2 2v4M9 21H5a2 2 0 0 1-2-2v-4"/>',
  hide: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  mask: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
  blur: '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="7" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="10.5" stroke-dasharray="1.5 4" opacity=".6"/>',
  outline: '<rect x="4" y="4" width="16" height="16" rx="3"/><rect x="8" y="8" width="8" height="8" rx="1.5" fill="currentColor" stroke="none"/>',
  auto: '<rect x="2.5" y="7" width="5" height="10" rx="1.5"/><rect x="9.5" y="7" width="5" height="10" rx="1.5"/><rect x="16.5" y="7" width="5" height="10" rx="1.5"/>',
  export: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
};
// preview scenes, drawn in the accent colour (A) and its tint (F); G = the dotted grid's id
const box = (A: string, F: string, extra = "") => `<rect x="48" y="15" width="40" height="32" rx="1" fill="${F}" stroke="${A}" stroke-width="1.5" ${extra}/>`;
const SCENES: Record<string, (A: string, F: string, u: string) => string> = {
  resize: (A, F) => `<rect x="48" y="17" width="30" height="24" rx="1" fill="none" stroke="#4a4a50" stroke-dasharray="3 2"/><rect class="k-rs" x="48" y="17" width="30" height="24" rx="1" fill="${F}" stroke="${A}" stroke-width="1.5"/><rect class="k-rsh" x="75" y="38" width="6" height="6" rx="1" fill="#fff" stroke="${A}"/>`,
  crop: (A, F) => `<rect x="44" y="13" width="48" height="36" fill="${F}" stroke="#3a3a3f"/><rect class="k-crop" x="44" y="13" width="48" height="36" fill="none" stroke="${A}" stroke-width="1.6" stroke-dasharray="4 2"/>`,
  rotate: (A, F) => `<g class="a k-rot">${box(A, F)}<circle cx="68" cy="11" r="2.5" fill="#fff" stroke="${A}"/></g>`,
  flip: (A, F) => `<path d="M68 6v50" stroke="#55555b" stroke-dasharray="2 2"/><g class="a k-flip"><path d="M50 46 L66 16 L66 46Z" fill="${F}" stroke="${A}" stroke-width="1.5" stroke-linejoin="round"/></g>`,
  dup: (A, F) => `<g transform="translate(-6,-4)">${box(A, F)}</g><g class="a k-dup"><g transform="translate(-6,-4)">${box(A, F)}</g></g>`,
  align: (A, F) => `<path d="M34 6v50" stroke="${A}" stroke-width="1.5"/><rect class="k-al" style="--o:30px" x="36" y="12" width="56" height="10" rx="2" fill="${F}" stroke="${A}" stroke-width="1.3"/><rect class="k-al" style="--o:12px;animation-delay:.08s" x="36" y="26" width="36" height="10" rx="2" fill="${F}" stroke="${A}" stroke-width="1.3"/><rect class="k-al" style="--o:44px;animation-delay:.16s" x="36" y="40" width="46" height="10" rx="2" fill="${F}" stroke="${A}" stroke-width="1.3"/>`,
  opacity: (A) => `<rect x="48" y="15" width="40" height="32" rx="1" fill="none" stroke="${A}" stroke-width="1.5"/><rect class="k-op" x="49" y="16" width="38" height="30" fill="${A}"/>`,
  round: (A, F) => `<rect class="k-rnd" x="48" y="13" width="40" height="36" rx="1" fill="${F}" stroke="${A}" stroke-width="1.5"/>`,
  group: (A, F) => `<rect class="k-grpb" x="40" y="9" width="56" height="44" rx="3" fill="none" stroke="${A}" stroke-width="1.4" stroke-dasharray="3 2"/><rect class="k-grp" style="--gx:-10px;--gy:-5px" x="45" y="14" width="20" height="16" rx="2" fill="${F}" stroke="${A}" stroke-width="1.4"/><rect class="k-grp" style="--gx:10px;--gy:5px" x="71" y="32" width="20" height="16" rx="2" fill="${F}" stroke="${A}" stroke-width="1.4"/>`,
  hide: (A, F) => `<g class="k-hide">${box(A, F)}</g>`,
  lock: (A, F) => `${box(A, F)}<g transform="translate(60,20)"><rect x="2" y="10" width="14" height="11" rx="2.5" fill="${A}"/><path class="k-shk" d="M5 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="${A}" stroke-width="2"/></g>`,
  mask: (A, _F, u) => `<rect x="44" y="11" width="48" height="40" fill="none" stroke="#4a4a50" stroke-dasharray="3 2"/><clipPath id="${u}mc"><circle class="k-mask" cx="68" cy="31" r="4"/></clipPath><g clip-path="url(#${u}mc)"><rect x="44" y="11" width="48" height="40" fill="${A}"/><path d="M44 42 58 30 68 38 80 26 92 36V51H44z" fill="#9fd0ff"/></g><circle class="k-mask" cx="68" cy="31" r="4" fill="none" stroke="${A}" stroke-width="1.4"/>`,
  blur: (A) => `<g class="k-blur"><rect x="48" y="15" width="40" height="32" rx="2" fill="${A}"/><circle cx="60" cy="27" r="5" fill="#bfe1ff"/></g>`,
  outline: (A, F) => `<rect class="k-ol" x="50" y="17" width="36" height="28" rx="2" fill="${F}" stroke="#fff" stroke-width="0"/><rect x="50" y="17" width="36" height="28" rx="2" fill="none" stroke="${A}" stroke-width="1.3"/>`,
  auto: (A, F) => `<rect x="28" y="16" width="80" height="30" rx="4" fill="none" stroke="#4a4a50" stroke-dasharray="3 2"/><rect class="k-gap" style="--g:-6px" x="34" y="21" width="18" height="20" rx="2" fill="${F}" stroke="${A}" stroke-width="1.3"/><rect x="59" y="21" width="18" height="20" rx="2" fill="${F}" stroke="${A}" stroke-width="1.3"/><rect class="k-gap" style="--g:6px" x="84" y="21" width="18" height="20" rx="2" fill="${F}" stroke="${A}" stroke-width="1.3"/>`,
  export: (A, F) => `${box(A, F, 'y="21" height="28"')}<g class="k-exp"><path d="M68 34V10" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="m62 15 6-6 6 6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`,
};
export const DEFAULT_TABS: LayerTab[] = [
  { label: "Basics", items: [
    { id: "resize", label: "Resize", shortcut: "K", description: "Scale it from 25% to 160%, or drag a corner." },
    { id: "crop", label: "Crop", shortcut: "C", description: "Trim the edges and keep only the part you want." },
    { id: "rotate", label: "Rotate", shortcut: "⇧R", description: "Pick any angle: drag the ruler, tap a preset or use the handle above the layer." },
    { id: "flip", label: "Flip", shortcut: "⇧H", description: "Mirror the layer left to right." },
    { id: "dup", label: "Duplicate", shortcut: "⌘D", description: "Place an exact copy right next to it." },
    { id: "align", label: "Align left", shortcut: "⌥A", description: "Snap the layer to the left edge of the canvas." },
    { id: "opacity", label: "Opacity", shortcut: "5", description: "Fade it anywhere from 0 to 100%." },
    { id: "round", label: "Round corners", description: "Set the corner radius, 0 to 40px." },
    { id: "group", label: "Group", shortcut: "⌘G", description: "Bundle layers so they move as one." },
    { id: "hide", label: "Hide", shortcut: "⇧⌘H", description: "Keep the layer, just take it off the canvas." },
    { id: "lock", label: "Lock", shortcut: "⇧⌘L", description: "Freeze it so nothing moves it by accident." },
  ] },
  { label: "Pro", items: [
    { id: "mask", label: "Mask", shortcut: "⌘M", description: "Show the layer only inside a shape." },
    { id: "blur", label: "Blur", description: "Soften it like a lens out of focus, 0 to 20px." },
    { id: "outline", label: "Outline", description: "Draw a clean stroke around the edge." },
    { id: "auto", label: "Auto layout", shortcut: "⇧A", description: "Space copies evenly and keep them in a row." },
    { id: "export", label: "Export", shortcut: "⇧⌘E", description: "Save the layer as a PNG at 2×." },
  ] },
];
const START: LayerState = { rot: 0, flip: 1, alignLeft: false, op: 1, round: 6, w: BASE_W, blur: 0, hidden: false, locked: false, mask: false, outline: false, crop: false, copies: 0, grouped: false, auto: false };
// the actions you set an amount for (a ruler opens under the row)
type Adj = { min: number; max: number; unit: string; def: number; presets: number[]; get: (s: LayerState) => number; put: (s: LayerState, v: number) => LayerState };
const ADJ: Record<string, Adj> = {
  rotate: { min: -180, max: 180, unit: "°", def: 0, presets: [-90, -45, 0, 45, 90], get: (s) => s.rot, put: (s, v) => ({ ...s, rot: v }) },
  resize: { min: 25, max: 160, unit: "%", def: 100, presets: [50, 75, 100, 125, 150], get: (s) => Math.round(s.w / BASE_W * 100), put: (s, v) => ({ ...s, w: Math.round(BASE_W * v / 100) }) },
  opacity: { min: 0, max: 100, unit: "%", def: 100, presets: [0, 25, 50, 75, 100], get: (s) => Math.round(s.op * 100), put: (s, v) => ({ ...s, op: v / 100 }) },
  round: { min: 0, max: 40, unit: "px", def: 6, presets: [0, 6, 12, 24, 40], get: (s) => s.round, put: (s, v) => ({ ...s, round: v }) },
  blur: { min: 0, max: 20, unit: "px", def: 0, presets: [0, 2, 4, 8, 16], get: (s) => s.blur, put: (s, v) => ({ ...s, blur: v }) },
};
// the on/off actions
const TOGGLE: Record<string, (s: LayerState) => LayerState> = {
  crop: (s) => ({ ...s, crop: !s.crop }), flip: (s) => ({ ...s, flip: s.flip === 1 ? -1 : 1 }), dup: (s) => ({ ...s, copies: s.copies ? 0 : 1 }),
  align: (s) => ({ ...s, alignLeft: !s.alignLeft }), group: (s) => ({ ...s, grouped: !s.grouped }), hide: (s) => ({ ...s, hidden: !s.hidden }),
  lock: (s) => ({ ...s, locked: !s.locked }), mask: (s) => ({ ...s, mask: !s.mask }), outline: (s) => ({ ...s, outline: !s.outline }),
  auto: (s) => ({ ...s, auto: !s.auto, copies: s.copies || 2 }),
};
const isOn = (id: string, s: LayerState): boolean => ({
  resize: s.w !== BASE_W, crop: s.crop, rotate: s.rot !== 0, flip: s.flip < 0, dup: s.copies > 0, align: s.alignLeft, opacity: s.op !== 1,
  round: s.round !== 6, group: s.grouped, hide: s.hidden, lock: s.locked, mask: s.mask, blur: s.blur > 0, outline: s.outline, auto: s.auto,
} as Record<string, boolean>)[id] || false;

const COLORS: LayerMenuColors = { page: "#f5f5f6", panel: "#232325", well: "#1a1a1b", tab: "#2f2f32", row: "#2f2f32", ink: "#ececef", text: "#d9d9dd", mute: "#9b9ba1", icon: "#a8a8ae", accent: "#2d9cff", toast: "#111111" };
const LABELS: LayerMenuLabels = { hintStrong: "Right-click", hint: "the layer", undo: "Undo", reset: "Reset", locked: "Layer is locked", exported: "Saved layer@2x.png", applied: "applied", removed: "removed", resized: "Resized to" };
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />;
const tint = (hex: string, a: number) => { const h = hex.replace("#", ""), n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

// ---------------------------------------------------------------- component
export default function LayerMenu({
  image = IMAGE, imageAlt = "", tabs = DEFAULT_TABS, defaultTab = 0, defaultOpen = true, colors, labels, previewSpeed = 2.2,
  fontFamily = "Inter, system-ui, -apple-system, sans-serif", loadFont = true, backdrop = true, autoplay = true,
  onAction, onChange, onExport, onTabChange, onOpen, onClose, onUndo, className, style,
}: LayerMenuProps) {
  const C = { ...COLORS, ...colors }, L = { ...LABELS, ...labels };
  const uid = "lmn" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const stageRef = useRef<HTMLDivElement>(null), menuRef = useRef<HTMLDivElement>(null), listRef = useRef<HTMLDivElement>(null);
  const hlRef = useRef<HTMLSpanElement>(null), peekRef = useRef<HTMLDivElement>(null), thumbRef = useRef<HTMLSpanElement>(null), layerRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(860);
  const narrow = W < 640;
  const [st, setSt] = useState<LayerState>(START);
  const stRef = useRef(st); stRef.current = st;
  const hist = useRef<LayerState[]>([]);
  const [tab, setTab] = useState(Math.min(defaultTab, tabs.length - 1));
  const [cur, setCur] = useState(0);
  const [open, setOpen] = useState(defaultOpen);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);   // where the user opened it (null = the default spot)
  const [adj, setAdj] = useState<{ i: number; id: string; open: boolean } | null>(null);
  const adjSnap = useRef<LayerState | null>(null);
  const [toast, setToast] = useState<{ msg: string; show: boolean }>({ msg: "", show: false });
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState(true);   // the layer shows its handles while selected
  const [tapeDrag, setTapeDrag] = useState(false);
  const toastT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const idle = useRef(0);          // last time the user touched it (autoplay waits 6s)
  const dragged = useRef(false);
  const items = tabs[tab]?.items || [];

  // ---------------- size, font
  useLayoutEffect(() => {
    const el = stageRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!loadFont || typeof document === "undefined" || document.querySelector("link[data-lmn-font]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-lmn-font", "");
    l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"; document.head.appendChild(l);
  }, [loadFont]);

  // ---------------- state changes
  const say = useCallback((msg: string) => {
    setToast({ msg, show: true }); clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 3200);
  }, []);
  const commit = useCallback((next: LayerState, from: LayerState) => {
    if (JSON.stringify(next) === JSON.stringify(from)) return false;
    hist.current.push(from); setSt(next); onChange?.(next); return true;
  }, [onChange]);
  // close the ruler; a moved value is one Undo step (revert = put it back)
  const adjRef = useRef(adj); adjRef.current = adj;
  const closeAdj = useCallback((revert = false) => {
    const snap = adjSnap.current, a = adjRef.current; adjSnap.current = null;
    if (!snap || !a) return;
    const A = ADJ[a.id], now = stRef.current;
    if (revert) setSt(snap);
    else if (JSON.stringify(now) !== JSON.stringify(snap)) { hist.current.push(snap); onChange?.(now); say(`${items[a.i]?.label || a.id} · ${A.get(now)}${A.unit}`); }
    setAdj({ ...a, open: false });
    setTimeout(() => setAdj((b) => (b && !b.open && b.i === a.i ? null : b)), 280);
  }, [items, onChange, say]);
  const setValue = (id: string, v: number) => {
    const A = ADJ[id]; v = Math.max(A.min, Math.min(A.max, Math.round(v)));
    setSt((s) => A.put(s, v));
  };
  const openMenu = (x?: number, y?: number) => {
    if (x != null && y != null && stageRef.current) {
      const r = stageRef.current.getBoundingClientRect();
      setPos({ x: Math.max(8, Math.min(x - r.left + 4, r.width - 292)), y: Math.max(0, Math.min(y - r.top - 20, r.height - 380)) });
    }
    setToast((t) => ({ ...t, show: false })); if (!open) { setOpen(true); onOpen?.(); }
  };
  const closeMenu = () => { closeAdj(); if (open) { setOpen(false); onClose?.(); } };
  const pickTab = (t: number) => { if (t === tab) return; closeAdj(); setAdj(null); setTab(t); setCur(0); onTabChange?.(t); if (listRef.current) listRef.current.scrollTop = 0; };
  const focusRow = (i: number) => { const n = (i + items.length) % items.length; if (adj && adj.i !== n) closeAdj(); setCur(n); };

  const apply = (i: number) => {
    const it = items[i]; if (!it) return;
    const s = stRef.current;
    setCur(i);
    if (s.locked && it.id !== "lock") { say(L.locked); return; }
    if (ADJ[it.id]) {
      if (adj && adj.i === i && adj.open) { closeAdj(); return; }
      closeAdj(); adjSnap.current = s;
      setAdj({ i, id: it.id, open: false }); requestAnimationFrame(() => requestAnimationFrame(() => setAdj((a) => (a && a.i === i ? { ...a, open: true } : a))));
      onAction?.(it.id, s); return;
    }
    if (it.id === "export") { onExport?.(s); onAction?.(it.id, s); closeMenu(); say(L.exported); return; }
    const next = TOGGLE[it.id] ? TOGGLE[it.id](s) : s;
    commit(next, s); onAction?.(it.id, next); closeMenu();
    if (TOGGLE[it.id]) say(`${it.label} ${isOn(it.id, next) ? L.applied : L.removed}`);
  };
  const undo = () => {
    const prev = hist.current.pop(); if (!prev) return;
    adjSnap.current = null; setAdj(null); setSt(prev); onUndo?.(prev); onChange?.(prev); setToast((t) => ({ ...t, show: false }));
  };

  // ---------------- layout: highlight, scroll, preview card, scroll indicator (measured after each render)
  const listH = Math.min(items.length * ROW + (adj ? ADJ_H : 0), 8.2 * ROW);
  useLayoutEffect(() => {
    const list = listRef.current, hl = hlRef.current; if (!list || !hl) return;
    const row = list.querySelector<HTMLElement>(`[data-i="${cur}"]`); if (!row) return;
    hl.style.transform = `translateY(${row.offsetTop}px)`;
    const below = adj && adj.i === cur ? ADJ_H : 0;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + ROW + below > list.scrollTop + listH) list.scrollTop = row.offsetTop + ROW + below - listH;
    const sync = () => {
      const th = thumbRef.current; if (!th) return;
      const h = listH, sh = list.scrollHeight; th.style.display = sh > h + 1 ? "block" : "none";
      const t = Math.max(24, h * h / sh); th.style.height = t + "px"; th.style.top = (list.scrollTop / (sh - h || 1)) * (h - t) + "px";
      const peek = peekRef.current, menu = menuRef.current, stage = stageRef.current;
      if (peek && menu && stage) {
        const m = menu.getBoundingClientRect(), s = stage.getBoundingClientRect(), r = row.getBoundingClientRect(), ph = peek.offsetHeight;
        let y = r.top + r.height / 2 - 30 - s.top; y = Math.max(m.top - s.top, Math.min(y, m.bottom - s.top - ph));
        const left = m.left - s.left - 146 >= 0 ? m.left - s.left - 146 : m.right - s.left + 10;
        peek.style.left = left + "px"; peek.style.transform = `translateY(${y}px)`;
      }
    };
    sync(); const t = setTimeout(sync, 300); list.onscroll = sync;
    return () => clearTimeout(t);
  });

  // ---------------- keys + click outside
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      idle.current = Date.now();
      if (e.key === "ArrowDown") { e.preventDefault(); focusRow(cur + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); focusRow(cur - 1); }
      else if (adj && adj.open && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); const A = ADJ[adj.id]; setValue(adj.id, A.get(stRef.current) + (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 10 : 1)); }
      else if (adj && adj.open && (e.key === "Enter" || e.key === "Escape")) { e.preventDefault(); closeAdj(e.key === "Escape"); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") pickTab(Math.max(0, Math.min(tabs.length - 1, tab + (e.key === "ArrowRight" ? 1 : -1))));
      else if (e.key === "Enter") { e.preventDefault(); apply(cur); }
      else if (e.key === "Escape") closeMenu();
    };
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t) || layerRef.current?.contains(t) || (t as Element).closest?.(".lmn-toast")) return;
      closeMenu();
    };
    window.addEventListener("keydown", key); document.addEventListener("mousedown", down);
    return () => { window.removeEventListener("keydown", key); document.removeEventListener("mousedown", down); };
  });

  // a click anywhere else on the page deselects the layer (its handles go away)
  useEffect(() => {
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!layerRef.current?.contains(t) && !menuRef.current?.contains(t) && !(t as Element).closest?.(".lmn-toast")) setSelected(false);
    };
    document.addEventListener("mousedown", down); return () => document.removeEventListener("mousedown", down);
  }, []);

  // ---------------- autoplay: the highlight walks the list and across the tabs
  useEffect(() => {
    if (!autoplay) return;
    const t = setInterval(() => {
      if (Date.now() - idle.current < 6000 || adjSnap.current || dragging) return;
      if (!open) { setOpen(true); return; }
      setCur((c) => {
        if (c + 1 < items.length) return c + 1;
        const nt = (tab + 1) % tabs.length; setTab(nt); if (listRef.current) listRef.current.scrollTop = 0; return 0;
      });
    }, 1500);
    return () => clearInterval(t);
  }, [autoplay, open, items.length, tab, tabs.length, dragging]);
  const touch = () => { idle.current = Date.now(); };

  // ---------------- canvas handles
  const startResize = (e: RPointerEvent, n: number) => {
    e.preventDefault(); e.stopPropagation(); touch(); dragged.current = true;
    const s0 = stRef.current; if (s0.locked) { say(L.locked); return; }
    closeMenu(); const x0 = e.clientX, w0 = s0.w, dir = n === 1 || n === 3 ? 1 : -1;
    setDragging(true);
    const mv = (ev: PointerEvent) => setSt((s) => ({ ...s, w: Math.round(Math.max(BASE_W * .25, Math.min(BASE_W * 1.6, w0 + (ev.clientX - x0) * dir))) }));
    const up = () => {
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); setDragging(false);
      const now = stRef.current; if (now.w !== w0) { hist.current.push(s0); onChange?.(now); say(`${L.resized} ${Math.round(now.w / BASE_W * 100)}%`); }
      setTimeout(() => { dragged.current = false; }, 0);
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  const startRotate = (e: RPointerEvent) => {
    e.preventDefault(); e.stopPropagation(); touch(); dragged.current = true;
    const s0 = stRef.current; if (s0.locked) { say(L.locked); return; }
    const live = !!(adj && adj.id === "rotate" && adj.open); if (!live) closeAdj();
    const r = layerRef.current!.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    setDragging(true);
    const mv = (ev: PointerEvent) => {
      let a = Math.round(Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI + 90);
      if (ev.shiftKey) a = Math.round(a / 15) * 15; a = ((a + 540) % 360) - 180; setSt((s) => ({ ...s, rot: a }));
    };
    const up = () => {
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); setDragging(false);
      const now = stRef.current; if (!live && now.rot !== s0.rot) { hist.current.push(s0); onChange?.(now); say(`${tabs.flatMap((t) => t.items).find((x) => x.id === "rotate")?.label || "Rotate"} · ${now.rot}°`); }
      setTimeout(() => { dragged.current = false; }, 0);
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  const startTape = (e: RPointerEvent<HTMLDivElement>, id: string) => {
    e.preventDefault(); touch(); (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId); setTapeDrag(true);
    const x0 = e.clientX, v0 = ADJ[id].get(stRef.current), el = e.currentTarget;
    el.onpointermove = (ev) => setValue(id, v0 - Math.round((ev.clientX - x0) / TICK));
    el.onpointerup = () => { el.onpointermove = null; setTapeDrag(false); };
  };

  // ---------------- geometry
  const baseX = narrow ? 16 : 40, top = narrow ? 104 : 150;
  const lx = st.alignLeft ? 0 : baseX, lw = st.w, lh = Math.round(st.w * RATIO);
  const step = st.auto ? lw + 16 : 22;
  const stageH = narrow ? 750 : 560;
  const menuX = pos ? pos.x : narrow ? 16 : Math.max(330, Math.min(470, W - 300)), menuY = pos ? pos.y : narrow ? 330 : 110;
  const clip = st.mask ? "circle(42% at 50% 50%)" : st.crop ? `inset(12% 14% 12% 14% round ${st.round}px)` : `inset(0 round ${st.round}px)`;
  const pic = (copy: boolean, k?: number) => (
    <div key={k} className={`lmn-layer${copy ? " copy" : ""}${dragging ? " drag" : ""}`}
      style={{ left: lx + (k || 0) * step, top: top + (st.auto ? 0 : (k || 0) * 16), width: lw, height: lh, opacity: st.hidden ? .12 : st.op,
        transform: `rotate(${st.rot}deg) scaleX(${st.flip})`, outline: st.outline ? "3px solid #111" : undefined, outlineOffset: 3 }}>
      <img src={image} alt={copy ? "" : imageAlt} draggable={false} loading="lazy" style={{ borderRadius: st.round, filter: st.blur ? `blur(${st.blur}px)` : undefined, clipPath: clip }} />
    </div>
  );
  const vars = { "--lmn-page": backdrop ? C.page : "transparent", "--lmn-panel": C.panel, "--lmn-well": C.well, "--lmn-tab": C.tab, "--lmn-row": C.row, "--lmn-ink": C.ink, "--lmn-text": C.text, "--lmn-mute": C.mute, "--lmn-icon": C.icon, "--lmn-accent": C.accent, "--lmn-toast": C.toast, "--lmn-font": fontFamily, "--lmn-speed": previewSpeed + "s" } as CSSProperties;
  const it = items[cur];
  const scene = it ? (it.preview ?? SCENES[it.id]?.(C.accent, tint(C.accent, .28), uid) ?? "") : "";
  const grid = `<defs><pattern id="${uid}g" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#4a4a50"/></pattern></defs><rect width="136" height="62" fill="url(#${uid}g)"/>`;

  return (
    <div className={`lmn${backdrop ? " lmn-bd" : ""}${className ? " " + className : ""}`} style={{ ...vars, ...style }}
      onPointerDown={touch} onWheel={touch}>
      <style>{CSS}</style>
      <div className="lmn-stage" ref={stageRef} style={{ height: stageH }}>
        <div className="lmn-hint" style={{ left: baseX }}><b>{L.hintStrong}</b> {L.hint}</div>
        {st.grouped && <div className="lmn-group" style={{ left: lx - 12, top: top - 12, width: lw + (st.copies * step) + 24, height: lh + (st.auto ? 0 : st.copies * 16) + 24 }} />}
        {Array.from({ length: st.copies }, (_, k) => pic(true, k + 1)).reverse()}
        <div ref={layerRef} className={`lmn-layer lmn-main${selected || open ? " on" : ""}${dragging ? " drag" : ""}${st.mask || st.crop ? " clipped" : ""}`}
          style={{ left: lx, top, width: lw, height: lh, opacity: st.hidden ? .12 : st.op, transform: `rotate(${st.rot}deg) scaleX(${st.flip})`, outline: st.outline ? "3px solid #111" : undefined, outlineOffset: 3 }}
          onPointerDown={() => setSelected(true)}
          onContextMenu={(e) => { e.preventDefault(); touch(); openMenu(e.clientX, e.clientY); }}
          onClick={(e) => { if (dragged.current) return; touch(); open ? closeMenu() : openMenu(e.clientX, e.clientY); }}>
          <img src={image} alt={imageAlt} draggable={false} loading="lazy" style={{ borderRadius: st.round, filter: st.blur ? `blur(${st.blur}px)` : undefined, clipPath: clip }} />
          <div className="lmn-sel">
            <b className="lmn-rh" title="Drag to rotate" onPointerDown={startRotate} />
            {[0, 1, 2, 3].map((n) => <i key={n} className={`h${n}`} onPointerDown={(e) => startResize(e, n)} />)}
          </div>
          {st.locked && <span className="lmn-lock"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg></span>}
        </div>

        {!narrow && it && (
          <div ref={peekRef} className={`lmn-peek${open ? "" : " shut"}`}>
            <h6><Icon d='<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>' />{it.label}</h6>
            <div className="lmn-pv"><svg key={tab + "-" + cur} viewBox="0 0 136 62" className="lmn-fade" dangerouslySetInnerHTML={{ __html: grid + scene }} /></div>
            <p>{it.description}</p>
          </div>
        )}

        <div ref={menuRef} className={`lmn-menu${open ? "" : " shut"}`} style={{ left: menuX, top: menuY, width: narrow ? Math.min(284, W - 32) : 284 }} role="menu">
          <div className="lmn-tabs">
            <span className="lmn-pill" style={{ width: `calc(${100 / tabs.length}% - ${6 / tabs.length}px)`, transform: `translateX(${tab * 100}%)` }} />
            {tabs.map((t, i) => <button key={t.label} className={i === tab ? "on" : ""} onClick={() => pickTab(i)}>{t.label}</button>)}
          </div>
          <div className="lmn-listwrap" style={{ height: listH }}>
            <div className="lmn-list" ref={listRef}>
              <span className="lmn-hl" ref={hlRef} />
              {items.map((x, i) => {
                const A = ADJ[x.id], on = isOn(x.id, st);
                return [
                  <div key={x.id} data-i={i} role="menuitem" className={`lmn-item${i === cur ? " on" : ""}${on ? (A ? " valued" : " applied") : ""}`}
                    onMouseEnter={() => { touch(); focusRow(i); }} onClick={() => { touch(); apply(i); }}>
                    {typeof x.icon === "string" || (!x.icon && ICONS[x.id]) ? <Icon d={(x.icon as string) || ICONS[x.id]} /> : x.icon || <Icon d='<circle cx="12" cy="12" r="8"/>' />}
                    <span>{x.label}</span>
                    <kbd>{x.shortcut || ""}</kbd>
                    {A && <span className="v">{A.get(st)}{A.unit}</span>}
                    <span className="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></span>
                  </div>,
                  adj && adj.i === i && A ? (
                    <div key={x.id + "-adj"} className={`lmn-adj${adj.open ? " open" : ""}`}>
                      <div className="lmn-adj-top"><span className="val">{A.get(st)}{A.unit}</span><button onClick={() => setValue(x.id, A.def)}>{L.reset}</button></div>
                      <div className="lmn-ruler" onPointerDown={(e) => startTape(e, x.id)} onWheel={(e) => setValue(x.id, A.get(stRef.current) + Math.sign(e.deltaY || e.deltaX))}>
                        <div className={`tape${tapeDrag ? " drag" : ""}`} style={{ width: (A.max - A.min) * TICK + 2, transform: `translateX(${-(A.get(st) - A.min) * TICK}px)` }} /><i />
                      </div>
                      <div className="lmn-pre">{A.presets.map((p) => <button key={p} className={A.get(st) === p ? "on" : ""} onClick={(e) => { (e.currentTarget as HTMLButtonElement).blur(); setValue(x.id, p); }}>{p}{A.unit}</button>)}</div>
                    </div>
                  ) : null,
                ];
              })}
            </div>
            <span className="lmn-thumb" ref={thumbRef} />
          </div>
        </div>

        <div className={`lmn-toast${toast.show ? "" : " shut"}`} style={{ left: baseX }} role="status">
          <span>{toast.msg}</span><button onClick={undo}>{L.undo}</button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- styles
const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.lmn) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.lmn) :where(*), :where(.lmn) :where(*)::before, :where(.lmn) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.lmn) :where(img, svg, video, canvas) { display: revert; vertical-align: revert; }
:where(.lmn) :where(img, video) { max-width: revert; height: revert; }
:where(.lmn) :where(button) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; appearance: revert; }
:where(.lmn) :where(h6, p) { font-size: revert; font-weight: revert; }

.lmn, .lmn * { box-sizing: border-box; }
.lmn * { margin: 0; }
.lmn { position: relative; width: 100%; display: flex; justify-content: center; background: var(--lmn-page); color: var(--lmn-ink); font-family: var(--lmn-font); -webkit-font-smoothing: antialiased; line-height: 1.2; text-align: left; overflow: hidden; }
.lmn.lmn-bd { padding: 24px 0; }
.lmn button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; border-radius: 0; letter-spacing: inherit; }
.lmn-stage { position: relative; width: 100%; max-width: 860px; }

/* the layer */
.lmn-layer { position: absolute; cursor: context-menu; border-radius: 6px; transition: transform .45s cubic-bezier(.3,.7,.2,1), left .45s cubic-bezier(.3,.7,.2,1), top .45s cubic-bezier(.3,.7,.2,1), width .45s cubic-bezier(.3,.7,.2,1), height .45s cubic-bezier(.3,.7,.2,1), opacity .3s; }
.lmn-layer.drag { transition: none; }
.lmn-layer.copy { pointer-events: none; }
.lmn-layer img { width: 100%; height: 100%; display: block; object-fit: cover; user-select: none; -webkit-user-drag: none; transition: border-radius .3s, clip-path .45s, filter .3s; }
.lmn-sel { position: absolute; inset: -5px; border: 1.5px solid var(--lmn-accent); border-radius: 4px; pointer-events: none; opacity: 0; transition: opacity .2s; }
.lmn-main.on .lmn-sel { opacity: 1; }
.lmn-main.clipped .lmn-sel { opacity: 0; }
.lmn-main:not(.on) .lmn-sel *, .lmn-main.clipped .lmn-sel * { pointer-events: none; }
.lmn-sel i { position: absolute; width: 8px; height: 8px; background: #fff; border: 1.5px solid var(--lmn-accent); border-radius: 2px; pointer-events: auto; touch-action: none; }
.lmn-sel .h0 { left: -5px; top: -5px; cursor: nwse-resize; } .lmn-sel .h1 { right: -5px; top: -5px; cursor: nesw-resize; }
.lmn-sel .h2 { left: -5px; bottom: -5px; cursor: nesw-resize; } .lmn-sel .h3 { right: -5px; bottom: -5px; cursor: nwse-resize; }
.lmn-rh { position: absolute; left: 50%; top: -34px; width: 12px; height: 12px; margin-left: -6px; border-radius: 50%; background: #fff; border: 1.5px solid var(--lmn-accent); pointer-events: auto; cursor: grab; touch-action: none; }
.lmn-rh::after { content: ''; position: absolute; left: 50%; top: 10px; width: 1.5px; height: 19px; margin-left: -.75px; background: var(--lmn-accent); }
.lmn-lock { position: absolute; right: 8px; top: 8px; width: 24px; height: 24px; border-radius: 7px; background: #111; display: flex; align-items: center; justify-content: center; }
.lmn-group { position: absolute; border: 1.5px dashed var(--lmn-accent); border-radius: 12px; pointer-events: none; transition: all .45s cubic-bezier(.3,.7,.2,1); }
.lmn-hint { position: absolute; top: 28px; font-size: 13px; color: #8a8a90; font-weight: 500; }
.lmn-hint b { color: #111; font-weight: 600; }

/* the menu */
.lmn-menu { position: absolute; background: var(--lmn-panel); border-radius: 18px; padding: 6px; transform-origin: top left; transition: opacity .18s, transform .22s cubic-bezier(.3,.7,.2,1), left .3s cubic-bezier(.3,.7,.2,1), top .3s cubic-bezier(.3,.7,.2,1); z-index: 5; }
.lmn-menu.shut { opacity: 0; transform: scale(.96); pointer-events: none; }
.lmn-tabs { position: relative; display: flex; background: var(--lmn-well); border-radius: 12px; padding: 3px; }
.lmn-pill { position: absolute; top: 3px; bottom: 3px; left: 3px; background: var(--lmn-tab); border-radius: 10px; transition: transform .32s cubic-bezier(.3,.7,.2,1); }
.lmn-tabs button { position: relative; flex: 1; height: 34px; color: var(--lmn-mute); font-size: 14.5px; font-weight: 500; transition: color .2s; }
.lmn-tabs button.on { color: var(--lmn-ink); }
.lmn-listwrap { position: relative; margin-top: 6px; overflow: hidden; transition: height .3s cubic-bezier(.3,.7,.2,1); }
.lmn-list { position: relative; height: 100%; overflow-y: auto; scrollbar-width: none; padding-right: 12px; }
.lmn-list::-webkit-scrollbar { display: none; }
.lmn-hl { position: absolute; left: 0; right: 12px; top: 0; height: 37px; background: var(--lmn-row); border-radius: 10px; transition: transform .22s cubic-bezier(.3,.7,.2,1); pointer-events: none; }
.lmn-item { position: relative; display: flex; align-items: center; gap: 12px; height: 37px; padding: 0 10px; border-radius: 10px; cursor: pointer; font-size: 14.5px; font-weight: 500; color: var(--lmn-text); transition: color .15s; user-select: none; }
.lmn-item > svg { width: 18px; height: 18px; flex: none; color: var(--lmn-icon); transition: color .15s; }
.lmn-item.on { color: #fff; } .lmn-item.on > svg { color: #fff; }
.lmn-item kbd { margin-left: auto; font: 500 11.5px var(--lmn-font); color: #6f6f75; }
.lmn-item .v { display: none; margin-left: auto; font-size: 12.5px; font-weight: 600; color: var(--lmn-accent); font-variant-numeric: tabular-nums; }
.lmn-item .tick { margin-left: auto; width: 18px; height: 18px; border-radius: 50%; background: var(--lmn-accent); display: none; align-items: center; justify-content: center; animation: lmn-pop .28s cubic-bezier(.3,1.6,.5,1); }
.lmn-item .tick svg { width: 11px; height: 11px; color: #fff; }
.lmn-item.applied .tick { display: flex; } .lmn-item.applied kbd { display: none; }
.lmn-item.valued .v { display: block; } .lmn-item.valued kbd { display: none; }
@keyframes lmn-pop { from { transform: scale(.3); opacity: 0; } }
.lmn-thumb { position: absolute; right: 1px; top: 0; width: 5px; border-radius: 3px; background: #4a4a4f; display: none; }

/* the ruler under a row */
.lmn-adj { height: 0; overflow: hidden; transition: height .28s cubic-bezier(.3,.7,.2,1); padding: 0 10px; }
.lmn-adj.open { height: 112px; }
.lmn-adj-top { display: flex; align-items: baseline; justify-content: space-between; padding-top: 4px; }
.lmn-adj .val { font-size: 22px; font-weight: 600; letter-spacing: -.02em; color: #fff; font-variant-numeric: tabular-nums; }
.lmn-adj-top button { color: #8d8d93; font-size: 12.5px; font-weight: 500; padding: 4px 0; }
.lmn-adj-top button:hover { color: #fff; }
.lmn-ruler { position: relative; height: 28px; margin-top: 4px; overflow: hidden; cursor: ew-resize; touch-action: none; -webkit-mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); }
.lmn-ruler .tape { position: absolute; top: 0; bottom: 0; left: 50%; transition: transform .25s cubic-bezier(.3,.7,.2,1); background: repeating-linear-gradient(90deg, #5c5c63 0 1px, transparent 1px 6px) left bottom / 100% 9px no-repeat, repeating-linear-gradient(90deg, #a3a3aa 0 1.5px, transparent 1.5px 60px) left bottom / 100% 18px no-repeat; }
.lmn-ruler .tape.drag { transition: none; }
.lmn-ruler i { position: absolute; left: 50%; bottom: 0; width: 2px; height: 24px; margin-left: -.5px; background: var(--lmn-accent); border-radius: 1px; }
.lmn-pre { display: flex; margin-top: 8px; }
.lmn-pre button { flex: 1; height: 24px; color: #8d8d93; font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
.lmn-pre button:hover { color: #fff; }
.lmn-pre button.on { color: var(--lmn-accent); }

/* the preview card */
.lmn-peek { position: absolute; top: 0; width: 136px; background: var(--lmn-panel); border-radius: 14px; padding: 9px 9px 11px; transition: transform .26s cubic-bezier(.3,.7,.2,1), opacity .18s; z-index: 4; }
.lmn-peek.shut { opacity: 0; pointer-events: none; }
.lmn-peek h6 { display: flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 500; letter-spacing: .06em; text-transform: uppercase; color: var(--lmn-mute); height: 16px; }
.lmn-peek h6 svg { width: 11px; height: 11px; }
.lmn-pv { margin: 7px -9px 0; height: 62px; position: relative; overflow: hidden; }
.lmn-pv svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.lmn-peek p { margin-top: 8px; font-size: 12px; line-height: 1.38; color: #cfcfd4; font-weight: 400; min-height: 50px; }
.lmn-fade { animation: lmn-fade .22s ease; }
@keyframes lmn-fade { from { opacity: 0; transform: translateY(3px); } }

/* the toast */
.lmn-toast { position: absolute; bottom: 24px; display: flex; align-items: center; gap: 14px; background: var(--lmn-toast); color: #fff; border-radius: 12px; padding: 10px 12px 10px 14px; font-size: 13px; font-weight: 500; transition: opacity .2s, transform .25s; z-index: 6; }
.lmn-toast.shut { opacity: 0; transform: translateY(8px); pointer-events: none; }
.lmn-toast button { background: #2a2a2d; color: #fff; font-size: 12.5px; font-weight: 600; border-radius: 8px; padding: 6px 10px; }

/* preview loops */
.lmn-pv .a { transform-box: fill-box; transform-origin: center; }
.lmn-pv svg * { animation-duration: var(--lmn-speed); animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
@keyframes lmn-rs { 0%,15% { width: 30px; height: 24px; } 50%,70% { width: 44px; height: 34px; } 100% { width: 30px; height: 24px; } }
.lmn-pv .k-rs { animation-name: lmn-rs; }
@keyframes lmn-rsh { 0%,15% { transform: translate(0,0); } 50%,70% { transform: translate(14px,10px); } 100% { transform: translate(0,0); } }
.lmn-pv .k-rsh { animation-name: lmn-rsh; }
@keyframes lmn-crop { 0%,15% { x: 44px; y: 13px; width: 48px; height: 36px; } 50%,70% { x: 52px; y: 19px; width: 32px; height: 24px; } 100% { x: 44px; y: 13px; width: 48px; height: 36px; } }
.lmn-pv .k-crop { animation-name: lmn-crop; }
@keyframes lmn-rot { 0%,15% { transform: rotate(0); } 50%,70% { transform: rotate(28deg); } 100% { transform: rotate(0); } }
.lmn-pv .k-rot { animation-name: lmn-rot; }
@keyframes lmn-flip { 0%,15% { transform: scaleX(1); } 50%,70% { transform: scaleX(-1); } 100% { transform: scaleX(1); } }
.lmn-pv .k-flip { animation-name: lmn-flip; }
@keyframes lmn-dup { 0%,15% { transform: translate(0,0); opacity: 0; } 50%,75% { transform: translate(14px,8px); opacity: 1; } 100% { transform: translate(0,0); opacity: 0; } }
.lmn-pv .k-dup { animation-name: lmn-dup; }
@keyframes lmn-al { 0%,15% { transform: translateX(var(--o)); } 50%,75% { transform: translateX(0); } 100% { transform: translateX(var(--o)); } }
.lmn-pv .k-al { animation-name: lmn-al; }
@keyframes lmn-op { 0%,15% { fill-opacity: .9; } 50%,70% { fill-opacity: .18; } 100% { fill-opacity: .9; } }
.lmn-pv .k-op { animation-name: lmn-op; }
@keyframes lmn-rnd { 0%,15% { rx: 1px; } 50%,70% { rx: 16px; } 100% { rx: 1px; } }
.lmn-pv .k-rnd { animation-name: lmn-rnd; }
@keyframes lmn-shk { 0%,20% { transform: translateY(-6px); } 45%,75% { transform: translateY(0); } 100% { transform: translateY(-6px); } }
.lmn-pv .k-shk { animation-name: lmn-shk; }
@keyframes lmn-hide { 0%,20% { opacity: 1; } 45%,75% { opacity: .12; } 100% { opacity: 1; } }
.lmn-pv .k-hide { animation-name: lmn-hide; }
@keyframes lmn-grp { 0%,15% { transform: translate(var(--gx),var(--gy)); } 50%,75% { transform: translate(0,0); } 100% { transform: translate(var(--gx),var(--gy)); } }
.lmn-pv .k-grp { animation-name: lmn-grp; }
@keyframes lmn-grpb { 0%,40% { opacity: 0; } 55%,75% { opacity: 1; } 90%,100% { opacity: 0; } }
.lmn-pv .k-grpb { animation-name: lmn-grpb; }
@keyframes lmn-mask { 0%,15% { r: 4px; } 50%,70% { r: 24px; } 100% { r: 4px; } }
.lmn-pv .k-mask { animation-name: lmn-mask; }
@keyframes lmn-blur { 0%,15% { filter: blur(0); } 50%,70% { filter: blur(4px); } 100% { filter: blur(0); } }
.lmn-pv .k-blur { animation-name: lmn-blur; }
@keyframes lmn-ol { 0%,15% { stroke-width: 0; } 50%,70% { stroke-width: 5px; } 100% { stroke-width: 0; } }
.lmn-pv .k-ol { animation-name: lmn-ol; }
@keyframes lmn-gap { 0%,15% { transform: translateX(var(--g)); } 50%,75% { transform: translateX(0); } 100% { transform: translateX(var(--g)); } }
.lmn-pv .k-gap { animation-name: lmn-gap; }
@keyframes lmn-exp { 0%,10% { transform: translate(0,0); opacity: 0; } 25% { opacity: 1; } 60%,75% { transform: translate(0,-10px); opacity: 1; } 100% { transform: translate(0,-14px); opacity: 0; } }
.lmn-pv .k-exp { animation-name: lmn-exp; }
@media (prefers-reduced-motion: reduce) { .lmn-pv svg * { animation: none !important; } }
`;
```
