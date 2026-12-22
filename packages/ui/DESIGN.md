---
name: "@reidmason/ui"
description: "A sturdy, tactile shared component set for Reid's apps, driven by one token palette."
colors:
  primary: "oklch(0.46 0.2 265)"
  primary-foreground: "oklch(0.985 0 0)"
  secondary: "oklch(0.94 0.012 285)"
  secondary-foreground: "oklch(0.25 0.02 265)"
  tertiary: "oklch(0.46 0.17 300)"
  tertiary-foreground: "oklch(0.985 0 0)"
  destructive: "oklch(0.48 0.21 27)"
  destructive-foreground: "oklch(0.985 0 0)"
  success: "oklch(0.52 0.14 150)"
  success-foreground: "oklch(0.985 0 0)"
  warning: "oklch(0.8 0.16 80)"
  warning-foreground: "oklch(0.25 0.05 80)"
  info: "oklch(0.5 0.13 230)"
  info-foreground: "oklch(0.985 0 0)"
  popover: "oklch(1 0 0)"
  popover-foreground: "oklch(0.2 0.02 285)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.2 0.02 285)"
  background: "oklch(0.965 0.006 285)"
  foreground: "oklch(0.2 0.02 285)"
  muted: "oklch(0.94 0.008 285)"
  muted-foreground: "oklch(0.5 0.025 285)"
  accent: "oklch(0.94 0.02 265)"
  border: "oklch(0.89 0.01 285)"
  ring: "oklch(0.52 0.2 265)"
typography:
  label:
    fontFamily: "inherit (system default)"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: "1.25rem"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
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
- **Soft Slate** (oklch(0.94 0.012 285); dark oklch(0.27 0.02 285)): secondary buttons and quiet fills.

### Tertiary
- **Plum Signal** (oklch(0.46 0.17 300); dark oklch(0.67 0.15 300)): a second emphasis action.

### Neutral
- **Lilac Mist** (oklch(0.965 0.006 285); dark **Night Violet** oklch(0.15 0.02 285)): the page. Neutrals lean slightly violet.
- **Card** (oklch(1 0 0); dark oklch(0.215 0.024 285)): raised surface for Card, one step off the page so tiles separate from it. **Ink** (oklch(0.2 0.02 285); dark oklch(0.95 0.01 290)): foreground.
- **Muted Fog** (oklch(0.94 0.008 285)) and **Dim Text** (oklch(0.5 0.025 285); dark oklch(0.65 0.02 290)): quiet surfaces and secondary text.
- **Hairline** (oklch(0.89 0.01 285); dark white at 11%): decorative borders. Form control fills (inputs, checkbox, radio) use a `field` token: white in light, the page colour in dark, so they stay a clean well inside a Card and read as a lifted field on the page. Control boundaries use **Input Edge** (oklch(0.6 0.02 285); dark white at 35%), the Toggle off track and outline border, at 3:1 or better against the page.

### Status
- **Alarm Red** (oklch(0.48 0.21 27); dark oklch(0.68 0.2 25)): destructive actions. **Go Green** (oklch(0.52 0.14 150); dark oklch(0.7 0.16 150)): success, deep enough for white text at 4.5:1. **Caution Amber** (oklch(0.8 0.16 80)): warning. **Signal Cyan** (oklch(0.5 0.13 230); dark oklch(0.72 0.12 230)): info.

### Overlay
- **Popover** (oklch(1 0 0); dark oklch(0.24 0.028 285), one step above the card) and **Popover Text** (oklch(0.2 0.02 285); dark oklch(0.95 0.01 290)): the surface of menus, selects, popovers, dialogs, sheets and toasts.

Tinted surfaces (subtle badges, alerts, banners, toast icons) never put status-coloured text on a tint. They mix the status token 10-18% into the page for the fill and 35-55% into `foreground` for text and icons, so contrast holds in both themes.

### Named Rules
**The Token Only Rule.** Components never hard-code a colour; they use a theme token.
**The One Accent Rule.** Primary carries emphasis. Tertiary and status colours appear only where their meaning applies.

## Typography
**Font:** inherits the app's font; the package ships none. Labels use 14px at weight 500, with 20px line height.

