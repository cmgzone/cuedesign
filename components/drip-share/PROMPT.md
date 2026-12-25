# Prompt: "DripShare", a photo that melts into its own share buttons

Copy everything below the line into any AI coding agent.

---

Build a React + TypeScript component, `DripShare.tsx`, **exactly** as specified below. Every number is exact: don't round, restyle or "improve" anything. The complete file is in the last section. **Use it as is.** When anything here is unclear, the file decides.

> **What the user gets:** one rounded photo (or a document's first page) with "Hold to share" under it.
> - **Hold or click:** five liquid drops leave the photo's lower edge one after another, stretch a neck, let go and settle in a row: WhatsApp, Gmail, X, Telegram, Copy. The photo itself melts at the edge; there is no frame or panel.
> - **Slide to a drop and let go, or click one:** the drop grows and shows its name; then the other drops join it, the photo is pulled in, a tick draws, "Opened WhatsApp" shows, and the photo comes back.
> - **Let go elsewhere, click outside or press Escape:** the drops go back into the photo.
> - **Colour:** all drops share one clean colour read from the photo, always dark enough for a white logo.
> - **Autoplay (on by default):** a silent tour. A click or key stops it; it starts again after 6 s of quiet. It opens nothing and calls none of your callbacks.
> - **Sounds** are made in code and play only on what a person does.
> - The page around it, with the theme switch, is **only the demo backdrop**. On your own page use `backdrop={false}`.

## Exact measurements
| part | value |
|---|---|
| page (backdrop) | light `#f3f3f2`, dark `#000`; one screen tall |
| photo | 232 × 290px, radius 24, no shadow, no border |
| drops | 50px round, 58px apart, top edge 26px below the photo; hovered +10px |
| logos | 24px, white (X at 84%) |
| words | Inter 400, 14/20px, `#6e6e73` light, `#98989d` dark |
| press before it counts as a hold | 150ms |
| drops out / back in | 1.45 s / .75 s |
| photo into the drop / out again | .62 s / .7 s; the drop is 68px then |
| liquid | WebGL distance field, smooth-min necks up to 46px; the melt starts 18px above the edge |

## Props
| prop | default | |
|---|---|---|
| `src` / `alt` | demo photo / `"Photo"` | the photo, or a picture of the document's first page |
| `url` | `src`, or this page | the link that is shared. Set it |
| `title` | none | text sent with the link, and the email subject |
| `file` / `fileName` | the picture / `"photo.png"` | the real file for `"more"`, such as a PDF |
| `caption` | none | replaces "Hold to share", for example a file name |
| `targets` | `["whatsapp","gmail","x","telegram","copy"]` | also `"more"` (the device's share sheet; hidden where there is none), or your own `{ id, label, icon, onSelect }`. 2 to 6 |
| `onShare` | none | gets `{ target, url, title }`; return `false` to do your own action |
| `onOpen` / `onClose` | none | |
| `theme` | `"light"` | or `"dark"` |
| `tone` | from the photo | drop colour, hex |
| `width` / `ratio` / `radius` | `232` / `1.25` / `24` | |
| `edge` | `false` | a hairline round the picture, for white document pages |
| `speed` / `holdDelay` | `1` / `150` | |
| `sound` / `volume` | `true` / `0.6` | |
| `autoplay` / `idleDelay` | `true` / `6000` | set `autoplay={false}` on a real page |
| `labels` | see file | every word |
| `loadFont` | `true` | adds Inter from Google Fonts |
| `backdrop` / `background` | `true` / per theme | DEMO ONLY |
| `className` / `style` | none | |

## On a real page
```tsx
<DripShare backdrop={false} autoplay={false} src="/photos/tree.jpg" url="https://example.com/p/tree" title="A quiet tree" />

{/* a document */}
<DripShare backdrop={false} autoplay={false} edge src="/invoice-page-1.png" file="/invoice.pdf" fileName="invoice.pdf"
  caption="invoice.pdf" url="https://example.com/invoice" targets={["whatsapp", "gmail", "copy", "more"]} />
```

## Behaviour
- **What is sent:** a website can only hand WhatsApp, Gmail, X and Telegram a link. "Copy" copies the picture itself (the link where that isn't allowed). "more" sends the real file where the device allows it.
- A picture from another site must allow reading (CORS). If it doesn't, plain round drops are used; the same with no WebGL or with reduced motion.
- The 3D context exists only around use: it is freed 8 s after the photo is back.
- Keyboard: Enter opens, arrows move, Enter picks, Escape closes. Every drop is a real button with a name and a focus ring.
- Narrower than 360px, the whole thing scales down. Scrolling the page over the photo still works on touch.
- React 18/19, no other packages, safe to render on the server.

## The code

```tsx
"use client";
/**
 * DripShare — a photo or document page that melts into its own share buttons. React 18/19, no dependencies.
 *
 *  Hold the photo (or click it): five drops leave its lower edge, neck and all, and settle into a row of share targets.
 *  Slide to a drop and let go, or click one: the photo is pulled into that drop, a tick draws, and the photo comes back.
 *  Let go anywhere else, click outside or press Escape: the drops go back into the photo.
 *  Targets: WhatsApp, Gmail, X, Telegram, Copy, and "more" (the device's own share sheet, with the real file). Or your own.
 *    Websites can only hand WhatsApp, Gmail, X and Telegram a link, so set `url`. "copy" copies the picture itself.
 *  The liquid is one WebGL shader. It exists only around the time the drops are out, so an idle photo holds no 3D context.
 *    With no WebGL, a picture from a site that blocks reading, or reduced motion, plain round drops are used instead.
 *  Drop colour is read from the photo (its strongest clear hue, dark enough for a white logo). `tone` sets your own.
 *  Sounds are made in code and play only on what a person does. sound={false} turns them off.
 *  Autoplay (demo, on by default): opens, picks a drop, goes back, repeats. A click or key stops it; it starts again after
 *    `idleDelay` ms of quiet. It is silent, opens nothing and calls none of your callbacks.
 *  backdrop (default true) is ONLY the demo page around it. backdrop={false} is just the component, on your own page.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DripBuiltIn = "whatsapp" | "gmail" | "x" | "telegram" | "copy" | "more";
/** Your own target. The icon is drawn white at 24px. Return a string from onSelect to show it under the drop. */
export type DripTarget = { id: string; label: string; icon: ReactNode; onSelect: (d: DripDetail) => void | string | Promise<void | string> };
export type DripDetail = { target: string; url: string; title: string };
export type DripLabels = { hint: string; open: string; opened: string; copied: string; linkCopied: string; shared: string; failed: string; dark: string; light: string } & Record<DripBuiltIn, string>;
export type DripShareProps = {
  src?: string;                          // the photo, or a picture of the document's first page
  alt?: string;
  url?: string;                          // the link that is shared; default: src if it is a web address, else this page
  title?: string;                        // text sent along with the link, and the email subject
  file?: Blob | string;                  // the real file for "more" (a PDF, say); default: the picture
  fileName?: string;                     // "photo.png"
  caption?: string;                      // words under the photo at rest, such as a file name; default: "Hold to share"
  targets?: (DripBuiltIn | DripTarget)[];   // 2 to 6
  /** Runs when a person picks a target. Return false to stop the built-in action and do your own. */
  onShare?: (d: DripDetail) => void | false;
  onOpen?: () => void;
  onClose?: () => void;
  theme?: "light" | "dark";              // "light"
  tone?: string;                         // drop colour, hex; default: read from the photo
  width?: number;                        // photo width in px (232)
  ratio?: number;                        // photo height ÷ width (1.25)
  radius?: number;                       // photo corner (24)
  edge?: boolean;                        // a hairline round the picture, for white document pages (false)
  speed?: number;                        // 1
  holdDelay?: number;                    // ms before a press counts as a hold (150)
  sound?: boolean;
  volume?: number;                       // 0–1 (0.6)
  autoplay?: boolean;
  idleDelay?: number;                    // ms of quiet before the demo starts again (6000)
  labels?: Partial<DripLabels>;
  loadFont?: boolean;                    // adds Inter from Google Fonts (true)
  backdrop?: boolean;                    // DEMO ONLY: the page around the component
  background?: string;                   // that page's colour
  className?: string;
  style?: CSSProperties;
};

const LABELS: DripLabels = {
  hint: "Hold to share", open: "Share", opened: "Opened {name}", copied: "Copied", linkCopied: "Link copied", shared: "Shared", failed: "Couldn’t share", dark: "Dark", light: "Light",
  whatsapp: "WhatsApp", gmail: "Gmail", x: "X", telegram: "Telegram", copy: "Copy", more: "More",
};
const TARGETS: DripBuiltIn[] = ["whatsapp", "gmail", "x", "telegram", "copy"];
const P = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={d} /></svg>;
const S = (d: ReactNode) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const ICONS: Record<DripBuiltIn, ReactNode> = {
  whatsapp: P("M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"),
  gmail: <img alt="" className="gds-white" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128' fill='none' viewBox='0 0 192 192'%3E%3Cpath fill='url(%23a)' d='M146 44h38v110c0 6.627-5.373 12-12 12h-20a6 6 0 0 1-6-6z'/%3E%3Cpath fill='%23fc413d' d='M46 44H8v110c0 6.627 5.373 12 12 12h20a6 6 0 0 0 6-6z'/%3E%3Cpath fill='url(%23b)' d='M39.226 30.456c-8.033-6.752-20.018-5.714-26.77 2.319-6.752 8.032-5.714 20.017 2.319 26.77l76.078 63.949a8 8 0 0 0 10.295 0l76.078-63.95c8.032-6.752 9.07-18.737 2.318-26.77-6.752-8.032-18.737-9.07-26.769-2.318L96 78.18z'/%3E%3Cdefs%3E%3ClinearGradient id='a' x1='165' x2='165' y1='44' y2='166' gradientUnits='userSpaceOnUse'%3E%3Cstop stop-color='%2360d673'/%3E%3Cstop offset='.17' stop-color='%2342c868'/%3E%3Cstop offset='.39' stop-color='%230ebc5f'/%3E%3Cstop offset='.62' stop-color='%2300a9bb'/%3E%3Cstop offset='.86' stop-color='%233c90ff'/%3E%3Cstop offset='1' stop-color='%233186ff'/%3E%3C/linearGradient%3E%3ClinearGradient id='b' x1='8' x2='184' y1='46.13' y2='46.13' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='.08' stop-color='%23ff63a0'/%3E%3Cstop offset='.3' stop-color='%23fc413d'/%3E%3Cstop offset='.5' stop-color='%23fc413d'/%3E%3Cstop offset='.65' stop-color='%23fc413d'/%3E%3Cstop offset='.72' stop-color='%23fc5c30'/%3E%3Cstop offset='.86' stop-color='%23feb10c'/%3E%3Cstop offset='.91' stop-color='%23fec700'/%3E%3Cstop offset='.96' stop-color='%23ffdb0f'/%3E%3C/linearGradient%3E%3C/defs%3E%3C/svg%3E" />,
  x: <span className="gds-x">{P("M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z")}</span>,
  telegram: P("M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"),
  copy: S(<><rect x="8.5" y="8.5" width="12" height="12" rx="3.5" /><path d="M15.5 5A2.5 2.5 0 0 0 13 3.500H6.500a3 3 0 0 0-3 3V13A2.500 2.500 0 0 0 5 15.500" /></>),
  more: S(<><path d="M12 14.500V3.500M8 7l4-3.800L16 7" /><path d="M7 10.500H6.500a2.500 2.500 0 0 0-2.500 2.500v5A2.500 2.500 0 0 0 6.500 20.500h11A2.500 2.500 0 0 0 20 18v-5a2.500 2.500 0 0 0-2.500-2.500H17" /></>),
};

const cl = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => v * v * (3 - 2 * v), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOP = 12, R = 25;

/* ---------------------------------------------------------------- the liquid */
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;uniform vec2 S;uniform float K,M,KN,Q,RD,E;uniform vec4 C[6],B;uniform vec3 T;uniform sampler2D P;
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smin(float a,float b,float k){k=max(k,.001);float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 ph(vec2 u,float b){return texture2D(P,clamp(u,.001,.999),b).rgb;}
/* the photo gone molten: its lower part, soft */
vec3 melt(vec2 u){vec2 m=vec2(mix(.5,u.x,.8),u.y>1.?1.-min((u.y-1.)*.45,.2):u.y);vec3 c=vec3(0.);
 for(int k=0;k<10;k++){float t=float(k)*2.39996,r=sqrt((float(k)+.5)/10.)*.13;c+=ph(vec2(m.x+cos(t)*r,m.y-abs(sin(t))*r),4.5);}return c*.1;}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*K-gl_FragCoord.y)/K;
 float dr=1e4,c=box(p-B.xy,B.zw*.5,RD),j=c;
 for(int i=0;i<6;i++){if(C[i].z<.5)continue;float q=length(p-C[i].xy)-C[i].z;dr=smin(dr,q,KN);j=smin(j,q,C[i].w);}
 float d=min(j,dr);if(d>1.){gl_FragColor=vec4(0.);return;}
 vec2 u=(p-B.xy)/B.zw+.5;float s=max(smoothstep(-18.*M,1.5,p.y-(B.y+B.w*.5)),0.);
 vec3 pic=ph(u,-.5);pic=mix(pic,vec3(.5),E*(1.-smoothstep(.4,1.4,abs(c+.5)))*.3);
 if(c>1.)s=max(s,smoothstep(1.,14.,c));
 /* away from the photo each drop settles into one clean colour taken from it */
 vec3 mol=mix(melt(vec2(clamp(u.x,0.,1.),u.y)),T,max(smoothstep(0.,22.,c),smoothstep(.2,.7,Q)));
 mol*=min(1.,.36/max(dot(mol,vec3(.3,.59,.11)),.01));   /* never so light that a white logo gets lost */
 s=max(s,smoothstep(.5,.95,Q));float a=1.-smoothstep(-.6/K,.6/K,d);gl_FragColor=vec4(mix(pic,mol,s)*a,a);}`;
type Frame = { drops: number[]; box: number[]; radius: number; melt: number; knit: number; pulled: number; tone: number[]; edge: number };
type Liquid = { draw: (f: Frame) => void; free: () => void };
function makeLiquid(host: HTMLElement, W: number, H: number, pic: HTMLCanvasElement, onLost: () => void): Liquid | null {
  const cv = document.createElement("canvas"), dpr = window.devicePixelRatio || 1, K = Math.min(dpr, 3) * (dpr > 1.4 ? 1 : 2);
  cv.width = W * K; cv.height = H * K;
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
  const lose = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { lose(); return null; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u = (n: string) => gl.getUniformLocation(p, n), U = { M: u("M"), KN: u("KN"), Q: u("Q"), RD: u("RD"), E: u("E"), C: u("C"), B: u("B"), T: u("T") };
  gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u("S"), W, H); gl.uniform1f(u("K"), K);
  let freed = false;
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!freed) { freed = true; cv.remove(); onLost(); } });
  host.appendChild(cv);
  return {
    draw(f) {
      gl.uniform4fv(U.C, new Float32Array(f.drops)); gl.uniform4fv(U.B, new Float32Array(f.box)); gl.uniform3fv(U.T, new Float32Array(f.tone));
      gl.uniform1f(U.M, f.melt); gl.uniform1f(U.KN, f.knit); gl.uniform1f(U.Q, f.pulled); gl.uniform1f(U.RD, f.radius); gl.uniform1f(U.E, f.edge); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() { if (freed) return; freed = true; cv.remove(); lose(); },
  };
}

/* ---------------------------------------------------------------- colour of the drops */
function hexTone(hex: string) {
  let c = hex.replace("#", ""); if (c.length === 3) c = c.split("").map((x) => x + x).join("");
  const v = parseInt(c.slice(0, 6), 16); return Number.isNaN(v) ? [0.2, 0.2, 0.22] : [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255];
}
/** The photo's strongest clear hue. Yellow and gold turn muddy under a white logo, so they are skipped. */
function toneOf(im: CanvasImageSource) {
  const k = document.createElement("canvas"); k.width = k.height = 32; const x = k.getContext("2d")!; x.drawImage(im, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data, bins = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), c = hi - Math.min(r, g, b); if (hi < 24) continue;
    const h = Math.floor((c ? (hi === r ? ((g - b) / c + 6) % 6 : hi === g ? (b - r) / c + 2 : (r - g) / c + 4) : 0) * 2) % 12;
    const w = (0.004 + (c / 255) ** 2) * (h === 1 || h === 2 ? 0.02 : 1), q = bins[h]; q[0] += r * w; q[1] += g * w; q[2] += b * w; q[3] += w;
  }
  const q = bins.sort((a, b) => b[3] - a[3])[0], v = q.slice(0, 3).map((n) => n / (q[3] || 1) / 255), l = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2], f = Math.min(1.25, 0.34 / Math.max(l, 0.01));
  return v.map((n) => cl((l + (n - l) * 1.18) * f));
}

