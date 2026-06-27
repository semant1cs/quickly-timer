# Design System
# Focus OS — Visual Language & Layout Specification

**Version:** 1.1  
**Date:** 2026-05-30  
**References:** Notion Calendar · Linear · Raycast · Arc

> **Implementation status:** All design tokens are live in `src/app/styles/tokens.css`. Tailwind config references all CSS variables. Font loading uses Google Fonts CDN in dev (`index.html`). **Before production build:** replace with locally bundled Inter + JetBrains Mono to ensure offline functionality — see [Fontsource](https://fontsource.org/fonts/inter) (`npm install @fontsource/inter @fontsource/jetbrains-mono`).

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color Palette](#2-color-palette)
3. [Typography Scale](#3-typography-scale)
4. [Spacing System](#4-spacing-system)
5. [Elevation & Surfaces](#5-elevation--surfaces)
6. [Border & Radius](#6-border--radius)
7. [Iconography](#7-iconography)
8. [Animations & Motion](#8-animations--motion)
9. [Sidebar Layout](#9-sidebar-layout)
10. [Dashboard Layout (Home)](#10-dashboard-layout-home)
11. [Analytics Layout](#11-analytics-layout)
12. [Component Specifications](#12-component-specifications)
13. [Design Tokens Reference](#13-design-tokens-reference)

---

## 1. Design Philosophy

### Core Principles

**1. Calm Intelligence**
The interface never competes with the user's attention. Data is surfaced with purpose — not to impress, but to inform. Every element earns its presence. Borrowed from *Notion Calendar*: generous whitespace, restrained color, nothing decorative that isn't functional.

**2. Precision Density**
Information is packed efficiently without feeling crowded. Numbers are legible at a glance. Critical metrics (timer, score) dominate their zone. Supporting data recedes. Borrowed from *Linear*: tight grid, monospaced numbers, high signal-to-noise ratio.

**3. Instant Clarity**
The system communicates state immediately — is the timer running? What category is today's score? — through color, shape, and motion that operate below conscious awareness. Borrowed from *Raycast*: instant visual feedback, no ambiguous states.

**4. Warm Structure**
Navigation feels like an environment, not a menu. The sidebar anchors the user spatially. Borrowed from *Arc*: the sidebar as a home, not just a link list.

### What This App Is NOT
- Not a dashboard with many charts competing for attention
- Not a colorful productivity app with badges and rewards
- Not a dark-for-aesthetic-sake app — darkness serves focus, not style
- Not animated for delight — every motion serves orientation

---

## 2. Color Palette

### 2.1 Base Mode: Dark

Focus OS ships dark-first. The palette is derived from a deep navy-charcoal base, keeping pure black (#000) and pure white (#FFF) out of the system to avoid harshness.

---

### 2.2 Neutral Scale

The foundation of the entire UI. Surfaces, text, borders, and icons are all drawn from this scale.

```
Neutral 50    #F9F9FB    — (reserved, light mode only)
Neutral 100   #F2F2F5
Neutral 200   #E2E2E9
Neutral 300   #C8C8D4
Neutral 400   #9898AC
Neutral 500   #6B6B80
Neutral 600   #4A4A5A
Neutral 700   #2E2E3A    — sidebar border, dividers
Neutral 800   #1E1E28    — card / surface background
Neutral 900   #14141C    — main app background
Neutral 950   #0D0D14    — deepest background (titlebar, tray)
```

---

### 2.3 Score Category Colors

The most domain-specific part of the palette. Used consistently on every element that communicates a Focus Score category: score number, badge, chart line, chart fill, category label.

```
Very Distracted   Hue: Red
  Surface         #2A1418    — background of score card in this state
  Muted           #6B2530    — chart area fill
  Default         #E5404F    — score number, badge border
  Bright          #FF6B77    — icon, accent

Low Focus         Hue: Amber
  Surface         #261B10
  Muted           #7A4210
  Default         #E8821A
  Bright          #FFB057

Good              Hue: Yellow
  Surface         #221F0A
  Muted           #6B5C10
  Default         #D4A820
  Bright          #F5CC40

Highly Focused    Hue: Sage Green
  Surface         #0F1E14
  Muted           #2A6040
  Default         #4DA86A
  Bright          #76D494

Deep Work         Hue: Forest Green
  Surface         #0B1C13
  Muted           #1A5235
  Default         #2D8C57
  Bright          #4DBF83
```

**Usage rule:** Within a single screen, never use more than one score color category simultaneously. The category color belongs to the current score. Historical charts may use muted variants for past data.

---

### 2.4 Accent — Indigo

Used for interactive elements: focused inputs, links, the active nav item indicator, the running timer ring. Not used decoratively.

```
Accent 300    #9BA8FF    — focus ring, hover text
Accent 400    #7C8EFF    — active state, link hover
Accent 500    #5B6EFA    — primary interactive default
Accent 600    #3D52E8    — pressed state
Accent 700    #2A3ABF    — (rare: deep shadow on accent)
Accent surface  #14163A  — accent-tinted background (e.g., active nav item)
```

---

### 2.5 Semantic Colors

```
Success   #2D8C57  (= Deep Work default — intentional reuse)
Warning   #E8821A  (= Low Focus default — intentional reuse)
Error     #E5404F  (= Very Distracted default — intentional reuse)
Info      #5B6EFA  (= Accent 500)
```

---

### 2.6 Text Colors

```
text-primary      #F2F2F5   — headings, score numbers, primary labels
text-secondary    #9898AC   — supporting text, metadata, timestamps
text-tertiary     #6B6B80   — placeholder, disabled, captions
text-disabled     #4A4A5A   — explicitly disabled controls
text-inverse      #14141C   — text on light surfaces (rare, e.g. tooltip)
text-accent       #7C8EFF   — links, active nav labels
```

---

### 2.7 Score Category Color Map — Quick Reference

| Category | Score | Background | Label color | Number color | Chart line |
|----------|-------|-----------|-------------|--------------|------------|
| Very Distracted | 0–30 | `#2A1418` | `#FF6B77` | `#E5404F` | `#6B2530` |
| Low Focus | 31–50 | `#261B10` | `#FFB057` | `#E8821A` | `#7A4210` |
| Good | 51–70 | `#221F0A` | `#F5CC40` | `#D4A820` | `#6B5C10` |
| Highly Focused | 71–85 | `#0F1E14` | `#76D494` | `#4DA86A` | `#2A6040` |
| Deep Work | 86–100 | `#0B1C13` | `#4DBF83` | `#2D8C57` | `#1A5235` |

---

## 3. Typography Scale

### 3.1 Font Families

```
--font-sans:  "Inter", -apple-system, BlinkMacSystemFont, sans-serif
--font-mono:  "JetBrains Mono", "SF Mono", "Fira Code", monospace
```

**Inter** — all prose, labels, headings, navigation.  
**JetBrains Mono** — timer countdown, score numbers, percentage values, durations, timestamps. Monospaced numerals prevent layout shift as digits change.

Both fonts are bundled with the app; no network fetch required.

---

### 3.2 Type Scale

All values in `px` at `1x`. Line heights are unitless multipliers.

| Token | Size | Line Height | Weight | Font | Usage |
|-------|------|------------|--------|------|-------|
| `text-2xs` | 10px | 1.4 | 400 | Inter | Micro labels, chart axis ticks |
| `text-xs` | 11px | 1.4 | 400 | Inter | Captions, timestamps, metadata |
| `text-sm` | 12px | 1.5 | 400 | Inter | Secondary labels, nav items (collapsed) |
| `text-base` | 13px | 1.5 | 400 | Inter | Body text, form labels, card content |
| `text-md` | 14px | 1.5 | 500 | Inter | Primary labels, section headings |
| `text-lg` | 16px | 1.4 | 500 | Inter | Card titles, widget headings |
| `text-xl` | 18px | 1.3 | 600 | Inter | Page section titles |
| `text-2xl` | 20px | 1.3 | 600 | Inter | Page titles |
| `text-3xl` | 24px | 1.2 | 700 | Inter | — |
| `num-sm` | 18px | 1 | 500 | JetBrains Mono | Small metrics (streak, cycle count) |
| `num-md` | 28px | 1 | 600 | JetBrains Mono | Weekly/monthly averages, forecast values |
| `num-lg` | 40px | 1 | 700 | JetBrains Mono | Focus Score (today) |
| `num-xl` | 56px | 1 | 700 | JetBrains Mono | Timer countdown (main display) |
| `num-hero` | 80px | 1 | 800 | JetBrains Mono | — (reserved for celebrations) |

---

### 3.3 Typographic Rules

- Letter spacing: `0` for body, `-0.02em` for all `num-*` tokens (tighter at large sizes)
- All score numbers use `font-variant-numeric: tabular-nums` (prevents jitter during countdown)
- Maximum line length (prose blocks): `60ch`
- Insight strings: `text-base`, `text-secondary`, max 2 lines per insight
- Section headers: `text-md`, `text-tertiary`, `uppercase`, `letter-spacing: 0.08em` — used sparingly, only for major sections

---

## 4. Spacing System

### 4.1 Base Unit

`1 spacing unit = 4px`

All spacing values (margin, padding, gap, inset) are multiples of 4px. No arbitrary values.

### 4.2 Scale

| Token | Value | Typical use |
|-------|-------|-------------|
| `space-0` | 0px | Reset |
| `space-0.5` | 2px | Icon-to-label gap, hairline offsets |
| `space-1` | 4px | Tight internal padding (badges, chips) |
| `space-1.5` | 6px | Icon button padding |
| `space-2` | 8px | Default internal padding, between inline elements |
| `space-3` | 12px | Card internal padding (compact) |
| `space-4` | 16px | Default card padding, form element height, nav item padding |
| `space-5` | 20px | Between card sections |
| `space-6` | 24px | Between cards in a grid |
| `space-8` | 32px | Section gap, large card padding |
| `space-10` | 40px | Page section vertical gap |
| `space-12` | 48px | Between major layout regions |
| `space-16` | 64px | Page vertical padding |
| `space-20` | 80px | Timer to score gap (dashboard) |

### 4.3 Component Spacing Guidelines

```
Nav item height:           36px  (space-4 top/bottom, space-4 left/right)
Card padding:              16px  (space-4)
Card padding (large):      24px  (space-6)
Between cards (grid gap):  16px  (space-4) or 24px (space-6)
Page content horizontal:   32px  (space-8) from sidebar edge
Section title margin-top:  32px
Section title margin-bot:  16px
Input height:              32px
Button height (default):   32px
Button height (large):     40px
```

---

## 5. Elevation & Surfaces

Three surface levels. No box-shadow for elevation — use background color layering only (Linear pattern).

```
Surface 0 — App background
  Background: #14141C  (Neutral 900)
  Usage: page background, beneath everything

Surface 1 — Sidebar, panels
  Background: #1E1E28  (Neutral 800)
  Border: 1px solid #2E2E3A (Neutral 700)
  Usage: sidebar, floating panels, modals

Surface 2 — Cards, widgets
  Background: #22222E  (between 800 and 700)
  Border: 1px solid #2E2E3A (Neutral 700)
  Usage: dashboard cards, analytics panels

Surface 3 — Hover states, selected rows
  Background: #2A2A38
  No border required
  Usage: hovered nav items, table row hover, input focus bg
```

**No blur / frosted glass on primary surfaces.** Frosted glass is reserved for:
- Tooltip backgrounds (subtle `backdrop-filter: blur(8px)`, surface 1 + 80% opacity)
- Overlay modals on top of the main content area

---

## 6. Border & Radius

### 6.1 Border Colors

```
border-subtle     #2E2E3A   — card edges, dividers, input borders
border-default    #3D3D50   — stronger separation when needed
border-focus      #5B6EFA   — focused input ring (2px, offset 0)
border-score      (category default color at 60% opacity) — score card border
```

### 6.2 Border Radius

```
radius-xs     4px   — badges, chips, small buttons
radius-sm     6px   — inputs, default buttons
radius-md     8px   — cards, panels, widget surfaces
radius-lg     12px  — large cards, modals, sidebar top-level items
radius-xl     16px  — (reserved for decorative elements)
radius-full   9999px — pill badges, circular icons
```

**Rule:** The timer ring and score ring are circular (`radius-full`). All card content uses `radius-md` (8px). The sidebar uses `radius-lg` on hover items.

---

## 7. Iconography

**Library:** Lucide Icons (MIT, consistent stroke weight, tree-shakeable)

**Sizes:**
```
icon-xs     12px  — inline in tight labels
icon-sm     14px  — nav items (collapsed state), badges
icon-md     16px  — default (nav items, buttons, form)
icon-lg     20px  — section headers, feature callouts
icon-xl     24px  — large action buttons
```

**Stroke weight:** Always `1.5px` (Lucide default). Never fill icons with the same visual weight as stroke icons.

**Color:** Icons inherit `text-secondary` by default. Active/hover states shift to `text-primary`. Score category icons use the category's `Bright` color.

**Icon + Label spacing:** always `space-2` (8px) gap.

---

## 8. Animations & Motion

### 8.1 Easing Curves

```css
--ease-default:     cubic-bezier(0.16, 1, 0.3, 1)    /* snappy ease-out, most transitions */
--ease-in:          cubic-bezier(0.4, 0, 1, 1)        /* elements leaving the screen */
--ease-out:         cubic-bezier(0, 0, 0.2, 1)        /* elements entering the screen */
--ease-spring:      cubic-bezier(0.34, 1.56, 0.64, 1) /* score number reveal, celebration */
--ease-linear:      linear                             /* progress rings, timer ring */
```

### 8.2 Duration Tokens

```
duration-instant    0ms      — immediate feedback (no animation)
duration-fast       80ms     — button press, checkbox toggle
duration-default    150ms    — most UI transitions (nav items, card hover)
duration-medium     250ms    — panel slide-in, dropdown open
duration-slow       400ms    — page transitions, score card reveal
duration-very-slow  600ms    — timer ring arc draw (on session start)
```

### 8.3 Specific Animations

#### Timer Ring
- SVG circle with `stroke-dashoffset` animated via CSS transition
- Easing: `--ease-linear`
- Updates: every second (matches timer tick)
- Ring color: Accent 500 (`#5B6EFA`) when running, Neutral 600 when idle, score category `Default` color during break
- On cycle complete: ring pulses once (scale 1 → 1.04 → 1, 300ms, `--ease-spring`)

#### Focus Score Number
- On update: number transitions using a custom count-up animation over `400ms`
- Not a raw CSS animation — implemented in JS with `requestAnimationFrame`
- Easing: `--ease-default`
- Score card background color transitions: `background-color 400ms --ease-out`
- Category badge: fade-in + slight upward translate (`translateY(4px) → translateY(0)`, `200ms --ease-out`)

#### Day-over-Day Delta Indicator
- Appears with `opacity: 0 → 1` + `translateY(6px) → translateY(0)` on load
- Duration: `300ms`, delay: `150ms` after score appears
- Color transition (positive green → negative red): `200ms --ease-fast`

#### Navigation (Sidebar)
- Active item indicator (left accent bar): slides in from top with `scaleY(0) → scaleY(1)`, `150ms --ease-default`
- Page transition: content area fades `opacity: 0 → 1` in `200ms` after route change
- Sidebar hover item: background `transparent → Surface 3`, `80ms --ease-default`

#### Card Hover
- `transform: translateY(0) → translateY(-1px)`, shadow: none → `0 4px 16px rgba(0,0,0,0.3)`
- Duration: `150ms --ease-default`
- Only on cards with a clear CTA; analytics panels do not lift on hover

#### Forecast Values
- On first render: each value counts up from 0 to its value, `600ms --ease-out`, staggered by 80ms per value
- On data change: number animates from old value to new value

#### Session Complete Celebration
- Timer ring: pulse animation (described above)
- Score card: if score increased, subtle background shimmer (one-time, `600ms`)
- No confetti, no sounds by default

### 8.4 Reduced Motion

All animations respect `prefers-reduced-motion: reduce`. When set:
- All duration tokens collapse to `0ms` or `instant`
- Count-up animations are replaced by immediate value display
- Ring transitions are instant

---

## 9. Sidebar Layout

### 9.1 Structure

The sidebar is the navigational spine of Focus OS. It is always visible, never collapsible in v1, fixed at a set width.

```
┌──────────────────────────┐
│  SIDEBAR  (240px fixed)  │
│                          │
│  ┌────────────────────┐  │
│  │  App Header        │  │  — 52px height
│  │  "Focus OS"  logo  │  │
│  └────────────────────┘  │
│                          │
│  ─────────────────────   │  — 1px divider, border-subtle
│                          │
│  Nav section label       │  — "WORKSPACE", text-2xs, tertiary, uppercase
│                          │
│  ┌────────────────────┐  │
│  │ ● Dashboard        │  │  — active nav item (accent surface bg)
│  └────────────────────┘  │
│  ┌────────────────────┐  │
│  │   Analytics        │  │  — inactive nav item
│  └────────────────────┘  │
│  ┌────────────────────┐  │
│  │   Settings         │  │
│  └────────────────────┘  │
│                          │
│  ─────────────────────   │
│                          │
│  ┌────────────────────┐  │
│  │  Focus Score       │  │  — Mini score widget (always visible)
│  │  Today: 84 / 100   │  │    score num-sm, category badge
│  │  Deep Work ↑7%     │  │
│  └────────────────────┘  │
│                          │
│  ─────────────────────   │
│                          │
│  ┌────────────────────┐  │
│  │  Current insight   │  │  — Single insight string, 2-line max
│  │  (italicized,      │  │    text-xs, text-tertiary
│  │   text-tertiary)   │  │
│  └────────────────────┘  │
│                          │
│  [bottom of sidebar]     │
│  App version  v1.0.0     │  — text-2xs, text-tertiary
└──────────────────────────┘
```

### 9.2 Measurements

| Element | Value |
|---------|-------|
| Sidebar width | 240px |
| Sidebar background | Surface 1 (`#1E1E28`) |
| Right border | `1px solid #2E2E3A` |
| App header height | 52px (aligns with OS titlebar drag region) |
| App header padding | 16px horizontal |
| Nav item height | 36px |
| Nav item padding | `8px 12px` |
| Nav item border-radius | 8px (`radius-md`) |
| Nav item gap (between items) | 2px |
| Nav section label margin-top | 24px |
| Nav section label margin-bottom | 8px |
| Active indicator | Left edge 2px bar, full height, Accent 500 |
| Mini score widget padding | 12px 16px |
| Mini score widget border-radius | 8px |
| Mini score widget background | Surface 2 |

### 9.3 Nav Item States

```
Idle:       background transparent, icon + label text-secondary
Hover:      background Surface 3 (#2A2A38), icon + label text-primary, 80ms
Active:     background Accent surface (#14163A), label text-accent,
            icon Accent 400, left border 2px Accent 500
Disabled:   text-disabled, no hover effect
```

### 9.4 Mini Score Widget (Sidebar)

Always visible regardless of which page is active. Shows:
- Label: "Focus Score" — text-xs, text-tertiary
- Score: "84 / 100" — `num-sm`, colored by category Default color
- Category: "Deep Work" — text-xs, category Bright color
- Delta: "↑ 7%" — text-xs, green if positive, red if negative

Background: category Surface color. Border: 1px category Muted color.

---

## 10. Dashboard Layout (Home)

### 10.1 Grid Structure

The home screen is a **2-column layout** with the timer taking visual primacy.

```
┌─────────────────────────────────────────────────────────┐
│ SIDEBAR (240px) │         MAIN CONTENT AREA             │
│                 │                                       │
│                 │  ┌─────────────────────────────────┐  │
│                 │  │         TIMER ZONE              │  │
│                 │  │                                 │  │
│                 │  │        [Timer Ring]             │  │
│                 │  │          56:24                  │  │  ← num-xl
│                 │  │      Work · Cycle 3/8           │  │
│                 │  │                                 │  │
│                 │  │  [  Pause  ]  [  Stop  ]        │  │
│                 │  └─────────────────────────────────┘  │
│                 │                                       │
│                 │  ┌──────────────┐ ┌───────────────┐   │
│                 │  │ FOCUS SCORE  │ │  CYCLE STATUS │   │
│                 │  │ TODAY        │ │               │   │
│                 │  │              │ │  3 / 8        │   │  ← num-md
│                 │  │   84 / 100   │ │  cycles done  │   │
│                 │  │   Deep Work  │ │               │   │
│                 │  │   ↑ 7%       │ │  3h 12m       │   │
│                 │  │              │ │  focus today  │   │
│                 │  └──────────────┘ └───────────────┘   │
│                 │                                       │
│                 │  ┌─────────────────────────────────┐  │
│                 │  │         SMART INSIGHTS          │  │
│                 │  │                                 │  │
│                 │  │  "Your Focus Score rose 12%     │  │
│                 │  │   vs. last week."               │  │
│                 │  │                                 │  │
│                 │  │  "On track for 32.5h this       │  │
│                 │  │   week — best since March."     │  │
│                 │  └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 10.2 Timer Zone

The timer zone occupies the full width of the content area and at minimum 40% of the screen height.

```
Content area top padding:    48px
Timer ring diameter:         180px
Ring stroke width:           6px
Ring background stroke:      Neutral 700 (#2E2E3A)
Ring foreground stroke:      Accent 500 (idle) / category Default (active)
Timer number (countdown):    num-xl (80px) — JetBrains Mono
Timer label below number:    "Work · Cycle 3 / 8" — text-sm, text-secondary
Gap (ring to controls):      32px
Controls layout:             centered, gap 12px between buttons
```

**Timer states:**
- **Idle:** Ring at 0% fill, number shows `00:00` or work duration, single "Start" button
- **Running:** Ring fills clockwise, number counts down, "Pause" + "Stop" buttons
- **Paused:** Ring holds position, number is static, ring stroke becomes `text-tertiary`, "Resume" + "Stop" buttons
- **Break:** Ring uses category color of current session score, label shows "Short Break" or "Long Break"

### 10.3 Info Cards Row

Two equal-width cards below the timer zone. Horizontal gap: `space-6` (24px).

**Focus Score Card:**
```
Card background: category Surface color
Border: 1px category Muted color
Border-radius: radius-md (8px)
Padding: 20px 24px

Content:
  Label:    "Focus Score Today"  — text-xs, text-tertiary, uppercase, letter-spacing 0.08em
  Score:    "84 / 100"  — num-lg (40px), category Default color
  Category: "Deep Work"  — text-sm, category Bright color, badge style
  Delta:    "↑ 7%"  — text-sm, category color if positive; Error color if negative
```

**Cycle Status Card:**
```
Card background: Surface 2 (#22222E)
Border: 1px border-subtle
Border-radius: radius-md
Padding: 20px 24px

Content row 1:
  Label:   "Cycles Today"  — text-xs, tertiary
  Value:   "3 / 8"  — num-md (28px), text-primary

Content row 2 (divider between):
  Label:   "Focus Time"  — text-xs, tertiary
  Value:   "3h 12m"  — num-sm (18px), text-primary
```

### 10.4 Smart Insights Card

Full-width card below the two info cards.

```
Background: Surface 2
Border: 1px border-subtle
Border-radius: radius-md
Padding: 16px 20px

No card title. Insights render as a vertical list:
  Each insight:
    - text-base, text-secondary
    - left border: 2px, accent or category muted color
    - padding-left: 12px
    - between insights: 12px gap

When empty (no data): card is not rendered (not an empty placeholder)
```

### 10.5 Content Area Measurements

| Element | Value |
|---------|-------|
| Content area left padding | 40px |
| Content area right padding | 40px |
| Content area top padding | 48px |
| Content area bottom padding | 48px |
| Max content width | 780px (centered if viewport wider than sidebar + 780) |
| Timer zone height | min 360px |
| Info cards row height | auto (min 120px) |
| Gap: timer zone → info cards | 40px |
| Gap: info cards → insights | 24px |

---

## 11. Analytics Layout

### 11.1 Grid Structure

The analytics page uses a **card-based 2-column grid** with full-width rows for charts.

```
┌─────────────────────────────────────────────────────────┐
│ SIDEBAR (240px) │         ANALYTICS CONTENT             │
│                 │                                       │
│                 │  ── Performance Forecast ─────────   │  ← section label
│                 │                                       │
│                 │  ┌──────────────┐ ┌───────────────┐   │
│                 │  │ WEEKLY       │ │ MONTHLY       │   │
│                 │  │ FORECAST     │ │ FORECAST      │   │
│                 │  │              │ │               │   │
│                 │  │ 32.5h        │ │ 128h          │   │
│                 │  │ 58 cycles    │ │ 230 cycles    │   │
│                 │  │ Score: 81    │ │ Score: 79     │   │
│                 │  │              │ │               │   │
│                 │  │ Forecast     │ │ Productive    │   │
│                 │  │ Accuracy 92% │ │ Days: 18      │   │
│                 │  └──────────────┘ └───────────────┘   │
│                 │                                       │
│                 │  ── Focus Score History ───────────   │
│                 │                                       │
│                 │  ┌─────────────────────────────────┐  │
│                 │  │  30-DAY CHART (full width)      │  │
│                 │  │                                 │  │
│                 │  │  ╭───────────────────────────╮  │  │
│                 │  │  │  line chart              │  │  │
│                 │  │  ╰───────────────────────────╯  │  │
│                 │  └─────────────────────────────────┘  │
│                 │                                       │
│                 │  ┌──────────────┐ ┌───────────────┐   │
│                 │  │ WEEKLY AVG   │ │ MONTHLY AVG   │   │
│                 │  │ 76           │ │ 71            │   │
│                 │  │ Highly Focus │ │ Good          │   │
│                 │  └──────────────┘ └───────────────┘   │
│                 │                                       │
│                 │  ── Best Days ─────────────────────   │
│                 │                                       │
│                 │  ┌─────────────────────────────────┐  │
│                 │  │  BEST DAYS TABLE (full width)   │  │
│                 │  │  Mon 26 May  ·  94  ·  Deep Work│  │
│                 │  │  Tue 20 May  ·  91  ·  Deep Work│  │
│                 │  │  ...                             │  │
│                 │  └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 11.2 Forecast Cards

Two equal-width cards, side by side.

```
Card background: Surface 2
Border: 1px border-subtle
Border-radius: radius-md (8px)
Padding: 20px 24px

Header:
  Left: section label ("Weekly Forecast" / "Monthly Forecast") — text-md, text-primary
  Right: "If you maintain your pace" — text-xs, text-tertiary, italic

Metric rows (each):
  Icon:   Lucide icon, icon-sm, text-tertiary
  Label:  text-sm, text-secondary
  Value:  num-md (28px), text-primary
  (3 rows for weekly: hours / cycles / score)
  (4 rows for monthly: hours / cycles / score / productive days)

Divider between rows: 1px border-subtle

Footer (weekly only):
  "Forecast Accuracy" label  — text-xs, text-tertiary
  Accuracy value:  "92%"  — num-sm, Accent 400
  Only visible if accuracy data exists
```

### 11.3 30-Day Score Chart

Full-width, inside a card.

```
Card background: Surface 2
Card padding: 20px 24px 16px
Chart area padding: 8px 0 24px (leaves space for axis labels)
Chart height: 160px

Chart type: Line chart
Line: 2px, category Default color of most recent score (smooth curve, no dots)
Area fill: gradient from category Muted (top) to transparent (bottom), 20% opacity
X-axis: date labels for every 7 days, text-2xs, text-tertiary
Y-axis: 0 / 50 / 100 gridlines, text-2xs, text-tertiary, dashed 1px border-subtle
Hover tooltip: Surface 1 bg, border-subtle, shows date + score + category
No legend
No chart title (card header is the title)
```

**Historical data with multiple categories:** The line uses a single color (most recent day's category color). Past data points that fall in a different category do not change the line color — maintaining visual simplicity over color accuracy.

### 11.4 Weekly / Monthly Average Cards

Two equal-width cards.

```
Card background: category Surface (based on average score category)
Border: 1px category Muted
Padding: 16px 20px

Label:   "Weekly Average" / "Monthly Average"  — text-xs, text-tertiary
Score:   num-md (28px), category Default color
Category badge: text-xs, category Bright color
```

### 11.5 Best Days Table

Full-width card.

```
Card background: Surface 2
Card padding: 20px 24px

Table header row:
  Columns: Date | Score | Category | Delta
  text-xs, text-tertiary, uppercase

Data rows:
  Row height: 44px
  Left border: 2px, category Default color
  Date: text-base, text-primary
  Score: num-sm, category Default color
  Category badge: text-xs, category Bright color
  Delta vs previous day: text-sm (colored)
  Row hover: Surface 3 background, 80ms

Max rows shown: 5 (no pagination in MVP)
```

### 11.6 Analytics Content Measurements

| Element | Value |
|---------|-------|
| Content left/right padding | 40px |
| Content top padding | 40px |
| Section label margin-top | 32px |
| Section label margin-bottom | 16px |
| Card grid gap | 24px |
| Full-width chart card margin-top | 0 (inside section) |
| Best days table margin-top | 0 (inside section) |

---

## 12. Component Specifications

### 12.1 Buttons

```
Size / Default
  Height:     32px
  Padding:    0 12px
  Border-radius: radius-sm (6px)
  Font: text-sm (12px), weight 500

Variants:
  Primary:  bg Accent 500, text white, hover Accent 400, active Accent 600
  Ghost:    bg transparent, text text-secondary, border border-subtle,
            hover Surface 3, text text-primary
  Danger:   bg transparent, text Error, border 1px Error at 40% opacity,
            hover bg Error at 10%

Size / Large (timer controls only):
  Height:     40px
  Padding:    0 20px
  Border-radius: radius-sm

Disabled:
  opacity: 0.4, cursor: not-allowed
  No hover effects
```

### 12.2 Score Badge (Category Chip)

```
Height: 20px
Padding: 0 8px
Border-radius: radius-full (9999px)
Font: text-xs (11px), weight 500
Background: category Surface
Border: 1px category Default at 40% opacity
Text: category Bright color
```

### 12.3 Section Label

```
Font: text-xs (11px), weight 600
Color: text-tertiary
Text-transform: uppercase
Letter-spacing: 0.08em
Margin-bottom: 16px
No background, no border
```

### 12.4 Divider

```
Height: 1px
Background: border-subtle (#2E2E3A)
Margin: space-4 (16px) horizontal 0
```

### 12.5 Tooltip

```
Background: Surface 1 (#1E1E28), backdrop-filter: blur(8px)
Border: 1px border-subtle
Border-radius: radius-sm (6px)
Padding: 6px 10px
Font: text-xs, text-primary
Max-width: 240px
Shadow: 0 8px 24px rgba(0,0,0,0.4)
Animation: opacity 0→1, translateY(4px→0), 120ms --ease-out
```

---

## 13. Design Tokens Reference

Complete token list for implementation in `src/app/styles/tokens.css`.

### Colors

```css
:root {
  /* Neutrals */
  --color-neutral-700: #2E2E3A;
  --color-neutral-800: #1E1E28;
  --color-neutral-900: #14141C;
  --color-neutral-950: #0D0D14;

  /* Text */
  --color-text-primary:   #F2F2F5;
  --color-text-secondary: #9898AC;
  --color-text-tertiary:  #6B6B80;
  --color-text-disabled:  #4A4A5A;
  --color-text-accent:    #7C8EFF;

  /* Surfaces */
  --color-surface-0: #14141C;
  --color-surface-1: #1E1E28;
  --color-surface-2: #22222E;
  --color-surface-3: #2A2A38;

  /* Borders */
  --color-border-subtle:  #2E2E3A;
  --color-border-default: #3D3D50;
  --color-border-focus:   #5B6EFA;

  /* Accent */
  --color-accent-300: #9BA8FF;
  --color-accent-400: #7C8EFF;
  --color-accent-500: #5B6EFA;
  --color-accent-600: #3D52E8;
  --color-accent-surface: #14163A;

  /* Score: Very Distracted */
  --score-vd-surface: #2A1418;
  --score-vd-muted:   #6B2530;
  --score-vd-default: #E5404F;
  --score-vd-bright:  #FF6B77;

  /* Score: Low Focus */
  --score-lf-surface: #261B10;
  --score-lf-muted:   #7A4210;
  --score-lf-default: #E8821A;
  --score-lf-bright:  #FFB057;

  /* Score: Good */
  --score-g-surface:  #221F0A;
  --score-g-muted:    #6B5C10;
  --score-g-default:  #D4A820;
  --score-g-bright:   #F5CC40;

  /* Score: Highly Focused */
  --score-hf-surface: #0F1E14;
  --score-hf-muted:   #2A6040;
  --score-hf-default: #4DA86A;
  --score-hf-bright:  #76D494;

  /* Score: Deep Work */
  --score-dw-surface: #0B1C13;
  --score-dw-muted:   #1A5235;
  --score-dw-default: #2D8C57;
  --score-dw-bright:  #4DBF83;
}
```

### Typography

```css
:root {
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: "JetBrains Mono", "SF Mono", "Fira Code", monospace;

  --text-2xs: 10px;
  --text-xs:  11px;
  --text-sm:  12px;
  --text-base: 13px;
  --text-md:  14px;
  --text-lg:  16px;
  --text-xl:  18px;
  --text-2xl: 20px;

  --num-sm:   18px;
  --num-md:   28px;
  --num-lg:   40px;
  --num-xl:   56px;
  --num-hero: 80px;
}
```

### Spacing

```css
:root {
  --space-0:    0px;
  --space-0-5:  2px;
  --space-1:    4px;
  --space-1-5:  6px;
  --space-2:    8px;
  --space-3:    12px;
  --space-4:    16px;
  --space-5:    20px;
  --space-6:    24px;
  --space-8:    32px;
  --space-10:   40px;
  --space-12:   48px;
  --space-16:   64px;
  --space-20:   80px;
}
```

### Radii

```css
:root {
  --radius-xs:   4px;
  --radius-sm:   6px;
  --radius-md:   8px;
  --radius-lg:   12px;
  --radius-xl:   16px;
  --radius-full: 9999px;
}
```

### Animation

```css
:root {
  --ease-default: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in:      cubic-bezier(0.4, 0, 1, 1);
  --ease-out:     cubic-bezier(0, 0, 0.2, 1);
  --ease-spring:  cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-linear:  linear;

  --duration-instant:    0ms;
  --duration-fast:       80ms;
  --duration-default:    150ms;
  --duration-medium:     250ms;
  --duration-slow:       400ms;
  --duration-very-slow:  600ms;
}
```

### Layout

```css
:root {
  --sidebar-width:     240px;
  --content-padding-x: 40px;
  --content-padding-y: 48px;
  --max-content-width: 780px;
  --nav-item-height:   36px;
  --timer-ring-size:   180px;
  --timer-ring-stroke: 6px;
}
```

---

*Design System version aligned with PRD v1.0 and Architecture v1.0*  
*References: Notion Calendar · Linear · Raycast · Arc*
