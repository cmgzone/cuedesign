# Prompt: "Scrollspy Line Navigation Blog", a dense reading page with a tiny-line chapter navigation and a cinematic eased scroll

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `ScrollSpyBlog.tsx`, **exactly** as specified below. It is one file (React 18/19, no other packages, no CSS files). The complete file is in the last section. **Use it as is.**

## Read this first
- The demo content (text, images, names) is example data. Ask the user for their own and pass it in through the props.
- **In the user's app, always pass `backdrop={false}`.** The grey page and the rounded screen are ONLY Cue's demo backdrop. With `backdrop={false}` you get just the component: a full-height reading section (100dvh, or the `height` you pass) that scrolls inside itself, with the line navigation pinned to its left edge.
- Connect the on* callbacks to the user's own logic. The component never sends data anywhere.
- `autoplay` runs a short demo tour (starts after about 5.5s, stops on the first touch). It is on by default only with the backdrop.

## What it is
- White page, Inter 400/500/700, #333 text, a 720px column with a 400px header image and caption, then five dense justified chapters (15px, line-height 1.85).
- Left navigation: one tiny line per chapter (8px x 2px, #e0e0e0) inside a 40 x 24px invisible hit area. Hover: 14px, #999 and the chapter name slides in. Active: 22px, #111. All on cubic-bezier(0.25, 0.46, 0.45, 0.94), 0.3s.
- Click a line: a 1000ms easeInOutQuart requestAnimationFrame scroll to the chapter, 100px above the heading.
- Scrollspy: the active line follows a detection line one third down the view; at the bottom the last chapter is active.
- The navigation hides when the page is under 768px wide, as in the original.

## Props
| Prop | Type | Default | What it does |
|---|---|---|---|
| `sections` | `ScrollSpySection[]` | 5 Alice chapters | { id, label (tooltip), title, paragraphs[] } per chapter. |
| `image` | `string` | Alok's header image | Header image URL ("" hides it). |
| `imageAlt` | `string` | "Novel Header" | Alt text. |
| `caption` | `string` | "Down the Rabbit-Hole" | Caption under the image. |
| `background / text / heading` | `string` | #ffffff / #333333 / #111 | Page colours. |
| `lineColor / lineHover / lineActive / tooltipColor` | `string` | #e0e0e0 / #999 / #111 / #555 | Navigation colours. |
| `scrollDuration` | `number` | 1000 | Click scroll duration (ms). |
| `offset` | `number` | 100 | Space left above the heading after a click scroll. |
| `height` | `string` | "100dvh" | Section height without backdrop. |
| `onNavigate` | `(id) => void` |  | A line was clicked. |
| `onSectionChange` | `(id) => void` |  | The active chapter changed while reading. |
| `backdrop` | `boolean` | `true` | Demo backdrop (grey page + rounded screen). Pass `false` in your app. |
| `frameColor` | `string` | `"#f3f3f1"` | Backdrop page colour. |
| `radius` | `number` | `14` | Backdrop screen corner radius. |
| `autoplay` | `boolean` | `= backdrop` | Demo tour. |
| `autoplayIdle` | `number` | `6000` | ms after the last touch before the tour restarts. |
| `className`, `style` | | | On the root. |

## The code
```tsx
"use client";
/**
 * ScrollSpyBlog (Scrollspy Line Navigation Blog): a minimal, dense blog page (Inter, white, #333 text) with a header
 * image and five chapters, plus a left-side navigation of tiny horizontal lines. The line of the chapter in view grows
 * from 8px to 22px and turns #111; hover grows it to 14px grey and shows the chapter name. Clicking a line runs a
 * 1000ms easeInOutQuart rAF scroll to the chapter (100px breathing room above the heading). React 18/19 + TypeScript.
 *  - Nothing is sent anywhere: onNavigate (line click) and onSectionChange (active chapter changed) give you every action.
 *
 * What you get: with backdrop (default) the blog plays inside a rounded screen on Cue's grey demo page and scrolls
 * inside that screen (after 5s a demo tour clicks through the chapters until you touch it). In your app pass
 * backdrop={false}: it is a full-height reading section (100dvh, or the `height` you pass) that scrolls inside itself,
 * with the line navigation pinned to its left edge (hidden under 768px wide, as in the original).
 * Kit-ready: "use client", SSR-safe, CSS scoped under .ssb with a small kit-shield block.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type ScrollSpySection = { id: string; label: string; title: string; paragraphs: string[] };

export type ScrollSpyBlogProps = {
  sections?: ScrollSpySection[];
  image?: string;
  imageAlt?: string;
  caption?: string;
  background?: string; text?: string; heading?: string;
  lineColor?: string; lineHover?: string; lineActive?: string; tooltipColor?: string;
  scrollDuration?: number;
  offset?: number;
  height?: string;
  onNavigate?: (id: string) => void;
  onSectionChange?: (id: string) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

export const SCROLLSPY_SECTIONS: ScrollSpySection[] = [
  {
    "id": "chapter-1",
    "label": "Chapter I",
    "title": "Chapter I: Down the Rabbit-Hole",
    "paragraphs": [
      "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, 'and what is the use of a book,' thought Alice 'without pictures or conversations?' So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.",
      "There was nothing so VERY remarkable in that; nor did Alice think it so VERY much out of the way to hear the Rabbit say to itself, 'Oh dear! Oh dear! I shall be late!' (when she thought it over afterwards, it occurred to her that she ought to have wondered at this, but at the time it all seemed quite natural); but when the Rabbit actually TOOK A WATCH OUT OF ITS WAISTCOAT-POCKET, and looked at it, and then hurried on, Alice started to her feet, for it flashed across her mind that she had never before seen a rabbit with either a waistcoat-pocket, or a watch to take out of it, and burning with curiosity, she ran across the field after it, and fortunately was just in time to see it pop down a large rabbit-hole under the hedge.",
      "In another moment down went Alice after it, never once considering how in the world she was to get out again. The rabbit-hole went straight on like a tunnel for some way, and then dipped suddenly down, so suddenly that Alice had not a moment to think about stopping herself before she found herself falling down a very deep well.",
      "Either the well was very deep, or she fell very slowly, for she had plenty of time as she went down to look about her and to wonder what was going to happen next. First, she tried to look down and make out what she was coming to, but it was too dark to see anything; then she looked at the sides of the well, and noticed that they were filled with cupboards and book-shelves; here and there she saw maps and pictures hung upon pegs. She took down a jar from one of the shelves as she passed; it was labelled 'ORANGE MARMALADE', but to her great disappointment it was empty: she did not like to drop the jar for fear of killing somebody, so managed to put it into one of the cupboards as she fell past it."
    ]
  },
  {
    "id": "chapter-2",
    "label": "Chapter II",
    "title": "Chapter II: The Pool of Tears",
    "paragraphs": [
      "'Curiouser and curiouser!' cried Alice (she was so much surprised, that for the moment she quite forgot how to speak good English); 'now I'm opening out like the largest telescope that ever was! Good-bye, feet!' (for when she looked down at her feet, they seemed to be almost out of sight, they were getting so far off). 'Oh, my poor little feet, I wonder who will put on your shoes and stockings for you now, dears? I'm sure I shan't be able! I shall be a great deal too far off to trouble myself about you: you must manage the best way you can; —but I must be kind to them,' thought Alice, 'or perhaps they won't walk the way I want to go! Let me see: I'll give them a new pair of boots every Christmas.'",
      "And she went on planning to herself how she would manage it. 'They must go by the carrier,' she thought; 'and how funny it'll seem, sending presents to one's own feet! And how odd the directions will look! ALICE'S RIGHT FOOT, ESQ. HEARTHRUG, NEAR THE FENDER, (WITH ALICE'S LOVE). Oh dear, what nonsense I'm talking!'",
      "Just then her head struck against the roof of the hall: in fact she was now more than nine feet high, and she at once took up the little golden key and hurried off to the garden door. Poor Alice! It was as much as she could do, lying down on one side, to look through into the garden with one eye; but to get through was more hopeless than ever: she sat down and began to cry again.",
      "'You ought to be ashamed of yourself,' said Alice, 'a great girl like you,' (she might well say this), 'to go on crying in this way! Stop this moment, I tell you!' But she went on all the same, shedding gallons of tears, until there was a large pool all round her, about four inches deep and reaching half down the hall."
    ]
  },
  {
    "id": "chapter-3",
    "label": "Chapter III",
    "title": "Chapter III: A Caucus-Race and a Long Tale",
    "paragraphs": [
      "They were indeed a queer-looking party that assembled on the bank—the birds with draggled feathers, the animals with their fur clinging close to them, and all dripping wet, cross, and uncomfortable. The first question of course was, how to get dry again: they had a consultation about this, and after a few minutes it seemed quite natural to Alice to find herself talking familiarly with them, as if she had known them all her life. Indeed, she had quite a long argument with the Lory, who at last turned sulky, and would only say, 'I am older than you, and must know better'; and this Alice would not allow without knowing how old it was, and, as the Lory positively refused to tell its age, there was no more to be said.",
      "At last the Mouse, who seemed to be a person of authority among them, called out, 'Sit down, all of you, and listen to me! I'll soon make you dry enough!' They all sat down at once, in a large ring, with the Mouse in the middle. Alice kept her eyes anxiously fixed on it, for she felt sure she would catch a bad cold if she did not get dry very soon.",
      "'Ahem!' said the Mouse with an important air, 'are you all ready? This is the driest thing I know. Silence all round, if you please! \"William the Conqueror, whose cause was favoured by the pope, was soon submitted to by the English, who wanted leaders, and had been of late much accustomed to usurpation and conquest. Edwin and Morcar, the earls of Mercia and Northumbria—\"'",
      "'Ugh!' said the Lory, with a shiver. 'I beg your pardon!' said the Mouse, frowning, but very politely: 'Did you speak?' 'Not I!' said the Lory hastily. 'I thought you did,' said the Mouse. '—I proceed. \"Edwin and Morcar, the earls of Mercia and Northumbria, declared for him: and even Stigand, the patriotic archbishop of Canterbury, found it advisable—\"'"
    ]
  },
  {
    "id": "chapter-4",
    "label": "Chapter IV",
    "title": "Chapter IV: The Rabbit Sends in a Little Bill",
    "paragraphs": [
      "It was the White Rabbit, trotting slowly back again, and looking anxiously about as it went, as if it had lost something; and she heard it muttering to itself 'The Duchess! The Duchess! Oh my dear paws! Oh my fur and whiskers! She'll get me executed, as sure as ferrets are ferrets! Where CAN I have dropped them, I wonder?' Alice guessed in a moment that it was looking for the fan and the pair of white kid gloves, and she very good-naturedly began hunting about for them, but they were nowhere to be seen—everything seemed to have changed since her swim in the pool, and the great hall, with the glass table and the little door, had vanished completely.",
      "Very soon the Rabbit noticed Alice, as she went hunting about, and called out to her in an angry tone, 'Why, Mary Ann, what ARE you doing out here? Run home this moment, and fetch me a pair of gloves and a fan! Quick, now!' And Alice was so much frightened that she ran off at once in the direction it pointed to, without trying to explain the mistake it had made.",
      "'He took me for his housemaid,' she said to herself as she ran. 'How surprised he'll be when he finds out who I am! But I'd better take him his fan and gloves—that is, if I can find them.' As she said this, she came upon a neat little house, on the door of which was a bright brass plate with the name 'W. RABBIT' engraved upon it. She went in without knocking, and hurried upstairs, in great fear lest she should meet the real Mary Ann, and be turned out of the house before she had found the fan and gloves.",
      "'How queer it seems,' Alice said to herself, 'to be going messages for a rabbit! I suppose Dinah'll be sending me on messages next!' And she began fancying the sort of thing that would happen: '\"Miss Alice! Come here directly, and get ready for your walk!\" \"Coming in a minute, nurse! But I've got to watch this mouse-hole till Dinah comes back, and see that the mouse doesn't get out.\" Only I don't think,' Alice went on, 'that they'd let Dinah stop in the house if it began ordering people about like that!'"
    ]
  },
  {
    "id": "chapter-5",
    "label": "Chapter V",
    "title": "Chapter V: Advice from a Caterpillar",
    "paragraphs": [
      "The Caterpillar and Alice looked at each other for some time in silence: at last the Caterpillar took the hookah out of its mouth, and addressed her in a languid, sleepy voice. 'Who are YOU?' said the Caterpillar. This was not an encouraging opening for a conversation. Alice replied, rather shyly, 'I—I hardly know, sir, just at present—at least I know who I WAS when I got up this morning, but I think I must have been changed several times since then.'",
      "'What do you mean by that?' said the Caterpillar sternly. 'Explain yourself!' 'I can't explain MYSELF, I'm afraid, sir' said Alice, 'because I'm not myself, you see.' 'I don't see,' said the Caterpillar. 'I'm afraid I can't put it more clearly,' Alice replied very politely, 'for I can't understand it myself to begin with; and being so many different sizes in a day is very confusing.'",
      "'It isn't,' said the Caterpillar. 'Well, perhaps you haven't found it so yet,' said Alice; 'but when you have to turn into a chrysalis—you will some day, you know—and then after that into a butterfly, I should think you'll feel it a little queer, won't you?' 'Not a bit,' said the Caterpillar. 'Well, perhaps your feelings may be different,' said Alice; 'all I know is, it would feel very queer to ME.'",
      "'You!' said the Caterpillar contemptuously. 'Who are YOU?' Which brought them back again to the beginning of the conversation. Alice felt a little irritated at the Caterpillar's making such VERY short remarks, and she drew herself up and said, very gravely, 'I think, you ought to tell me who YOU are, first.' 'Why?' said the Caterpillar. Here was another puzzling question; and as Alice could not think of any good reason, and as the Caterpillar seemed to be in a VERY unpleasant state of mind, she turned away.",
      "'Come back!' the Caterpillar called after her. 'I've something important to say!' This sounded promising, certainly: Alice turned and came back again. 'Keep your temper,' said the Caterpillar. 'Is that all?' said Alice, swallowing down her anger as well as she could. 'No,' said the Caterpillar."
    ]
  }
];

const CSS = `
:where(.ssb) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.ssb) :where(*), :where(.ssb) :where(*)::before, :where(.ssb) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.ssb) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.ssb) :where(img, svg, canvas) { display: block; max-width: none; }
.ssb { box-sizing: border-box; font-family: 'Inter', sans-serif; width: 100%; }
.ssb.ssb-bd { min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.ssb .ssb-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; }
.ssb .ssb-screen::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); pointer-events: none; z-index: 200; }
.ssb.ssb-own .ssb-screen { width: 100%; max-width: none; aspect-ratio: auto; max-height: none; box-shadow: none; }
.ssb.ssb-own .ssb-screen::after { display: none; }
.ssb .ssb-stage { position: absolute; inset: 0; container-type: size; }
.ssb .ssb-scroll { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: none; line-height: 1.8; }
.ssb .ssb-scroll::-webkit-scrollbar { display: none; }
.ssb .ssb-nav { position: absolute; left: 6cqw; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; z-index: 100; }
.ssb .ssb-line { display: flex; align-items: center; width: 40px; height: 24px; cursor: pointer; text-decoration: none; position: relative; }
.ssb .ssb-line::before { content: ''; display: block; width: 8px; height: 2px; background-color: var(--ssb-l); border-radius: 2px; transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94); }
.ssb .ssb-line:hover::before, .ssb .ssb-line.ssb-hov::before { width: 14px; background-color: var(--ssb-lh); }
.ssb .ssb-line.ssb-on::before { width: 22px; background-color: var(--ssb-la); }
.ssb .ssb-line::after { content: attr(data-title); position: absolute; left: 36px; top: 50%; transform: translateY(-50%) translateX(-10px); opacity: 0; pointer-events: none; font-size: 12px; font-weight: 500; color: var(--ssb-tt); white-space: nowrap; transition: all 0.3s ease; line-height: 1.8; }
.ssb .ssb-line:hover::after, .ssb .ssb-line.ssb-hov::after { opacity: 1; transform: translateY(-50%) translateX(0); }
.ssb .ssb-main { max-width: 720px; margin: 0 auto; padding: 80px 20px 120px 20px; }
.ssb .ssb-head { margin-bottom: 60px; }
.ssb .ssb-head img { width: 100%; height: 400px; object-fit: cover; border-radius: 12px; margin-bottom: 24px; }
.ssb .ssb-cap { font-size: 13px; color: #888; text-align: center; margin-bottom: 40px; }
.ssb .ssb-sec { padding: 60px 0; min-height: 70cqh; }
.ssb .ssb-sec h2 { font-size: 22px; font-weight: 700; margin-bottom: 20px; color: var(--ssb-h); letter-spacing: -0.5px; line-height: 1.8; }
.ssb .ssb-sec p { font-size: 15px; color: var(--ssb-t); margin-bottom: 22px; line-height: 1.85; letter-spacing: -0.2px; text-align: justify; }
@container (max-width: 1024px) { .ssb .ssb-nav { left: 2cqw; } }
@container (max-width: 768px) { .ssb .ssb-nav { display: none; } }
@media (max-width: 640px) {
  .ssb.ssb-bd { padding: 16px; }
  .ssb.ssb-bd .ssb-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
  .ssb .ssb-head img { height: 260px; }
}
`;

const ease = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

export default function ScrollSpyBlog({
  sections = SCROLLSPY_SECTIONS,
  image = "https://i.pinimg.com/736x/5c/cc/30/5ccc30436d61700ded360abc031f004f.jpg",
  imageAlt = "Novel Header",
  caption = "Down the Rabbit-Hole",
  background = "#ffffff", text = "#333333", heading = "#111",
  lineColor = "#e0e0e0", lineHover = "#999", lineActive = "#111", tooltipColor = "#555",
  scrollDuration = 1000, offset = 100, height = "100dvh",
  onNavigate, onSectionChange,
  backdrop = true, frameColor = "#f3f3f1", radius = 14,
  autoplay, autoplayIdle = 6000,
  className, style,
}: ScrollSpyBlogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const secRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const [hov, setHov] = useState(-1);
  const touring = useRef(false);
  const anim = useRef(0);
  const cbs = useRef({ onNavigate, onSectionChange });
  cbs.current = { onNavigate, onSectionChange };
  const activeRef = useRef(active);
  const auto = autoplay ?? backdrop;

  useEffect(() => {
    if (document.querySelector("link[data-ssb-fonts]")) return;
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap"; l.setAttribute("data-ssb-fonts", "");
    document.head.appendChild(l);
  }, []);

  // scrollspy: detection line one third down the scroller
  useEffect(() => {
    const sc = scrollRef.current; if (!sc) return;
    const update = () => {
      const pos = sc.scrollTop + sc.clientHeight / 3;
      let cur = "";
      secRefs.current.forEach((s, i) => { if (s && pos >= s.offsetTop && pos < s.offsetTop + s.offsetHeight) cur = sections[i].id; });
      if (sc.clientHeight + sc.scrollTop >= sc.scrollHeight - 50) cur = sections[sections.length - 1]?.id ?? cur;
      if (cur && cur !== activeRef.current) {
        activeRef.current = cur; setActive(cur);
        if (!touring.current) cbs.current.onSectionChange?.(cur);
      }
    };
    sc.addEventListener("scroll", update, { passive: true });
    update();
    return () => sc.removeEventListener("scroll", update);
  }, [sections]);

  const go = (i: number) => {
    const sc = scrollRef.current, el = secRefs.current[i]; if (!sc || !el) return;
    cancelAnimationFrame(anim.current);
    const target = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - offset));
    const start = sc.scrollTop, dist = target - start;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { sc.scrollTop = target; return; }
    let t0 = 0;
    const step = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / scrollDuration, 1);
      sc.scrollTop = start + dist * ease(p);
      if (p < 1) anim.current = requestAnimationFrame(step); else sc.scrollTop = target;
    };
    anim.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  // demo tour: hover a line (tooltip), click it, move on
  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [], idle = 0, stopped = false;
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const tour = (delay: number) => {
      clear();
      const order = [1, 2, 3, 4, 0];
      let t = delay;
      timers.push(window.setTimeout(() => { touring.current = true; }, t));
      order.forEach((i) => {
        timers.push(window.setTimeout(() => setHov(i), t));
        timers.push(window.setTimeout(() => { setHov(-1); go(i); }, t + 900));
        t += 3000;
      });
      timers.push(window.setTimeout(() => tour(1500), t));
    };
    const stop = (e: Event) => {
      if (!e.isTrusted) return;
      clear(); clearTimeout(idle); touring.current = false; setHov(-1);
      if (!stopped) { stopped = true; cancelAnimationFrame(anim.current); }
      idle = window.setTimeout(() => { stopped = false; tour(0); }, autoplayIdle);
    };
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"];
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    tour(5500);
    return () => { clear(); clearTimeout(idle); touring.current = false; evs.forEach((e) => window.removeEventListener(e, stop)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, autoplayIdle, sections]);

  const vars = { "--ssb-l": lineColor, "--ssb-lh": lineHover, "--ssb-la": lineActive, "--ssb-tt": tooltipColor, "--ssb-t": text, "--ssb-h": heading } as CSSProperties;

  return (
    <div className={`ssb ${backdrop ? "ssb-bd" : "ssb-own"}${className ? " " + className : ""}`} style={{ ...(backdrop ? { background: frameColor } : null), ...vars, ...style }}>
      <style>{CSS}</style>
      <div className="ssb-screen" style={{ borderRadius: backdrop ? radius : 0, background, color: text, ...(backdrop ? null : { height }) }}>
        <div className="ssb-stage">
          <nav className="ssb-nav">
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} data-title={s.label} aria-label={s.label}
                className={`ssb-line${active === s.id ? " ssb-on" : ""}${hov === i ? " ssb-hov" : ""}`}
                onClick={(e) => { e.preventDefault(); go(i); if (!touring.current) cbs.current.onNavigate?.(s.id); }} />
            ))}
          </nav>
          <div className="ssb-scroll" ref={scrollRef}>
            <main className="ssb-main">
              <header className="ssb-head">
                {image ? <img src={image} alt={imageAlt} /> : null}
                {caption ? <div className="ssb-cap">{caption}</div> : null}
              </header>
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="ssb-sec" ref={(el) => { secRefs.current[i] = el; }}>
                  <h2>{s.title}</h2>
                  {s.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
                </section>
              ))}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
```
