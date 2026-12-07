# Design spec: Anita Lee Consulting · Direction B "Full Circle"

Written 2026-12-06 by the web-designer (phase 2). This spec covers the approved direction: **B · Full Circle**, launched with **SVG/CSS rings and no WebGL**. It also borrows **A's stage chips** for the hero and **C's "Booking a speaker?" link**.

**Inputs:**
- `docs/intake.md` (incl. "Decisions 2026-12-06 (after phase 1)")
- `docs/design-directions.md`
- `docs/seo-plan.md` (5.6 CWV budgets)
- `docs/analytics-plan.md` (consent, popup rules, events)
- `docs/tools-logic.md`
- **`docs/content/` (final phase 2 copy; read `docs/content/README.md` first)**
- `content/wordpress/` (media, inventory)
- the route tree under `app/` and the components under `components/`

**Copy:** all on-page wording comes from `docs/content/` and is final. This spec quotes it where it drives layout, and **sizes layouts to its real lengths** (character counts given as "c"). If this spec and `docs/content/` ever disagree on wording, `docs/content/` wins. Nothing here invents testimonials, credentials, results, dates or prices; gaps stay `[NEEDED: ...]` exactly as the content files mark them. The only prices are the confirmed challenge prices: General Admission $97 and VIP $197 (includes live Q&A).

**`[NEEDED]` in the UI:**
- In development and Sanity preview, a `[NEEDED]` slot renders the existing `Needed` component as a dashed ink-muted box, so gaps are obvious in review.
- In production, an empty `[NEEDED]` slot **does not render** (row, fact or list item omitted). A section whose only content is `[NEEDED]` is omitted too.

Reference drawing: `docs/design/ring-reference.svg`.

---

## 0. Concept and how it differs

**Idea.** Her logo is a seal, a ring with ALIGN · BUILD · CREATE around it. Her best photo puts her in front of a teal wall with a round brass mirror: the same circle in her real room. The ring becomes the site's one system, and it always means **progress along her path**: the five challenge days are five points on a ring, the quiz places you on an arc, the calculator splits a circle of revenue, and each member course is a ring that closes as lessons are completed. Deep teal "rooms" (her wall) alternate with warm paper. Brass (the mirror frame, her jewelry) is the one new accent.

**Rule that keeps it from becoming decoration:** a ring appears only where it (a) shows progress or position on the path, or (b) is the brand seal itself. The complete list of places is in 2.8. Nothing else gets a circle: no round photo frames (except small avatars), no circular icon badges, no ring dividers.

**How it differs from past work.** `~/web-studio/design-log.md` had **no previous entries**, so there was nothing to compare against. Inside this project it differs from the two rejected directions on all six log points (`docs/design-directions.md` §6). The log entry is §11 and has been appended to the log.

**Avoided defaults.**
- No centered hero with two equal buttons (left-aligned text, one brass pill, one text link).
- No three equal icon cards (tools are an asymmetric 7/5 split, consulting is a 7/5 split, services/talks/days are numbered rows).
- No purple-blue gradients, glass, global 12 px radius, or fade-up on every section (motion is limited to the moments in §7).
- No stethoscopes, ECG lines, crosses, clinical blue or stock photos.

---

## 1. Tokens

### 1.1 Palette (public site: light with deep-teal "rooms")

| Token | Hex | Role |
|---|---|---|
| `--c-paper` | `#F5F3F1` | Page background (light rooms). From her live theme |
| `--c-white` | `#FFFFFF` | Form field fill, panels on mist, popup on light |
| `--c-mist` | `#E3ECEE` | Tool panels (calculator, quiz), inquiry form room, fact blocks |
| `--c-ink` | `#221825` | Text on light. Her plum-black |
| `--c-ink-muted` | `#5E5459` | Secondary text on light, **field borders** |
| `--c-line` | `#D9D3CE` | Decorative hairlines, ring tracks on light, disabled fill. **Never for text or meaningful borders** |
| `--c-teal` | `#236672` | Primary action on light, links on light, focus ring on light, progress fill on light |
| `--c-teal-hover` | `#1B525C` | Teal hover/pressed |
| `--c-teal-deep` | `#173F47` | Dark room background (heroes, challenge, speaking door, footer) |
| `--c-brass` | `#C9A15A` | Ring strokes, primary button **on dark** (ink text). On light: decoration only |
| `--c-brass-hover` | `#D8B46E` | Brass button hover |
| `--c-brass-ink` | `#7A5818` | Brass-coloured text on light ("ESTIMATE", eyebrows on paper). *Darkened from the directions doc's #8A6420, which fails on mist (4.46)* |
| `--c-aqua` | `#7FD9E4` | Links and focus ring on dark |
| `--c-fog` | `#C3D3D7` | Secondary text on dark (new; slate fails body contrast there) |
| `--c-slate` | `#8BA6B1` | Ring tracks on dark only. Not for text |
| `--c-error` | `#A3361F` | Error text and borders on light (her red dress, darkened) |
| `--c-error-on-dark` | `#F2A58E` | Error text on deep teal and in night mode |
| `--c-notice` | `#F4EBD9` | Notices on light (offline, pending, privacy line on /book), ink text |

### 1.2 Member area palettes (light and night)

Member pages (`app/members/**`, `app/(auth)/**`, `app/admin/**`) support **System / Light / Dark**. The public site is light only.