### Hierarchy
Use `Heading`, `Text`, `Eyebrow`, `InlineCode`, `TextLink` and `Prose` rather than ad hoc classes. `Heading` separates outline `level` from visual `size`.
- **Display** (600, 2.25rem, 2.5rem, tight tracking): hero titles.
- **Heading 1** (600, 1.5rem, 2rem, tight): page titles.
- **Heading 2** (600, 1.25rem, 1.75rem, tight): sections.
- **Heading 3** (600, 1rem, 1.5rem): card, dialog and sheet titles.
- **Heading 4** (600, 0.875rem, 1.25rem): group labels.
- **Lead** (1.125rem, 1.75rem, muted): page intro, capped at `max-w-prose`.
- **Body** (0.875rem, 1.25rem): default interface copy. Base (1rem, 1.5rem) for long-form.
- **Caption** (0.75rem, 1rem, muted): meta text.
- **Label** (500, 0.875rem, 1.25rem): all button and control text.
- **Text weight**: `normal` (default) or `medium` (500) for emphasis; always set, so nested `Text` resets an emphasised parent.
- **Eyebrow** (600, 0.75rem, uppercase, wide tracking, muted): section labels and table headers.

## Layout
Controls use fixed heights: sm 32px, md 40px, lg 48px (16px text, others 14px), icon 40px square. Spacing follows the Tailwind 4px scale (horizontal padding 12, 16 and 24px). Components size themselves and leave page layout to the consuming app.

## Elevation & Depth
Subtly lifted. Buttons are tonal and rely on colour and hover shifts. Overlays are the one other elevated layer: they use the shared overlay shadow (`0 10px 30px -8px` at 35% black) over the Popover surface and a hairline border. Physical controls carry depth: the Toggle track has an inset shadow (`inset 0 1px 3px` at 35% foreground) and its thumb a soft drop shadow (`0 1px 3px` at 40% foreground). HoldToDelete completion emits a 10px ring pulse in the destructive colour.

### Named Rules
**The Physical Controls Rule.** Depth belongs to controls you press or drag, and to overlays that float above the page; static surfaces (Card, Alert, Table, Accordion) stay flat with a hairline border.
**The Shared Surface Rule.** Overlays use `overlaySurface`, `overlayMotion` and `menuItem` from `overlay.ts`; form controls use `controlSurface` and `controlSize` from `control.ts`. New components reuse them rather than restyling.

## Shapes
A single `--radius` of 0.625rem drives the scale: sm 6px, md 8px, lg 10px, xl 14px. Buttons use md; Card uses xl for a softer tile. Toggle is a full pill. Outline buttons use a 1px input border.

## Components
### Buttons
Compact and solid. Seven variants: primary, secondary, tertiary, destructive (filled), outline, ghost, link. Secondary carries a 1px border (secondary-foreground at 50%) so it reads on the page. Hover shifts the fill to 90% (secondary 80%) opacity, or to the accent tone for outline and ghost. Pressed goes one step deeper (primary, tertiary, destructive 80%; secondary 70%; outline and ghost a 15% accent-foreground wash), with a 3% press-in scale (motion-safe only). `loading` swaps the label for an inline spinner at the same width, disables the button and sets `aria-busy`; it cannot combine with `asChild`. Focus shows a 2px ring in the ring colour. Disabled drops to 60% opacity with a not-allowed cursor. Sizes: sm, md, lg, icon. Defaults to `type="button"`.

### Toggle
A Radix Switch (`role="switch"`) pill, fixed at 48×28px; `className` cannot resize it, and thumb offsets come from CSS variables (`--toggle-inset`, `--toggle-travel`, `--toggle-squeeze`). It submits `name`/`value` in native forms. The checked track takes the chosen colour (primary, secondary, tertiary, destructive); `secondary` uses `muted-foreground` so the on track stays visible against the page. Disabled drops to 60% opacity, matching Button. The thumb stretches while pressed and flips with a 350ms leading edge and 200ms trailing edge, using an ease-out curve. Focus shows a 2px ring with a background offset. Optional `label` and `description` sit beside the switch like Checkbox: the label (14px, weight 500) toggles it, the muted description is linked by `aria-describedby`, and a disabled toggle dims both to 60%.