/* ---------------------------------------------------------------- sounds, made in code */
type Hear = "drip" | "over" | "pull" | "done" | "back" | "no";
function makeSound() {
  let ac: AudioContext | null = null;
  const drop = (at: number, from: number, to: number, len: number, vol: number, type: OscillatorType = "sine") => {
    const o = ac!.createOscillator(), g = ac!.createGain(), t = ac!.currentTime + at; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac!.destination); o.start(t); o.stop(t + len + 0.02);
  };
  return {
    play(k: Hear, v: number, n = 5, speed = 1) {
      try {
        ac = ac || new (window.AudioContext || (window as any).webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
        if (k === "drip") for (let i = 0; i < n; i++) drop((0.3 + i * 0.16) / speed, 330 + i * 45, 760 + i * 85, 0.11, 0.09 * v);   // one plop as each drop lets go
        else if (k === "over") drop(0, 900, 1150, 0.045, 0.05 * v);
        else if (k === "pull") drop(0, 520, 130, 0.3, 0.16 * v);
        else if (k === "done") { drop(0, 780, 784, 0.16, 0.08 * v); drop(0.09, 1170, 1175, 0.26, 0.08 * v); }
        else if (k === "back") drop(0, 420, 210, 0.14, 0.07 * v);
        else { drop(0, 220, 200, 0.12, 0.1 * v); drop(0.12, 185, 165, 0.16, 0.1 * v); }
      } catch { /* no audio here */ }
    },
    stop() { ac?.close().catch(() => {}); ac = null; },
  };
}

