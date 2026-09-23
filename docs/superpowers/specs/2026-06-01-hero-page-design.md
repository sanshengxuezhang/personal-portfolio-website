# Hero Page Design Spec — 三生作品集

**Date**: 2026-06-01  
**Source**: Figma file `7YhFx2bf6RGTm7q4UkV34L`, node `61-1637`  
**Tech Stack**: React 18 + Vite + CSS Modules

## Design Overview

Full-screen hero page (1920×1080px) for a visual designer's portfolio. Dark theme with a looping background video, oversized Monoton-font title, and tag-based navigation.

---

## Design Tokens (extracted from Figma)

### Colors
| Token | Value | Usage |
|-------|-------|-------|
| `--color-white` | `#FFFFFF` (rgb 1,1,1) | All text, frame background |
| `--color-black` | `#000000` (rgb 0,0,0) | Tag button backgrounds |
| `--color-accent` | `rgb(255, 119, 0)` | "联系我" tag text only |

### Typography
| Token | Font | Size | Weight | Line Height |
|-------|------|------|--------|-------------|
| `--font-main-title` | Monoton | 150px | 400 | 233.5px (100%) |
| `--font-role` | Arial | 32px | 400 | 36.8px (100%) |
| `--font-tag` | Arial | 24px | 400 | 27.6px (100%) |
| `--font-footer` | Arial | 24px | 400 | 27.6px (100%) |

### Spacing & Sizing (from Figma absoluteBoundingBox, relative to frame y=1118)
| Element | X | Y (rel) | Width | Height |
|---------|---|---------|-------|--------|
| Frame | 0 | 0 | 1920 | 1080 |
| VISUAL DESIGNER | 111 | 64 | 289 | 37 |
| Tag: 品牌设计 | 1121 | 57 | 150 | 45 |
| Tag: 电商设计 | 1271 | 57 | 150 | 45 |
| Tag: 三维渲染 | 1421 | 57 | 150 | 45 |
| Tag: AI设计 | 1571 | 57 | 120 | 45 |
| Tag: 联系我 | 1691 | 57 | 120 | 45 |
| PORTFOLIO | 461 | 423 | 997 | 233 |
| 个人作品集 | 111 | 952 | 120 | 28 |
| 2015-2026 | 1672 | 952 | 115 | 28 |

### Tag Button Internal Layout
- Layout mode: HORIZONTAL, CENTER align both axes
- Padding: 27px L/R, 9px T, 8px B
- Item spacing: 10px
- Background: #000000
- Border radius: not explicitly set — inferred as rounded (capsule style)

### Interactions (from Figma)
- All tags: ON_HOVER → CHANGE_TO variant, 300ms EASE_OUT transition

---

## Component Architecture

### 1. `HeroPage` — Root Layout
- Full-viewport container (`100vw × 100vh`)
- CSS Grid overlay: all children share the same grid area for absolute-position-like stacking
- Clips content (`overflow: hidden`)

### 2. `BackgroundVideo` — Video Background
- `<video>` element: `autoplay`, `loop`, `muted`, `playsInline`
- `object-fit: cover` matching Figma's FILL scale mode
- Dark overlay (`::after` pseudo-element with `background: rgba(0,0,0,0.3)`) for text readability
- Preserves aspect ratio (1920:1080 = 16:9)

### 3. `TagButton` — Navigation Tag
- Props: `label`, `href`, `accent?` (boolean for orange variant)
- Black background, white text (or orange for accent)
- Horizontal flexbox with precise padding: 27px H / 9px T / 8px B
- Font: Arial 24px Regular
- Hover: background lightens or text color shifts, 300ms ease-out
- Min-width based on Figma: 150px (120px for shorter labels)

### 4. `MainTitle` — "PORTFOLIO"
- Font: Monoton (loaded from Google Fonts)
- Size: 150px (clamped responsively)
- Color: white
- Text align: center
- Letter spacing: 0

### 5. `FooterInfo` — Bottom text pair
- Left: "个人作品集" (Arial 24px)
- Right: "2015-2026" (Arial 24px)
- Flexbox row, space-between

---

## Responsive Strategy

### Breakpoints
- **Desktop (≥1440px)**: Near 1:1 with Figma design. Title at 150px.
- **Tablet (768px–1439px)**: Title scales to ~10vw, tags wrap or shrink padding to 16px.
- **Mobile (<768px)**: Title at ~48px. Tags stack vertically or become a hamburger menu. Footer stacks vertically.

### Scaling Formula
All positions and sizes use CSS `clamp()` or viewport units to scale proportionally:
- `--scale`: `calc(100vw / 1920)` — all px values multiplied by this ratio
- Title: `clamp(48px, 7.8vw, 150px)`
- Tags: `clamp(14px, 1.25vw, 24px)` for font, padding scales proportionally

---

## File Structure
```
src/
├── App.jsx
├── App.css
├── index.css              # Global resets, font imports, design tokens
├── components/
│   ├── HeroPage/
│   │   ├── HeroPage.jsx
│   │   └── HeroPage.module.css
│   ├── BackgroundVideo/
│   │   ├── BackgroundVideo.jsx
│   │   └── BackgroundVideo.module.css
│   ├── TagButton/
│   │   ├── TagButton.jsx
│   │   └── TagButton.module.css
│   ├── MainTitle/
│   │   ├── MainTitle.jsx
│   │   └── MainTitle.module.css
│   └── FooterInfo/
│       ├── FooterInfo.jsx
│       └── FooterInfo.module.css
└── assets/                # Symlink/copy video to public/
public/
└── 首页背景视频.mp4
```

## Verification Checklist
- [ ] Every Figma element present and correctly positioned
- [ ] Monoton font loads and renders
- [ ] Tag hover transitions match Figma's 300ms EASE_OUT
- [ ] Background video autoplays, loops, muted
- [ ] Responsive: desktop renders at 1920×1080 proportion
- [ ] Responsive: tablet breakpoint adjusts cleanly
- [ ] Responsive: mobile layout is usable
- [ ] No horizontal scrollbar at any breakpoint
- [ ] Text contrast readable against video background
