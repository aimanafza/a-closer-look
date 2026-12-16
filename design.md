# A Closer Look: design.md

The design source of truth for the app. Claude Code reads this before building any screen, and every UI decision should trace back to it.

## 1. The brief, decoded

Written against the role this concept is built for:

| Requirement | What it means for this app |
|---|---|
| Highly interactive digital experiences, mobile a plus | Phone-first. Every screen has something to touch, but only **one primary gesture per screen**. Interactive, never overwhelming. |
| Rich motion | Motion explains where you are and what changed: zooming into a detail, a card becoming the full painting, a ring when you find something. No decoration-only animation. |
| Intuitive gestures | Gestures people already know from Photos, Maps and Stories: pinch, double-tap, swipe, drag, swipe down to close. Every gesture also has a button or key. |
| Complex interaction states | Every component is designed in all of its states: idle, hover, pressed, focus, loading, zooming, success, error, empty, disabled, offline. |
| Prototyping in code | Built in Next.js with real motion and real images, so the direction can be felt, not just seen. |
| Typography and layout | Editorial type pairing, a strict grid, generous space, the artwork always the hero. |

### Design principles

1. **The artwork leads.** UI recedes, the painting fills the screen. Chrome fades away while you look.
2. **Calm, then delight.** Quiet by default. Delight is saved for earned moments: finding the detail, finishing a lesson, a streak.
3. **One thing at a time.** One focal animation, one primary action, one gesture to learn per screen.
4. **Every motion has a reason.** It connects two states. If it does not explain a change, remove it.
5. **Show the scholarship.** Citations are part of the design, not a footnote. Trust is a visual quality.

## 2. Design references

Study these for the specific thing listed, not to copy them.

| Reference | Take this |
|---|---|
| The daily-artwork app the owner shared (onboarding, detail viewer, gallery) | The rhythm: one artwork a day, numbered detail frames, immersive detail viewer, bottom nav, tidy gallery grid. Our twist is learning: Find it, Lenses, provenance and quizzes. |
| Google Arts & Culture (Art Camera zoom pages) | Gigapixel zoom feel, smooth inertia, how far you can push into a detail. |
| Rijksmuseum website and Rijksstudio | Museum restraint, large imagery, image-first layouts, deep zoom with minimal UI. |
| The Met website (Open Access collection pages) | Institutional tone, red as a rare accent, clear object labels. Never use their logo. |
| Smarthistory | How to explain art history in plain language without dumbing it down. |
| Apple Photos (iOS) | Pinch and double-tap zoom physics, rubber-banding at edges, swipe down to dismiss with the image scaling back to its thumbnail. |
| Instagram Stories | Segmented progress bar, tap left/right halves to move between details, hold to pause. |
| Duolingo | Streaks and success moments that feel rewarding but stay short. |
| Headspace | Calm pacing, soft easing, breathing room between steps. |
| SSQRD (ssqrd.co) | **Primary UI reference.** Roxborough-style serif row titles with a tiny uppercase eyebrow above, Onest everywhere else, a clean top bar (wordmark, search field, text nav), horizontal rows of 4:5 image cards with bold name + muted subtitle + one meta line, small square chevron buttons at the right of each row header, lots of white. |
| Stripe Press | Editorial typography, book-like reading rhythm. |
| Linear | Restrained, fast motion; snappy springs on small UI. |
| Apple Human Interface Guidelines (gestures, motion) and Material 3 motion (easing, durations) | Rules of thumb for gesture conventions and timing. |

## 3. Typography

Modeled on SSQRD (ssqrd.co): an elegant high-contrast serif for headings and Onest for everything else.

- **Display: Roxborough CF** is SSQRD's serif. It is a paid font from Connary Fagen. If a license is bought, self-host it with `next/font/local`. Until then use **Playfair Display** (Google Fonts, weight 400), the closest free match.
- **Text and UI: Onest** (Google Fonts), weights 400, 500, 600. Used for body, buttons, labels, meta and counters (with `font-variant-numeric: tabular-nums`).

**Scale**

| Token | Mobile | Desktop | Font | Use |
|---|---|---|---|---|
| display-xl | 42px | 66px | Playfair Display 400, line-height 1.0, tracking -0.01em | Today's artwork title |
| display-l | 28px | 36px | Playfair Display 400 | Row titles ("Your week in art") |
| display-m | 26px | 32px | Playfair Display 400 | Lesson detail titles |
| eyebrow | 10.5px | 10.5px | Onest 600, uppercase, tracking 0.12em, muted | Small label above every row title ("BECAUSE YOU LIKE NORTHERN RENAISSANCE") |
| body | 15px | 15.5px | Onest 400, line-height 1.6 | Reading text |
| card-title | 13px | 13px | Onest 600 | Artist name on cards |
| card-sub | 13px | 13px | Onest 400, muted, one line with ellipsis | Artwork title on cards |
| card-meta | 13px | 13px | Onest 500 | Year, status ("Done" in red) |
| label | 14px | 14px | Onest 500 | Buttons, nav |

Rules: sentence case for titles and buttons; uppercase only for eyebrows. Never more than three sizes on one card.