export default function DripShare(props: DripShareProps) {
  const {
    src = PHOTO, alt = "Photo", caption, targets = TARGETS, theme = "light", tone, width = 232, ratio = 1.25, radius = 24, edge = false,
    autoplay = true, idleDelay = 6000, labels, loadFont = true, backdrop = true, background, className, style,
  } = props;
  const L = useMemo(() => ({ ...LABELS, ...labels }), [labels]);
  const [mode, setMode] = useState(theme); useEffect(() => setMode(theme), [theme]);
  const [sheet, setSheet] = useState(true);   // is there a share sheet on this device?
  useEffect(() => setSheet(typeof navigator !== "undefined" && !!navigator.share), []);
  const list = useMemo(() => targets.filter((t) => t !== "more" || sheet).slice(0, 6).map((t): DripTarget & { own: boolean } =>
    typeof t === "string" ? { id: t, label: L[t], icon: ICONS[t], onSelect: () => {}, own: false } : { ...t, own: true }), [targets, sheet, L]);
  const N = list.length, CW = width, CH = Math.round(width * ratio), BOT = TOP + CH, STEP = Math.min(58, 290 / Math.max(N - 1, 1)), W = Math.max(360, CW + 24), ROW = BOT + 26 + R, H = ROW + R + 16, FULL = H + 34;

  const root = useRef<HTMLDivElement>(null), fit = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), photo = useRef<HTMLButtonElement>(null), host = useRef<HTMLDivElement>(null), say = useRef<HTMLDivElement>(null), tick = useRef<SVGSVGElement>(null);
  const live = useRef({ ...props, list, L }); live.current = { ...props, list, L };
  const rest = caption ?? L.hint;

  useEffect(() => {
    if (!loadFont || document.querySelector("link[data-cue-inter]")) return;
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap"; l.setAttribute("data-cue-inter", ""); document.head.appendChild(l);
  }, [loadFont]);
  /* narrower than its own width: the whole thing scales down */
  useEffect(() => {
    const f = fit.current!, s = stage.current!, set = () => { const k = Math.min(1, f.clientWidth / W); s.style.transform = k < 1 ? `scale(${k})` : ""; f.style.height = FULL * k + "px"; };
    set(); const ro = new ResizeObserver(set); ro.observe(f); return () => ro.disconnect();
  }, [W, FULL]);

  useEffect(() => {
    const el = stage.current!, face = photo.current!, btn = Array.from(el.querySelectorAll<HTMLButtonElement>(".gds-drop")), icon = btn.map((b) => b.firstElementChild as HTMLElement), words = say.current!, mark = tick.current!;
    const noise = makeSound(), timers = new Set<number>(), big = Array(N).fill(0) as number[];
    const later = (f: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; };
    const nap = (ms: number) => new Promise<void>((r) => later(r, ms));
    let dead = false, t = 0, want = 0, c = 0, wantC = 0, pick = -1, hov = -1, busy = false, hold = false, demo = false, told = false, raf = 0, last = 0, msg = "", idle = 0, freeing = 0;
    let liquid: Liquid | null = null, plain = true, pic: HTMLCanvasElement | null = null, big3: HTMLImageElement | null = null, colour = tone ? hexTone(tone) : [0.2, 0.2, 0.22], spots: number[][] = [];
    const P = () => live.current, hear = (k: Hear) => { if (!demo && P().sound !== false) noise.play(k, cl(P().volume ?? 0.6), N, P().speed ?? 1); };
    const paint = () => el.style.setProperty("--tone", `rgb(${colour.map((v) => Math.round(v * 255))})`); paint();

    /* the picture, cut to the photo's shape, kept ready for the shader */
    const im = new Image(); if (!src.startsWith("data:")) im.crossOrigin = "anonymous";
    im.onload = () => {
      if (dead) return;
      try {
        const k = document.createElement("canvas"), w = im.naturalWidth, h = im.naturalHeight, sw = Math.min(w, h / ratio), shh = Math.min(h, w * ratio); k.width = k.height = 1024;
        const x = k.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, 1024, 1024); x.drawImage(im, (w - sw) / 2, (h - shh) / 2, sw, shh, 0, 0, 1024, 1024);
        if (!tone) colour = toneOf(k); else k.getContext("2d")!.getImageData(0, 0, 1, 1);
        pic = k; big3 = im; paint();
      } catch { /* a picture we may not read: plain drops */ }
    };
    im.src = src;

    const ready = () => {
      clearTimeout(freeing); if (t > 0) return;
      if (!liquid && pic && !reduced()) liquid = makeLiquid(host.current!, W, H, pic, () => { liquid = null; plain = true; if (!dead) draw(); });
      plain = !liquid; el.classList.toggle("gds-plain", plain);
    };
    const release = (ms: number) => { clearTimeout(freeing); freeing = window.setTimeout(() => { if (t === 0) { liquid?.free(); liquid = null; } }, ms); };

    function draw() {
      const drops: number[][] = [], q = pick >= 0 ? ease(cl((c - 0.12) / 0.88)) : 0;
      for (let i = 0; i < N; i++) {
        const m = i - (N - 1) / 2, p = plain ? cl(t * 1.6 - i * 0.12) : cl((t - i * (0.44 / Math.max(N - 1, 1))) / 0.56);
        const x = W / 2 + m * (plain ? STEP : mix(Math.min(37, (CW - 84) / Math.max(N - 1, 1)), STEP, ease(cl((p - 0.4) / 0.6)))), y = plain ? ROW : mix(BOT - R - 6, ROW, ease(p));
        const r = plain ? R * ease(p) : p > 0.015 ? R * (0.72 + 0.28 * ease(cl(p * 1.6))) : 0, neck = 46 * ease(cl(p * 5)) * (1 - 0.96 * ease(cl((p - 0.6) / 0.32)));
        drops.push([x, y, r ? r + big[i] * 5 : 0, neck, cl((p - 0.5) / 0.3)]);
      }
      spots = drops.map((d) => [d[0], d[1]]);
      let bx = W / 2, by = TOP + CH / 2, bw = CW, bh = CH, knit = 0;
      if (pick >= 0 && c > 0) {
        const [ox, oy] = drops[pick], e = ease(c), pull = 20 * Math.sin(Math.PI * cl(c));
        drops.forEach((d, i) => { const g = ease(cl(c * 1.5 - Math.abs(i - pick) * 0.08)); d[0] = mix(d[0], ox, g); d[1] = mix(d[1], oy, g); d[2] = i === pick ? mix(d[2], 34, e) : mix(d[2], 18, g); d[3] = Math.max(d[3], pull); d[4] *= 1 - cl(c * 3); });
        knit = 24 * Math.sin(Math.PI * cl(c)); bx = mix(bx, ox, q); by = mix(by, oy, q * q); bw = mix(bw, 6, q); bh = mix(bh, 6, q);
      }
      if (liquid && !plain && t > 0) {
        const C = drops.flatMap((d) => d.slice(0, 4)); while (C.length < 24) C.push(0);
        liquid.draw({ drops: C, box: [bx, by, bw, bh], radius: Math.min(mix(radius, CW / 2, q), bw / 2, bh / 2), melt: ease(cl(t * 6)) * (1 - ease(cl((t - 0.84) / 0.16))), knit, pulled: q, tone: colour, edge: edge ? 1 : 0 });
      }
      const wet = !plain && t > 0 && !!liquid; host.current!.style.visibility = wet ? "visible" : "hidden"; (face.firstElementChild as HTMLElement).style.opacity = wet ? "0" : plain && q ? String(1 - cl((q - 0.75) * 4)) : "1";
      (face.firstElementChild as HTMLElement).style.transform = plain && q ? `translate(${bx - W / 2}px,${by - TOP - CH / 2}px) scale(${bw / CW})` : "";
      drops.forEach((d, i) => {
        btn[i].style.transform = `translate(${d[0]}px,${d[1]}px)`; btn[i].style.setProperty("--r", `${d[2] / R}`); btn[i].style.visibility = t > 0.5 ? "visible" : wet || t > 0 ? "visible" : "hidden";
        icon[i].style.transform = `scale(${(0.6 + 0.4 * ease(d[4])) * (1 + big[i] * 0.14)})`; icon[i].style.opacity = String(d[4] * (hov >= 0 && hov !== i ? 1 - 0.35 * big[hov] : 1));
      });
      if (pick >= 0) mark.style.transform = `translate(${drops[pick][0]}px,${drops[pick][1]}px)`; mark.style.opacity = pick >= 0 ? String(cl((c - 0.75) * 4)) : "0"; mark.classList.toggle("gds-on", c > 0.85);
      /* the words sit under the photo at rest and under the drops when it is open */
      const open = t > 0.5, under = busy ? pick : hov; words.style.top = (open ? H - 8 : BOT + 16) + "px"; words.style.opacity = busy || t < 0.03 || t > 0.9 ? "1" : "0";
      words.style.transform = open && under >= 0 ? `translateX(${Math.max(-125, Math.min(125, drops[under][0] - W / 2))}px)` : "none";
      const text = busy ? msg : open ? (hov >= 0 ? P().list[hov]?.label : "") : P().caption ?? P().L.hint; if (words.textContent !== (text || "\u00a0")) words.textContent = text || "\u00a0";
    }
    const loop = (n: number) => {
      const dt = (Math.min(40, n - last) / 1000) * (P().speed ?? 1); last = n; const step = (v: number, to: number, d: number) => (v < to ? Math.min(to, v + dt / d) : Math.max(to, v - dt / d));
      t = step(t, want, plain ? 0.35 : want ? 1.45 : 0.75); c = step(c, wantC, wantC ? 0.62 : 0.7); let more = t !== want || c !== wantC;
      for (let i = 0; i < N; i++) { const to = hov === i && !busy ? 1 : 0; big[i] += (to - big[i]) * Math.min(1, dt * 16); if (Math.abs(to - big[i]) > 0.004) more = true; else big[i] = to; }
      draw(); raf = more ? requestAnimationFrame(loop) : 0; if (!more && t === 0) release(8000);
    };
    const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const tabs = (on: boolean) => { btn.forEach((b) => { b.tabIndex = on ? 0 : -1; }); face.setAttribute("aria-expanded", String(on)); };
    const open = () => { if (want || busy) return; ready(); want = 1; hear("drip"); if (!demo) { tabs(true); getFile(); told = true; P().onOpen?.(); } wake(); };
    const close = (quiet = false) => { if (!want) return; want = 0; hov = -1; tabs(false); if (!quiet) hear("back"); if (told) { told = false; P().onClose?.(); } wake(); };
    const over = (i: number) => { if (i !== hov) { hov = i; if (i >= 0) hear("over"); wake(); } };

    /* ---- what each drop does ---- */
    let real: File | null = null, asked = false;
    const picture = () => new Promise<Blob>((res, rej) => { if (!big3) return rej(); const k = document.createElement("canvas"); k.width = big3.naturalWidth; k.height = big3.naturalHeight; k.getContext("2d")!.drawImage(big3, 0, 0); k.toBlob((b) => (b ? res(b) : rej()), "image/png"); });
    const getFile = async () => {   // made ready while the drops fall, because a share sheet must open at once
      if (asked || !P().list.some((x) => x.id === "more" && !x.own)) return; asked = true;
      try { const f = P().file, b = !f ? await picture() : typeof f === "string" ? await (await fetch(f)).blob() : f; real = new File([b], P().fileName ?? (b.type === "application/pdf" ? "document.pdf" : "photo.png"), { type: b.type }); } catch { real = null; }
    };
    const link = () => { if (P().url) return new URL(P().url!, location.href).href; return /^(data|blob):/.test(src) ? location.href : new URL(src, location.href).href; };
    const act = async (i: number): Promise<string | null> => {
      const x = P().list[i], d: DripDetail = { target: x.id, url: link(), title: P().title ?? "" }, e = encodeURIComponent, w = P().L, go = (u: string) => { window.open(u, "_blank", "noopener"); return w.opened.replace("{name}", x.label); };
      try {
        if (P().onShare?.(d) === false) return w.shared;
        if (x.own) return (await x.onSelect(d)) || w.shared;
        const both = [d.title, d.url].filter(Boolean).join(" ");
        if (x.id === "whatsapp") return go(`https://wa.me/?text=${e(both)}`);
        if (x.id === "gmail") return go(`https://mail.google.com/mail/?view=cm&fs=1&su=${e(d.title)}&body=${e(d.url)}`);
        if (x.id === "x") return go(`https://x.com/intent/post?text=${e(d.title)}&url=${e(d.url)}`);
        if (x.id === "telegram") return go(`https://t.me/share/url?url=${e(d.url)}&text=${e(d.title)}`);
        if (x.id === "more") { await navigator.share(real && navigator.canShare?.({ files: [real] }) ? { files: [real], title: d.title } : { title: d.title, url: d.url }); return w.shared; }
        if (big3) try { await navigator.clipboard.write([new ClipboardItem({ "image/png": picture() })]); return w.copied; } catch { /* no picture copying here: the link */ }
        await navigator.clipboard.writeText(d.url); return w.linkCopied;
      } catch (err) { return (err as Error)?.name === "AbortError" ? "" : null; }   // closing the share sheet is not a failure
    };
    const choose = async (i: number) => {
      if (busy || !want) return; busy = true; pick = i; hov = -1; msg = ""; wantC = 1; hear("pull"); const mine = demo, work = mine ? Promise.resolve(P().list[i].label) : act(i); tabs(false); wake();
      await nap(620 / (P().speed ?? 1)); const r = await work; if (dead) return; msg = r === null ? P().L.failed : r; if (!mine) hear(r === null ? "no" : "done"); draw(); await nap(1100); if (dead) return;
      /* the drop lets the photo out again */
      wantC = 0; wake(); await nap(720 / (P().speed ?? 1)); if (dead) return; pick = -1; busy = false; close(true);
    };

    /* ---- hand ---- */
    const at = (e: PointerEvent) => { const b = el.getBoundingClientRect(), k = b.width / W; return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
    const which = ([x, y]: number[]) => { if (t < 0.75) return -1; let m = -1, d0 = 33; spots.forEach((s, i) => { const d = Math.hypot(x - s[0], y - s[1]); if (d < d0) { d0 = d; m = i; } }); return m; };
    let timer = 0, from = [0, 0], down = false;
    const onDown = (e: PointerEvent) => {
      if (busy || e.button) return; from = at(e); down = true; hold = false; if (want) return;
      if (!face.contains(e.target as Node)) { down = false; return; }
      ready(); clearTimeout(timer); timer = window.setTimeout(() => { hold = true; try { el.setPointerCapture(e.pointerId); } catch { /* gone */ } open(); }, P().holdDelay ?? 150);
    };
    const onMove = (e: PointerEvent) => {
      if (busy) return; const p = at(e); if (down && !hold && !want && Math.hypot(p[0] - from[0], p[1] - from[1]) > 10) { clearTimeout(timer); down = false; }
      if (demo) return; const h = want ? which(p) : -1; over(h); el.style.cursor = h >= 0 ? "pointer" : "";
    };
    const onUp = (e: PointerEvent) => {
      clearTimeout(timer); const mine = down; down = false; if (busy || !mine) return; const h = which(at(e));
      if (want && h >= 0) { hold = false; choose(h); return; } if (hold) { hold = false; close(); return; } if (want) close(); else open();
    };
    const onCancel = () => { clearTimeout(timer); down = false; if (hold && !busy) close(); hold = false; };
    const onLeave = () => { if (!hold && !busy && !demo) over(-1); };
    const onTouch = (e: TouchEvent) => { if (hold) e.preventDefault(); };
    const onMenu = (e: Event) => e.preventDefault(), onDrag = (e: Event) => e.preventDefault();
    const onAway = (e: PointerEvent) => { if (want && !busy && !demo && !el.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => {
      const i = btn.indexOf(document.activeElement as HTMLButtonElement);
      if (e.key === "Escape" && want && !busy) { e.preventDefault(); close(); face.focus({ preventScroll: true }); }
      else if (e.key === "Enter" || e.key === " ") { if (e.repeat || busy) { e.preventDefault(); return; } e.preventDefault(); if (i >= 0) { if (t > 0.75) { face.focus({ preventScroll: true }); choose(i); } } else if (want) close(); else { open(); later(() => { if (want && document.activeElement === face) btn[0]?.focus({ preventScroll: true }); }, (plain ? 300 : 1150) / (P().speed ?? 1)); } }
      else if (want && i >= 0 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); btn[(i + (e.key === "ArrowRight" ? 1 : N - 1)) % N].focus({ preventScroll: true }); }
    };
    const onFocus = (e: FocusEvent) => { const i = btn.indexOf(e.target as HTMLButtonElement); if (i >= 0 && !busy) over(i); };
    el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onCancel); el.addEventListener("pointerleave", onLeave);
    el.addEventListener("touchmove", onTouch, { passive: false }); el.addEventListener("contextmenu", onMenu); el.addEventListener("dragstart", onDrag); el.addEventListener("keydown", onKey); el.addEventListener("focusin", onFocus);
    document.addEventListener("pointerdown", onAway);
    /* screen readers press the buttons themselves */
    const onClick = (e: MouseEvent) => { if (e.detail !== 0 || busy) return; const i = btn.findIndex((b) => b.contains(e.target as Node)); if (i >= 0) choose(i); else if (face.contains(e.target as Node)) (want ? close() : open()); };
    el.addEventListener("click", onClick);

    /* ---- autoplay: a silent tour while nobody touches it ---- */
    let turn = 0, seen = true, next = 0;
    const tour = async () => {
      const mine = ++turn, on = () => !dead && mine === turn;
      while (on()) {
        if (document.hidden || !seen || !pic && !im.complete || busy || t > 0) { await nap(400); continue; }
        demo = true; open(); await nap(2100); if (!on()) return;
        over(next % N); await nap(700); if (!on()) return;
        choose(next % N); next += 2; await nap(4200); if (!on()) return;
      }
    };
    const again = () => { clearTimeout(idle); idle = window.setTimeout(() => (want || busy || t > 0 ? again() : tour()), Math.max(1000, idleDelay)); };
    const box = root.current!;
    const touch = () => { turn++; if (demo) { if (want && !busy) { hov = -1; tabs(true); getFile(); } demo = false; } if (autoplay) again(); };
    box.addEventListener("pointerdown", touch, true); box.addEventListener("keydown", touch, true);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([x]) => { seen = x.isIntersecting; }) : null; io?.observe(el);
    if (autoplay && !reduced()) idle = window.setTimeout(tour, 900);

    tabs(false); ready(); draw();
    return () => {
      dead = true; turn++; cancelAnimationFrame(raf); clearTimeout(idle); clearTimeout(timer); clearTimeout(freeing); timers.forEach(clearTimeout); io?.disconnect(); im.onload = null; liquid?.free(); noise.stop();
      el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerup", onUp); el.removeEventListener("pointercancel", onCancel); el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("touchmove", onTouch); el.removeEventListener("contextmenu", onMenu); el.removeEventListener("dragstart", onDrag); el.removeEventListener("keydown", onKey); el.removeEventListener("focusin", onFocus); el.removeEventListener("click", onClick);
      document.removeEventListener("pointerdown", onAway); box.removeEventListener("pointerdown", touch, true); box.removeEventListener("keydown", touch, true);
    };
    // everything else is read through `live`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, tone, width, ratio, radius, edge, N, autoplay, idleDelay, rest]);

  return (
    <div ref={root} data-theme={mode} className={"gds" + (backdrop ? " gds-page" : "") + (className ? " " + className : "")} style={{ ...(background ? { ["--gds-bg" as any]: background } : null), ...style }}>
      <style>{CSS}</style>
      <div ref={fit} className="gds-fit" style={{ maxWidth: W, height: FULL }}>
        <div ref={stage} className="gds-stage" role="group" aria-label={L.open} style={{ width: W, height: FULL }}>
          <button ref={photo} type="button" className="gds-photo" aria-label={`${L.open}: ${alt}`} aria-expanded={false} style={{ left: (W - CW) / 2, top: TOP, width: CW, height: CH, borderRadius: radius }}>
            <img src={src} alt="" draggable={false} className={edge ? "gds-edge" : undefined} style={{ borderRadius: radius }} />
          </button>
          <div ref={host} className="gds-host" aria-hidden="true" style={{ width: W, height: H }} />
          {list.map((x) => <button type="button" className="gds-drop" key={x.id} aria-label={x.label} tabIndex={-1} style={{ visibility: "hidden" }}><span>{x.icon}</span></button>)}
          <svg ref={tick} className="gds-tick" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 14.5l4.300 4.300L20.500 10" /></svg>
          <div ref={say} className="gds-say" aria-live="polite" style={{ top: BOT + 16 }}>{rest}</div>
        </div>
      </div>
      {backdrop && <button type="button" className="gds-mode" onClick={() => setMode(mode === "dark" ? "light" : "dark")}>{mode === "dark" ? L.light : L.dark}</button>}
    </div>
  );
}

