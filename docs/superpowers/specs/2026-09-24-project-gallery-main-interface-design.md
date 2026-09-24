# Project Gallery Main Interface Design — 三生作品集

**Date**: 2026-09-24

**Status**: Approved direction; desktop composition locked to the supplied screenshot

**Primary references**: User-supplied interface screenshot and motion video; Viscose Carousel interaction model

**Scope**: The main `Cases` interface only. The opening hero and case-detail page are outside this design.

## 1. Product Intent

The page is a portfolio index for a senior e-commerce brand designer who can also lead complete visual projects. Its first job is to let a brand-side design lead or creative director judge project quality quickly; leadership and project ownership are communicated through concise metadata rather than long introductory copy.

The interface should feel like an authored project archive rather than a conventional website gallery. The work remains the visual focus, while the restrained editorial typography and liquid card transitions provide a distinctive interaction signature.

## 2. Locked Direction

- Show exactly **6 selected projects**.
- Use a pure black background with white and neutral-gray typography. No accent color.
- Match the supplied screenshot's card size, card ratio, text anchors, whitespace, and overall hierarchy.
- The screenshot supersedes the earlier provisional 16:9 direction: the active project card is **3:2**.
- Use the Viscose-derived liquid/stretching connection behavior shown in the supplied video.
- Replace all reference imagery, project names, personal identity, and fonts with portfolio-owned content and commercially safe fonts.
- Do not reproduce the video player's `Play`, progress line, time, volume, settings, or fullscreen controls; those are playback chrome, not part of the referenced website.

## 3. Desktop Composition

The calibration frame is the supplied **3440 × 1440** screenshot (`43:18`). Measurements below are expressed as percentages of the viewport so the composition preserves the same relationships on desktop screens.

### 3.1 Content Anchors

| Element | Horizontal anchor | Vertical anchor | Notes |
|---|---:|---:|---|
| Identity mark | 18.4vw | 5.1vh | Small, bold sans-serif mark |
| Location | 29.1vw | 5.1vh | `BASED IN CHINA` |
| Local time | 40vw | 5.1vh | Live CST display with leading dot |
| Primary nav | 55.7vw | 5.1vh | `CASES / ABOUT / CONTACT` |
| Language | 71.8vw | 5.1vh | `CN / EN` |
| Contact | 79.2vw | 5.1vh | Underlined `LET'S TALK →` |
| `Cases` title | 18.4vw | 10.4vh | Large, high-contrast serif |
| Active card center | 50vw | 50.8vh | Visually centered in the interaction field |
| Metadata row | 18.4vw to 81.7vw | 51.2vh | Runs behind/across the card field |
| Project list | 18.4vw | 78.6vh | Active item white, inactive items muted |
| Total count | 81.5vw right edge | 89–96vh | Large serif `06` |

The usable editorial field runs from approximately **18.4vw to 81.7vw**. The large outer margins are intentional and must not be filled with decorative copy.

### 3.2 Active Project Card

- Width: approximately **18vw**.
- Aspect ratio: **3:2**.
- Center: `50vw / 50.8vh`.
- Corner radius: subtle; visually close to the reference, not a soft app-card radius.
- Image treatment: a purpose-made 3:2 cover for each project. Long e-commerce pages and detail images appear only inside the case page.
- The active card is the sharpest and highest-contrast object. Neighbor cards may be dimmer, cropped by the viewport, and affected by depth/blur.

### 3.3 Project Metadata

The metadata row follows the screenshot's four distant anchors:

1. Project index: `01`–`06`.
2. Project or client name.
3. Discipline/type, such as `Brand Design`, `E-commerce Campaign`, or `Visual System`.
4. Year.

The user's role is communicated inside case content and may replace the discipline field only when it strengthens the hiring signal. The row stays to one line on desktop.

### 3.4 Lower Information Layer

- Lower-left: all six project names in a compact vertical list.
- Active project: white and fully opaque.
- Inactive projects: approximately 22–30% white.
- Lower-right: large serif total `06`.
- No additional paragraph, biography, awards list, social links, or progress bar in this visual field.

## 4. Typography

- Display serif: a commercially safe high-contrast serif with proportions close to the reference. Start with `Georgia`/`Times New Roman` as the no-license baseline; evaluate a project-owned font only if supplied later.
- Interface sans: `Arial`, `Helvetica`, or another project-owned neutral grotesk.
- `Cases` and `06` use the serif family.
- Navigation, metadata, location, time, language, contact, and the project list use the sans family.
- Navigation and metadata remain deliberately small. The page must not enlarge these into conventional portfolio headings.
- Chinese project names use a neutral CJK sans fallback and match the sans line's optical weight.

## 5. Motion and Interaction

### 5.1 Core Model

