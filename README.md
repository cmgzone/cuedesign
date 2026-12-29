<p align="center">
  <a href="https://cuedesign.space"><picture><source media="(prefers-color-scheme: dark)" srcset="https://www.cuedesign.space/alok-dark.png" /><img src="https://www.cuedesign.space/alok.png?v=2" alt="Alok, who makes Cue" width="96" height="96" /></picture></a>
</p>

<h1 align="center">Cue free components</h1>

<p align="center">78 free UI components for React and the web. Each one comes with its code and the AI prompt to rebuild it.</p>

<p align="center">
  <img alt="License: MIT + Commons Clause" src="https://img.shields.io/badge/license-MIT%20%2B%20Commons%20Clause-000000?style=flat-square" />
  <img alt="Components" src="https://img.shields.io/badge/components-78-000000?style=flat-square" />
  <img alt="React 18/19" src="https://img.shields.io/badge/React-18%20%7C%2019-000000?style=flat-square" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-ready-000000?style=flat-square" />
</p>

<p align="center">
  <a href="https://cuedesign.space">Website</a> · <a href="https://cuedesign.space">Live previews</a> · <a href="https://sounds.cuedesign.space">Cue Sounds</a>
</p>

<p align="center"><a href="https://cuedesign.space"><img src="./assets/preview.jpg" alt="A grid of Cue components" width="960" /></a></p>

<p align="center">These 77 are free, forever. They're my contribution for everyone who can't afford premium resources but still deserves quality.</p>

<p align="center"><b>Building something bigger? <a href="https://cuedesign.space">See 400+ pro components on cuedesign.space →</a></b></p>

## Why Cue

- **One file each.** Copy a `.tsx` file into your project and it works. No design system to install.
- **A prompt for every component.** Paste `PROMPT.md` into Cursor, Claude Code, v0 or Bolt and get the same component rebuilt in your stack.
- **Made to drop in.** Most components show a demo on a grey page. In your app pass `backdrop={false}` and you get just the component.
- **Props for everything.** Text, images, colours and timing are props, and every action has an `on...` callback.

## Use a component