const CSS = `
/* kit-shield: a site's own resets must not change the component */
.gds, .gds *, .gds *::before, .gds *::after { box-sizing: border-box; }
.gds button { font: inherit; color: inherit; letter-spacing: inherit; line-height: inherit; border: 0; background: none; padding: 0; margin: 0; outline: 0; box-shadow: none; appearance: none; -webkit-tap-highlight-color: transparent; }
.gds svg, .gds img, .gds canvas { display: block; max-width: none; margin: 0; }
.gds{--gds-bg:#f3f3f2;--muted:#6e6e73;--ink:#1d1d1f;position:relative;width:100%;color:var(--ink);font:400 14px/20px Inter,system-ui,sans-serif;letter-spacing:-.011em;-webkit-font-smoothing:antialiased;text-align:left}
.gds[data-theme=dark]{--gds-bg:#000;--muted:#98989d;--ink:#f5f5f7}
/* DEMO ONLY: the page around the component */
.gds.gds-page{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--gds-bg);overflow:hidden}
.gds .gds-mode{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);min-width:44px;height:44px;color:var(--muted);cursor:pointer}
.gds .gds-fit{position:relative;width:100%;margin:0 auto}
.gds .gds-stage{position:absolute;left:0;top:0;transform-origin:0 0;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.gds .gds-photo{position:absolute;cursor:pointer;touch-action:pan-y}
.gds .gds-photo img{width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}
.gds .gds-edge{outline:1px solid rgba(128,128,128,.3);outline-offset:-1px}
.gds .gds-photo:focus-visible{box-shadow:0 0 0 4px rgba(0,125,250,.6)}
.gds .gds-host{position:absolute;left:0;top:0;pointer-events:none;visibility:hidden}.gds .gds-host canvas{width:100%;height:100%}
.gds .gds-drop{position:absolute;left:-25px;top:-25px;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;color:#fff;cursor:pointer}
.gds.gds .gds-drop{color:#fff}
.gds .gds-drop::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--tone);transform:scale(var(--r,0));opacity:0}
.gds .gds-plain .gds-drop::before{opacity:1}
.gds .gds-drop:focus-visible{box-shadow:0 0 0 4px rgba(0,125,250,.6)}
.gds .gds-drop>span{position:relative;display:block;width:24px;height:24px;opacity:0;pointer-events:none}
.gds .gds-drop svg,.gds .gds-drop img{width:100%;height:100%}.gds .gds-white{filter:brightness(0) invert(1)}.gds .gds-x{display:block;width:100%;height:100%;transform:scale(.84)}
.gds .gds-tick{position:absolute;left:-14px;top:-14px;width:28px;height:28px;color:#fff;opacity:0;pointer-events:none}
.gds .gds-tick path{stroke-dasharray:20;stroke-dashoffset:20}.gds .gds-tick.gds-on path{stroke-dashoffset:0;transition:stroke-dashoffset .32s cubic-bezier(.3,.7,.2,1)}
.gds .gds-say{position:absolute;left:0;right:0;text-align:center;color:var(--muted);pointer-events:none;transition:opacity .16s linear}
@media (prefers-reduced-motion:reduce){.gds .gds-tick path{transition:none!important}}
`;

/** The demo photo, so the component shows something with no props. Pass your own with src. */
const PHOTO = "data:image/webp;base64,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";
```