The six project covers exist in one continuous WebGL scene. The active card rests at the center while neighboring cards occupy the upper and lower continuation of a vertical orbit/chain. Cards are joined by a viscous stretching shape based on the referenced Viscose Carousel behavior.

### 5.2 Input

- Mouse wheel, trackpad, pointer drag, and touch swipe move through the same project sequence.
- The sequence wraps continuously from project 06 back to 01.
- When input stops, the closest project snaps precisely into the active center position.
- Navigation is rate-limited so one ordinary wheel gesture does not skip multiple projects unintentionally.
- Keyboard: Up/Down and Left/Right select the previous/next project; Enter opens the active case.

### 5.3 Visual Response

- The liquid connector stretches during travel, narrows at peak distance, and settles without elastic overshoot.
- Active metadata and the lower-left list crossfade in sync with the card snap.
- The active card may show a small circular arrow affordance on hover; the cover remains readable underneath.
- Clicking/tapping the active card opens that project's case page.
- Clicking an inactive name in the lower-left list animates directly to that project, then snaps.

### 5.4 Motion Timing

- Direct manipulation follows pointer/touch movement with no perceptible input delay.
- Snap settle target: approximately 650–900ms depending on release velocity.
- Metadata crossfade: approximately 220–320ms, centered around the active-card handoff.
- Avoid bouncy easing. The feel is viscous, controlled, and slightly heavy.

## 6. Responsive Behavior

### Desktop, 1440px and wider

- Preserve the screenshot's exact proportional anchors.
- Keep the card at roughly 18vw with a reasonable maximum so it does not become oversized on ultra-wide displays.
- Maintain the large empty black field.

### Laptop, 1024–1439px

- Preserve the same composition and order.
- Reduce outer anchors gradually to keep navigation and metadata readable.
- The card remains 3:2 and centered; it may grow to approximately 24–28vw.

### Mobile, below 768px

- Preserve the visual hierarchy, not the literal ultra-wide coordinates.
- Top row becomes identity + menu; location/time/language move into the menu.
- `Cases` stays at upper-left.
- Active card grows to approximately 68–76vw while remaining 3:2.
- Metadata becomes two rows beneath the active card.
- Project list remains available through the menu or a compact expandable index.
- Touch swipe is primary; reduced-motion mode uses a discrete crossfade instead of the liquid deformation.

## 7. Content Model

Each of the six projects requires:

```ts
type PortfolioProject = {
  id: string
  index: string       // "01" through "06"
  name: string
  type: string
  role: string
  year: string
  cover: string       // purpose-made 3:2 image
  coverAlt: string
  slug: string
}
```

Real project names and images can be inserted later without changing the layout or scene architecture.

## 8. Technical and Licensing Constraints

- Integrate the effect into the existing React/Vite application and reuse the project's existing Three.js, React Three Fiber, and GSAP stack where appropriate.
- Reimplement the visual composition around six portfolio-owned covers; do not ship sample images from either carousel repository.
- Preserve the MIT attribution required by any reused Viscose Carousel code.
- Do not use PP Neue Montreal from the reference project unless the user supplies an appropriate commercial license.
- Keep DOM text outside the shader wherever possible so navigation, metadata, and project names remain accessible and selectable.
- The WebGL canvas must not intercept clicks intended for DOM navigation.

## 9. Performance and Accessibility

- Preload the first two covers; lazy-load the remaining four after the interface becomes interactive.
- Use appropriately sized WebP/AVIF covers with a JPEG/PNG fallback only when needed.
- Clamp device pixel ratio for the shader scene on high-density displays.
- Pause rendering when the tab is hidden and avoid continuous full-rate rendering after the scene settles.
- Provide a static DOM fallback when WebGL initialization fails.
- Respect `prefers-reduced-motion`: remove liquid stretching and use short opacity/transform transitions.
- All interactive elements require visible focus states and descriptive labels.
- Maintain readable contrast for all white/gray text against black.

## 10. Acceptance Criteria

- Exactly six projects are represented throughout the interface.
- At the 3440 × 1440 calibration viewport, card size, 3:2 ratio, title, navigation, metadata, list, and total count visually match the supplied screenshot.
- The center card occupies approximately 18% of the viewport width and sits at the same visual center as the reference.
- Top navigation and metadata use the reference's wide, independent anchor points rather than a compact centered header.
- The lower-left list shows six names and the lower-right total reads `06`.
- Scrolling, dragging, touch swiping, keyboard navigation, snapping, and direct project selection all stay synchronized.
- No sample repository images or unlicensed fonts ship with the site.
- The page remains usable in reduced-motion mode and when WebGL is unavailable.

## 11. Explicit Non-Goals

- Redesigning or finalizing the opening hero.
- Designing full case-detail pages.
- Copying the reference site's personal identity or project content.
- Reproducing the screenshot's video-player controls.
- Adding extra decorative UI, accent colors, large explanatory copy, or conventional card-grid controls.