Every React component installs with the [shadcn](https://ui.shadcn.com) CLI. It copies the code into your project and adds the packages it needs:

```bash
npx shadcn@latest add madewithcue/cuedesign/agent-budget
```

Change `agent-budget` to the folder name of the component you want. The full command is under each component below.

Then render it with your own content. In most components `backdrop={false}` removes the demo background:

```tsx
import AgentBudget from "@/components/AgentBudget";

export default function Page() {
  return <AgentBudget backdrop={false} />;
}
```

No shadcn? Open a folder in [`components/`](components), copy the `.tsx` file into your app (React 18 or 19) and install any package imported at the top.

Prefer to build it yourself? Paste the folder's `PROMPT.md` into your AI coding agent.

## New

The latest free components, newest first.

| Preview | Component | Added |
|---|---|---|
| <img src="components/agent-answer-cards/preview.jpg" width="240" /> | **[Agent Answer Cards](components/agent-answer-cards)**<br>An AI chat answer with a thinking mark, a verified tick and photo cards whose details come in on hover, plus a list with a gliding photo peek. | 2026-12-29 |
| <img src="components/agent-budget/preview.jpg" width="240" /> | **[Agent Budget](components/agent-budget)**<br>A small card that shows what each AI model has spent. Drag the line to change the limit, and the agent stops and asks before it goes over. | 2026-12-26 |
| <img src="components/radial-wave-day-night-cta/preview.jpg" width="240" /> | **[Radial Wave Day/Night CTA](components/radial-wave-day-night-cta)**<br>A button that sends a ring of colour across the page and turns it from light to dark, with letters that ripple to invite the press. | 2026-12-26 |
| <img src="components/drip-share/preview.jpg" width="240" /> | **[Drip Share](components/drip-share)**<br>A photo that melts at its edge into liquid share drops for WhatsApp, Gmail, X, Telegram and copy, in light and dark themes. | 2026-12-26 |
| <img src="components/coupon-wave/preview.jpg" width="240" /> | **[Coupon Wave](components/coupon-wave)**<br>An order card with a discount code field that sends a liquid rainbow ripple across the card when the code is applied, in light and dark themes. | 2026-12-25 |
| <img src="components/agentfleet-branch-tree/preview.jpg" width="240" /> | **[AgentFleet Branch Tree](components/agentfleet-branch-tree)**<br>A draggable branch-tree visualization of an AI agent fleet with live spend, model logos, approvals, and run simulation. | 2026-12-25 |
| <img src="components/team-sprint-progress-graph/preview.jpg" width="240" /> | **[Team Sprint Progress Graph](components/team-sprint-progress-graph)**<br>A card showing per-person sprint progress lines with avatar endpoints, task lists, and add/toggle task controls in light or dark mode. | 2026-12-25 |
| <img src="components/ai-email-edit-review/preview.jpg" width="240" /> | **[AI Email Edit Review](components/ai-email-edit-review)**<br>An email draft window where AI-suggested phrase edits can be accepted or rejected inline with animated diffs and undo. | 2026-12-24 |

## Components

By category, newest first.

### 3D & WebGL

| Preview | Component | Stack |
|---|---|---|
| <img src="components/cloth-card/preview.jpg" width="200" /> | **[Cloth Card](components/cloth-card)**<br>Description: This is a picture printed on a piece of woven cloth that hangs from two pins. It runs a real cloth simulation:  The cloth sags between the pins and sways in a soft wind. It ripples when the mouse sweeps across it. You can grab it and drag to stretch it. Tap it and the pins let go. The cloth falls away and the next picture drops in on new pins.  The fabric has a fine plain weave and a soft sheen that catches the light on the folds.<br>`npx shadcn@latest add madewithcue/cuedesign/cloth-card` |  |
| <img src="components/portal-card-flythrough/preview.jpg" width="200" /> | **[Portal Card Flythrough](components/portal-card-flythrough)**<br>A glass card revealing a layered 3D dusk world that turns toward the cursor and flies through on click into an immersive look-around scene.<br>`npx shadcn@latest add madewithcue/cuedesign/portal-card-flythrough` | React, TypeScript, Three.js |
| <img src="components/glassbutterfly-interactive-sculpture/preview.jpg" width="200" /> | **[GlassButterfly Interactive Sculpture](components/glassbutterfly-interactive-sculpture)**<br>A physically-rendered 3D glass butterfly with flapping wings that floats, turns, and reacts to mouse or touch input.<br>`npx shadcn@latest add madewithcue/cuedesign/glassbutterfly-interactive-sculpture` | React, TypeScript, Three.js |
| <img src="components/interactive-card-sphere/preview.jpg" width="200" /> | **[Interactive Card Sphere](components/interactive-card-sphere)**<br>A draggable, flickable sphere of flat SVG/HTML cards that coasts to a stop with one hero card centered, no photos or gradients.<br>`npx shadcn@latest add madewithcue/cuedesign/interactive-card-sphere` | React, TypeScript |
| <img src="components/nomad-studio-cinematic-intro/preview.jpg" width="200" /> | **[Nomad Studio Cinematic Intro](components/nomad-studio-cinematic-intro)**<br>A three-stage cinematic intro—hand-drawn mark, draggable 3D iPod, and 3D camera handoff—dissolving into an infinite draggable grid of looping film tiles.<br>`npx shadcn@latest add madewithcue/cuedesign/nomad-studio-cinematic-intro` | React, TypeScript, Three.js |
| <img src="components/3d-book-carousel-reading-mode/preview.jpg" width="200" /> | **[3D Book Carousel Reading Mode](components/3d-book-carousel-reading-mode)**<br>A perspective-driven CSS 3D shelf of books that morphs spines into covers as you scroll, opening into a two-phase rise-and-swing reading spread.<br>`npx shadcn@latest add madewithcue/cuedesign/3d-book-carousel-reading-mode` | React, CSS |
| <img src="components/fisheye-chromatic-card-grid/preview.jpg" width="200" /> | **[Fisheye Chromatic Card Grid](components/fisheye-chromatic-card-grid)**<br>An infinitely wrapping draggable 5×5 grid of image cards rendered in Three.js with a custom shader that bulges edges and splits RGB channels.<br>`npx shadcn@latest add madewithcue/cuedesign/fisheye-chromatic-card-grid` | Three.js, WebGL, GLSL |
| <img src="components/3d-envelope-stamp-collector/preview.jpg" width="200" /> | **[3D Envelope Stamp Collector](components/3d-envelope-stamp-collector)**<br>Two tilted envelopes with opening doors, physics-arc stamp card flight, swap mechanics, and per-envelope color and texture controls.<br>`npx shadcn@latest add madewithcue/cuedesign/3d-envelope-stamp-collector` | React, TypeScript |
| <img src="components/helix-ribbon-portfolio-scroll/preview.jpg" width="200" /> | **[Helix Ribbon Portfolio Scroll](components/helix-ribbon-portfolio-scroll)**<br>A looping 3D ribbon of poster cards threads through giant background typography, flowing on scroll or drag with a toggle to double-roller mode.<br>`npx shadcn@latest add madewithcue/cuedesign/helix-ribbon-portfolio-scroll` | React, TypeScript, Three.js |
| <img src="components/paper-fold-showcase/preview.jpg" width="200" /> | **[Paper Fold Showcase](components/paper-fold-showcase)**<br>A single-poster editorial gallery where clicking triggers a diagonal cloth-physics paper fold rendered via custom shader, revealing the next chapter.<br>`npx shadcn@latest add madewithcue/cuedesign/paper-fold-showcase` | React, TypeScript, Three.js |

### Landing Sections

| Preview | Component | Stack |
|---|---|---|
| <img src="components/faq-card-with-contact/preview.jpg" width="200" /> | **[FAQ Card With Contact](components/faq-card-with-contact)**<br>A white FAQ card pairing a heading and blue contact button with numbered questions that expand into smoothly animated answers.<br>`npx shadcn@latest add madewithcue/cuedesign/faq-card-with-contact` | React, TypeScript |
| <img src="components/motionflow-feature-grid-showcase/preview.jpg" width="200" /> | **[MotionFlow Feature Grid Showcase](components/motionflow-feature-grid-showcase)**<br>A three-card feature grid with masked split-line headline reveal, staggered fade-ups, and live animated UI mockups per card.<br>`npx shadcn@latest add madewithcue/cuedesign/motionflow-feature-grid-showcase` | CSS, JavaScript |
| <img src="components/stacker-style-bento-grid/preview.jpg" width="200" /> | **[Stacker Style Bento Grid](components/stacker-style-bento-grid)**<br>A white-page features section with a masked headline reveal and a 3/2/2/3 bento grid of animated flowchart, profile, and network cards.<br>`npx shadcn@latest add madewithcue/cuedesign/stacker-style-bento-grid` | GSAP, ScrollTrigger, Tailwind CSS |
| <img src="components/split-panel-image-synced-faq-features/preview.jpg" width="200" /> | **[Split Panel Image-Synced FAQ/Features](components/split-panel-image-synced-faq-features)**<br>A two-panel FAQ accordion where opening a question cross-fades a de-blurring poster-style image on the right using pure CSS grid-row transitions.<br>`npx shadcn@latest add madewithcue/cuedesign/split-panel-image-synced-faq-features` | HTML, CSS, JavaScript |
| <img src="components/flex-grow-benefits-reveal/preview.jpg" width="200" /> | **[Flex-Grow Benefits Reveal](components/flex-grow-benefits-reveal)**<br>A four-card benefits row where hovering expands a card via flex-grow and cross-fades from a mosaic closed state to a detailed opened pane.<br>`npx shadcn@latest add madewithcue/cuedesign/flex-grow-benefits-reveal` | React, Tailwind CSS, CSS |
| <img src="components/sticky-cascade-services-timeline/preview.jpg" width="200" /> | **[Sticky Cascade Services & Timeline](components/sticky-cascade-services-timeline)**<br>A sticky-cascade services deck with file-folder tab cards paired with a blur-reveal about section and scroll-drawn timeline.<br>`npx shadcn@latest add madewithcue/cuedesign/sticky-cascade-services-timeline` | React, Framer Motion, Tailwind CSS, Next.js |
| <img src="components/sticker-collage-peel-footer/preview.jpg" width="200" /> | **[Sticker Collage Peel Footer](components/sticker-collage-peel-footer)**<br>A fixed blue footer with hand-drawn CSS stickers and a giant springy letter-pop wordmark is revealed as the main content peels upward on scroll.<br>`npx shadcn@latest add madewithcue/cuedesign/sticker-collage-peel-footer` | HTML, CSS, JavaScript, React |
| <img src="components/morphing-blob-testimonial-cards/preview.jpg" width="200" /> | **[Morphing Blob Testimonial Cards](components/morphing-blob-testimonial-cards)**<br>A horizontal testimonial card row where each card reveals an organic, breathing gradient blob on hover, with live color-theme and light/dark toggles.<br>`npx shadcn@latest add madewithcue/cuedesign/morphing-blob-testimonial-cards` | React, TypeScript |

### Navigation

| Preview | Component | Stack |
|---|---|---|
| <img src="components/shopmenu-header-with-cart/preview.jpg" width="200" /> | **[ShopMenu Header With Cart](components/shopmenu-header-with-cart)**<br>A 42px shop navbar with three menu styles, an animated add-to-cart flight, and a full checkout flow in light and dark themes.<br>`npx shadcn@latest add madewithcue/cuedesign/shopmenu-header-with-cart` | React, TypeScript |
| <img src="components/magnetic-pill-tab-bar/preview.jpg" width="200" /> | **[Magnetic Pill Tab Bar](components/magnetic-pill-tab-bar)**<br>A tab bar where a soft pill glides magnetically to the hovered item with springy edges and a short click sound.<br>`npx shadcn@latest add madewithcue/cuedesign/magnetic-pill-tab-bar` | React, TypeScript, Web Audio API |
| <img src="components/ascii-wordmark-footer-ripple/preview.jpg" width="200" /> | **[Ascii Wordmark Footer Ripple](components/ascii-wordmark-footer-ripple)**<br>A footer with a full-width ASCII wordmark that scrambles on hover and ripples a blue theme-switch wave through its characters.<br>`npx shadcn@latest add madewithcue/cuedesign/ascii-wordmark-footer-ripple` | React, Canvas |
| <img src="components/layer-context-menu-preview/preview.jpg" width="200" /> | **[Layer Context Menu Preview](components/layer-context-menu-preview)**<br>A dark right-click layer menu with animated tabs, sliding row highlight, and a live looping preview card for each action.<br>`npx shadcn@latest add madewithcue/cuedesign/layer-context-menu-preview` | React, TypeScript, CSS |
| <img src="components/upward-profile-menu/preview.jpg" width="200" /> | **[Upward Profile Menu](components/upward-profile-menu)**<br>An account card in a sidebar that expands upward into a grouped menu with a sliding hover highlight and a light/dark/system theme switch.<br>`npx shadcn@latest add madewithcue/cuedesign/upward-profile-menu` | React |
| <img src="components/scrollspy-line-navigation/preview.jpg" width="200" /> | **[Scrollspy Line Navigation](components/scrollspy-line-navigation)**<br>A fixed left-side nav of expanding line indicators that track scroll position and trigger custom eased smooth-scrolling to blog sections.<br>`npx shadcn@latest add madewithcue/cuedesign/scrollspy-line-navigation` | React, TypeScript |
| <img src="components/gradient-ring-profile-dropdown/preview.jpg" width="200" /> | **[Gradient-Ring Profile Dropdown](components/gradient-ring-profile-dropdown)**<br>A hover-triggered profile dropdown with a gradient-ring avatar, staggered menu item slide-ins, a PRO badge, and a springy dark-mode toggle.<br>`npx shadcn@latest add madewithcue/cuedesign/gradient-ring-profile-dropdown` | React, TypeScript |
| <img src="components/expanding-pill-navbar-system/preview.jpg" width="200" /> | **[Expanding Pill Navbar System](components/expanding-pill-navbar-system)**<br>A top-center capsule navbar that expands into a menu panel with theme switching, a live clock, and a background demo toggle.<br>`npx shadcn@latest add madewithcue/cuedesign/expanding-pill-navbar-system` | React, TypeScript |

### AI & Agents

| Preview | Component | Stack |
|---|---|---|
| <img src="components/agent-answer-cards/preview.jpg" width="200" /> | **[Agent Answer Cards](components/agent-answer-cards)**<br>An AI chat answer with a thinking mark, a verified tick and photo cards whose details come in on hover, plus a list with a gliding photo peek.<br>`npx shadcn@latest add madewithcue/cuedesign/agent-answer-cards` | React, TypeScript |
| <img src="components/agent-budget/preview.jpg" width="200" /> | **[Agent Budget](components/agent-budget)**<br>A small card that shows what each AI model has spent. Drag the line to change the limit, and the agent stops and asks before it goes over.<br>`npx shadcn@latest add madewithcue/cuedesign/agent-budget` | React, TypeScript, Canvas |
| <img src="components/agentfleet-branch-tree/preview.jpg" width="200" /> | **[AgentFleet Branch Tree](components/agentfleet-branch-tree)**<br>A draggable branch-tree visualization of an AI agent fleet with live spend, model logos, approvals, and run simulation.<br>`npx shadcn@latest add madewithcue/cuedesign/agentfleet-branch-tree` | React, TypeScript |
| <img src="components/ai-email-edit-review/preview.jpg" width="200" /> | **[AI Email Edit Review](components/ai-email-edit-review)**<br>An email draft window where AI-suggested phrase edits can be accepted or rejected inline with animated diffs and undo.<br>`npx shadcn@latest add madewithcue/cuedesign/ai-email-edit-review` | React, TypeScript |
| <img src="components/cloud-voice-orb/preview.jpg" width="200" /> | **[Cloud Voice Orb](components/cloud-voice-orb)**<br>A talk-to-AI voice card with a soft blue orb that has white clouds slowly flowing inside it. Tap Talk and it splits into Mute, Pause and End. The orb swells with your voice while listening, swirls while thinking and turns lavender while speaking. You can drive the state and loudness from your app.<br>`npx shadcn@latest add madewithcue/cuedesign/cloud-voice-orb` | React, TypeScript, WebGL2 |
| <img src="components/thinking-bot/preview.jpg" width="200" /> | **[Thinking Bot](components/thinking-bot)**<br>An AI "working…" indicator with a tiny bot hiding in it. Three dots pulse next to a label like "Thinking", with a darker band gliding through its letters. When the agent moves to its next step, the label rolls to the new word (Reading, Searching, Writing) and a small bot pops out of the middle dot to act it out:  Thinking: a light bulb pops on above its head. Reading: it puts on round glasses. Searching: it holds up a magnifier. Writing: it wears a tilted scholar cap.  Then it hops back into the dot. Hover the dots and it peeks out with a random face: wink, happy, squint or surprised. You can drive it from your agent's real steps.<br>`npx shadcn@latest add madewithcue/cuedesign/thinking-bot` |  |
| <img src="components/minimal-ai-dev-workspace/preview.jpg" width="200" /> | **[Minimal AI Dev Workspace](components/minimal-ai-dev-workspace)**<br>A clean, off-white developer copilot workspace with sidebar navigation, chat history, and a code-aware chat input box.<br>`npx shadcn@latest add madewithcue/cuedesign/minimal-ai-dev-workspace` | HTML, CSS, JavaScript |
| <img src="components/dynamic-notch-activity-indicator/preview.jpg" width="200" /> | **[Dynamic Notch Activity Indicator](components/dynamic-notch-activity-indicator)**<br>A macOS-style notch that morphs width and accent color to visualize live agent states like reading, writing, and running commands.<br>`npx shadcn@latest add madewithcue/cuedesign/dynamic-notch-activity-indicator` | React, CSS |

### Cards & Widgets

| Preview | Component | Stack |
|---|---|---|
| <img src="components/painted-orb-sound-picker/preview.jpg" width="200" /> | **[Painted Orb Sound Picker](components/painted-orb-sound-picker)**<br>A card pairing a shader-painted orb with an arced, scrollable list of sound names that play on selection or click.<br>`npx shadcn@latest add madewithcue/cuedesign/painted-orb-sound-picker` | React, TypeScript, WebGL2 |
| <img src="components/cd-peek-music-card/preview.jpg" width="200" /> | **[CD Peek Music Card](components/cd-peek-music-card)**<br>A white music card with a vinyl-like CD peeking from the top that spins, blurs with motion and expands into a full-card player on tap.<br>`npx shadcn@latest add madewithcue/cuedesign/cd-peek-music-card` | React, TypeScript, CSS |
| <img src="components/live-huddle-call-card/preview.jpg" width="200" /> | **[Live Huddle Call Card](components/live-huddle-call-card)**<br>A live group-call card showing talking avatars that splits its Join button into mic, camera, share, and leave controls.<br>`npx shadcn@latest add madewithcue/cuedesign/live-huddle-call-card` | React, TypeScript |
| <img src="components/cell-to-card-calendar-expansion/preview.jpg" width="200" /> | **[Cell-to-Card Calendar Expansion](components/cell-to-card-calendar-expansion)**<br>A themeable weekly calendar grid where clicking an event cell performs a FLIP animation into a centered detail card with backdrop blur.<br>`npx shadcn@latest add madewithcue/cuedesign/cell-to-card-calendar-expansion` | React, TypeScript |
| <img src="components/voice-wired-day-planner-card/preview.jpg" width="200" /> | **[Voice-Wired Day Planner Card](components/voice-wired-day-planner-card)**<br>A filterable daily timeline card with completed/active/faded states, a dashed connector line, a voice-note waveform player, and a fully functional calendar modal.<br>`npx shadcn@latest add madewithcue/cuedesign/voice-wired-day-planner-card` | React, TypeScript |

### Forms & Inputs

| Preview | Component | Stack |
|---|---|---|
| <img src="components/sitefill-brand-autofill-card/preview.jpg" width="200" /> | **[SiteFill Brand Autofill Card](components/sitefill-brand-autofill-card)**<br>A white form card that scrapes a pasted website and fills brand fields one by one with shimmering, pixel-decoding text reveals.<br>`npx shadcn@latest add madewithcue/cuedesign/sitefill-brand-autofill-card` | React, CSS |
| <img src="components/blue-shade-star-rating/preview.jpg" width="200" /> | **[Blue Shade Star Rating](components/blue-shade-star-rating)**<br>A draggable 1-5 star rating bar whose fill gradient deepens from pale to royal blue as value increases, with spring-popping stars.<br>`npx shadcn@latest add madewithcue/cuedesign/blue-shade-star-rating` | React, TypeScript |
| <img src="components/dynamic-island-feedback-notch/preview.jpg" width="200" /> | **[Dynamic Island Feedback Notch](components/dynamic-island-feedback-notch)**<br>A header-mounted notch that drops down, expands into a hoverable emoji poll, then slides away after submission with mode and theme switching.<br>`npx shadcn@latest add madewithcue/cuedesign/dynamic-island-feedback-notch` | React, CSS |
| <img src="components/expandable-book-search-palette/preview.jpg" width="200" /> | **[Expandable Book Search Palette](components/expandable-book-search-palette)**<br>An expandable search bar that reveals a filterable genre grid via a grid-rows accordion trick, styled with clean editorial typography.<br>`npx shadcn@latest add madewithcue/cuedesign/expandable-book-search-palette` | React, CSS |
| <img src="components/add-product-wizard-modal/preview.jpg" width="200" /> | **[Add Product Wizard Modal](components/add-product-wizard-modal)**<br>A 4-step product-creation modal with drafts, drag-drop image upload, toggle settings, and an animated success screen.<br>`npx shadcn@latest add madewithcue/cuedesign/add-product-wizard-modal` | React, Next.js, CSS |

### Gallery & Images

| Preview | Component | Stack |
|---|---|---|
| <img src="components/drip-share/preview.jpg" width="200" /> | **[Drip Share](components/drip-share)**<br>A photo that melts at its edge into liquid share drops for WhatsApp, Gmail, X, Telegram and copy, in light and dark themes.<br>`npx shadcn@latest add madewithcue/cuedesign/drip-share` | React, TypeScript, WebGL |
| <img src="components/arc-fan-card-stack/preview.jpg" width="200" /> | **[Arc Fan Card Stack](components/arc-fan-card-stack)**<br>A stacked deck of picture cards that fans into an arc on hover or focus, with clickable lift and numbered labels.<br>`npx shadcn@latest add madewithcue/cuedesign/arc-fan-card-stack` | React, TypeScript, CSS |
| <img src="components/pill-hover-lightbox/preview.jpg" width="200" /> | **[Pill Hover Lightbox](components/pill-hover-lightbox)**<br>An image card that reveals a glass pill toolbar on hover and expands into a full-screen zoomable, draggable viewer on click.<br>`npx shadcn@latest add madewithcue/cuedesign/pill-hover-lightbox` | React, TypeScript |
| <img src="components/sketch-to-photo-reveal-slider/preview.jpg" width="200" /> | **[Sketch-To-Photo Reveal Slider](components/sketch-to-photo-reveal-slider)**<br>A draggable before/after image slider where a hand-drawn pencil sketch morphs into the finished photo along a springy, bending divider line.<br>`npx shadcn@latest add madewithcue/cuedesign/sketch-to-photo-reveal-slider` | React, TypeScript, Canvas |
| <img src="components/phantom-infinite-gallery/preview.jpg" width="200" /> | **[Phantom Infinite Gallery](components/phantom-infinite-gallery)**<br>An infinite draggable/throwable image grid with cursor spotlight, 3D arc tilt, and a typewriter-caption focus mode on click.<br>`npx shadcn@latest add madewithcue/cuedesign/phantom-infinite-gallery` | HTML, CSS, JavaScript |
| <img src="components/collapsing-cards-accordion/preview.jpg" width="200" /> | **[Collapsing Cards Accordion](components/collapsing-cards-accordion)**<br>A five-image horizontal accordion where hovering a card expands it with smooth flex transitions while others collapse to vertical wordmarks.<br>`npx shadcn@latest add madewithcue/cuedesign/collapsing-cards-accordion` | HTML, CSS, JavaScript |

### Buttons

| Preview | Component | Stack |
|---|---|---|
| <img src="components/radial-wave-day-night-cta/preview.jpg" width="200" /> | **[Radial Wave Day/Night CTA](components/radial-wave-day-night-cta)**<br>A button that sends a ring of colour across the page and turns it from light to dark, with letters that ripple to invite the press.<br>`npx shadcn@latest add madewithcue/cuedesign/radial-wave-day-night-cta` | React, TypeScript, WebGL |
| <img src="components/morphing-pop-like-heart/preview.jpg" width="200" /> | **[Morphing Pop Like Heart](components/morphing-pop-like-heart)**<br>A like button whose heart outline fills and morphs through a frame-accurate pop animation with a pink hover halo and tooltip.<br>`npx shadcn@latest add madewithcue/cuedesign/morphing-pop-like-heart` | React, TypeScript, CSS |
| <img src="components/copyplus-dual-copy-button/preview.jpg" width="200" /> | **[CopyPlus Dual Copy Button](components/copyplus-dual-copy-button)**<br>A pixel-precise copy button with a dropdown for copying text only or text plus images, featuring an animated check state and swapping timestamp note.<br>`npx shadcn@latest add madewithcue/cuedesign/copyplus-dual-copy-button` | React, TypeScript |
| <img src="components/glossy-slider-call-button/preview.jpg" width="200" /> | **[Glossy Slider Call Button](components/glossy-slider-call-button)**<br>A dark pill button whose acid-green slider expands on hover, swapping a dotted arrow icon for a phone icon while the label fades away.<br>`npx shadcn@latest add madewithcue/cuedesign/glossy-slider-call-button` | CSS |
| <img src="components/isometric-mechanical-keycap/preview.jpg" width="200" /> | **[Isometric Mechanical Keycap](components/isometric-mechanical-keycap)**<br>A pure CSS/JS button styled as a physically extruded mechanical keycap in an isometric socket, with a snappy spring-press animation and theme-switchable colors. | HTML, CSS, JavaScript |

### Dashboards & Apps

| Preview | Component | Stack |
|---|---|---|
| <img src="components/team-sprint-progress-graph/preview.jpg" width="200" /> | **[Team Sprint Progress Graph](components/team-sprint-progress-graph)**<br>A card showing per-person sprint progress lines with avatar endpoints, task lists, and add/toggle task controls in light or dark mode.<br>`npx shadcn@latest add madewithcue/cuedesign/team-sprint-progress-graph` | React, TypeScript |
| <img src="components/expressive-mail-empty-states/preview.jpg" width="200" /> | **[Expressive Mail Empty States](components/expressive-mail-empty-states)**<br>A mail app's empty and full folder screens come alive with an animated envelope, storage meter, and blur transitions between states.<br>`npx shadcn@latest add madewithcue/cuedesign/expressive-mail-empty-states` | React, TypeScript |
| <img src="components/cohort-retention-chart/preview.jpg" width="200" /> | **[Cohort Retention Chart](components/cohort-retention-chart)**<br>An interactive cohort retention chart pairing a triangular heatmap grid with an above-grid curve, narrating insights through a dynamic headline.<br>`npx shadcn@latest add madewithcue/cuedesign/cohort-retention-chart` | React, TypeScript |

### Text Animations

| Preview | Component | Stack |
|---|---|---|
| <img src="components/line-by-line-scroll-reveal/preview.jpg" width="200" /> | **[Line-By-Line Scroll Reveal](components/line-by-line-scroll-reveal)**<br>A paragraph that splits into lines and rises into view on scroll, tinting into color with a staggered caption fade, reversible on scroll-up.<br>`npx shadcn@latest add madewithcue/cuedesign/line-by-line-scroll-reveal` | React, TypeScript |
| <img src="components/burn-reveal-text-scene/preview.jpg" width="200" /> | **[Burn Reveal Text Scene](components/burn-reveal-text-scene)**<br>A scroll-pinned hero where paragraphs zoom in, hold, then dissolve glyph-by-glyph into fire with chromatic split and grain overlay. | HTML, CSS, JavaScript |
| <img src="components/dot-matrix-cascade-typography/preview.jpg" width="200" /> | **[Dot-Matrix Cascade Typography](components/dot-matrix-cascade-typography)**<br>A canvas-based engine converts typed text into scanline dot arrays that cascade outward from a central axis with wave-eased timing and drifting hue color.<br>`npx shadcn@latest add madewithcue/cuedesign/dot-matrix-cascade-typography` | React, TypeScript |

### Hero Sections

| Preview | Component | Stack |
|---|---|---|
| <img src="components/dot-matrix-charm-reveal/preview.jpg" width="200" /> | **[Dot Matrix Charm Reveal](components/dot-matrix-charm-reveal)**<br>A full-screen hero where a glowing digit-matrix dissolves into a physically simulated 3D charm on a swinging chain.<br>`npx shadcn@latest add madewithcue/cuedesign/dot-matrix-charm-reveal` | React, TypeScript, Three.js |
| <img src="components/ferrum-infrastructure-saas-hero/preview.jpg" width="200" /> | **[Ferrum Infrastructure SaaS Hero](components/ferrum-infrastructure-saas-hero)**<br>A fixed brushed-steel hero with a scrollable grey card that reveals word-by-word, anchored by character-blur H1 animation and a 4-column stat strip.<br>`npx shadcn@latest add madewithcue/cuedesign/ferrum-infrastructure-saas-hero` | React, TypeScript |

### Notifications & Feedback

| Preview | Component | Stack |
|---|---|---|
| <img src="components/bell-notification-panel/preview.jpg" width="200" /> | **[Bell Notification Panel](components/bell-notification-panel)**<br>A header bell with a sliding-tab panel for approving, declining, replying to, or opening notifications inline.<br>`npx shadcn@latest add madewithcue/cuedesign/bell-notification-panel` | React, TypeScript |
| <img src="components/notification-pile-drop/preview.jpg" width="200" /> | **[Notification Pile Drop](components/notification-pile-drop)**<br>A folded stack of notification cards that drops open into a sequenced, bouncy list with edge blur and a collapsible toggle.<br>`npx shadcn@latest add madewithcue/cuedesign/notification-pile-drop` | React, TypeScript |

### Scroll Animations

| Preview | Component | Stack |
|---|---|---|
| <img src="components/stacked-deck-scroll-reveal/preview.jpg" width="200" /> | **[Stacked Deck Scroll Reveal](components/stacked-deck-scroll-reveal)**<br>A pinned scroll sequence where staggered cards stack, then fly out one by one to reveal an editorial case-study deck.<br>`npx shadcn@latest add madewithcue/cuedesign/stacked-deck-scroll-reveal` | GSAP, ScrollTrigger, Lenis, HTML/CSS |
| <img src="components/diagonal-field-journal-scroll/preview.jpg" width="200" /> | **[Diagonal Field Journal Scroll](components/diagonal-field-journal-scroll)**<br>A pinned diagonal scroll through three vintage postage stamps, with a self-inking dotted trail and handwritten labels appearing like field notes.<br>`npx shadcn@latest add madewithcue/cuedesign/diagonal-field-journal-scroll` | React, TypeScript |

### Sign-up & Waitlist

| Preview | Component | Stack |
|---|---|---|
| <img src="components/setupzoom-onboarding-flow/preview.jpg" width="200" /> | **[SetupZoom Onboarding Flow](components/setupzoom-onboarding-flow)**<br>A multi-step onboarding card that visually zooms into a live inbox mockup to preview each setup answer, with light and dark themes.<br>`npx shadcn@latest add madewithcue/cuedesign/setupzoom-onboarding-flow` | React, TypeScript |
| <img src="components/orbit-welcome-pentagon-card/preview.jpg" width="200" /> | **[Orbit Welcome Pentagon Card](components/orbit-welcome-pentagon-card)**<br>A square welcome card where five painted orbs fly in, ride a circle, spiral into a pentagon, then reveal a get-started prompt.<br>`npx shadcn@latest add madewithcue/cuedesign/orbit-welcome-pentagon-card` | React, TypeScript, WebGL2 |

### Sliders & Marquees

| Preview | Component | Stack |
|---|---|---|
| <img src="components/chained-spring-arc-carousel/preview.jpg" width="200" /> | **[Chained Spring Arc Carousel](components/chained-spring-arc-carousel)**<br>A 10-card fanned wheel carousel where scroll input triggers a chained spring ripple, propagating tension outward from the leading card like a plucked string.<br>`npx shadcn@latest add madewithcue/cuedesign/chained-spring-arc-carousel` | HTML, CSS, JavaScript |
| <img src="components/tilt-stack-drop-cards/preview.jpg" width="200" /> | **[Tilt Stack Drop Cards](components/tilt-stack-drop-cards)**<br>Seven portrait cards stacked with alternating tilts cycle forward via a downward drop-and-tumble, looping seamlessly with a teleport-reset trick.<br>`npx shadcn@latest add madewithcue/cuedesign/tilt-stack-drop-cards` | React, TypeScript |

### Commerce & Payments

| Preview | Component | Stack |
|---|---|---|
| <img src="components/coupon-wave/preview.jpg" width="200" /> | **[Coupon Wave](components/coupon-wave)**<br>An order card with a discount code field that sends a liquid rainbow ripple across the card when the code is applied, in light and dark themes.<br>`npx shadcn@latest add madewithcue/cuedesign/coupon-wave` | React, TypeScript, WebGL |
| <img src="components/expandable-product-grid/preview.jpg" width="200" /> | **[Expandable Product Grid](components/expandable-product-grid)**<br>A calm, filterable product grid where the selected card expands in place to reveal details, with light and dark theme support.<br>`npx shadcn@latest add madewithcue/cuedesign/expandable-product-grid` | React, TypeScript |

### Full Pages

| Preview | Component | Stack |
|---|---|---|
| <img src="components/phone-shaped-magazine-reader/preview.jpg" width="200" /> | **[Phone-Shaped Magazine Reader](components/phone-shaped-magazine-reader)**<br>A phone-sized scrollable reading experience with cover, article view, parallax photos and a pull-to-reveal next-article transition.<br>`npx shadcn@latest add madewithcue/cuedesign/phone-shaped-magazine-reader` | React, TypeScript |

### Hover & Cursor

| Preview | Component | Stack |
|---|---|---|
| <img src="components/mouse-trail-image-bounce/preview.jpg" width="200" /> | **[Mouse-Trail Image Bounce](components/mouse-trail-image-bounce)**<br>Photos spawn and launch under the moving pointer, bounce once on the floor, tilt and drop away over centered text.<br>`npx shadcn@latest add madewithcue/cuedesign/mouse-trail-image-bounce` | React, TypeScript |

### Pricing

| Preview | Component | Stack |
|---|---|---|
| <img src="components/lime-retainer-pricing-reserve-modal/preview.jpg" width="200" /> | **[Lime Retainer Pricing & Reserve Modal](components/lime-retainer-pricing-reserve-modal)**<br>A two-tab retainer pricing block with a budget slider, chip selectors, and a drift-rotate modal entrance that feels alive without being fidgety.<br>`npx shadcn@latest add madewithcue/cuedesign/lime-retainer-pricing-reserve-modal` | React, TypeScript |

### Video & Audio

| Preview | Component | Stack |
|---|---|---|
| <img src="components/synt-x-hardware-media-player/preview.jpg" width="200" /> | **[Synt-X Hardware Media Player](components/synt-x-hardware-media-player)**<br>A pixel-perfect, physical-feeling audio-visual player device with debossed branding, dot-matrix grille, hardware buttons, and cursor-driven 3D tilt.<br>`npx shadcn@latest add madewithcue/cuedesign/synt-x-hardware-media-player` | HTML, CSS, JavaScript |

### Visual Effects

| Preview | Component | Stack |
|---|---|---|
| <img src="components/gooey-liquid-feedback-drop/preview.jpg" width="200" /> | **[Gooey Liquid Feedback Drop](components/gooey-liquid-feedback-drop)**<br>A scroll-triggered liquid blob simulated with a custom RAF physics engine and SVG gooey filter that bounces, morphs into a dark feedback modal, and rockets away on submit. | JavaScript, SVG, CSS, requestAnimationFrame |

## Need more?

You've seen the 77 free ones. There are 400+ pro components at cuedesign.space, each with live previews, full code and the AI prompt. Going Pro also keeps the free ones coming every week.

**[Browse all 400+ →](https://cuedesign.space)**

## License

MIT + Commons Clause. See [LICENSE](LICENSE).

- **Yes:** use the components for free in any website, app or client project, including ones you sell.
- **Credit is required:** add a visible link to [cuedesign.space](https://cuedesign.space) in your footer, about page, credits screen or README, and keep the Cue line at the top of each file.
- **No:** don't sell or redistribute the components themselves, alone or in a kit, library or template pack.

The license covers the component code and prompts only. The avatar at the top of this page and the Cue name and logo are not part of it: © 2026 Alok Srivastava, all rights reserved. Please don't copy, edit or reuse them.

Demo photos in the components link to third-party images and are there for the demo only. They are not covered by the license; replace them with your own.