## 4. Color

Warm off-white and a deep, refined red. No black-and-red combinations: they read cheap. Black is never used as a fill; the darkest color is a warm ink used only for text.

| Token | Value | Use |
|---|---|---|
| `--bg` | #FBFAF8 | App background (near-white, SSQRD-clean) |
| `--card` | #FFFFFF | Caption panel, search field, nav bar, buttons |
| `--viewer` | #F3F0EB | Lesson stage background (a quiet gallery wall) |
| `--soft` | #F3F0EB | Image placeholders, inactive surfaces |
| `--line` | #ECE8E2 | Hairlines, borders on inputs and square buttons |
| `--ink` | #1F1D1A | Primary text |
| `--ink-2` | #4A433C | Reading text in captions and lenses |
| `--muted` | #86817A | Secondary text, eyebrows, meta |
| `--accent` | #B3122E | Primary buttons, active tab, progress fill, "Today's artwork", streak |
| `--on-accent` | #FBF7F1 | Text on red buttons |
| `--success` | #3F8F62 on #E6F0E8 | Correct quiz answer |

Rules:
- One theme only: light, off-white. No dark mode for now (the off-white is the brand).
- **No tints, no gradients, no glows. Ever.** Every surface is one flat color. No pink/red-tinted backgrounds behind active items, no colored shadows, no gradient scrims, no frosted blur bars.
- **Square corners on all buttons, chips, tabs, inputs and panels** (border-radius 0). Only pins, dots and ripples are circles.
- Primary buttons: flat red, white text. Secondary: 1px `--line` outline on white, border turns `--ink` on hover. Selected chip: ink fill, white text. Active nav item: ink text, weight 600, nothing behind it.
- **Signature hover on the main CTA ("Start the lesson"):** a circular bubble (about 54px radius) reveals today's painting under the button. The bubble follows the cursor with easing (lerp 0.14 per frame), its radius gently breathes (±5px), and the painting inside drifts slowly with parallax against the cursor. It opens with a 500ms clip-path ease and closes the same way. Mouse only; on touch, a quick press ripples the painting in once. Off under reduced motion.
- Red appears at most twice per screen. The artwork supplies the rest of the color.
- Found-it ring: off-white ring with a thin red outer stroke, never neon green on dark.
- Paintings sit on the off-white like on a gallery wall, with a soft warm shadow (0 30px 60px -30px rgba(42,37,32,.35)).

## 5. Layout and grid

Follow SSQRD's structure.

- **Top bar (76px desktop, 60px mobile):** serif wordmark left, a square search field (1px border, white, search icon), text nav on the right (Today, Timeline, Explore), streak in red. On mobile the nav moves to a flat square bar at the bottom.
- **Hero:** artwork 7 columns, text 5 columns: eyebrow, huge serif title, "Artist (bold) · medium · year", 2 to 3 line hook, square red CTA, small meta line.
- **Rows:** every content row has a header with an eyebrow + serif title on the left and two small square chevron buttons on the right. Below it, a horizontal snap row of cards: 5 visible on desktop, about 2.2 on mobile (so the next card peeks).
- **Cards:** 4:5 image, no rounded corners, no border, no shadow, then artist (bold), title (muted, one line), meta line. Image zooms 5% on hover.
- **Grid (Explore):** auto-fill columns min 180px, 28px row gap, 14px column gap; 2 columns on mobile.
- **Spacing:** 20px side margins on mobile, 1240px max content, 72px between major sections.
- Navigation: a thin stroke chevron icon beside a muted gray label, like "‹ Today". Never text arrows (→ ←). Never underlined links.

## 6. Motion system

### Tokens

| Token | Value | Use |
|---|---|---|
| `ease-zoom` | cubic-bezier(.65, 0, .25, 1) | Camera moves into and out of details |
| `ease-out` | cubic-bezier(.2, .7, .2, 1) | Things entering the screen |
| `spring-ui` | stiffness 400, damping 30 | Chips, buttons, toggles |
| `spring-sheet` | stiffness 260, damping 28 | Bottom sheets, panels |
| `spring-pop` | stiffness 500, damping 18 | Success ring, streak flame |
| `dur-xs` | 120ms | Press feedback |
| `dur-s` | 220ms | Hover, small fades |
| `dur-m` | 420ms | Panels, captions |
| `dur-l` | 900 to 1100ms | Zoom between details |

### Signature motions