### HoldToDelete (signature)
A destructive hold-to-confirm button that reuses Button's size scale (`size`: sm, md, lg). A fill slides across while held, an optional tremor adds a 0.5px shake, and completion plays a pop (scale 0.97 to 1.06 to 1) with a ring pulse. A visually hidden `hint` (default "Hold to confirm") is linked with `aria-describedby`. While held, by pointer or keyboard, the label swaps to `holdingLabel` (default "Release to cancel"), stacked with the resting label in one grid cell so width never changes, and mirrored in the inverted fill layer. It is visual only (`aria-hidden`), so the accessible name and hint stay stable. The hint renders as a sibling `sr-only` span after the button, so it adds a node next to the button in layout wrappers.

### Forms
**Input, Textarea, Field.** Inputs share the Toggle's physical feel: Input Edge border, inset shadow, 2px focus ring, heights sm/md/lg (32/40/48px). `invalid` gives a destructive border and `aria-invalid`; `readOnly` goes flat on a muted fill; disabled drops to 60%. `leading`/`trailing` adornments (icon, unit, button) sit inside a shell that carries the surface, with the ring on `focus-within`. `Textarea` has `autoGrow`. `Field` wires label, hint and error to the control (`htmlFor`, `aria-describedby`, `aria-invalid`, required marker) through context; one control per Field.

**Checkbox, RadioGroup.** A 20px physical box or circle on the same edge and inset as Input. Checked and indeterminate fill primary (destructive when invalid); the tick draws in over 200ms and a radio dot scales in. A `label` and `description` make the whole row the click target; the `card` radio variant outlines the whole card in primary (border plus 1px ring) with a 6% tint when selected; invalid swaps to destructive, disabled goes dashed and muted.

**Select.** Trigger matches Input (same sizes, inset, `aria-invalid`), with a chevron that rotates on open. Content is an overlay with scroll buttons, collision handling and trigger-width sizing; selected item shows a primary check on the right.

**Slider.** Single or range. An 8px inset groove, a Toggle-style thumb that scales to 110% while pressed, a 44px touch height, optional value bubble and ticks, and `color` matching Toggle. Horizontal only.

### Feedback
**Badge, StatusDot.** Flat chips with a 1px border, `rounded-md`, h-5 or h-6. `subtle` tints the status token and keeps 4.5:1 text; `solid` uses the token with its foreground. Status is a simple dot (`dot`), never a glyph icon; the destructive dot pings via StatusDot `pulse`, motion-safe so reduced motion keeps it still. Removable badges carry a labelled X. StatusDot must be paired with text or an `aria-label`; the amber dot does not reach 3:1 on its own.

**Alert, Banner.** Flat, with a 4px left edge in the status token and a 10% tint. Title and description stay in `foreground`; the icon is the token mixed 55% into foreground. Destructive and warning use `role="alert"`, others `role="status"`. Banner is the square, full-width compact form. No motion.

**Toast.** `Toaster` is mounted once; `toast()` is imperative. Overlay surface with a tone icon and a 2px countdown bar that pauses on hover and focus. Bottom-center on mobile, bottom-right on `sm` and up. 250ms rise, swipe to dismiss, error and warning announced assertively.

**Progress, Spinner, Skeleton.** Progress is a flat track with a pill fill and `tone` primary, success, warning or destructive; with no `value` it is an indeterminate sliding segment. Spinner is a `currentColor` ring (Button uses it). Skeleton is a muted block with a soft shimmer sweep that is functional, not decorative, and static under reduced motion.

**SwapFade.** Wraps content that follows a selection (a detail panel, a tab body). When `swapKey` changes it remounts and fades in while rising 4px over 350ms; motion-safe only.

### Overlays
**Dialog, ConfirmDialog.** Overlay surface over a 55% black scrim; hairline-separated header and footer, only the body scrolls. Sizes sm/md/lg; below `sm` it becomes a bottom-anchored sheet. 200ms scale and fade, no bounce. `dismissible={false}` disables Escape and outside click; ConfirmDialog sets it for destructive tone and while loading, supports async `onConfirm` with a loading button, and can swap the confirm button for HoldToDelete.

**Sheet.** A Dialog-based panel from the right, left, top or bottom, sliding in 250ms with a scrim. Sticky footer that respects the safe area, 40px close button, decorative drag handle on the bottom side. Use a Sheet for secondary tasks that keep page context and a Dialog for blocking decisions. Always give it a title.

**Tooltip, Popover.** Tooltip is inverted (`foreground` on `background`), short and non-interactive, opening on hover and keyboard focus. Disabled triggers need a focusable wrapper. Popover is an overlay surface (`w-72`, `p-4`) for richer content; focus moves in and returns to the trigger.

