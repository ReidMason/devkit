---
name: "@reidmason/ui"
description: "A sturdy, tactile shared component set for Reid's apps, driven by one token palette."
colors:
  primary: "oklch(0.46 0.2 265)"
  primary-foreground: "oklch(0.985 0 0)"
  secondary: "oklch(0.96 0.005 265)"
  secondary-foreground: "oklch(0.25 0.02 265)"
  tertiary: "oklch(0.46 0.17 300)"
  tertiary-foreground: "oklch(0.985 0 0)"
  destructive: "oklch(0.52 0.21 27)"
  destructive-foreground: "oklch(0.985 0 0)"
  success: "oklch(0.6 0.17 150)"
  warning: "oklch(0.8 0.16 80)"
  warning-foreground: "oklch(0.25 0.05 80)"
  background: "oklch(1 0 0)"
  foreground: "oklch(0.145 0 0)"
  muted: "oklch(0.96 0 0)"
  muted-foreground: "oklch(0.5 0 0)"
  accent: "oklch(0.94 0.02 265)"
  border: "oklch(0.9 0 0)"
  ring: "oklch(0.52 0.2 265)"
typography:
  label:
    fontFamily: "inherit (system default)"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: "1.25rem"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  sm: "12px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.md}"
  button-tertiary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.tertiary-foreground}"
    rounded: "{rounded.md}"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.destructive-foreground}"
    rounded: "{rounded.md}"
  toggle:
    backgroundColor: "{colors.border}"
    rounded: "{rounded.full}"
    height: "28px"
    width: "48px"
---

# Design System: @reidmason/ui

## Overview
**Creative North Star: "The Workshop Bench"**

Sturdy surfaces, honest controls. The base is a neutral, shadcn-style canvas, and a single blue-violet accent carries emphasis. Controls feel physical: the Toggle thumb stretches as it flips, and HoldToDelete fills under your press and snaps with a pop. Motion exists to confirm an action, never to decorate.

The character is confident and tactile. It rejects a flat, generic look, decorative motion, glossy gradients and neon dark mode.

**Key Characteristics:**
- Neutral canvas with one accent hue (265) and a tertiary (300) used sparingly.
- Every colour is a token; light and dark share names and swap values under `.dark`.
- Subtle lift on interactive surfaces, with physical controls carrying the most depth.
- Motion is functional and respects `prefers-reduced-motion`.

## Colors
A cool neutral base with a blue-violet primary. Status colours (destructive, success, warning) sit alongside and are not decoration.

### Primary
- **Bench Indigo** (oklch(0.46 0.2 265); dark oklch(0.665 0.18 265)): primary actions, links, checked Toggle. The focus ring is oklch(0.52 0.2 265) in light and matches primary in dark.

### Secondary
- **Soft Slate** (oklch(0.96 0.005 265)): secondary buttons and quiet fills.

### Tertiary
- **Plum Signal** (oklch(0.46 0.17 300); dark oklch(0.67 0.15 300)): a second emphasis action.

### Neutral
- **Paper** (oklch(1 0 0)) and **Graphite** (oklch(0.145 0 0)): background and foreground, swapped in dark mode.
- **Muted Fog** (oklch(0.96 0 0)) and **Dim Text** (oklch(0.5 0 0)): quiet surfaces and secondary text.
- **Hairline** (oklch(0.9 0 0); dark white at 12%): decorative borders. Control boundaries use **Input Edge** (oklch(0.66 0 0); dark white at 35%), the Toggle off track and outline border, at 3:1 or better against the page.

### Status
- **Alarm Red** (oklch(0.52 0.21 27); dark oklch(0.68 0.2 25)): destructive actions. **Go Green** (oklch(0.6 0.17 150)): success. **Caution Amber** (oklch(0.8 0.16 80)): warning.

### Named Rules
**The Token Only Rule.** Components never hard-code a colour; they use a theme token.
**The One Accent Rule.** Primary carries emphasis. Tertiary and status colours appear only where their meaning applies.

## Typography
**Font:** inherits the app's font; the package ships none. Labels use 14px at weight 500, with 20px line height.

### Hierarchy
- **Label** (500, 0.875rem, 1.25rem): all button and control text.