1. **Card to canvas (shared element):** tapping today's artwork card morphs it into the full-screen lesson viewer (FLIP / `layoutId`). The title slides up into the caption panel. Closing reverses it.
2. **The camera move:** between details, the painting pans and zooms like a slow camera, 1s on `ease-zoom`. The detail frame draws its border while the camera arrives (stroke-dashoffset), and the number label fades in last.
3. **Caption handoff:** the old caption fades down 8px and out, the new one rises 8px and in, staggered 60ms per line.
4. **Ken Burns idle:** on Today, the hero drifts 3% scale over 20s. It stops the moment the user touches anything.
5. **Find it feedback:** each wrong tap leaves a ripple, and the hint label swaps between "Warmer" and "Colder" with a small slide. A correct tap triggers an off-white ring with a thin red outline that springs out, light haptic (`navigator.vibrate(12)` where supported), then the camera glides to the detail.
6. **Quiz answer:** the chosen option scales to 0.98 on press. Correct gets a green fill sweep left to right. Wrong does a 2-cycle horizontal shake and dims.
7. **Lesson complete:** the progress segments merge into one line, then the streak number counts up with `spring-pop`.
8. **Timeline scrub:** cards snap with momentum, the active year crossfades in the big numeral, and the rail dot slides with a spring.
9. **Scroll-linked Lenses:** as each lens card scrolls in, the related region of the painting softly highlights in a small sticky thumbnail.

### Restraint rules

- Only one element animates at the focal point at a time.
- No animation loops longer than 2 cycles except the subtle pin pulse (and it stops after the first interaction).
- `prefers-reduced-motion`: replace zooms and morphs with 200ms crossfades and turn off Ken Burns, parallax and haptics.

## 7. Gestures

Every gesture has a visible or keyboard alternative.

| Gesture | Where | Result | Alternative |
|---|---|---|---|
| Tap card | Today, Explore, Timeline | Opens lesson (card to canvas morph) | Enter key |
| Swipe left / right | Lesson | Next / previous detail | Arrow keys, chevron buttons |
| Tap left / right third of stage | Lesson (mobile) | Previous / next detail, like Stories | Buttons |
| Press and hold | Lesson | Pauses auto-advance, hides UI for a clean look | Space key |
| Pinch | Lesson, Full painting | Free zoom up to 6x with inertia and rubber-band edges | +/- buttons |
| Double-tap | Lesson | Zoom 2.5x at that point, or reset if zoomed | "Reset" button |
| Drag (when zoomed) | Lesson | Pan with momentum | Arrow keys while zoomed |
| Long-press (300ms) | Full painting | A loupe magnifier follows the finger | None needed |
| Tap | Find it | Places a guess | Keyboard: move a crosshair, Enter to guess |
| Swipe down | Lesson, Ask sheet | Dismiss: image scales back to its card | Close button, Escape |
| Drag | Timeline | Scrub through years with snap | Chevron buttons |
| Pull up | Caption panel (mobile) | Expands into Lenses and citations | "More" button |

First-time hints: a single coach mark per gesture ("Swipe to the next detail", "Pinch to look closer"), shown once, then never again (localStorage).

## 8. Interaction states (design every one)

**Artwork image:** loading (LQIP blur + shimmer), loaded (blur dissolves in 300ms), zoomed, panning, error (soft placeholder with title and "Try again").

**Lesson stage:** intro (full painting, pins pulsing) → zooming → detail settled → paused (held) → full-painting overview (numbered pins) → completed.

**Detail pin:** idle (pulse), hover (scale 1.1), pressed (0.95), visited (filled, no pulse), active (accent ring).

**Find it:** waiting → guess placed (ripple) → warmer / colder → hint revealed (after 4 tries) → found (ring + haptic) → revealed by "Show me" (gentler, no celebration).

**Quiz option:** idle, hover, pressed, selected-correct, selected-wrong, disabled-after-answer, with the explanation and citation revealed.

**Ask the painting:** empty (3 suggested questions) → typing → thinking (3 dots + "Reading the sources") → streaming (text arrives, citation chips pop in as referenced) → answered (sources listed) → low confidence ("The sources only partly cover this") → no source ("My sources don't cover that yet") → error / offline → rate-limited.

**Citation chip:** idle, hover (preview tooltip with author, year, page), opened (bottom sheet with the passage).

**Buttons:** idle, hover, pressed, focus-visible (2px accent outline, 3px offset), loading (spinner replaces label, width locked), disabled (40% opacity), success (check morph).

**Host dashboard extras:** draft, AI draft (dashed outline + "AI draft" badge), missing citation (red underline on the sentence), reviewed, published, conflict (someone else edited).

**App-level:** first launch (onboarding, 3 steps), streak kept, streak lost (kind message, no guilt), offline (cached today's lesson still works), empty Explore filter ("No works match. Clear filters").

## 9. Components

Bottom nav, artwork card (3 sizes), hero with pins, lesson stage, detail frame, caption panel / bottom sheet, segmented progress bar, chevron nav button, chip and filter chip, lens card (fact vs interpretation badge), provenance timeline row (owner type icon, transfer icon, confidence badge), quiz option, citation chip and citation sheet, ask sheet with message bubbles, streak counter, coach mark, toast, skeletons for each card size.

## 10. Content voice

Plain, warm, specific. Two to three sentences per detail. Lead with what to look at, then why it matters. Attribute interpretations ("Held argues"). No jargon without a one-line explanation. No em dashes.

## 11. Accessibility

44px minimum targets. Contrast 4.5:1 for text over any image (put captions on a flat `--card` panel, never a gradient scrim). Full keyboard control of lessons and Find it. Alt text for every artwork and every detail region. Screen reader announces "Detail 3 of 5: A shortcut through the wheat". Respect reduced motion and reduced transparency.