**DropdownMenu.** Same surface as Select. 36px items with an accent highlight, a 16px gutter for check and radio indicators, right-aligned mono shortcuts, submenus, and a destructive tone (14% destructive tint). Works with `Button asChild`, including icon buttons.

### Structure
**Card.** Raised `bg-card` surface with a hairline border and `rounded-xl`; density through `--card-pad` (md 16px, sm 12px). Variants: default, muted, interactive (accent hover, `asChild` link or button) and selected (primary border, ring and 5% tint; consumers add `aria-pressed` or `aria-current`). Header is a two-column grid with a top-right `CardAction`.

**Tabs, SegmentedControl.** Tabs have a hairline under the list and a 2px primary indicator that slides over 300ms; triggers are 44px, the list scrolls on overflow, and `count` shows a pill. SegmentedControl is a physical track (Input Edge, inset) with a primary thumb that slides and squeezes while pressed; 2 to 5 options, sm/md/lg, native form value.

**List.** A divided list on the card surface with the xl radius and a hairline border; an optional header sits on the muted fill.

**Accordion, Collapsible.** A divided list with hairlines and no boxes. Triggers are 44px with optional leading icon and trailing summary; the chevron rotates 180deg and content animates height over 200ms. Collapsible is the standalone version.

**Table.** Flat scroll wrapper (focusable) on the card surface with the xl radius, a muted uppercase header, hairline row dividers and `comfortable` or `compact` density. Rows highlight on hover; `selected` adds a 10% tint and a 2px inset bar. `numeric` cells are right-aligned with tabular numbers. `SortableHead` sets `aria-sort` and is controlled; there is no built-in sorting.

**EmptyState, PageHeader, Breadcrumbs.** EmptyState is a dashed outline (an empty slot on the bench) with an inset icon tile, full or compact. PageHeader has an `h1`, a prose-width description, wrapping actions and a breadcrumbs slot. Breadcrumbs take children so any router's link works through `asChild`, collapse the middle past `maxItems`, and mark the current page.

**DescriptionList.** Semantic `dl` of label/value pairs on a grid: muted `dt` terms, foreground `dd` details, baseline-aligned with a 12px column and 6px row gap. `columns` sets term/detail pairs per row (default 1).

### Small parts
**Kbd** is a flat keycap with a 2px bottom edge and mono text; `KbdGroup` lays out combos. **Separator** is a 1px hairline, decorative by default, with an optional centred label. **Avatar** shows initials until an image loads, with a background picked deterministically from the name among six status-token mixes; `AvatarGroup` overlaps by 8px and shows `+N`.

## Accessibility
Targets WCAG 2.1 AA, enforced by computed-contrast tests in `src/contrast.test.tsx` for light and dark: 4.5:1 for text (rest, hover and pressed, resting and filled HoldToDelete), 3:1 for control boundaries and Toggle tracks and thumb. Subtle badges, alerts and toast icons are checked with the same colour mixing used in CSS (`badge-contrast.test.tsx`). Disabled controls are WCAG-exempt but must keep at least 2:1; the loading spinner must keep 3:1 against its fill. Known gaps: the amber StatusDot and the warning Progress fill sit below 3:1 against the page, so they must be paired with text or a boundary. Pressed fills darken the page-blended colour, so primary, tertiary and destructive tokens sit far enough from their foregrounds to hold 4.5:1 at 80%; dark foregrounds on those fills are pure black. Dark destructive uses dark text, like the other dark fills.

## Do's and Don'ts
### Do:
- **Do** take every colour from a theme token, and define it for both `:root` and `.dark`.
- **Do** keep a visible 2px `ring` focus indicator on every interactive control.
- **Do** wrap motion in `motion-safe:` and keep durations between 200 and 350ms.
- **Do** reserve shadows for physical controls like Toggle and for floating overlays; keep static surfaces flat.
- **Do** reuse the shared overlay and control styles before adding new ones.

### Don't:
- **Don't** hard-code hex or oklch values in components.
- **Don't** add gradients, glows or neon dark-mode colours. The one exception is the Skeleton shimmer, a functional sweep that stops under reduced motion.
- **Don't** use status-coloured text on a status tint; mix the token into `foreground` instead.
- **Don't** animate for decoration; motion confirms a state change.
- **Don't** use tertiary or status colours as general accents.