## Layout
Controls use fixed heights: sm 32px, md 40px, lg 48px (16px text, others 14px), icon 40px square. Spacing follows the Tailwind 4px scale (horizontal padding 12, 16 and 24px). Components size themselves and leave page layout to the consuming app.

## Elevation & Depth
Subtly lifted. Buttons are tonal and rely on colour and hover shifts. Physical controls carry depth: the Toggle track has an inset shadow (`inset 0 1px 3px` at 35% foreground) and its thumb a soft drop shadow (`0 1px 3px` at 40% foreground). HoldToDelete completion emits a 10px ring pulse in the destructive colour.

### Named Rules
**The Physical Controls Rule.** Depth belongs to controls you press or drag; static surfaces stay flat.

## Shapes
A single `--radius` of 0.5rem drives the scale: sm 4px, md 6px, lg 8px, xl 12px. Buttons use md. Toggle is a full pill. Outline buttons use a 1px input border.

## Components
### Buttons
Compact and solid. Seven variants: primary, secondary, tertiary, destructive (filled), outline, ghost, link. Secondary carries a 1px border (secondary-foreground at 50%) so it reads on the page. Hover shifts the fill to 90% (secondary 80%) opacity, or to the accent tone for outline and ghost. Pressed goes one step deeper (primary, tertiary, destructive 80%; secondary 70%; outline and ghost a 15% accent-foreground wash), with no scale. `loading` swaps the label for an inline spinner at the same width, disables the button and sets `aria-busy`; it cannot combine with `asChild`. Focus shows a 2px ring in the ring colour. Disabled drops to 60% opacity with a not-allowed cursor. Sizes: sm, md, lg, icon. Defaults to `type="button"`.

### Toggle
A Radix Switch (`role="switch"`) pill, fixed at 48×28px; `className` cannot resize it, and thumb offsets come from CSS variables (`--toggle-inset`, `--toggle-travel`, `--toggle-squeeze`). It submits `name`/`value` in native forms. The checked track takes the chosen colour (primary, secondary, tertiary, destructive); `secondary` uses `muted-foreground` so the on track stays visible against the page. Disabled drops to 60% opacity, matching Button. The thumb stretches while pressed and flips with a 350ms leading edge and 200ms trailing edge, using an ease-out curve. Focus shows a 2px ring with a background offset.

### HoldToDelete (signature)
A destructive hold-to-confirm button that reuses Button's size scale (`size`: sm, md, lg). A fill slides across while held, an optional tremor adds a 0.5px shake, and completion plays a pop (scale 0.97 to 1.06 to 1) with a ring pulse. A visually hidden `hint` (default "Hold to confirm") is linked with `aria-describedby`. While held, by pointer or keyboard, the label swaps to `holdingLabel` (default "Release to cancel"), stacked with the resting label in one grid cell so width never changes, and mirrored in the inverted fill layer. It is visual only (`aria-hidden`), so the accessible name and hint stay stable. The hint renders as a sibling `sr-only` span after the button, so it adds a node next to the button in layout wrappers.

## Accessibility
Targets WCAG 2.1 AA, enforced by computed-contrast tests in `src/contrast.test.tsx` for light and dark: 4.5:1 for text (rest, hover and pressed, resting and filled HoldToDelete), 3:1 for control boundaries and Toggle tracks and thumb. Disabled controls are WCAG-exempt but must keep at least 2:1; the loading spinner must keep 3:1 against its fill. Pressed fills darken the page-blended colour, so primary, tertiary and destructive tokens sit far enough from their foregrounds to hold 4.5:1 at 80%; dark foregrounds on those fills are pure black. Dark destructive uses dark text, like the other dark fills.

## Do's and Don'ts
### Do:
- **Do** take every colour from a theme token, and define it for both `:root` and `.dark`.
- **Do** keep a visible 2px `ring` focus indicator on every interactive control.
- **Do** wrap motion in `motion-safe:` and keep durations between 200 and 350ms.
- **Do** reserve shadows for physical controls like Toggle.

### Don't:
- **Don't** hard-code hex or oklch values in components.
- **Don't** add gradients, glows or neon dark-mode colours.
- **Don't** animate for decoration; motion confirms a state change.
- **Don't** use tertiary or status colours as general accents.