| Token | Light | Night | Role |
|---|---|---|---|
| `--m-bg` | `#F5F3F1` | `#111A1D` | Page |
| `--m-surface` | `#FFFFFF` | `#1B2629` | Cards, bars, sheets |
| `--m-text` | `#221825` | `#E8E4DF` | Body text (night text isn't pure white, to cut glare) |
| `--m-text-muted` | `#5E5459` | `#A9B4B7` | Secondary text |
| `--m-border` | `#5E5459` | `#6B7B80` | Field borders, toggles (meaningful UI) |
| `--m-line` | `#D9D3CE` | `#2C3A3E` | Decorative dividers only |
| `--m-primary` | `#236672` | `#7FD9E4` | Primary fill, links, progress fill |
| `--m-on-primary` | `#FFFFFF` | `#111A1D` | Text on primary |
| `--m-accent` | `#7A5818` | `#C9A15A` | Small accents ("Resume at", complete seal) |
| `--m-error` | `#A3361F` | `#F2A58E` | Errors |
| `--m-focus` | `#236672` | `#7FD9E4` | Focus ring |
| `--m-video-bg` | `#111A1D` | `#000000` | Video area, always dark |

Night images: `filter: brightness(0.9)` (only Anita's avatar appears in the member area).

### 1.3 Contrast table (every text/background pair used)

Calculated with the WCAG 2.x relative-luminance formula from the hex values. Thresholds: AA body 4.5; AA large text (≥ 24 px, or ≥ 18.66 px bold) and UI/graphics 3.0. **Re-check in the browser after build** (axe or DevTools): the built CSS is what counts.

**Light rooms**

| Foreground | Background | Ratio | Allowed for |
|---|---|---|---|
| ink #221825 | paper #F5F3F1 | **15.5** | all text |
| ink | white | **17.1** | all text |
| ink | mist #E3ECEE | **14.3** | all text |
| ink | notice #F4EBD9 | **14.5** | all text |
| ink-muted #5E5459 | paper | **6.57** | body, captions, field borders |
| ink-muted | white | **7.27** | body, field borders |
| ink-muted | mist | **6.06** | body |
| ink-muted | line #D9D3CE (disabled) | **4.90** | disabled label |
| teal #236672 | paper | **5.90** | links, text, focus ring, progress fill |
| teal | white | **6.53** | links, focus ring |
| teal | mist | **5.44** | links, progress fill |
| white | teal | **6.53** | primary button label |
| white | teal-hover #1B525C | **8.72** | hover label |
| brass-ink #7A5818 | paper / white / mist | **5.86 / 6.49 / 5.41** | eyebrows, "ESTIMATE" |
| error #A3361F | paper / white / mist | **6.11 / 6.76 / 5.64** | error text and borders |
| white | error | **6.76** | destructive confirm button |
| brass #C9A15A | paper | 2.17 | **decoration only**: never text, never the only indicator |
| slate #8BA6B1 | white | 2.57 | **not used on light** |

**Deep-teal rooms**

| Foreground | Background | Ratio | Allowed for |
|---|---|---|---|
| white | teal-deep #173F47 | **11.4** | all text |
| paper | teal-deep | **10.3** | all text (default on dark) |
| fog #C3D3D7 | teal-deep | **7.41** | secondary text |
| aqua #7FD9E4 | teal-deep | **7.04** | links, focus ring |
| brass | teal-deep | **4.75** | rings, points, eyebrow text (passes AA body) |
| ink | brass (button) | **7.12** | primary button label on dark |
| ink | brass-hover #D8B46E | **8.71** | hover label |
| error-on-dark #F2A58E | teal-deep | **5.74** | errors on dark |
| slate | teal-deep | 4.45 | ring tracks only (graphic ≥ 3:1), not text |
| aqua | teal #236672 | 4.03 | **not used** |

**Night (member area)**

| Foreground | Background | Ratio | Allowed for |
|---|---|---|---|
| #E8E4DF | #111A1D / #1B2629 | **13.9 / 12.2** | all text |
| #A9B4B7 | #111A1D / #1B2629 | **8.32 / 7.30** | secondary text |
| aqua | #111A1D / #1B2629 | **10.9 / 9.55** | links, primary, focus, progress |
| #111A1D | aqua (button) | **10.9** | primary label |
| brass | #111A1D / #1B2629 | **7.34 / 6.44** | accent, complete seal *(the directions doc's "about 8.2" is corrected to 7.34)* |
| #6B7B80 border | #111A1D / #1B2629 | **4.01 / 3.52** | field borders, toggles |
| #F2A58E | #111A1D / #1B2629 | **8.87 / 7.78** | errors |

### 1.4 Type

**Families**
- **Playfair** (2023 variable redesign by Claus Eggers Sørensen), Google Fonts, SIL Open Font License 1.1.
  - Axes `opsz` 5–1200, `wdth` 87.5–112.5, `wght` 300–900; roman and italic.
  - **Verified in this repo:** `node_modules/next/dist/compiled/@next/font/dist/google/font-data.json` lists `"Playfair"` with these axes, and `node_modules/next/dist/docs/app/api-reference/components/font.md` documents `axes`. We use `wght` + `opsz`.
- **Source Sans 3**, Google Fonts, SIL OFL 1.1, variable `wght`. Her current body font.

**Loading (`app/fonts.ts`, classes applied on `<html>` in `app/layout.tsx`)**

```ts
import { Playfair, Source_Sans_3 } from "next/font/google";

export const serif = Playfair({
  subsets: ["latin"],
  axes: ["opsz"],            // wght is included by default for variable fonts; omit `weight`
  style: "normal",
  display: "swap",
  variable: "--font-serif",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const serifItalic = Playfair({
  subsets: ["latin"],
  axes: ["opsz"],
  style: "italic",
  display: "swap",
  preload: false,            // hero second sentence, pull quotes, testimonials
  variable: "--font-serif-italic",
  fallback: ["Georgia", "serif"],
});

export const sans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  fallback: ["system-ui", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
});
// Source Sans 3 italic: a second call with style "italic", preload: false (rich-text <em> only).
```

Keep `font-optical-sizing: auto` (the default), so `opsz` follows the font size: large headlines get the fine display cut and small headings stay sturdy. Don't hand-set `font-variation-settings`.

**Budget:** ≤ 2 preloaded font files (Playfair roman, Source Sans 3 roman), ≤ 150 KB woff2 total.

**Fallback (builder decides after `next build`):** if the Playfair latin roman woff2 with `opsz` is over 110 KB, or `opsz` renders wrongly in Safari, switch both serif calls to `Playfair_Display` (variable `wght` 400–900, no `opsz`, OFL, the family on her current site). Then use weight 500 for hero/H1, 600 for H2/H3, and add `letter-spacing: -0.01em` to the hero. Nothing else changes.

**Scale** (fluid between 360 px and 1440 px viewports)

| Token | Use | Family / weight | Size | LH | Tracking |
|---|---|---|---|---|---|
| `--fs-hero` | Home H1 (58c) and Challenge H1 (77c) | serif 500 | `clamp(2.125rem, 1.458rem + 2.963vw, 4.125rem)` (34→66 px) | 1.05 | -0.015em |
| `--fs-h1` | Other page H1s | serif 500 | `clamp(2.25rem, 1.667rem + 2.593vw, 4rem)` (36→64) | 1.05 | -0.01em |
| `--fs-h2` | Section H2 | serif 600 | `clamp(1.875rem, 1.417rem + 2.037vw, 3.25rem)` (30→52) | 1.1 | -0.01em |
| `--fs-h3` | H3 | serif 600 | `clamp(1.375rem, 1.25rem + 0.556vw, 1.75rem)` (22→28) | 1.2 | 0 |
| `--fs-h4` | H4, lead paragraph | sans 600 / 400 | `clamp(1.1875rem, 1.125rem + 0.278vw, 1.375rem)` (19→22) | 1.4 | 0 |
| `--fs-quote` | Pull quotes, testimonials | serif-italic 400 | `clamp(1.5rem, 1.167rem + 1.481vw, 2.5rem)` (24→40) | 1.25 | 0 |
| `--fs-number` | Prices, calculator result | serif 600, `tabular-nums lining-nums` | `clamp(2.5rem, 1.917rem + 2.593vw, 4.25rem)` (40→68) | 1.0 | -0.01em |
| `--fs-body` | Body | sans 400 | `1.125rem` | 1.65 | 0 |
| `--fs-sub` | Hero subheads | sans 400 | `clamp(1.0625rem, 1.021rem + 0.185vw, 1.1875rem)` (17→19) | 1.5 | 0 |
| `--fs-ui` | Buttons, fields, nav | sans 600 (buttons) / 400 (field text) | `1rem` (fields never < 16 px) | 1.25 | 0.005em |
| `--fs-small` | Captions, disclaimers, meta, consent lines | sans 400 | `0.9375rem` (15) | 1.5 | 0 |
| `--fs-eyebrow` | Eyebrows | sans 600, uppercase | `0.8125rem` (13) | 1.4 | 0.08em |
| `--fs-arc` | ALIGN / BUILD / CREATE labels | serif 600, uppercase | `0.875rem` (14) | 1.2 | 0.16em |

**Rules:**
- Disclaimers are `--fs-small` (15 px) at ≥ 4.5:1, never grey microcopy.
- Body measure max 66ch; lesson text max 65ch.
- Headings use `text-wrap: balance`; paragraphs `text-wrap: pretty`.
- **The one italic flourish:** the second sentence of the home H1, "*Now build the business.*", is set in serif italic (`<em>` with `font-family: var(--font-serif-italic)`). It is the turn from clinician to owner. No other headline uses italic; quotes do.
- Member type: no hero size. H1 `1.75rem` serif 600, H2 `1.375rem`, body `1.125rem / 1.6`, UI `1rem`. **Text size: Large** sets `font-size: 112.5%` on the member root.

### 1.5 Spacing, grid, breakpoints

| Token | px | Typical use |
|---|---|---|
| `--s-1` | 4 | icon-to-label |
| `--s-2` | 8 | tight stacks |
| `--s-3` | 12 | label to field, heading to sub |
| `--s-4` | 16 | field to field, paragraph gap |
| `--s-5` | 24 | block gap, mobile page margin |
| `--s-6` | 40 | between groups |
| `--s-7` | 64 | section padding (mobile) |
| `--s-8` | 104 | section padding (desktop) |
| `--s-9` | 168 | hero top padding (xl) |

Derived:
- `--section-y: clamp(4rem, 3.167rem + 3.704vw, 6.5rem)` (64→104)
- `--gutter: clamp(1.5rem, 1.167rem + 1.481vw, 2.5rem)` (24→40, side margins)

Breakpoints (Tailwind v4 `@theme`, mobile first): `sm` 30rem (480), `md` 48rem (768), `lg` 64rem (1024), `xl` 80rem (1280). Container max 1280 px (`--container`); text column max 680 px (`--measure`).

Grid:
- < md: 4 columns, 16 px gap, `--gutter` margins
- md: 8 columns, 24 px gap
- lg+: 12 columns, 24 px gap

Rooms alternate which side holds the ring or photo (columns 7–12, then 1–6).

**Desktop alignment update (2026-12-07):** Center standalone content columns within the page instead of anchoring a narrow block to the full container’s left edge. Use a 48rem outer wrapper for short reading sections and a 64rem wrapper for lists, steps and grouped content, with existing gutters inside. Center standalone section headings; keep long body copy, lists and form labels left-aligned. Narrower blocks within a wrapper also receive auto inline margins. Two-column hero layouts keep their paired composition.

### 1.6 Shape, radii, borders, shadows

- Shapes: **perfect circles** (rings, small avatars) and **square-cornered rectangles**. Nothing in between.
- Radii:
  - `--r-0: 0` (panels, fields, images, popup, banner)
  - `--r-pill: 999px` (buttons, chips, segmented controls, toggles)
  - `--r-full: 50%` (rings, avatars)
  - There is **no** 4/8/12 px radius token.
- Borders: fields `1.5px solid var(--c-ink-muted)`. Panels on light have no border (fill change instead). Hairlines `1px var(--c-line)`.
- Shadows (floating things only):
  - `--shadow-sheet: 0 -8px 32px rgba(34, 24, 37, 0.18)` (popup, cookie banner, bottom bars on light)
  - `--shadow-menu: 0 16px 48px rgba(23, 63, 71, 0.28)`
  - Night: no shadows; a `1px var(--m-line)` top border instead.

### 1.7 Z-index

| Token | Value | Layer |
|---|---|---|
| `--z-base` | 0 | content |
| `--z-ring` | 1 | ring overlays on photos |
| `--z-sticky` | 30 | sticky buy bar, sticky resume bar |
| `--z-header` | 40 | site header, member top bar |
| `--z-bottombar` | 50 | member tab bar, lesson action bar |
| `--z-popup` | 60 | signup popup |
| `--z-consent` | 70 | cookie banner and settings |
| `--z-dialog` | 80 | non-`<dialog>` overlays (native `<dialog>` uses the top layer) |
| `--z-toast` | 90 | toasts |
| `--z-skip` | 100 | skip link |

### 1.8 Motion tokens

| Token | Value |
|---|---|
| `--d-instant` | 100ms |
| `--d-fast` | 200ms |
| `--d-base` | 300ms |
| `--d-slow` | 600ms |
| `--d-trace` | 900ms |
| `--e-out` | `cubic-bezier(0.22, 1, 0.36, 1)` (entrances, fills) |
| `--e-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` (ring traces, alignment) |
| `--e-standard` | `cubic-bezier(0.2, 0, 0, 1)` (UI state changes) |

Under `prefers-reduced-motion: reduce`, set every duration token to `0.01ms` and render rings in their final state (2.6).

### 1.9 Focus ring

- Light: `outline: 2px solid var(--c-teal); outline-offset: 2px` (5.90:1 on paper, 6.53 on white).
- Dark rooms: aqua (7.04:1). Night: `--m-focus` aqua (10.9:1).
- Pills keep `border-radius: 999px`, so the outline follows the shape. Fields: the border also turns teal.
- Only on `:focus-visible`; never remove an outline without this replacement.
- Sticky bars never hide focus (WCAG 2.2 Focus Not Obscured): `html { scroll-padding-top: 88px }`; member pages add `scroll-padding-bottom: 104px`.

### 1.10 Tailwind v4 `@theme` block (`app/globals.css`)

```css
@import "tailwindcss";

@theme {
  --color-paper: #F5F3F1;  --color-white: #FFFFFF;  --color-mist: #E3ECEE;
  --color-ink: #221825;    --color-ink-muted: #5E5459; --color-line: #D9D3CE;
  --color-teal: #236672;   --color-teal-hover: #1B525C; --color-teal-deep: #173F47;
  --color-brass: #C9A15A;  --color-brass-hover: #D8B46E; --color-brass-ink: #7A5818;
  --color-aqua: #7FD9E4;   --color-fog: #C3D3D7;   --color-slate: #8BA6B1;
  --color-error: #A3361F;  --color-error-on-dark: #F2A58E; --color-notice: #F4EBD9;

  --font-serif: var(--font-serif), Georgia, serif;
  --font-sans: var(--font-sans), system-ui, sans-serif;

  --breakpoint-sm: 30rem; --breakpoint-md: 48rem; --breakpoint-lg: 64rem; --breakpoint-xl: 80rem;

  --radius-pill: 999px;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}
```

**Member theme tokens:**
- The `--m-*` tokens live in a CSS block scoped to `[data-area="members"]`, with overrides for `[data-theme="dark"]` and for `@media (prefers-color-scheme: dark) { [data-theme="system"] … }`.
- The choice is stored in a first-party functional cookie `alc-theme` (`system|light|dark`).
- `app/members/layout.tsx` reads that cookie (and so do the auth and admin layouts), so the server renders the right theme with no flash.

**Dark rooms:** `data-tone="dark"` on a section flips text, link, focus, button and field tokens to the dark-room values.

---

## 2. The ring system

### 2.1 Geometry (shared by every ring)

- `viewBox="0 0 120 120"`, centre `(60, 60)`, main radius **r = 52**, circumference **C = 2π·52 = 326.73**. The 8-unit margin fits strokes up to 16 units.
- Rings start at 12 o'clock and run clockwise: progress circles get `transform="rotate(-90 60 60)"`.
- Strokes are set in **CSS pixels** with `vector-effect="non-scaling-stroke"`. `stroke-linecap="butt"`: round caps overshoot the segment math and read as soft UI.
- Every ring SVG is `aria-hidden="true" focusable="false"`. **The meaning is always in adjacent HTML text** ("Lesson 4 of 12", "Day 3", "Your stage: Planning", the result list).
- Rings are **server components** (pure SVG from props). Only the motion fallback and highlight states use client code (2.7).

### 2.2 Progress 0–100 (`components/rings/progress-ring.tsx`)

```tsx
const C = 326.73;
const v = Math.max(0, Math.min(100, Math.round(value)));
const shown = v > 0 && v < 2 ? 2 : v;           // a started course always shows a sliver
<svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" focusable="false" className="ring">
  <circle cx="60" cy="60" r="52" fill="none" className="ring-track" vectorEffect="non-scaling-stroke" />
  <circle cx="60" cy="60" r="52" fill="none" className="ring-fill" vectorEffect="non-scaling-stroke"
          strokeDasharray={`${C} ${C}`} strokeDashoffset={C * (1 - shown / 100)}
          transform="rotate(-90 60 60)" />
  {v === 100 && <><circle cx="8" cy="60" r="4" className="ring-dot" /><circle cx="112" cy="60" r="4" className="ring-dot" /></>}
</svg>
```

- Value = `Math.round(done / total * 100)`. 0 gives the empty track. **100 gives a closed ring plus the seal's two dots at 3 and 9 o'clock**, so "complete" is shown by shape as well as fill.

| Size | Where | Track | Fill |
|---|---|---|---|
| 40 px | Dashboard / courses list rows | 2 px | 4 px |
| 72 px | Resume card, course overview header, purchase-pending spinner | 2 px | 5 px |
| 120 px | Course-complete moment | 2 px | 6 px |

- Colours:
  - Light: track `--c-line`, fill `--c-teal`, dots teal.
  - Night: track `--m-line`, fill `--m-primary`.
  - Dark rooms: track `--c-slate`, fill `--c-brass`.
- Value change: `transition: stroke-dashoffset var(--d-base) var(--e-out)`.

### 2.3 Segmented ring (`SegmentedRing`: quiz, Align/Build/Create arcs)

- n segments with gap g (user units): g = 3 for n ≤ 5, g = 2 for n > 5. Segment length `L = C/n − g`.
- Segment i: `strokeDasharray={`${L} ${C − L}`}`, `strokeDashoffset={−(i·C/n + g/2)}`, inside a group rotated to the start angle.
- States: **done** (fill colour, 5 px), **current** (fill colour at 45% opacity, 5 px), **to do** (track colour, 2 px).
- **Quiz: n = 11** (the quiz has 11 questions; the directions doc's 8 is superseded). L = 27.70; the offsets are in `ring-reference.svg`.
- **Align/Build/Create:** n = 3, g = 3, L = 105.91, **start angle −210°** (`rotate(-210 60 60)`). The arc centres then sit at −150° (Align, upper left), −30° (Build, upper right) and 90° (Create, bottom), echoing the seal's lettering.
- HTML labels outside the ring are absolutely positioned at radius 70 units: `left: calc(50% + 58.33% * cos θ)`, `top: calc(50% + 58.33% * sin θ)`, then `translate(-50%, -50%)`.

### 2.4 Points ring (`ChallengeRing`: 5 days)

- Track: full circle, 1.5 px slate on deep teal (on paper: 1.5 px line).
- Points at θᵢ = −90° + i·72°, r = 52: (60, 8), (109.46, 43.93), (90.57, 102.07), (29.43, 102.07), (10.54, 43.93). Dot r = 6 units.
- Reached point: solid brass (teal on paper). Not reached: room-coloured fill with a 1.5 px brass (teal) stroke.
- Fill arc (3 px) runs from point 1 to the last reached point: value = (reached − 1)/5 × 100. All five reached = 80%. **Closing to 100% is the "full circle" moment** at the end of the reveal.
- Day labels are an HTML `<ol>` beside or below the ring. The SVG carries no text.

### 2.5 The alignment: three tilted rings become the seal (`AlignRings`)

On home section 2. Ring size 280 px on mobile, 360 px on lg+.

```html
<div class="align" data-motion>               <!-- position:relative; aspect-ratio:1; perspective:1000px -->
  <svg class="align-l1">…r=56, teal, 5px…</svg>                      <!-- seal's thick outer ring -->
  <svg class="align-l2">…SegmentedRing n=3 r=48, brass 1.5px…</svg>  <!-- lettering track = ABC arcs -->
  <svg class="align-l3">…r=40, ink 1.5px…</svg>                       <!-- seal's thin inner ring -->
  <svg class="align-seal">…dots (12,60) and (108,60), r=3, teal…</svg>
</div>
```

Each layer is `position:absolute; inset:0; transform-style:preserve-3d`. Add `will-change: transform` only while animating.

| Layer | Start (tilted) | End (aligned) |
|---|---|---|
| l1 outer teal | `rotateX(64deg) rotateZ(-14deg) translateY(-6%)` | `none` |
| l2 brass ABC arcs | `rotateY(62deg) rotateZ(22deg) translateX(4%)` | `none` |
| l3 inner ink | `rotateX(-52deg) rotateY(-34deg)` | `none` |
| seal dots | `opacity: 0` | `opacity: 1` (last 15% of the range) |

**Driver: CSS scroll-driven animation, no library.**

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .align-l1 { animation: align-l1 linear both; animation-timeline: view(); animation-range: entry 20% cover 55%; }
    /* same for l2 and l3; .align-seal uses animation-range: cover 45% cover 55% */
  }
}
@keyframes align-l1 { from { transform: rotateX(64deg) rotateZ(-14deg) translateY(-6%); } to { transform: none; } }
```

- The range is shorter than one viewport. No pinning, no scroll-jacking.
- **Fallback where `animation-timeline` is unsupported:** a client hook `useAlignOnView` (≈ 0.6 KB).
  - On mount it sets `data-motion="ready"`.
  - When an IntersectionObserver sees ≥ 50% of the section, it sets `data-aligned`.
  - The tilted start applies only under `[data-motion="ready"]:not([data-aligned])`, and the move to aligned is a transition over `--d-trace` with `--e-in-out`.
  - **Without JS the attribute is never set, so the rings render aligned.**
- **Highlight (`AbcPath`, ≈ 0.5 KB client):** hovering or focusing an item in the path list sets `data-active="align|build|create"` on the ring. The matching arc goes to 4 px **teal** (5.90:1 on paper); the others stay 1.5 px brass. The links work without JS.

### 2.6 Reduced motion and static fallback

- `prefers-reduced-motion: reduce` renders every ring in its **final state**:
  - the alignment shows the finished seal frame with ABC labels
  - the challenge ring is fully drawn
  - dials appear filled
  - the hero mirror trace is drawn
  - checkmarks and progress change instantly
- Save-Data and `prefers-reduced-data: reduce` are treated the same for the hero trace and the alignment.
- **The static fallback is the server HTML.** All rings are server-rendered in the final state, and CSS adds motion on top only where allowed. No-JS, older browsers and reduced motion all get a complete, correct page.

### 2.7 CSS vs GSAP decision and JS budget

**Decision: CSS only (scroll-driven animations, transitions, keyframes) plus small hooks. No GSAP, Framer Motion, Lenis or three.js.**

| Client code added by the design | Budget (gzip) |
|---|---|
| `useAlignOnView` (shared IO fallback: alignment, challenge reveal) | ≤ 0.6 KB |
| `AbcPath` (arc highlight) | ≤ 0.5 KB |
| `StageChips` (hero, live reveal) | ≤ 1.0 KB |
| `HeaderMenu` (menu `<dialog>`) | ≤ 1.5 KB |
| `ConsentBanner` + settings | ≤ 2.5 KB |
| `SignupPopup` (lazy via `next/dynamic`, never on the homepage first view) | ≤ 3 KB, not in first load |
| **Ring/motion JS on the homepage first load** | **≤ 3 KB** (all design JS ≤ 6.5 KB) |

The homepage first-load JS budget is ≤ 170 KB gz (SEO plan 5.6); the design adds ≤ 6.5 KB of it. GSAP alone would add 25 KB+ gz for effects CSS already handles.

### 2.8 Where rings appear (complete list)

| Place | Component | Meaning |
|---|---|---|
| Home hero: brass trace of the real mirror | `MirrorTrace` | Brand: her room becomes her seal |
| Home §2 "Align. Build. Create." | `AlignRings` + `AbcPath` | The path |
| Home §3 and `/clinician-to-ceo` "What happens over five days" | `ChallengeRing` | 5 days |
| Home §4 tools band, `/resources` rows | `RevenueDial` (empty, illustrative), `SegmentedRing` n=11 (empty) | Tool previews |
| Calculator result | `RevenueDial` | Where revenue goes |
| Quiz progress and result | `SegmentedRing` n=11, `StageRing` | Progress, stage position |
| Member dashboard, courses list, course overview, course complete | `ProgressRing` | Course progress |
| Brand seal: footer, About "What the seal means", auth pages, popup, thank-you pages, resource landing cover | `Seal` / `RingMark` | Brand |
| Loading spinners (buttons, booking embed, purchase pending) | `RingSpinner`: a 90° arc rotating 800 ms linear; a static arc under reduced motion | Loading = progress |

Anything else asking for a circle gets a rectangle.

### 2.9 Logo assets

**Full seal**
- Until a vector exists [NEEDED: vector logo or approval to redraw, intake Q3], use the PNG `2026_08_Anita-Lee-Consulting-Logo.png`, exported to AVIF/WebP at 120/240/360 px.
- On deep teal it sits on a **paper disc** (circle fill `--c-paper`, padding 6% of the diameter), because the logo was made for white.
- Alt (content): "Anita Lee Consulting seal: Align, Build, Create".

**Redraw (when approved)**
- Outer ring r=56, stroke 6, teal. Inner ring r=40, stroke 1.5, ink.
- "ALIGN · BUILD · CREATE" on a `<textPath>` arc r=48 across the top (−160° to −20°), Playfair 700 uppercase.
- "CONSULTING" on the bottom arc, Source Sans 3 600, tracked 0.3em.
- Teal dots at (12,60) and (108,60).
- The "Anita Lee" script traced from the PNG as a path (the only part no font can supply).
- `AlignRings` ends in exactly this geometry.

**`RingMark` (header, favicon, app icon)**
- viewBox 0 0 32 32. Outer circle r=13.5 stroke 3; inner circle r=9.5 stroke 1; dots r=1.6 at (2.5,16) and (29.5,16).
- Light: outer teal, inner ink, dots teal.
- On deep teal: outer aqua, inner paper, dots aqua. The brand teal on deep teal is about 1.75:1, so it can't be used there.
- Favicon: `app/icon.svg` uses the ring motif in brass and paper on a rounded deep-teal tile, with strokes sized for browser tabs. `app/favicon.ico` includes 16, 32 and 48 px fallbacks; `app/apple-icon.png` is 180 px in the same design.

**Wordmark (beside RingMark)**
- "Anita Lee" in serif 600, 1.125 rem, over "CONSULTING" in sans 600, 0.6875 rem, uppercase, tracking 0.2em (a logotype, so the small size is acceptable).
- One link for the whole lockup, accessible name **"Anita Lee Consulting, home"** (content).

---

## 3. Photography

### 3.1 Global treatment

- **No duotone, no colour filters on any person.** Skin tones stay true; her photos already carry the palette (teal wall, camel shirts, brass mirror). Only exception: `brightness(0.9)` in member night mode.
- Square-cornered frames. Full-bleed only for the home hero photo.
- **Brass ring overlap** on two portraits only (home "Meet Anita Lee", About hero): a 1.5 px brass circle passing behind the shoulder. Build it from two SVGs (behind and in front of the image, the front one clipped to half), or more simply, only behind the photo's edge. `aria-hidden`.
- **Delivery:**
  - `next/image`, AVIF then WebP, explicit `width`/`height`, `sizes` set.
  - `priority` / `fetchPriority="high"` on **at most one** image per page, and only when that image is the LCP at that breakpoint (see the home hero rule in 5.1).
  - Art-directed crops use `<picture>` built with `getImageProps()` (verify in `node_modules/next/dist/docs/`).
- Originals are uploaded to Sanity with the hotspot at the focal points below, so `SanityImage` crops consistently.
- Alt text is required in Sanity (seo-plan 5.5). Alts below are from `docs/content/` where it defines them; otherwise they are mine.

### 3.2 Per photo

Focal points are fractions of the original (x, y from top-left), measured from `content/wordpress/media/`. Builder: confirm each one and set it as the Sanity hotspot.

**P1 · `2026_07_Coach-Anita-scaled-1.jpg`** (1920×2560, 3:4): desk, teal wall, round brass mirror, podcast mic
- Focal (face): (0.52, 0.36). **Mirror: centre (0.625, 0.17), radius 0.246 × image width** (the top edge is slightly cut in the frame).
- **Home hero**
  - Mobile: **4:5**, `object-position: 50% 12%`, placed **after** the hero CTA (5.1).
  - lg+: **3:4 native, no crop** (the box is sized to 3:4), right half of the room. This is the LCP at lg+.
  - **Mirror trace overlay** (SVG over the photo box; `viewBox` in box units):

| Crop | viewBox | cx | cy | r |
|---|---|---|---|---|
| 4:5 (offset 0.0167W) | 0 0 100 125 | 62.5 | 21.0 | 24.6 |
| 3:4 native | 0 0 120 160 | 75 | 27.2 | 29.5 |

  Builder: keep the values in one constant `HERO_MIRROR` and check the trace sits on the brass rim within ±1% at 390, 768 and 1440 px. Adjust the constants, never the photo.
- **`/clinician-to-ceo` hero:** desktop 4:5 crop `object-position: 50% 25%` in columns 8–12 (**no mirror trace**; the trace belongs to the home page only). Mobile: 3:2 `object-position: 50% 10%`, after the CTA.
- Duotone: no.
- Alt (home, content): "Anita Lee at her desk in front of a teal wall and a round brass mirror, a podcast microphone beside her." Alt (challenge, content): "Anita Lee at her desk in front of a teal wall, with a podcast microphone."

**P2 · `2026_07_Anita-Lee-Consulting-Founder-scaled-1.jpg`** (1920×2560): red shirt-dress, white wall, six word signs, door
- Focal (face): (0.51, 0.38).
- **Home "Meet Anita Lee":** 4:5 shoulder crop, crop box x 0.25–0.78, y 0.24–0.70. The signs are cut at their lower edge, so no sign reads as a headline.
- **About "Clinical expertise is not a business strategy":** desktop 2:3 full-length, x 0.20–0.80, columns 8–12; mobile uses the home 4:5 crop.
- Duotone: no. The red dress is the one strong warm colour on the site.
- Alt (content): "Anita Lee in a red dress, smiling, in her office."

**P3 · `2026_06_Anita-Lee-1.jpg`** (727×1078 only): black lace top, wooden doorway
- Focal (face): (0.49, 0.22). **Never wider than 360 CSS px.**
- Used:
  - About hero (4:5, max 360 px, with the brass ring overlap)
  - Course sales instructor block (280 px)
  - Resource landing "who made this" (96 px circle avatar)
  - Blog author box (64 px circle)
  - Member welcome greeting (48 px circle)
  - `/book` side block (240 px)
- Alt (content): "Portrait of Anita Lee in a black lace top, standing in a wooden doorway." Avatars next to her printed name use `alt=""`.

**P4 · `2026_06_Anita-in-the-office.png`** (1533×1026, 3:2): writing in a journal, striped shirt, glass cabinets, mic
- Focal: (0.48, 0.40). Pen-on-journal detail at (0.60, 0.84).
- Used: **Consulting hero** (LCP there): mobile 4:3 `object-position: 50% 35%`; desktop 3:2 native in columns 7–12. **Contact:** 4:3 at 360 px.
- Convert from PNG (1.8 MB) to AVIF/WebP.
- Alt (content): Consulting "Anita Lee writing in a journal at her office desk."; Contact "Anita Lee writing in a journal at her desk."

**P5 · `2026_06_Anita-with-mic-edited.png`** (1535×1151, 4:3): mic held toward the camera
- Focal (face): (0.48, 0.31). Mic at (0.50, 0.62).
- Used: **Speaking hero** (LCP there). Mobile 4:3 native; desktop 4:3 in columns 7–12, full room height, `object-position: 50% 30%`.
- Alt (content): "Anita Lee holding a microphone toward the camera."

**P6 · `2026_07_BrandingAnita-96.jpg`** (5500×3667, 3:2, 9.7 MB): seated Q&A, laughing, mic
- Focal (face): (0.63, 0.37). Open wall on the left (x 0–0.35).
- Pre-resize the source to 2400 px before upload.
- Used:
  - **Home speaking door:** mobile 4:3 `object-position: 65% 40%`; desktop 3:2 in columns 1–6.
  - **Challenge "Your host, Anita Lee":** 4:5 crop x 0.42–0.84, 320 px.
  - **Speaking "From a recent event":** 3:2, max 560 px.
- Alt (content): "Anita Lee seated with a microphone, laughing during a Q&A." Challenge host block (content): "Anita Lee smiling, seated with a microphone."

**P7 · `2026_06_Anitas-hand-with-mic-1-1.png`** (1078×1579): hand holding a mic, camel sleeve
- **Carries the photographer's watermark "MIRSALGADOPHOTOGRAPHY"** across the mic body at about y 0.48, x 0.36–0.68. Approved for use (intake, 2026-12-06).
- Watermark handling, done tastefully and honestly:
  1. **Don't remove, clone out or blur the watermark**, and don't crop the frame to dodge it. It identifies the photographer, and removing it can breach their rights. The real fix is the clean file [NEEDED: unwatermarked "hand with mic" file from the photographer, plus credit wording].
  2. Show it **small, as a detail**: 4:5 crop (x 0.10–0.95, y 0.30–0.95), **max 280 CSS px wide**. At that size the watermark reads as a fine-print line, not a stamp.
  3. Give it a visible credit caption, "Photo: Mir Salgado Photography" [confirm spelling and preferred credit], in `--fs-small`, ink-muted. The watermark then reads as an attributed image, not an accident.
  4. Never enlarge it, never set text over it, never use it as a background or OG image.
  5. When the clean file arrives, swap the Sanity asset. The layout doesn't change; keep the credit.
- Used: **Speaking "Check availability"**, beside the form (desktop columns 10–12; mobile under the intro at 200 px, left-aligned).
- Alt: "Anita Lee's hand holding a handheld microphone."

**P8 · `2026_06_Anita-Lee-Empowerment-Brunch-Audience.png`** (2048×1536): guests applauding at tables with teal gift bags
- Identifiable attendees; approved.
- Focal: (0.45, 0.62).
- Used: **About "In person"** and **Speaking "From a recent event"**, 3:2, max 640 px.
- Never a hero, never behind text, never cropped to single out one guest.
- Alt (content): "Women at Anita Lee's Sundresses & Sneakers Empowerment Brunch applauding, with teal gift bags on the tables."

**P9 · `2026_06_Sundresses-and-Sneakers-Brunch-1-1.png`** (2048×1536): three guests; Anita not pictured
- Approved, but **no slot in the final copy**. Not placed at launch. If one is added later: 4:3, max 400 px, alt "Three guests seated together at the Sundresses and Sneakers Brunch."

**Book cover `2026_06_Grieving-With-Grace.jpeg`**
- About "The book" section, 2:3, 200 px.
- Alt (content): "Cover of *Grieving With Grace: You Don't Have to Be Strong Here* by Anita Lee."

**Not used:** the 6 stock images and the journal/tumbler product photos.

### 3.3 Photo usage per page (no portrait more than twice in one flow)

| Page | Photos |
|---|---|
| Home | P1 hero, P2 "Meet Anita Lee", P6 speaking door |
| About | P3 hero, P2 "Clinical expertise…", book cover, P8 "In person" |
| Consulting | P4 hero |
| Clinician to CEO | P1 hero (no trace), P6 host |
| Courses / course sales | course covers from Sanity [NEEDED]; P3 instructor |
| Speaking | P5 hero, P8 + P6 "From a recent event", P7 detail by the form |
| Resources hub | none (ring previews; checklist cover) |
| Resource landing | resource cover [NEEDED], P3 avatar |
| Book / Contact | P3 / P4 small |
| Blog | P3 author avatar; post images from Sanity |
| Member area | P3 48 px avatar on the dashboard greeting only |

---

## 4. Components

Existing files are named. **New** files are proposals for the builder. All copy strings come from `docs/content/microcopy/forms-and-site.md` and `docs/content/members/member-area.md` unless noted.

### 4.1 Site header (`components/site/site-header.tsx` + new `header-menu.tsx`, `speaker-link.tsx`)

**Mobile (< lg): 56 px tall**
- Left: `RingMark` 28 px + wordmark (one link, "Anita Lee Consulting, home").
- Right:
  - **"Book a call"** text link (48 px hit area; hidden below 360 px).
  - **Menu** button (48×48, visible label "Menu" with a two-line icon; accessible names "Menu" / "Close menu").
- On pages with a dark hero (home, challenge, speaking) the header is transparent over deep teal (paper text, aqua focus). Elsewhere it's paper with a 1 px line bottom border.
- Static (not sticky) on mobile.

**"Booking a speaker? See talks →" (from C)**
- Mobile, home only: a 40 px strip directly under the header, deep teal, right-aligned, `--fs-small`, aqua link with a 44 px hit area → `/speaking`.
- Desktop, all public pages: a quiet text link in the header's right cluster, before "Book a call".

**Desktop (≥ lg): 72 px, sticky**
- Mark + wordmark on the left.
- Primary nav centred: Clinician to CEO · Courses · Consulting · Speaking · Resources · About (`DEFAULT_MAIN_NAV` or Sanity).
- Right: speaker link + **"Book a call"** as a secondary (outline) pill. The header never holds a filled button; the page's primary CTA is the challenge.

**Nav links**
- `--fs-ui` 600, ink (paper on dark). Hover: 1.5 px underline, offset 6 px.
- Current page: `aria-current="page"` plus a 6 px **brass dot** under the label (the seal's dot; a mark, not a ring).

**Menu (`HeaderMenu`, client)**
- Native `<dialog>` via `showModal()`: full-screen on mobile, deep teal.
- Nav items in serif `--fs-h3`, 56 px rows. Then a divider, "Book a call" (full-width brass pill), "Booking a speaker? See talks →", and "Member sign in".
- Close button 48×48 top-right. Escape closes; focus returns to the Menu button.
- 200 ms fade (instant under reduced motion).

**Skip link:** "Skip to main content". It's the first focusable element, hidden until focused, then a paper pill top-left with the focus ring.

### 4.2 Footer (`components/site/site-footer.tsx`)

Deep-teal room, `--section-y` padding. Content from `forms-and-site.md` → Footer.

**Mobile order**
1. Seal 96 px on a paper disc (alt "Anita Lee Consulting seal: Align, Build, Create").
2. Tagline "Align · Build · Create" in `--fs-arc`, brass.
3. Entity line in fog `--fs-small` (≈ 220c; [REVIEW]).
4. **Signup:** heading "Get the startup checklist" (serif `--fs-h3`, paper), **email field only**, brass button "Send it", short consent line "Confirm by email. Unsubscribe anytime. Privacy policy".
5. Three nav columns as stacked groups with small-caps headings: **Work with Anita** (Clinician to CEO · Courses · Consulting · Speaking · Book a call), **Free** (Startup checklist · Profit calculator · Self-check · Blog), **About** (About Anita · Contact · Member sign in). Rows are 48 px.
6. Legal row: Privacy · Terms · Refund policy · Disclaimer · **Your privacy choices** (reopens the consent settings).
7. Social.
8. Disclaimer line: "Educational content, not legal, financial or clinical advice. Read the full disclaimer."
9. © [year] Anita Lee Consulting.

**Desktop:** 12 columns. Seal + tagline + entity line in columns 1–3; signup in columns 4–7; the three nav columns in 8–12. Legal, social, disclaimer and © sit in a bottom row above a 1 px fog line at 30% opacity (decorative).

**Social**
- Render only links with `active === true` **and** a real URL (never `#` or empty).
- At launch: **YouTube only** (`https://www.youtube.com/@anitaleeconsulting`), as a 20 px icon + visible label "YouTube" in a 48 px link, with screen-reader suffix "(opens YouTube)".
- Facebook, Instagram and LinkedIn stay hidden until confirmed live [NEEDED].
- Builder: add an `active` boolean to the Sanity social schema, or filter `#`/empty URLs in `SiteFooter`.

**Colours:** text paper; links paper with underline on hover; aqua focus; fog for secondary text (7.41:1).

### 4.3 Buttons (new `components/ui/button.tsx`; used by `CheckoutButton` and forms)

- All buttons are pills, min height **48 px** (public) or **56 px** (member primary, auth, popup submit), horizontal padding 24–28 px.
- Label `--fs-ui` 600, sentence case. Icons 20 px with an 8 px gap. A trailing "→" only on links styled as buttons.

| Variant | Light rooms | Dark rooms | Night |
|---|---|---|---|
| **Primary** | teal fill, white text | **brass** fill, ink text | aqua fill, #111A1D text |
| **Secondary** | 1.5 px teal border, teal text | 1.5 px fog border, paper text | 1.5 px aqua border, aqua text |
| **Text** | teal, underlined | aqua | aqua |
| **Destructive** (admin revoke) | 1.5 px error border + error text; the confirm step fills error with white text (6.76) | n/a | error-on-dark |

| State | Treatment |
|---|---|
| hover | primary → teal-hover / brass-hover; secondary → 8% tint fill; text → underline 1→2 px. `transition: background-color var(--d-fast) var(--e-standard)` |
| focus-visible | focus ring (1.9) |
| active | `translateY(1px)`, colour as hover |
| disabled | fill `--c-line`, text ink-muted (4.90:1), `cursor: not-allowed`; use `aria-disabled="true"` when it must stay focusable to explain why |
| loading | keeps its width (fix `min-width` at first render). Label becomes the content's in-progress string ("Sending…", "Opening secure checkout…", "Saving…") with a 16 px `RingSpinner` before it; `aria-busy="true"`; clicks blocked |
| success | buttons don't turn green; forms swap to a status block (4.5) |

One primary per screen region. Home hero: one brass primary + one text link.

### 4.4 Links

- Inline body links: teal (aqua on dark), underline 1 px with `text-underline-offset: 0.18em`; 2 px on hover. Visited is the same colour.
- Standalone links ("Read Anita's story →"): `--fs-ui` 600; the arrow moves 3 px right on hover (not under reduced motion).
- External links: open in the same tab unless `openInNewTab`, which adds a visually hidden suffix.

### 4.5 Form fields, errors, form states (`SignupForm`, `InquiryForm`, auth forms, calculator)

- **Label** above the field, `--fs-ui` 600 ink, 12 px gap. Optional fields say "(optional)"; required ones use `*`, with the legend "Fields marked * are required." on long forms (inquiry, contact). **No placeholders** (content rule).
- **Help text** under the label (ink-muted `--fs-small`), linked with `aria-describedby`.
- **Input / select / textarea:** 56 px tall (textarea min 144 px), white fill on light and on dark, 1.5 px ink-muted border, radius 0, 16 px side padding, 16 px text. Selects get a custom 16 px chevron.
- **Conditional fields** (e.g. "City and state" when Location = In person; calculator pay fields): revealed with CSS `:has(:checked)` / `:has(option:checked)`. Where `:has` is unsupported, the fields are simply always shown.

| Field state | Treatment |
|---|---|
| hover | border ink |
| focus | border teal + focus ring |
| invalid | 2 px error border; message below with a 16 px error icon + text in error `--fs-small` 600 (messages from `forms-and-site.md`, e.g. "That email doesn't look right. Check for a typo, like a missing "@" or ".com"."); `aria-invalid="true"`. Shown on submit, then live as the user fixes it. Focus moves to the first invalid field. Long forms also get an error summary at the top with links to each field |
| disabled | paper fill, ink-muted text, line border |
| read-only | no border, paper fill |

- **Radios / checkboxes:** 24 px custom controls inside a **48 px row** (the whole row is the label). Checked radio: 2 px teal ring with a teal dot. Checked checkbox: teal fill with a white check.

**Standard signup layout:** first name (optional) → email → "What are you building?" select (A private practice · A medspa · A wellness business · An aesthetics business · Not sure yet) → button ("Email me the checklist" / "Sign me up") → consent line under the button (`--fs-small`, ink-muted, full contrast; ≈ 230c with link).
- The button is full width on mobile, auto width on desktop.
- Turnstile runs managed/invisible; if a visible challenge appears, a 65 px slot is reserved (no shift).
- **Builder note:** the content's interest options differ from `INTEREST_LABELS` in `signup-form.tsx` (content drops "Leadership" and adds "Not sure yet" → no tag). Follow `docs/content/README.md` D11.

| Form state | Treatment |
|---|---|
| submitting | button loading "Sending…"; fields stay editable; double submit blocked |
| success | the form is replaced in place by a status block (`role="status"`, focus moved to its heading): paper panel with a 2 px teal top border. Heading "Check your inbox to confirm." (serif `--fs-h3`) + body (content) |
| server error | inputs keep their values; an alert block (`role="alert"`) above the button with an error icon: "Something went wrong and you weren't signed up. Your details are still here. Try again, or email info@anitaleeconsulting.com." |
| spam / rate limit | same block with the content message |
| offline on submit | same block: "You're offline. Your details are still here. Try again when you're connected." |
| not connected (dev) | dashed `Needed` box "Sign-up isn't connected yet." |

### 4.6 Chips (new `components/ui/chip.tsx`; `components/home/stage-chips.tsx`)

- Pills, min 48 px tall, 0 20 px padding, `--fs-ui` 600.
- Built as a **radio group** (`<fieldset>` + `<legend>`, inputs visually hidden, labels styled); arrow keys move natively.

| State | Light | Dark (hero) |
|---|---|---|
| default | 1.5 px ink-muted border, ink text | 1.5 px fog border, paper text |
| hover | ink / paper border, 8% tint | same |
| checked | teal fill, white text, 16 px check icon (shape, not only colour) | brass fill, ink text, check |
| focus | focus ring | aqua ring |

**StageChips (hero; copy from `pages/home.md`)**
- Visible legend "Where are you today?" (`--fs-eyebrow`, fog). Group accessible name: "Choose where you are to see a suggested next step".
- Chips **Exploring · Planning · Launching · Scaling**: 2×2 on mobile (each 50% width minus 8 px), one row on md+.
- On selection, a reveal block appears below in `aria-live="polite"`: the line in fog `--fs-small` (70–85c, 2–3 lines on mobile) plus the link(s) in aqua 600 (e.g. "Take the self-check →"). Scaling shows two links: "Open the profit calculator →" · "or book a call". Reserve the block's height (min 88 px on mobile) so selecting a chip doesn't shift the page below.
- 200 ms fade. Nothing selected by default.
- No analytics event exists for chips; don't add one without updating the analytics plan.

### 4.7 Cards that are not generic three-up cards

There are no equal icon-card grids. Patterns used instead:

- **Room row** (talks, one-hour sessions, days, courses, resources):
  - A full-width row with a big serif numeral (`01`, `--fs-h2`, brass-ink on light / brass on dark) in the left column (2 of 12). Mobile puts the numeral above the title.
  - Then title (H3), tagline in italic serif `--fs-h4` when present, 2–3 lines of text, a meta line (`--fs-small`), and one link.
  - Rows are separated by 1 px line. A row link underlines its title on hover; nothing lifts.
- **Split panel, 7/5** (home tools; consulting "Two ways to work with Anita"): two square panels of unequal width on desktop, stacked on mobile. The larger panel carries the primary audience (clinicians / calculator).
- **Fact strip** (challenge facts, About fact block): `<dl>` items with small-caps labels over values, separated by 1 px rules. On mobile it wraps to a 2-column grid; the About fact block is a single-column `<dl>` with labels in a 35% column on md+.
- **Resume card** (member): see 6.3.

### 4.8 Testimonials (`components/content/sections.tsx` testimonials block → new `testimonial-list.tsx`)

The 3 approved WordPress quotes appear **only on About and Speaking**, verbatim, with attribution exactly as written in `docs/content/pages/about.md` and `speaking.md`:
- About "The book": the two Amazon quotes (Phrynee, via Amazon; Juanita, via Amazon).
- About "In person" and Speaking "From a recent event": the brunch quote (Brunch attendee, Sundresses & Sneakers Empowerment Brunch).
- **Never on Home, Challenge, Course or Consulting pages** until clinician testimonials exist (README rule).

Treatment:
- `<figure>` / `<blockquote>`. The quote is `--fs-quote` serif italic, ink, max 30ch for short quotes. The long Juanita quote (≈ 290c) drops to `--fs-h4` italic at max 56ch so it doesn't become a wall.
- A large brass opening quotation mark (`aria-hidden`) hangs in the left margin on desktop and sits above the quote on mobile.
- `<figcaption>`: attribution in `--fs-small` 600, ink-muted.
- **No stars** (the WP 5-star graphics aren't real rating data), **no avatars** (WP reused Anita's portrait for every reviewer), no carousel, no auto-rotate, **no Review / aggregateRating schema**.
- Static stack, 40 px apart. Empty: the section doesn't render.

### 4.9 FAQ (new `components/content/faq-list.tsx`)

- `<details>`/`<summary>` rows with no JS. The summary row is 56 px+: question in sans 600 `--fs-h4`, with a plus icon at the right that rotates to × in 200 ms (no rotation under reduced motion).
- 1 px line dividers, no boxes. Answer: body text max 66ch with 16 px top padding; links inside work normally ("Take the self-check →").
- Open summary turns teal. All items start closed.
- FAQs whose answer is only `[NEEDED]` don't render in production.
- FAQPage schema only for answers Anita wrote (seo-plan §4).

### 4.10 Signup popup (`components/forms/signup-popup.tsx`)

**Rules** (analytics plan 4; content):
- Never before consent is resolved. Never on the home first screen, `/clinician-to-ceo`, `/book`, checkout, `/thanks/*`, auth or member pages.
- Mobile: timed (45 s) or 60% scroll, on `/blog/*` and `/resources` only. Desktop: exit intent on the same pages.
- After dismissal: hidden **30 days** (localStorage `alc-popup-dismissed-until`). The current component uses sessionStorage, so change it. Fire `popup_view` / `popup_dismiss`.

**Visual**
- **Mobile:** a bottom sheet, full width, radius 0, `--shadow-sheet`, about 400 px tall. Paper on dark-heavy pages; the deep-teal variant on paper pages.
  - Non-modal: `role="dialog" aria-modal="false"`, no scrim, the page stays scrollable. Focus moves into it on open (not trapped); Escape closes.
- **Desktop:** a 400 px panel fixed bottom-right with a 24 px margin.
- **Content:** seal 48 px → label "Free · Startup checklist" (eyebrow) → heading "Before you go: the Clinician to CEO Startup Checklist" (serif `--fs-h3`, ≈ 52c, 2–3 lines) → body (≈ 105c) → email (first name hidden on mobile) → "Email me the checklist" (56 px) → short consent → text button "No thanks".
- Close: 48×48 "×" top-right, accessible name "Close".
- Success: in place, "Check your inbox. Your checklist is on its way once you confirm."
- Entrance: 24 px slide + fade, 300 ms `--e-out`; instant under reduced motion.

### 4.11 Cookie banner and privacy settings (new `components/analytics/consent-banner.tsx`)

Analytics is **denied by default everywhere** (analytics plan). Copy is in `forms-and-site.md` → Cookie banner ([REVIEW]).

**Banner**
- Server-rendered when the `alc-consent` cookie is absent: no late pop-in, and it's fixed, so it causes no shift.
- **Mobile:** full width, paper, 1 px line top + `--shadow-sheet`, padding 16 px 24 px.
  - Text (`--fs-small`, ink, ≈ 110c, 3 lines at 342 px): "Can we use Google Analytics? It shows Anita which pages help people. It stays off unless you say yes." + "Privacy policy" link.
  - Below: two **equal-weight secondary pills** side by side, `flex: 1`, 48 px: **"No thanks"** and **"Allow analytics"**. Neither is filled, because equal prominence is required.
  - **Height ≤ 136 px.**
- **Desktop:** max-width 560 px, bottom-left with a 24 px margin, text above the two pills.
- `role="region" aria-label="Cookie choices"`. Not modal, focus not moved; it comes early in the tab order, after the skip link. After a choice it disappears and `gtag('consent','update', …)` fires.

**Settings panel** (opened from "Your privacy choices" in the footer)
- A `<dialog>` (bottom sheet on mobile, 480 px centred panel on desktop).
- Heading "Your privacy choices", body (≈ 250c), one **toggle row** "Analytics" (a 56 px row with a pill switch: 52×32 track; on = teal track with a white knob + "On" text, off = line track with an ink-muted knob + "Off" text; `role="switch"` with `aria-checked`).
- "Save my choice" primary, a close button, and a toast after saving: "Saved. You can change this anytime from "Your privacy choices" in the footer."

**Hero guarantee:** the mobile home hero keeps its primary button above a 136 px banner (5.1).

### 4.12 Booking embed frame (`components/booking/booking-embed.tsx`, `calcom-embed.tsx`)

- **Privacy line above the embed (required by content):** a notice block (notice bg, ink, info icon): "Please don't include patient information or your own health information in your answers."
- **Frame:** a square-cornered white panel with a 1 px line border. **Reserve min-height 700 px on mobile, 640 px on desktop** (no CLS); full column width.
- **Loading:** 32 px `RingSpinner` + "Loading Anita's calendar…", plus the line "Having trouble? Email info@anitaleeconsulting.com".
- **Error / timeout (8 s):** "The calendar didn't load. You can open it in a new tab, or email info@anitaleeconsulting.com." (draft; not in the content files; the content-writer may replace it).
- **Booked:** the embed's own confirmation shows. A `role="status"` line under the frame confirms, and `book_call` fires. The `/book/confirmed` fallback page uses the content's "You're booked." layout (5.8).
- Cal.com theming (verify option names in `@calcom/embed-react`): brand colour `#236672`, light theme.

### 4.13 Checkout CTA blocks (`components/commerce/checkout-button.tsx` + new `price-panel.tsx`)

**Challenge "Two ways to join"** (`pages/clinician-to-ceo.md`)
- Two square panels side by side on md+ at **equal width** (two honest options, not an upsell), stacked on mobile.
- **General Admission:** paper panel with a 1.5 px ink-muted border.
  - Eyebrow "General Admission", price "$97" (`--fs-number`).
  - Comparison list: "The 5-day challenge ✓", "Live Q&A with Anita: not included" (icon + words), plus the [NEEDED] inclusion rows.
  - Primary **"Save my GA seat ($97)"**.
- **VIP:** deep-teal panel.
  - Eyebrow "VIP" in brass, "$197" in paper, the same list with "Live Q&A with Anita ✓".
  - Note under the list: "Live Q&A: [NEEDED]".
  - Brass **"Save my VIP seat ($197)"**.
  - No "Most popular" badge; that isn't a fact we have.
- **Under both:** lock icon + "Secure checkout with Stripe. You'll get an email with your access details as soon as your payment clears." (`--fs-small`), then the refund line [REVIEW/NEEDED] with a link to `/refund-policy`.
- **Mobile:** the comparison is a list inside each stacked panel (no side-by-side table to squint at).

| State | Treatment |
|---|---|
| loading | "Opening secure checkout…" + spinner |
| error | `role="alert"` under that button with the content's "Checkout is unavailable right now. Please try again in a few minutes, or email info@anitaleeconsulting.com and we'll help you register." |
| closed (Sanity flag) | the button becomes a disabled pill "Registration closed" + a signup form; waitlist wording [NEEDED, README #48] |
| not configured (dev) | `Needed` box |

**Course sales:** one price panel (paper, border) with course name, price [NEEDED], format line and the primary button.
- **Sticky mobile buy bar:** appears after the hero buy button scrolls out of view. 64 px + safe area, paper, `--shadow-sheet`; course name (1 line, truncated) left, primary pill right. Hidden when the final CTA is in view. IntersectionObserver, ≤ 0.5 KB.

### 4.14 Calculator UI (`components/tools/medspa-calculator.tsx`)

Copy: `docs/content/resources/medspa-profit-calculator.md`. On `/resources/medspa-profit-calculator` (no-nav layout), inside a **mist panel**.

**Layout**
- Mobile: stacked `<fieldset>` sections with serif H3 legends (services, provider pay, fixed costs, card processing) → button → result.
- Desktop: inputs in columns 1–7; the **result column 8–12 is sticky** (`top: 96px`) and shows the empty dial until the first run.
- **Services:** each is a white sub-panel with a 1.5 px line border: name (full width), then price / number per month / product cost in a 3-column row on md+ (stacked on mobile).
  - Money fields have a fixed "$" prefix inside the field and `inputmode="decimal"`; counts use `inputmode="numeric"`.
  - "Add a service" is a secondary pill with a "+" icon. Remove is a per-row text button (or the existing "Remove last service" in phase 4).
- **Provider pay:** 48 px radio rows; the hourly and percent fields appear only for their option (CSS `:has`).
- **Submit:** primary button (label from content). On mobile, after a result, scroll to the result heading and focus it.

**Result block** (`aria-live="polite"`)
- **"ESTIMATE"** eyebrow in brass-ink, directly above the number (not in a footnote).
- Label + amount in `--fs-number`; margin in `--fs-h4`.
- **Loss:** minus sign and the label "Estimated monthly loss", **in ink, not red**, plus one plain line explaining it (content).
- **`RevenueDial`:**
  - 200 px on mobile, 240 px on desktop. The full circle is monthly revenue.
  - Clockwise from 12 o'clock: product costs, provider pay, processing and fixed costs, each **ink-muted 4 px** with 1.5-unit gaps; then profit in **teal 8 px** (5.44:1 on mist).
  - Loss: the cost segments are scaled to fill the circle, there's no teal segment, and the centre reads "Costs exceed revenue".
  - Centre: the margin % in serif `--fs-h3` (repeated in HTML; the SVG is `aria-hidden`).
  - Segments fill clockwise over 600 ms `--e-out` on each new result.
- **Breakdown `<dl>`:** label left, amount right (tabular numerals), 48 px rows with 1 px dividers; the profit row is bold.
- Break-even sentence; band explanation (content).
- **"How this is calculated"** `<details>` with the assumptions.
- **"By service" table** (when 2+ services): horizontal scroll inside a focusable region labelled "By service table", first column sticky.
- Adjustments notice: a notice box with an info icon.
- **Disclaimer** at full contrast `--fs-small`.
- Email capture (`formLocation="calculator_result"`).

| State | Treatment |
|---|---|
| empty | empty dial track + idle line. **No example numbers pre-filled**; example values approved 2026-12-07; the initial form remains empty |
| invalid | error summary + inline errors |
| pending | "Calculating…"; the result column dims to 60% with a spinner |
| no-revenue | dial track only + the no-revenue line |
| server error | alert block; inputs kept |

### 4.15 Quiz UI (`components/tools/readiness-quiz.tsx`)

Copy: `docs/content/resources/readiness-quiz.md`. On `/resources/practice-ownership-readiness-quiz`, inside a mist panel, max 720 px.

- **Progressive enhancement:** without JS, all 11 questions render in one form (the current component). With JS, **one question per screen**.
- **Each screen:**
  - Header: "Question 3 of 11", completion percentage, and an accessible progress bar based on the number of answered questions out of 11. It starts at 0% and reaches 100% only after the last unanswered question is answered. Going Back retains completed progress.
  - The question is the `<legend>`, serif `--fs-h3` (questions run 60–120c, so 2–4 lines on mobile).
  - Answers are **full-width radio rows, 56 px min**: white, 1.5 px ink-muted border, 12 px apart. Selected: 2 px teal border, teal radio, paper fill. Answers up to ≈ 90c wrap to 2–3 lines and the row grows.
  - **Answer-click update (2026-12-07):** Clicking an answer row or its radio advances to the next question; clicking the final answer submits the quiz. This also works when reselecting an already-checked answer after going Back. Native keyboard arrow selection keeps the question visible, with "Next" available to advance; on question 11 it reads "See my result". Back sits in the bottom navigation row and is hidden on question 1.
- Question change: 180 ms crossfade; the progress bar updates in 200 ms; focus moves to the new legend. Reduced motion: instant.
- **Result** (`aria-live="polite"`; focus to the heading):
  - `StageRing` 160 px: the ABC 3-arc ring with a teal dot (r = 7 units) at the stage's place. Content README #54: Exploring and Planning on Align, Launching on Build, Scaling on Create. Positions: exploring 8%, planning 25% (both on the Align arc), launching 50% (Build), scaling 83% (Create), measured clockwise from the −210° start. The arc labels are HTML.
  - Eyebrow "Your stage", then the stage name in serif `--fs-h2`.
  - Stage paragraph and focus-area copy (content).
  - **The 5 areas** as rows: label left, level word right ("Early" / "Building" / "Strong"), with a 4 px bar below (teal on line). The focus area gets a "Suggested next focus" label in brass-ink.
  - Next steps list → email capture (`quiz_result`) → disclaimer at full contrast.
  - Result copy never says "ready" or "allowed".
- **Error:** an unanswered question shows "Choose one answer to continue" under the legend, with an error border on the group. **Pending:** "Scoring…".

### 4.16 Resource landing layout, no nav (`app/(landing)/layout.tsx`, `components/content/resource-landing.tsx`)

- **Top bar** (56 px minimum, paper): shared brand lockup with `RingMark` 28 px and visible "Anita Lee Consulting" (link "Anita Lee Consulting, home") + "← All free resources". Wrap to two rows on narrow screens as needed. **No site nav, no header CTA.**
- **Mobile order:**
  1. Eyebrow ("Free · PDF" / "Free · tool")
  2. H1 (`--fs-h1`)
  3. Subheadline
  4. **Cover** inside a deep-teal square with a thin brass ring behind it (4:5 cover, max 280 px; checklist cover alt from content)
  5. "What you get" list (20 px teal check icons + text)
  6. Body copy (required by the SEO plan)
  7. **Form** (`resource_landing`)
  8. "Who made this": P3 96 px circle + 2 lines + link to /about
  9. Disclaimer
- **Desktop split:** paper columns 1–7 (H1, benefits, form, body); a sticky deep-teal room in columns 8–12 (cover in its ring, "Who made this").
- **Calculator and quiz pages:** same top bar, H1 and intro, then the tool panel full width (max 1040 / 720 px); the signup lives in the result.
- **Footer** on landing pages: one paper line, "© Anita Lee Consulting · Privacy · Disclaimer · Your privacy choices".
- One CTA per page.

### 4.17 Thank-you pages (`app/(landing)/thanks/[slug]/page.tsx`, `components/commerce/purchase-thanks.tsx`)

Noindex. Landing top bar. A centred column, max 560 px, paper. H1s from `pages/thanks-and-delivery.md`: "Your checklist is ready." / "Your calculator worksheet is on its way." / "Your next-steps plan is on its way." / "Check your inbox." / "You're in. Welcome." / "Payment received. Thank you."

- **Resource and newsletter pages**
  - The seal (120 px) draws its outer ring once (600 ms; static under reduced motion).
  - H1, then 1–2 lines.
  - Delivery pages: a primary download button with type and size ("…(PDF, [size])", README D10).
  - **Exactly one next step:** a deep-teal panel with a brass button (content decides the target; normally `/clinician-to-ceo`).
- **Purchase (`/thanks/purchase`):**

| State | Treatment |
|---|---|
| pending (webhook not yet processed) | 72 px `RingSpinner`, H1 "Payment received. Thank you.", status line; checks every 5 s for 60 s |
| ready | H1 "You're in. Welcome." + primary 56 px to the course / sign-in |
| slow (> 60 s) | the "This is taking longer than usual…" copy + contact link |

  Never shows paid content before the webhook confirms.

### 4.18 Blog index and post (`app/(site)/blog/page.tsx`, `app/(site)/blog/[slug]/page.tsx`)

**Index**
- Paper. Eyebrow + H1 (`--fs-h1`).
- **An editorial list, not cards.** The first post is a large row: 3:2 image (columns 1–6) + cluster eyebrow, H2 title, 2-line excerpt, date + reading time. The rest are compact rows: date in a left column (`--fs-small`, tabular), then title (serif `--fs-h3`) + a 1-line excerpt, with 1 px dividers.
- "Read the article" links (content: never "Click here").
- Pagination: "Newer" / "Older" pills + "Page 2 of 4"; `/blog/page/2` URLs.
- **Empty** (no posts exist yet): H1 + one line (draft: "The first articles are on their way.") + an `inline_page` signup + links to the three free tools. Never "No posts found".

**Post**
- Breadcrumb (`Home / Blog / Title`, `--fs-small`, `aria-label="Breadcrumb"`).
- Cluster eyebrow → H1 (`--fs-h1`, max 20ch) → meta: "By Anita Lee" (link) · published · "Updated" when real · reading time.
- Optional 16:9 featured image (the LCP when present).
- Body at 680 px:
  - H2 in serif `--fs-h3`
  - teal list markers
  - blockquotes with a 2 px brass-ink left rule
  - tables scroll horizontally
  - figures with captions
- **Educational disclaimer box** (notice) when the post is flagged legal/financial.
- **CTA block:** a deep-teal panel with H3 + one line + a brass button.
- Author box: P3 64 px circle + 2 lines + link.
- Related: 2 compact rows from the same cluster (hidden if none).

### 4.19 404, 410, 500, 403 (`app/not-found.tsx`, `app/forbidden.tsx`, `app/error.tsx`, `app/global-error.tsx`)

No rings, no photo. A paper, centred 560 px column with the site header and footer (except `global-error`, which is self-contained: inline styles, system fonts, teal button). Copy from `pages/404.md` and `members/member-area.md`.

- **404:** eyebrow "404" → H1 "This page isn't here." → one line → a short link list (48 px rows). Real 404 status.
- **410:** H1 "This page has been retired." → line → links. Real 410 status from the proxy/route handler (seo-plan).
- **500 (`error.tsx`):** H1 "Something went wrong on our side." → primary "Try again" (`reset()`) → text link home.
- **403 (`forbidden.tsx`, member context):** member tokens (theme-aware), content H1 and body. Buttons: primary "Go to your courses", secondary "Bought with another email? Link it", text "Contact us".

### 4.20 Icons

One inline-SVG set (no icon library): stroke 1.75 px, 20/24 px, square caps. About 15 icons: menu, close, arrow-right, check, plus, chevron, download, lock, info, error, offline, play, undo, external, file. Icons always come with text, except Menu/Close, which have visible text or `aria-label`.

---

## 5. Public pages (mobile first, then desktop)

- Spacing between sections: `--section-y` (64→104 px). Inside a section: eyebrow → H2 8 px; H2 → intro 16 px; intro → content 40 px.
- Rooms: **D** = deep teal, **P** = paper, **M** = mist.
- Copy: `docs/content/pages/<page>.md`; lengths in characters (c).
- Each page lists its LCP element.

### 5.1 Home `/` (`app/(site)/page.tsx`): **phase 3 build target**

The home gets its own typed section components (`components/home/*`) backed by Sanity `homePage` fields: `homeHero`, `homePath`, `homeChallenge`, `homeTools`, `homeAbout`, `homeProof`, `homeSpeaking`, `homeSignup`. Don't push it through the generic `Sections` renderer.

**0. Header** (transparent on D) + the mobile "Booking a speaker? See talks →" strip.

**1. Hero (D)**

Copy (final):

| Slot | Text | Length |
|---|---|---|
| Eyebrow | "For nurses · NPs · PAs · physicians · therapists" | 48c |
| H1 | "You know how to care for patients. *Now build the business.*" | 58c |
| Subhead | "Anita Lee helps clinicians start, structure and scale their own practice, medspa or wellness business. It starts with five days and one decision to move forward." | 170c |
| Primary | "Join the 5-day challenge" → `/clinician-to-ceo` | |
| Secondary link | "Book a discovery call" → `/book` | |
| Then | StageChips | |

*Mobile (text first, photo after):* the 58c H1 and the 170c subhead don't fit under a top photo with the CTA still visible, so on mobile the photo moves **below** the chips. The H1 text is the mobile LCP, which also makes the first paint faster.

Stack, with gaps:

| Element | Gap above |
|---|---|
| top padding | 24 |
| Eyebrow (brass, `--fs-eyebrow`; wraps to 2 lines below 400 px) | — |
| H1 `--fs-hero` (34 px on a 390 viewport; 3 lines, at most 4), paper; second sentence italic | 12 |
| Subhead `--fs-sub` (fog; 5 lines at 17 px) | 12 |
| Primary brass button (full width below 480 px, 56 px tall) | 20 |
| Aqua text link (48 px row) | 8 |
| StageChips: legend + 2×2 chips + reveal block (reserved 88 px) | 32 |
| P1 photo 4:5, full width with no side margins, MirrorTrace overlay (`loading="lazy"`, no priority on mobile) | 40 |
| bottom padding | 0 (the photo meets the next room) |

**First-screen check (worst case, consent banner open, 136 px):**

| Viewport (visible) | Header + strip | Above-button stack | Button bottom | Banner top | Result |
|---|---|---|---|---|---|
| 390 × 664 | 96 | 24 + 36 (2-line eyebrow) + 12 + 143 (4-line H1) + 12 + 128 + 20 = 375 | 96 + 375 + 56 = **527** | 528 | ✓ |
| 360 × 640 | 96 | 24 + 36 + 12 + 143 + 12 + 128 + 20 = 375 | **527** | 504 | **✗** |

  At 360 px the subhead wraps to 6 lines (≈ 38c per line). So **at `max-width: 374px` and `max-height: 700px`** set the subhead to `1rem` and the top padding to 16 px: 96 + 16 + 36 + 12 + 143 + 12 + 120 + 20 = 455, button bottom 511. That is still 7 px under the banner top. Also drop the speaker strip into the hero after the text link at that size: header 56 → button bottom **471 ✓**.

  Acceptance (10.1): the primary button is fully visible with the banner open at 390×664 and 360×640.

*Desktop (≥ lg):*
- Room height `min(100svh − 72px, 880px)`.
- **P1 at native 3:4**, anchored right, full room height (width = height × 0.75): `priority`, `fetchPriority="high"`, and a **preload limited to `(min-width: 1024px)`** (art-directed `<picture>` via `getImageProps`; verify how preload media is emitted). It is the desktop LCP.
- MirrorTrace on the mirror.
- Text block in columns 1–6, vertically centred, `padding-top: var(--s-9)` at xl:
  - eyebrow
  - H1 (66 px max, `max-width: 12em`, about 3 lines)
  - subhead (`--fs-sub`, max 36ch)
  - button + link in a row
  - 40 px
  - StageChips in one row
- A second brass **echo ring** (1 px, 60% opacity, r = 1.55 × the mirror radius, same centre) extends left out of the photo into the gutter, clipped 40 px before the text column. Decorative.
- md (768–1023): text full width, then P1 at 4:5 (max 560 px), like mobile.

**Motion:** MirrorTrace draws over 900 ms `--e-in-out` with a 400 ms delay (dashoffset C → 0). On mobile, the trace runs when the photo enters the viewport (shared IO hook; CSS `view()` where supported). The echo ring fades to 60% over 600 ms after the trace.

**2. "Align. Build. Create." (P)**
- **Mobile:**
  - H2 "Align. Build. Create." (21c) → intro "Every owner goes around the same circle. Find your place on it and start there." (79c)
  - AlignRings 280 px, centred
  - Pull line "This isn't motivation. This is alignment." in `--fs-quote` under the ring, centred on mobile
  - 40 px → the **path list** (`<ol>`, the real control): for each arc, the arc name in `--fs-arc` teal, then its line ("Not sure where to start." + Anita's meaning [NEEDED], ≤ 110c), then the links ("Take the self-check" / "Get the startup checklist · Run your numbers" / "See courses · Talk about consulting"). Items are separated by 1 px lines.
- **Desktop:** ring + pull line in columns 7–12 (360 px ring); H2, intro and list in columns 1–5, vertically centred.
- **Motion:** the alignment (2.5) and the arc highlight (AbcPath).

**3. The challenge (D)**
- **Mobile:**
  - Eyebrow "Clinician to CEO: The MedSpa Profit Plan Challenge" (51c, brass, 2 lines)
  - H2 "Five days around the circle." (28c)
  - Body: 2 paragraphs (148c + 175c), fog
  - ChallengeRing 240 px
  - Day list `<ol>` (Day 1–5 eyebrow + one line each; [NEEDED] slots hidden in production, so until the plan exists only the ring and "Day 1…Day 5" labels show)
  - Fact strip: Dates [NEEDED] · Format [NEEDED] · General Admission $97 · VIP $197, includes live Q&A
  - Line "5 days. One decision to move forward." in serif italic `--fs-h4`, paper
  - Brass "Save my seat" → `/clinician-to-ceo#join`
  - Aqua small link "What's included in GA and VIP →" → the same anchor
- **Desktop:** ring in columns 1–5 (320 px), with day labels placed around it as HTML at the five points (label radius 68 units). Text, facts and CTAs in columns 7–12.
- **Motion:** when 40% of the section is in view, the points light in order (5 × 120 ms stagger), then the ring closes to 100% over 600 ms. One-shot.

**4. Tools (M)**
- H2 "Two free tools. No sales call needed." (37c).
- **Calculator panel** (white; columns 1–7 on desktop, dial left of the text inside the panel):
  - RevenueDial 120 px: **empty track** with an illustrative split in line colour (no numbers, `aria-hidden`)
  - H3 "MedSpa Profit Calculator"
  - Body (≈ 205c; the "[NEEDED: developer to confirm…]" note is not rendered)
  - Primary "Run my numbers"
  - Note under the button, `--fs-small`: "Estimates only. Not financial advice."
- **Quiz panel** (white; columns 8–12):
  - SegmentedRing 96 px, 0 of 11
  - H3 "Are You Ready to Own a Practice?"
  - Body (≈ 140c)
  - Secondary "Take the self-check"
  - Note "A self-reflection tool, not a verdict."
- Mobile: stacked, calculator first. The panels align top; their heights may differ.

**5. "Meet Anita Lee" (P)**
- **Mobile:**
  - P2 4:5 shoulder crop with the brass ring overlap at the right shoulder
  - H2 "Meet Anita Lee"
  - Body (≈ 125c)
  - Her quote "Three decades in healthcare taught me something valuable: Clinical expertise is not a business strategy." in `--fs-quote` (106c)
  - [NEEDED credentials]: not rendered until supplied
  - Pull line "This isn't motivation. This is alignment." (see the note below)
  - Link "Read Anita's story →"
- **Desktop:** photo columns 1–5, text columns 7–12.
- **Note:** the content uses "This isn't motivation. This is alignment." both under the ring (§2) and here. The design shows it **once, in §2**, where it labels the alignment. Rendering it twice on one page weakens it. This needs confirmation from the content-writer (flagged).

**6. Proof:** **not rendered** (content §6). It renders only for Sanity testimonials with `context: "clinician"` and `permissionToPublish: true`.

**7. Speaking door (D, compact padding `--s-7`)**
- Mobile: P6 4:3 → H2 "Bring Anita to your event." → body (≈ 100c) → aqua "See talks and check availability →".
- Desktop: photo columns 1–6, text columns 8–12.

**8. Checklist signup (P)**
- Mobile: seal 96 px → H2 "Start with the checklist." → body (≈ 175c) → SignupForm (`inline_page`, checklist resource, `askInterest`) with the button "Email me the checklist" → consent line.
- Desktop: seal columns 2–4, text and form in columns 6–11.

**9. Footer (D).**

Phase 3 acceptance: 10.1.

### 5.2 About `/about` (`pages/about.md`)

1. **Hero (P):**
   - Mobile: eyebrow "Meet Anita Lee" → H1 "There was a season when life didn't look aligned." (`--fs-h1`, 50c) → 2 body paragraphs (≈ 150c + 140c) → P3 4:5 at 360 px with the ring overlap.
   - Desktop: text columns 1–6, photo columns 8–11.
   - LCP: the H1 on mobile, P3 on desktop (P3 is small, so give it `priority` only at lg).
2. **Fact block (M):** a `<dl>` (What she does · Healthcare · Business · Author · Speaking · Education and credentials · Contact). Label column 35% on md+, stacked on mobile. **Rows that are only [NEEDED] are omitted**; the Healthcare row shows "Three decades in healthcare." alone until roles are supplied.
3. **"Clinical expertise is not a business strategy." (P):**
   - H2 → her quote in `--fs-quote` → body (≈ 190c) → [NEEDED: her story, 2–4 paragraphs; omitted until supplied].
   - P2: desktop 2:3 in columns 8–12; mobile 4:5 after the quote.
4. **"What the seal means" (D):**
   - The **static Seal** (160 px, paper disc; final state, no animation, because the motion is on the home page).
   - H2 + body (≈ 85c).
   - Three definitions as a `<dl>` with `--fs-arc` labels: Align / Build / Create (each [NEEDED]; until supplied, show the labels as a single line "Align · Build · Create" instead of empty definitions).
   - Line "This isn't motivation. This is alignment."
5. **"Professional, thoughtful, effective." (P):** body (≈ 260c) + the three short values as an inline list separated by brass dots ("Integrity in every engagement · Preparation that builds confidence · Insight that drives action"). They wrap to stacked lines on mobile. Not cards.
6. **The book (P):** H2 *Grieving With Grace* → body (≈ 260c) → cover 200 px (desktop columns 1–3; mobile above the H2) → the two Amazon testimonials (4.8) → buy link [NEEDED; omitted until decided].
7. **"In person" (P):** H2 + body + the brunch testimonial; P8 3:2 (desktop columns 7–12, mobile after the quote).
8. **Close (D):** H2 "Start the conversation." + body (≈ 150c) + primary "Book a discovery call", secondary "See speaking", text link "Or join the Clinician to CEO challenge →".

### 5.3 Consulting `/consulting` (`pages/consulting.md`)

1. **Hero (P):**
   - Mobile: P4 4:3 (LCP) → H1 "A second set of eyes on the business you're building." (53c) → subhead (≈ 150c) → primary "Book a discovery call" → text link "Not sure yet? Take the free self-check →".
   - Desktop: text columns 1–6, P4 3:2 columns 7–12.
2. **"Two ways to work with Anita" (P), 7/5 split panels:**
   - Panel 1 (white, 7 columns): "For clinicians building a business", body (≈ 290c), scope line [NEEDED], primary "Book a discovery call".
   - Panel 2 (mist, 5 columns): "For healthcare organizations and teams", body, a 3-item `<dl>` (Strategic advisory / Team facilitation / Leadership support), scope [NEEDED], secondary "Tell Anita about your team" → `/contact?type=organization`.
   - Stacked on mobile.
3. **"What consulting covers, and what it doesn't" (P):** one paragraph (≈ 300c) at 680 px with a 3 px brass-ink left rule.
4. **One-hour sessions (P, optional):** renders only when a Sanity flag is on [NEEDED README #30]. Three room rows (Ignite and Inspire · Breakthrough Blueprint with tagline · Leadership Excellence with tagline), body ≈ 300–380c each, and a "Book this session" secondary per row.
5. **Video (D):** H2 "The 2-Client Rule That Builds a $250K Practice" → **click-to-load facade**: the matching YouTube thumbnail, served locally in a 16:9 frame with a brass play button and an accessible name containing the video title. Clicking loads a `youtube-nocookie.com` iframe; no YouTube request before the click. Caption "Watch on YouTube →".
6. **"How it starts" (M):** a 3-step line. A straight 1.5 px teal line with numbered square nodes (not a ring), horizontal on md+ and vertical on mobile. Each step has a bold lead-in + text (≈ 120–170c).
7. **FAQ (P).**
8. **Close (D):** H2 "Your expertise built your career. Now let's build the business." + brass "Book a discovery call".

### 5.4 Clinician to CEO `/clinician-to-ceo` (`pages/clinician-to-ceo.md`)

1. **Hero (D):**
   - Mobile: eyebrow "From Clinician to CEO: The 5-Day MedSpa Profit Plan Challenge" (62c, 2 lines) → H1 "You learned how to care for patients. Who taught you how to build a business?" (`--fs-hero`, 77c, 4–5 lines; **the H1 is the LCP**) → subhead (≈ 140c) → fact strip ([NEEDED] dates and format omitted in production; "From $97" always shows) → brass "Save my seat" (#join) → aqua "Questions first? Book a discovery call" → P1 3:2 (lazy).
   - Desktop: text columns 1–7; P1 4:5 in columns 8–12 (priority at lg).
2. **"Clinical expertise is not a business strategy." (P):** H2 → her quote (`--fs-quote`, ≈ 190c, attribution "Anita Lee") → the line "Opening a medspa is one thing. Building one that thrives is another." in `--fs-h4`.
3. **Who it's for (P):** two lists side by side on md+ ("This is for you if" with teal check icons / "This isn't for you if" with ink-muted dash icons), stacked on mobile. Items ≈ 70–150c.
4. **"Five days. One decision to move forward." (P):**
   - Intro (≈ 230c).
   - Desktop: a sticky ChallengeRing (240 px) in columns 1–4 that lights each day as its row passes the viewport's middle (CSS `view()`; IO fallback; static = all lit); five room rows (Day 01–05: focus + "What you'll leave with") in columns 6–12.
   - Mobile: the ring (200 px) above the rows.
   - Day rows that are fully [NEEDED] are omitted in production. If all five are missing, show only the ring with "Day 1…Day 5" labels and the intro.
5. **"Two ways to join" (`#join`, M):** price panels (4.13).
6. **What you'll need (P):** a short list of 3 items with icons (omit [NEEDED] items).
7. **"Your host, Anita Lee" (P):** P6 4:5 at 320 px + body (≈ 160c) + "More about Anita →". Desktop 5/7.
8. **Proof:** not rendered.
9. **FAQ (P):** 9 questions; unanswered ones are omitted in production.
10. **Close (D):** H2 "You help patients. Now build legacy." + body + both checkout buttons (GA secondary-on-dark, VIP brass).
11. **Disclaimer** (P, `--fs-small`, full contrast, 680 px).

No popup on this page. Event schema only once dates exist.

**Style update (2026-12-07):** Use a centered 72rem hero wrapper with text/photo in a 7/5 split, centered text on mobile, compact fact labels and 48–64px section padding. Audience lists sit in paired panels. The five-day section uses a centered introduction, a sticky ring panel and stacked day panels; when day details are unavailable in production, center the ring alone. GA and VIP are equal-height panels with aligned checkout buttons and the confirmed $97/$197 prices. The host uses an 18rem image column beside the text within a 64rem wrapper. FAQ sits in a white panel; keep the closing CTA centered.

### 5.5 Courses `/courses` and course sales `/courses/[slug]` (`pages/courses.md`, `pages/course-sales-template.md`)

**Index**
- Hero (P): H1 "Courses for clinicians building a business" (42c) + subhead (≈ 150c).
- Courses as room rows: numeral, cover thumbnail 96 px square (when present), title, audience, format, price [NEEDED], "See the course".
- **Empty** (no published courses): H2 "The first course is on its way." + line + "See the challenge" primary · "Email me the checklist" secondary.
- "Not sure where to start?" (M) + "Take the self-check".
- Footer note / disclaimer (`--fs-small`).

**Sales page**
1. Hero (P): breadcrumb → eyebrow → H1 (the promise) → lead → price panel. On desktop the price panel is sticky in columns 8–12 until section 3; on mobile it follows the lead.
2. Outcomes (3 lines with check icons).
3. "What's inside": modules as `<details>` with lesson titles and durations (public outline only).
4. Who it's for / not for.
5. Instructor (P3).
6. FAQ.
7. Refund line.
8. Disclaimer.
9. Final CTA (D).

Plus the sticky mobile buy bar. No income, results or CE claims.

### 5.6 Speaking `/speaking` (`pages/speaking.md`)

1. **Hero (D):**
   - Mobile: P5 4:3 (LCP) → eyebrow "Speaking" → H1 "Talks for healthcare teams and the leaders who run them." (approved 2026-12-07) → subhead (≈ 210c) → brass "Check availability" (#inquiry).
   - Desktop: text columns 1–6, P5 columns 7–12.
2. **Formats (P):** a 3-item `<dl>` (Keynote / Workshop / Executive session, ≈ 60–110c each), in a 3-column row on lg (text only, no boxes, 1 px rules between), stacked on mobile. Length/travel/fees line [NEEDED; omitted].
3. **Talks (P):** room rows 01–03: Ignite and Inspire · Breakthrough Blueprint ("Clarifying objectives · Establishing structure · Identifying barriers") · Leadership Excellence ("Influence over authority"). For, Formats, Takeaways and Length are [NEEDED]: omitted per field in production, so the rows show the title + tagline until filled. An optional 4th row via the Sanity flag.
4. **"See Anita speak" (D):** the YouTube facade (as in 5.3) with the locally served thumbnail for "Just Win Everywhere in 2027" and the caption "From Anita's YouTube channel".
5. **"From a recent event" (P):** the brunch testimonial (4.8) + P8 3:2 + P6 3:2. Desktop: quote columns 1–5; images stacked in columns 7–12 (P8 then P6, 16 px apart). Mobile: quote, P8, P6. Past events list [NEEDED; omitted].
6. **"Check availability" (`#inquiry`, M):**
   - Intro (≈ 75c).
   - `InquiryForm` with the 13 fields from content: two columns on lg (paired: name/email, organization/event name, dates/location, city-state (conditional)/audience size, audience/format, talk/budget); the textarea and marketing-consent checkbox are full width.
   - Budget range is omitted until ranges exist (README #37).
   - Submit "Send my inquiry".
   - **P7 detail** (280 px, credited) in columns 10–12 with the form in 1–9 on desktop; on mobile it sits under the intro at 200 px.
   - Success/failure copy from content (status / alert blocks).
7. **Close (P):** H2 (≈ 65c) + body + "See the challenge →".

### 5.7 Resources hub `/resources` (`pages/resources.md`)

- Hero (P): H1 "Free tools for clinicians building a business" (45c) + subhead (≈ 100c).
- Tools as room rows. The numeral column holds a 64 px preview instead of a number: checklist cover (square thumbnail; alt from content), calculator (`RevenueDial` empty), quiz (`SegmentedRing` 0/11). Each row has a title, body (≈ 120–160c) and a button.
- "From the blog": 3 compact rows (hidden while there are no posts).
- Close (D): H2 "Ready for more than a checklist?" + brass "See the challenge".
- The popup is allowed here (4.10).

### 5.8 Book a call `/book` (`pages/book.md`)

- **Mobile:** H1 "Book a discovery call" (21c) → subhead (≈ 120c, with [NEEDED] length) → the **privacy notice** (4.12) → the booking frame → the contact fallback line.
- **Desktop:** the info column 1–4 (sticky, with P3 at 240 px) and the frame in columns 5–12.
- No popup; no other CTA. The embed loads once the page is interactive.
- **`/book/confirmed`** (noindex): landing layout, H1 "You're booked." + line + secondary "Take the self-check".

### 5.9 Contact `/contact` (`pages/contact.md`)

- **Mobile:** H1 "Contact Anita" → subhead (≈ 110c) → "Quick routes" (a link list of 48 px rows: Book a call, Speaking inquiry, Member help) → the form (fields from content, incl. "I'm a…" select and the textarea help text about patient information) → "Send message" → "Direct": email (mailto), “Call Anita” (tel link to the confirmed number; digits not displayed), YouTube.
- **Desktop (updated 2026-12-07):** centered page heading and intro above a mist section. A centered 72rem outer wrapper contains the white form panel in columns 1–8 and separate quick-route/direct-contact panels in columns 9–12. The form has equal name/email columns, with the role selector and message spanning both columns. Help text sits below the controls; the submit button is centered. P4 sits inside the direct-contact panel at 3:2. Mobile retains quick routes before the form and stacks all fields.

### 5.10 Legal pages (`/privacy`, `/terms`, `/refund-policy`, `/disclaimer`)

- Paper. Breadcrumb → H1 → "Last updated [date]" → body at 680 px.
- Desktop: a sticky "On this page" list in columns 1–3 when there are ≥ 4 H2s.
- `/disclaimer` uses the short-form text from `forms-and-site.md` [REVIEW]. The other three are [NEEDED: attorney] and show the `Needed` box until supplied (they must not launch empty).

---

## 6. Member area

Copy: `docs/content/members/member-area.md`.

### 6.1 Shell (`app/members/layout.tsx` + new `components/members/bottom-bar.tsx`, `member-top-bar.tsx`, `offline-banner.tsx`)

- `data-area="members"` and `data-theme` (from the `alc-theme` cookie) on the root. Background `--m-bg`.

**Top bar (mobile, 56 px, `--m-surface`)**
- Dashboard: `RingMark` 24 px + "Anita Lee".
- Inner pages: "← {parent}" back link.
- Sticky everywhere except lesson pages.

**Bottom tab bar (mobile < lg, fixed)**
- 64 px + `env(safe-area-inset-bottom)`.
- Three equal tabs: **Today** (`/members`), **Courses** (`/members/courses`), **Account** (`/members/account`). Each is 64 px tall with a 24 px icon + an **always-visible label** (`--fs-small` 600).
- Active tab: icon and label in `--m-primary`, plus a 3 px indicator bar at the top in `--m-primary` (shape + colour), `aria-current="page"`.
- **Builder: add `app/members/courses/page.tsx`** (the full owned-courses list; the dashboard shows the resume card + the first 3).

**Desktop (≥ lg):** the tab bar becomes a 240 px left rail (wordmark at top, the same three 56 px items, "Sign out" at the bottom). Content max 720 px, centred in the remaining width.

- **Scroll padding** (1.9). Page bottom padding = bar height + 24 px.
- **Offline banner:** under the top bar when `navigator.onLine` is false: an offline icon + "You're offline. Progress will save when you reconnect." (`role="status"`), notice colours in light; in night, surface with a 4 px brass left border.
- **Motion:** state feedback only (check draw 200 ms, progress 300 ms, course-complete seal 300 ms); instant under reduced motion.
- **Thumb zones:** primary actions sit in the bottom third (resume button, sticky resume bar, lesson action bar, auth submit). The top corners hold only back links.

### 6.2 Auth pages (`app/(auth)/layout.tsx`)

**Shared layout**
- `--m-bg` (theme-aware), a single column max 440 px, 40 px top padding.
- `RingMark` 40 px + "Anita Lee Consulting" centred (link home).
- H1 `1.75rem` serif. Fields 56 px; primary buttons **56 px, full width**.
- Footer line: back to the site + Privacy.
- `AuthStatus` messages render as notice blocks above the form (`role="alert"` for errors, `role="status"` for notices).
- The submit button comes directly after the last field in the tab order.

**Sign in `/sign-in`**
- H1 + body ("Enter the email you used to buy or join. We'll send you a 6-digit code.", 77c).
- Email field (`autocomplete="email"`, `inputmode="email"`).
- Primary "Email me a 6-digit code" (loading "Sending your code…").
- Text links in 48 px rows: "Use a password instead" · "Bought with a different email?".
- Errors per content. The no-account case **never confirms whether an account exists**.

**Code entry `/sign-in/code`**
- H1, then the body with the masked email and expiry [NEEDED D7].
- **One input**, labelled "6-digit code" (not six boxes): `inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}"`, 64 px tall, serif 1.75rem, `letter-spacing: 0.5em`, tabular numerals, centred.
- At 6 digits (typed or pasted) the form **auto-submits**, and a visible primary "Sign in" button is also present.
- Links: "Send a new code" (disabled during the cooldown; the text "You can ask for a new code in {seconds} s." updates silently, and only "New code sent. Use the latest one." is announced) · "Use a different email".
- **Errors:** wrong (keeps the input, selects its contents), expired (status), too many tries (content strings).

**Password `/sign-in/password`**
- Email + password with a "Show" toggle (48 px, `aria-pressed`).
- Primary "Sign in".
- Links: "Forgot your password?" · "Email me a code instead".
- Error: "That email and password don't match. Try again, or sign in with a code."

**Reset `/reset-password` and `/reset-password/update`**
- Reset: email → primary → a non-revealing success status.
- Update: new password + confirm; the rules show up front as a list that ticks live (minimum length [NEEDED D7]); primary saves and redirects to the dashboard with a "Saved." toast.

**"Bought with a different email?":** a short form (content) on the same auth layout.

**Claim `/claim/[token]`**
- H1 + a summary panel (`--m-surface`): course name + masked purchase email.
- Signed in: primary "Add it to this account" (shows the signed-in email).
- Signed out: primary sign in + secondary create account.
- States: success (dashboard notice), expired, already claimed, invalid (content strings; verify behaviour in `claim/[token]/actions.ts`).

### 6.3 Dashboard "Today" `/members` (`app/members/page.tsx`)

**Mobile order**
1. **Greeting:** `--fs-h4` "Welcome back, {first name}." (or "Welcome back."), with P3 48 px at the right (`alt=""`). The only photo in the member area.
2. **Resume card** (always first): `--m-surface`, 2 px `--m-primary` top border, 20 px padding.
   - Eyebrow "Pick up where you left off".
   - Row: `ProgressRing` 72 px + "{Course} · Module {n}" (`--fs-small`, muted) and **{Lesson title}** (`1.125rem` 600, 2-line clamp).
   - "Lesson {n} of {total}" and, when a video position is saved, "Resume at {m:ss}" in `--m-accent`.
   - **Primary 56 px full-width "Continue"**, the only primary on the screen; accessible name "Continue: {lesson title}".
   - When every course is complete, the card instead shows the closed ring with dots and "You've finished everything here. Nice work. See what else is available →".
3. **"Your courses":** 72 px rows with a 40 px ring + title + "{done} of {total} lessons · In progress / Complete / Not started" (status always as words) + chevron; the whole row is the link. The first 3, then "All your courses →".
4. **"Recent downloads":** the last 3 files (name, type, size, 48 px download button); empty text from content. [Needs a data source; skip in phase 4 if `lesson_progress` can't supply it.]

**States**

| State | Treatment |
|---|---|
| empty (no courses) | no resume card; H2 "No courses on this account yet." + text + primary "See courses" + secondary "Bought with another email? Link it" |
| access pending | notice block with `RingSpinner`: "Payment received. Setting up your access… This usually takes under a minute." Auto-checks every 5 s for 60 s, then the "taking longer" copy |
| refunded / revoked | the row shows "No longer available." (muted, no ring fill) + "Questions? Contact us." No blame wording |
| suspended / expired | the row's status text uses the content strings; no ring fill |
| loading | `loading.tsx` skeletons at the exact sizes of the card and rows (`--m-line` fill, 1.2 s opacity pulse; none under reduced motion), screen-reader text "Loading your courses" |
| claimed | toast "The course has been added to your account." |
| offline | banner (6.1) |

### 6.4 Course overview `/members/courses/[course]`

- Top bar "← Your courses".
- **Header:** `ProgressRing` 72 px + H1 + "{done} of {total} lessons complete". When complete, the banner "Course complete. You finished {Course}. …" appears in a surface block with the 120 px closed ring (the seal draws once on arrival from "Finish course").
- **Sticky resume bar** (mobile): 64 px, `--m-surface`, directly **above** the tab bar, primary 48 px full width. Label: "Resume: Lesson {n}", "Start the course" (not started) or "Review the course" (complete; secondary style). Desktop: the button sits in the header instead.
- **Modules:** `<details>` accordions; the current module is open by default. Summary row 56 px: "Module {n}: {title}" (`1.125rem` 600) + "{done}/{total}" muted.
- **Lesson rows** (56 px min, 1 px `--m-line` dividers):
  - A 24 px status icon **plus** status text: check "Done" (`--m-primary`), half-filled circle "In progress", empty circle "Not started" (muted).
  - Title (wraps), and "{mm} min" right-aligned in `--fs-small`. The whole row is the link.
- **Locked lessons** (drip, if used): a lock icon + "Opens {date}"; not a link (`aria-disabled`).

### 6.5 Lesson page `/members/courses/[course]/[lesson]`: **phase 3 build target**

**Mobile order**

1. **Top bar** (56 px, not sticky): "← {Course}" (1-line clamp) left; "{n} / {total}" right (`--fs-small`, `aria-label="Lesson {n} of {total}"`).
2. **Video** (when `hasVideo`):
   - 16:9, full width (no side margins), `--m-video-bg`, **not sticky**.
   - **Poster / facade:** the lesson title in serif 1.25rem (#E8E4DF on #111A1D), a thin 1 px brass ring outline at the right (r = 40% of the height; brand), and a centred 64 px play button (paper circle with an ink play icon), accessible name "Play lesson video: {title}".
   - The Mux player **loads on tap** via `@mux/mux-player-react/lazy` (the installed package exports `./lazy`; verified in its `package.json`). Optionally preload on `requestIdleCallback` when the connection is good (not Save-Data).
   - Mux props (verify names in the installed version): `accentColor="#C9A15A"`, `primaryColor="#FFFFFF"`, `secondaryColor="transparent"`, `streamType="on-demand"`, `startTime` when resuming.
   - **Resume chip** under the video when a position is saved: "Resume at {m:ss}" (primary pill, 44 px+) · "Start over" (text). It's fed by `last_position_seconds`.
   - Server unavailable: "Video is temporarily unavailable. Your progress is saved." in the poster area.
   - Offline / load failure: "Video needs a connection. You can read the notes and download the worksheet now."
3. **Title block** (24 px top): eyebrow "Module {n} · Lesson {n}" (`--fs-eyebrow`, muted, 0.06em tracking) → H1 `1.75rem` serif → meta "{mm} min" · status word.
4. **Lesson text:** RichText at `--fs-body` / 1.6, max 65ch, 24 px side padding. Serif headings. Full-width images with captions. Callouts in `--m-surface` with a 3 px `--m-accent` left border.
5. **Downloads:** H2 "Downloads".
   - Full-width 72 px rows: 24 px file icon, name (wraps), "{type} · {size}" muted (size: builder adds if available), and a **48×48 download button** labelled "Download {file name}". The whole row is the link (`memberRoutes.download`).
   - Failure under the row: "Download didn't start. Try again, or check your connection." Access lost: "This file isn't available on your account."
6. **Previous / next links:** two stacked 56 px rows "← Previous lesson" / "Next lesson →" with the lesson titles under them in `--fs-small`. Side by side on desktop.
7. Bottom spacer = action bar height + 24 px.

**Fixed bottom action bar** (new `components/members/lesson-action-bar.tsx`, client)
- **Replaces the tab bar on lesson routes** (the top bar's back link handles navigation).
- 76 px + safe area, `--m-surface`; light uses `--shadow-sheet`, night a 1 px top line. Padding 10 px 16 px.

| State | Layout |
|---|---|
| **Not done** | full-width primary 56 px **"Mark complete"** |
| **Saving** | optimistic: the UI moves to Done immediately. The status line shows "Saving…" only if the write takes longer than 300 ms |
| **Done** | Left: a check that draws in 200 ms + "Completed" (`--m-primary` 600) + an **"Undo"** text button (44 px). Right: primary 56 px **"Next lesson →"** (≈ 60% width). Undo shows the toast "Marked as not complete." and returns to Not done. **Builder:** Undo needs an "unmark" server action (not in `actions.ts` today); if it isn't added, omit Undo |
| **Last lesson, done** | the right button is **"Finish course"** → the course overview, where the seal draws once (120 px, 300 ms) |
| **Already done on arrival** | starts in Done |

**Save status line** (inside the bar, above the buttons, 20 px, `--fs-small`, `role="status"` polite)
- "Saved" with a check, shown 2 s then hidden.
- "Saving…".
- **"Will save when you're back online"** with an offline icon in `--m-accent`, persistent while queued.
- On repeated failure: "Couldn't save. Tap to retry" (`--m-error`; the line becomes a button; draft, not in content).

**Queue:** progress writes are optimistic, queued in `localStorage` (`alc-progress-queue`) and retried on `online` and on the next page load. The video position saves every 10 s and on pause, as the same kind of queued write.

**Desktop (≥ lg):** the rail shows. The action bar becomes a slim sticky 64 px bar at the bottom of the 720 px content column, and the video sits inside the column.

**Night:** all `--m-*` tokens; the video area is always dark.

**Analytics hooks** (existing plan): `lesson_start` (RecordLessonOpen), `lesson_complete` after the save is confirmed, `file_download`, `course_complete` (server).

Phase 3 acceptance: 10.2.

### 6.6 Account `/members/account`

Sections stacked, each a `--m-surface` block with an H2 (`1.375rem`), 24 px apart:

1. **Email:** shown as text + "Change email" link (confirmation status from content).
2. **Name:** display name field + "Save" secondary → toast "Saved.".
3. **Sign-in method:** "Email code" plus "Set a password" / "Change password".
4. **Appearance:** a segmented control **System · Light · Dark** (a radio group styled as a 3-part pill, 48 px; selected = `--m-primary` fill + `--m-on-primary` text + check icon). It applies instantly (cookie + `data-theme`).
5. **Text size:** the same control, **Default · Large**.
6. **Purchases and receipts:** order rows (date, amount, status as a word) + the secondary "Receipts and payment methods" (Stripe portal; "Opening…"). Empty and unavailable strings from content. "Manage subscription" only if subscriptions exist.
7. **Help:** the content line with a mailto link.
8. **Sign out:** a full-width secondary at the bottom.

### 6.7 403 in the member area: see 4.19.

### 6.8 Admin (`app/admin/page.tsx`, `app/admin/members/[userId]/page.tsx`, `components/members/grant-form.tsx`)

Functional and plain, with the same tokens and theme. Desktop-first but usable on a phone. Labels from the content's admin section.

- **Top bar:** "Members" + a link to the site. Content max 1040 px.
- **Search:** 56 px field + "Search" secondary; a results caption.
- **Members table:**
  - md+: a real `<table>` (Email, Name, Courses, Last sign-in), 56 px rows, email as the link; "(admin)" and "(unconfirmed)" as outlined text badges.
  - < md: each row becomes a stacked label/value block.
- **"Waiting for sign-up":** a list with a destructive "Revoke" per row.
- **Grant access by email:** email + course select + primary "Grant access".
- **Member detail:** an entitlements table (course, source "Stripe" / "Granted", date, status), the Grant form, and Revoke per entitlement.
- **Confirm step (Grant and Revoke):** a native `<dialog>`, e.g. "Revoke access to {course} for {email}? They'll lose access right away." Buttons: "Cancel" (secondary, focused first) and "Revoke access" (destructive filled). Escape cancels.

| State | Treatment |
|---|---|
| loading | skeleton rows |
| empty search | "No members match '{q}'." + a clear link |
| load error | alert "Members could not be loaded." + Retry |
| success | a toast from `ADMIN_STATUS` |

---

## 7. Motion summary

| # | Moment | Trigger | Duration / easing | Purpose | Reduced motion |
|---|---|---|---|---|---|
| 1 | Mirror trace (home hero) | Desktop: load + 400 ms; mobile: photo enters the viewport | 900 ms `--e-in-out`; echo ring 600 ms | Her real mirror becomes the brand ring | Drawn, static |
| 2 | Alignment (home §2) | Scroll through the section (`view()`, entry 20% → cover 55%) | Scroll-linked; IO fallback 900 ms `--e-in-out` | "Align" made literal; lands on the seal | Aligned seal |
| 3 | Challenge points + ring closes (home §3; challenge page sticky ring) | 40% in view, once / row position | 5 × 120 ms stagger, then 600 ms `--e-out` | Five days as one loop | Fully drawn |
| 4 | Calculator dial fill | New result | 600 ms `--e-out` | The result feels computed | Instant |
| 5 | Quiz segment + question crossfade | Next | 200 / 180 ms | Progress | Instant |
| 6 | Member feedback: check draw, progress fill, course-complete seal, thank-you seal | Action / arrival | 200 / 300 / 300 / 600 ms | Confirmation | Instant |
| UI | Hover, menu, popup, FAQ icon, chip reveal | Interaction | 200–300 ms `--e-standard` | State change | Instant |

No parallax, scroll-jacking, fade-up on section entry, auto-playing carousels or video, or cursor effects.

---

## 8. 3D

Not used in v1 (approved: SVG/CSS rings, no WebGL). The WebGL plan in `docs/design-directions.md` §4 stays parked. Revisit it only if post-launch analytics show the homepage needs a stronger moment, and only as a progressive enhancement over this SVG fallback.

---

## 9. Accessibility and performance checklist (all pages)

**Accessibility (WCAG 2.2 AA)**
- [ ] Every text/background pair is from §1.3; axe reports 0 contrast violations; brass never appears as text on light.
- [ ] One H1 per page; headings in order; landmarks `header`, `nav[aria-label]`, `main#main`, `footer`; the skip link works.
- [ ] A visible `:focus-visible` ring everywhere; nothing hidden under sticky bars; focus order follows visual order.
- [ ] Targets: public ≥ 48 px, member primary 56 px, nothing under 44×44.
- [ ] Rings are `aria-hidden` with adjacent text; status is never colour-only.
- [ ] Forms: labels, help and errors wired with `aria-describedby`; an error summary on long forms; focus moves to the first error or to the success status; no placeholders; field text ≥ 16 px.
- [ ] Live regions: stage-chip reveal, calculator result, quiz result, save status, form status.
- [ ] Dialogs: menu, cookie settings and admin confirm use `<dialog>` with focus return. The popup is non-modal with Escape and a 48 px close. The cookie banner is not a trap.
- [ ] `prefers-reduced-motion` honoured everywhere (§7); no content depends on motion.
- [ ] Alt text per §3.2; decorative images `alt=""`.
- [ ] Reflow at 320 px wide and at 400% zoom; text-spacing overrides don't clip.
- [ ] Night mode passes the same checks.
- [ ] `lang="en"`; descriptive link text.
- [ ] No `[NEEDED]` text visible in a production build (grep the rendered HTML).

**Performance (seo-plan 5.6, mobile)**
- [ ] LCP ≤ 2.5 s (Lighthouse mobile ≥ 90). At most one prioritized image per page, and only where it is the LCP at that breakpoint. AVIF/WebP ≤ 150 KB, correct `sizes`, no lazy loading on the LCP image. Text LCPs (home mobile, challenge) aren't delayed by fonts beyond `swap`.
- [ ] CLS ≤ 0.05 (limit 0.1): image dimensions set; space reserved for the booking frame, Turnstile and the chip reveal; banner and popup are fixed overlays; fonts use metric-adjusted fallbacks.
- [ ] INP ≤ 200 ms: no heavy client components on marketing pages (calculator math runs on the server).
- [ ] JS: marketing first load ≤ 170 KB gz; design-added ≤ 6.5 KB; no animation libraries (`next build` output + `@next/bundle-analyzer`).
- [ ] Fonts: 2 preloaded files ≤ 150 KB; italics not preloaded.
- [ ] Third parties after interaction or idle: GA after consent; booking only on `/book`; Stripe only at checkout; YouTube facade; Mux lazy on tap.

---

## 10. Phase 3 build targets and acceptance

### 10.1 Homepage `/`

**Build:**
- tokens (§1.10 in `app/globals.css`, `app/fonts.ts`)
- `SiteHeader` + `HeaderMenu` + the speaker link, `SiteFooter`
- `Button`, `Chip` / `StageChips`
- rings: `ProgressRing`, `SegmentedRing`, `ChallengeRing`, `AlignRings`, `AbcPath`, `RevenueDial` (empty variant), `MirrorTrace`, `RingMark`, `Seal`
- `SignupForm` styling, `ConsentBanner` + settings
- home sections 1–9 with the final copy from `docs/content/pages/home.md`

**Acceptance:**
- [ ] The hero reads: eyebrow "For nurses · NPs · PAs · physicians · therapists", H1 "You know how to care for patients. *Now build the business.*" (only the second sentence in Playfair italic), the subhead, "Join the 5-day challenge", "Book a discovery call", then the "Where are you today?" chips.
- [ ] At 390×664 and 360×640 visible viewports, **with the consent banner open**, the primary button is fully visible (5.1 maths).
- [ ] Mobile: P1 sits below the chips and isn't prioritized; desktop: P1 is the LCP with a preload limited to lg.
- [ ] Playfair renders with `opsz`, or the documented Playfair Display fallback is in place and noted.
- [ ] The mirror trace sits on the brass rim within ±1% at 390, 768 and 1440 px.
- [ ] Alignment goes tilted → seal frame on scroll in Chrome; the IO fallback works where `animation-timeline` is unsupported (test Firefox); without JS the rings render aligned; with reduced motion the seal is static.
- [ ] Stage chips work by keyboard (arrows), announce the revealed line, link correctly, and don't shift the layout.
- [ ] Path-list hover/focus highlights the matching arc in teal; the links work without JS.
- [ ] The challenge section shows "General Admission $97" and "VIP $197, includes live Q&A"; in production, [NEEDED] facts and day lines are omitted; the ring closes once.
- [ ] Proof is absent; no testimonials anywhere on the homepage. "This isn't motivation. This is alignment." appears once.
- [ ] The footer shows YouTube only; no `#` hrefs in the rendered HTML.
- [ ] The signup form's states (idle, invalid, submitting, success, error, offline) are checked locally.
- [ ] Lighthouse mobile ≥ 90; LCP ≤ 2.5 s (simulated slow 4G); CLS ≤ 0.05; first-load JS ≤ 170 KB gz; design JS ≤ 6.5 KB.
- [ ] axe: 0 violations; a keyboard-only pass of the whole page; VoiceOver reads the ring sections without SVG noise.
- [ ] No popup on the homepage first view.

### 10.2 Lesson page `/members/courses/[course]/[lesson]`

**Build:**
- member tokens + theme switching (cookie + `data-theme`)
- the member shell (top bar; tab bar hidden on lessons; rail on desktop)
- `LessonVideo` facade + lazy Mux; resume chip
- lesson typography, download rows, prev/next
- `LessonActionBar` with the offline queue and status line; offline banner
- all copy from `docs/content/members/member-area.md`

**Acceptance:**
- [ ] At 390 px the order is top bar → video → title → text → downloads → prev/next. The action bar is fixed with the safe-area inset, and the last line of content scrolls clear of it.
- [ ] "Mark complete" switches to Done instantly (optimistic); the check draws in 200 ms (instant under reduced motion); "Next lesson →" becomes the primary; the last lesson shows "Finish course".
- [ ] Airplane mode: completing shows "Will save when you're back online"; reconnecting flushes the queue and shows "Saved"; reloading offline keeps the queued state.
- [ ] No Mux JS before the tap (network panel); the tap loads and plays; a saved position shows "Resume at m:ss" and starts there; the failure states show the right copy.
- [ ] Downloads have 48 px buttons labelled "Download {file name}"; a failed download shows its message.
- [ ] Night mode follows the system by default; the Account override persists with no flash on reload; every pair is from the night table; the video area is always dark.
- [ ] Text size Large scales the page without overlap.
- [ ] Targets ≥ 44 px, primaries 56 px; primary actions sit in the bottom third.
- [ ] Access unchanged: content still renders only after `resolveMemberLesson`; no paid fields reach client props beyond what's rendered.
- [ ] Lighthouse mobile (signed in, local) performance ≥ 85 before the player loads; first-load JS ≤ 120 KB gz excluding the lazy Mux chunk.
- [ ] axe: 0 violations in light and dark.

---

## 11. Design log entry (appended to `~/web-studio/design-log.md`)

### Anita Lee Consulting (2026-12)
- **Layout structure:** asymmetric "rooms" alternating deep teal and warm paper; text in columns 1–6 with the ring or photo in 7–12, swapping sides; square-cornered panels; 7/5 splits and numbered room rows instead of card grids. The member area is a calm phone-first app with a bottom tab bar and a fixed lesson action bar.
- **Type pairing:** Playfair (2023 variable, opsz) for headings with one italic flourish (the turn "Now build the business."), plus Source Sans 3 for body/UI.
- **Color palette:** deep teal #173F47 rooms, paper #F5F3F1, ink #221825, teal #236672 actions, brass #C9A15A (dark-only accent) with brass-ink #7A5818 for text, aqua #7FD9E4 links on dark; night #111A1D / #E8E4DF.
- **Hero idea:** her own line as H1 on deep teal; her real photo at a teal wall with a round brass mirror, which a brass ring traces; stage chips (Exploring/Planning/Launching/Scaling) under the CTA. Mobile goes text first, photo after.
- **Motion style:** CSS-only and few: mirror trace, scroll-linked alignment of three tilted rings into the seal, challenge points lighting in order, calculator dial fill. No libraries, no fade-ups.
- **Signature element:** the ring as the progress system (challenge days, quiz stage, revenue dial, course progress), always paired with text.

---

## 12. Builder must verify

1. Playfair `opsz` woff2 size and Safari rendering; otherwise switch to Playfair Display (§1.4).
2. `getImageProps` and media-scoped preload for the art-directed home hero; `forbidden.tsx` behaviour; other Next 16 API names in `node_modules/next/dist/docs/`.
3. CSS `animation-timeline: view()` support at build time and the IO fallback.
4. The mirror overlay constants against the real image at three widths.
5. Mux player prop names and the `@mux/mux-player-react/lazy` entry.
6. Cal.com embed theming option names.
7. A final contrast pass in the browser (§1.3).
8. Data and code gaps flagged here:
   - a `/members/courses` page
   - an "unmark lesson" action for Undo
   - download file sizes and a recent-downloads source
   - the social `active` flag
   - popup storage moved to localStorage for 30 days
   - interest options aligned with the content (README D11)
   - production hiding of `[NEEDED]` slots

## 13. Still needed (design-affecting only; full list in `docs/content/README.md`)

- Vector logo or OK to redraw
- Align/Build/Create definitions
- Challenge day plan, format and dates
- Credentials
- Talk details, one-sheet and demo video
- Clean "hand with mic" file + photographer credit wording
- Stage-to-arc mapping confirmation
- Courses and prices
- Book buy link
- Legal texts (attorney)
- Content-writer: confirm the "This isn't motivation. This is alignment." line appears once on the homepage (§5.1 note)
