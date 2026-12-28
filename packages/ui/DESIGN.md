---
name: "@reidmason/ui"
description: "A flat, rounded, softly liquid component set for Reid's apps, recoloured by one hue."
colors:
  primary: "oklch(0.36 0.125 325)"
  primary-foreground: "oklch(0.985 0 0)"
  secondary: "oklch(0.94 0.012 325)"
  secondary-foreground: "oklch(0.25 0.02 325)"
  destructive: "oklch(0.48 0.185 27)"
  destructive-foreground: "oklch(0.985 0 0)"
  success: "oklch(0.52 0.119 150)"
  success-foreground: "oklch(0.985 0 0)"
  warning: "oklch(0.8 0.141 80)"
  warning-foreground: "oklch(0.25 0.05 80)"
  info: "oklch(0.5 0.111 230)"
  info-foreground: "oklch(0.985 0 0)"
  background: "oklch(0.955 0.009 325)"
  foreground: "oklch(0.2 0.025 325)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.2 0.025 325)"
  popover: "oklch(1 0 0)"
  popover-foreground: "oklch(0.2 0.025 325)"
  well: "oklch(0.93 0.012 325)"
  muted: "oklch(0.94 0.01 325)"
  muted-foreground: "oklch(0.47 0.022 325)"
  accent: "oklch(0.925 0.02 325)"
  accent-foreground: "oklch(0.25 0.02 325)"
  tint: "oklch(0.865 0.06 325)"
  border: "oklch(0.9 0.01 325)"
  input: "oklch(0.6 0.02 325)"
  ring: "oklch(0.36 0.125 325)"
typography:
  display:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: "2.25rem"
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: "1.5rem"
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  label:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: "1.25rem"
  mono:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: "1rem"
rounded:
  check: "6px"
  sm: "12px"
  md: "14px"
  lg: "16px"
  well: "20px"
  toast: "22px"
  card: "24px"
  panel: "28px"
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
    rounded: "{rounded.full}"
    padding: "8px 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.full}"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.destructive-foreground}"
    rounded: "{rounded.full}"
  nav-item-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.card}"
    padding: "24px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "40px"
  toggle:
    backgroundColor: "{colors.primary}"
    rounded: "{rounded.full}"
    height: "28px"
    width: "48px"
---

# Design System: @reidmason/ui

## Overview
**Creative North Star: "Surface Tension"**

Calm, flat shapes that behave a little like liquid. At rest the interface is quiet: solid rounded surfaces on a softly tinted page, one deep ink colour, and generous space. When something changes, the selection stretches to its new place, a toast rises and spreads, and loading droplets merge and split. Nothing pops in.

It is modern and web 3.0 in spirit without the usual costume: no gradients, glows or glass. Its character comes from shape, one confident colour and well-made motion. The feel is soft and fluid, with almost no bounce, and it must stay pleasant after the hundredth click.

**Key Characteristics:**
- One hue recolours the whole system; plum (325) is the default.
- Solid ink marks the current choice and the main action.
- Surfaces are solid shapes, separated by tone instead of outlines.
- Generously rounded: pill buttons and selections, 24px cards.
- Selections stretch; droplets appear only in loading, status and empty states.

## Colors
One deep ink on quiet, faintly tinted neutrals. Primary and every neutral derive from `--theme-hue`, so an app themes itself by overriding that one value. Status colours keep fixed hues.

### Primary
- **Plum Ink** (oklch(0.36 0.125 325); dark **Pale Plum** oklch(0.82 0.105 325)): primary actions, the current selection, checked controls, slider and progress fills, links and the focus ring.

### Secondary
- **Soft Plum Grey** (oklch(0.94 0.012 325); dark oklch(0.27 0.016 325)): secondary buttons and quiet fills.

### Neutral
- **Page** (oklch(0.955 0.009 325); dark oklch(0.15 0.01 325)): the tinted canvas that lets white surfaces stand out.
- **Surface** (`card`: oklch(1 0 0); dark oklch(0.2 0.013 325)): cards, lists, tables and the sidebar.
- **Well** (oklch(0.93 0.012 325); dark oklch(0.25 0.017 325)): an area set into a surface or the page, such as an empty state. It is a clear step from both, so tone alone marks its edge.
- **Ink Text** (`foreground`: oklch(0.2 0.025 325); dark oklch(0.95 0.008 325)) and **Quiet Text** (`muted-foreground`: oklch(0.47 0.022 325); dark oklch(0.73 0.02 325)).
- **Muted** (oklch(0.94 0.01 325); dark oklch(0.245 0.014 325)): slider and segmented control tracks. **Accent** (oklch(0.925 0.02 325); dark oklch(0.325 0.025 325)): hover fills and progress tracks.
- **Tint** (oklch(0.865 0.06 325); dark oklch(0.35 0.055 325)): droplet artwork only.
- **Hairline** (`border`: oklch(0.9 0.01 325); dark white at 9%): dividers inside a surface. **Input Edge** (`input`: oklch(0.6 0.02 325); dark white at 35%): the boundary of form controls, outline buttons and slider tracks, at 3:1 or better.
- `field` is white in light and the page colour in dark, so inputs read as a clean well.

### Status
- **Alarm Red** (oklch(0.48 0.185 27); dark oklch(0.68 0.2 25)), **Go Green** (oklch(0.52 0.119 150); dark oklch(0.7 0.136 150)), **Caution Amber** (oklch(0.8 0.141 80); dark oklch(0.82 0.132 80)) and **Signal Cyan** (oklch(0.5 0.111 230); dark oklch(0.72 0.102 230)). They never follow the theme hue.

### Overlay
- **Popover** (oklch(1 0 0); dark oklch(0.28 0.018 325)): menus, selects, popovers, dialogs, sheets and toasts. In dark it is lighter than every surface it can cover, including muted list and table headers, so tone alone marks its edge.

Tinted status surfaces don't put status-coloured text on a tint. They mix the status token 10-18% into the surface for the fill and 35-55% into `foreground` for text and icons. HoldToDelete is the one exception: its resting label is plain `destructive` on an opaque 15% tint, checked at 4.5:1.

### Named Rules
**The One Voice Rule.** Primary is the only strong brand colour. There is no second accent: a contrasting one was prototyped and made screens noisy. Emphasis comes from solid ink, size and space; other bright colour is reserved for status.

**The One Hue Rule.** An app sets `--theme-hue` and everything follows. Components use tokens and never hard-code a colour. Greens look harsh at full strength, so a theme may also lower `--theme-chroma` (default 0.125, the light primary's chroma; other chromas scale with it).

**The Ink Means Current Rule.** Solid primary means "this is selected" or "this is the main action". It is never decoration.

**The Flat Colour Rule.** No gradients or glows. The one exception is the Skeleton shimmer.

## Typography
**Font:** Geist for everything, with Geist Mono for code, versions and shortcuts. Both ship with `theme.css`. Character comes from size, weight and tight tracking, not from a second typeface.

### Hierarchy
Use `Heading`, `Text`, `Eyebrow`, `InlineCode`, `TextLink` and `Prose` rather than ad hoc classes. `Heading` separates outline `level` from visual `size`.
- **Display** (600, 2rem to 3rem, 1.05, -0.045em): the one statement on a page.
- **Heading 1** (600, 1.75rem, 2.25rem, -0.035em): page titles.
- **Heading 2** (600, 1.25rem, 1.75rem, -0.025em): sections.
- **Heading 3** (600, 1rem, 1.5rem, -0.015em): card, dialog and sheet titles.
- **Heading 4** (600, 0.875rem, 1.25rem): group labels.
- **Lead** (`size="lead"`, 1.125rem, 1.75rem): page intro. Pair it with `tone="muted"` and `measure="prose"`; the size sets neither.
- **Body** (0.875rem, 1.25rem): default interface copy. Base (1rem, 1.5rem) for long-form.
- **Caption** (`size="xs"`, 0.75rem, 1rem): meta text. Pair it with `tone="muted"`.
- **Label** (500, 0.875rem, 1.25rem): all button and control text.
- **Text weight**: `normal` (default) or `medium` (500) for emphasis; always set, so nested `Text` resets an emphasised parent.
- **Eyebrow** (600, 0.75rem, uppercase, wide tracking, muted): table headers and group labels only, never above a page title.

## Layout
Controls use fixed heights: sm 32px, md 40px, lg 48px (16px text, others 14px), icon 40px square. SegmentedControl applies these heights to its segments, and its 4px track padding makes the whole control 8px taller. Spacing follows the Tailwind 4px scale. Cards pad 24px and sit 16px apart. Components size themselves and leave page layout to the consuming app.

From 768px the Sidebar floats 12px from the window edge; below that it becomes a top bar. The current item is always brought into view there, without scrolling the page. Anything that scrolls sideways (mobile nav, tabs) fades 40px at the edge that has more to show; without scroll-driven animation, as in Firefox, the edge is plain and a thin scrollbar shows instead.

## Elevation & Depth
Depth is mostly tonal: a white surface on a tinted page needs no outline.

**Shadow Vocabulary**
- **Lift** (`0 1px 1px` at 5%, `0 10px 24px -18px` at 22%, both in a dark theme-hue neutral): cards and the sidebar in light mode. None in dark, where tone does the work.
- **Overlay** (`0 10px 30px -8px` at 35% black): menus, dialogs, sheets and toasts.
- **Thumb** (`0 1px 3px` at 40% black): Toggle and Slider thumbs, the same in light and dark so it never turns into a pale halo.

### Named Rules
**The Planes Not Outlines Rule.** Cards, lists, tables and panels separate by tone and Lift, never by a border. Borders are for things you type into, press or choose, and for small tinted pieces (Alert, Banner, subtle Badge, Kbd) whose fill is too faint to hold an edge. Hairlines divide rows inside a surface.

**The Shared Surface Rule.** Overlays use `overlaySurface`, `overlayMotion` (`overlaySlide` for sheets), `overlayScrim` and `menuItem` from `overlay.ts`; form controls use `controlSurface` and `controlSize` from `control.ts`. New components reuse them rather than restyling.

## Shapes
Everything is rounded, and size sets how much. Buttons, chips, badges, nav items, tracks and selections are full pills. Inputs and tooltips use 14px, menus, popovers and card radios 16px, wells and alerts 20px, toasts 22px, cards, lists and tables 24px, and dialogs and the sidebar 28px. A dialog that docks to the bottom on mobile squares its lower corners. `--radius` (1rem) drives the scale.

**The Droplet.** Circles that bud, merge and split are the signature form. A whole drop is calm, a budding drop is under strain and a split drop has come apart. Use it for Spinner, indeterminate Progress, StatusDot and EmptyState artwork, and nowhere else. Browsers without the SVG merge filter show plain circles.

### Named Rules
**The Square Check Rule.** Checkbox keeps a fixed 6px radius whatever `--radius` is, so it can never be mistaken for a radio.

**The Droplet Has A Job Rule.** Droplets show waiting, health or absence. They are never background decoration.

## Motion
Motion explains where something went or came from. Durations and curves are tokens, not per-component values.

- **Flow** (`cubic-bezier(0.3, 0.85, 0.25, 1)`): the shared curve. It settles without overshoot. Exits use the standard `ease-in`, with two exceptions: Reveal and the selection fade use Flow both ways, and a swiped toast uses `ease-out` so it carries on from the speed of the finger.
- **Press** (150ms): button press-in, and hover or selected colour changes on buttons, chips, links and the slider thumb.
- **Stretch** (leading edge 200ms, trailing edge 380ms): nav, tabs and segmented selections. The leading edge sets off first, so the shape stretches and then gathers itself. It is one solid block throughout, with no blob or tail. When nothing is selected it fades out where it was, and fades back in with the next choice, using the Reveal fade.
- **Toggle** (thumb 220ms and 320ms, colour 300ms): the thumb stretches across while colour floods out from it.
- **Toast** (in 400ms, content fades in after 170ms; out 200ms): a small pill rises, then widens into the toast.
- **Overlay** (in 240ms, out 150ms): a fade with a 3% scale and 6px rise. Closing part-way through opening carries on from where it is. Dialogs stay quiet.
- **Reveal** (height 300ms, fade 220ms): field errors, filtered rows and collapsible content open and close; neighbours slide instead of jumping. SwapFade and a loaded Avatar image use the same timing, and BulkHeader actions use the fade alone.
- **Tick** (200ms): a checkbox tick draws in and a radio dot scales in.
- **Hold** (pop 450ms, tremor 70ms per shake): HoldToDelete only.
- **Droplets** (spinner turn 1.7s; indeterminate pass 2.2s, second droplet 440ms behind, each droplet with its own curve): slow and continuous while waiting. The two passes overlap so the track is never empty.
- **Shimmer** (1.6s): the Skeleton sweep.
- **Ping** (Tailwind's `animate-ping`, 1s): a pulsing StatusDot. It is the one stock animation, because it loops and nothing has to match it.
- **Theme change** (620ms, `cubic-bezier(0.65, 0, 0.35, 1)`): light and dark both open as a circle from the control that was pressed. It has its own curve so the circle gathers pace slowly enough to follow. A hue change blends over 700ms because `--theme-hue` is a registered number that transitions on the root.

Sliders follow the pointer with no delay. Buttons only press in by 3%, and not at all when they open an overlay, so the overlay is placed against a still button. Cards, forms and tables have no liquid motion.

### Named Rules
**The No Pop-In Rule.** Anything that appears, disappears or moves gets a transition, both ways. Small swaps inside a control are immediate: Button's loading spinner, HoldToDelete's label, SearchInput's clear button and expanded Breadcrumbs. SwapFade animates only the arrival.

**The Reduced Motion Rule.** Under `prefers-reduced-motion`, movement is removed and state changes are immediate. Loading keeps a still or fading indicator.

## Components
### Buttons
Solid pills. Six variants: primary, secondary, destructive (filled), outline, ghost, link. Secondary carries a 1px border (secondary-foreground at 50%) so it reads on the page. Hover shifts the fill to 90% (secondary 80%) opacity, or to the accent tone for outline and ghost. Pressed goes one step deeper (primary, destructive 80%; secondary 70%; outline and ghost a 15% accent-foreground wash), with a 3% press-in scale (motion-safe only). A button that opens a menu, popover, dialog or sheet (`aria-haspopup`) changes colour but keeps its size. `loading` swaps the label for the droplet spinner at the same width, disables the button and sets `aria-busy`; it cannot combine with `asChild`. Focus shows a 2px ring in the ring colour. Disabled drops to 60% opacity with a not-allowed cursor. Sizes: sm, md, lg, icon. Defaults to `type="button"`.

### Toggle
A Radix Switch (`role="switch"`) pill, fixed at 48×28px; `className` cannot resize it, and thumb offsets come from CSS variables (`--toggle-inset`, `--toggle-travel`, `--toggle-squeeze`). It submits `name`/`value` in native forms. The checked track takes the chosen colour (primary, secondary, destructive); `secondary` uses `muted-foreground` so the on track stays visible against the page. Disabled drops to 60% opacity, matching Button. The thumb stretches while pressed and flips with the Toggle timing, and the checked colour floods out from it. Focus shows a 2px ring with a background offset. Optional `label` and `description` sit beside the switch like Checkbox: the label (14px, weight 500) toggles it, the muted description is linked by `aria-describedby`, and a disabled toggle dims both to 60%.

### HoldToDelete (signature)
A destructive hold-to-confirm button that reuses Button's size scale (`size`: sm, md, lg). At rest it is an opaque 15% destructive tint, or the plain card colour inside a danger Card, so its text keeps 4.5:1 on any surface. A fill slides across while held, an optional tremor adds a 0.5px shake, and completion plays a pop (scale 0.97 to 1.02 to 1) with a ring pulse. A visually hidden `hint` (default "Hold to confirm") is linked with `aria-describedby`. While held, by pointer or keyboard, the label swaps to `holdingLabel` (default "Release to cancel"), stacked with the resting label in one grid cell so width never changes, and mirrored in the inverted fill layer. It is visual only (`aria-hidden`), so the accessible name and hint stay stable. The hint renders as a sibling `sr-only` span after the button, so it adds a node next to the button in layout wrappers.

### Forms
**Input, Textarea, Field.** Clean wells with an Input Edge border, 14px radius, 2px focus ring, heights sm/md/lg (32/40/48px). `invalid` gives a destructive border and `aria-invalid`; `readOnly` goes flat on a muted fill; disabled drops to 60%. `leading`/`trailing` adornments (icon, unit, button) sit inside a shell that carries the surface, with the ring on `focus-within`. `Textarea` has `autoGrow`. `Field` wires label, hint and error to the control (`htmlFor`, `aria-describedby`, `aria-invalid`, required marker) through context; one control per Field. Errors open and close with Reveal.

**SearchInput.** An Input with a leading search icon and a clear button that shows once there is text. Escape also clears it.

**Checkbox, RadioGroup.** A 20px box (6px radius) or circle on the same edge as Input. Checked and indeterminate fill primary (destructive when invalid); the tick draws in over 200ms and a radio dot scales in. A `label` and `description` make the whole row the click target; the `card` radio variant outlines the whole card in primary (border plus 1px ring) with a 6% tint when selected; invalid swaps to destructive, disabled goes dashed and muted.

**Select.** Trigger matches Input (same sizes, radius, `aria-invalid`), not Button, with a chevron that rotates on open. Content is an overlay with scroll buttons, collision handling and trigger-width sizing; selected item shows a primary check on the right.

**Slider.** Single or range. An 8px muted track with an Input Edge outline and a solid ink fill, a plain round thumb that scales to 110% while pressed, a 44px touch height, optional ticks and value bubble (inverted like Tooltip), and `color` matching Toggle. The fill follows the pointer with no delay or swelling. Horizontal only.

### Feedback
**Badge, StatusDot.** Badges are flat pills, h-5 or h-6. `subtle` tints the status token with a 1px mixed border and keeps 4.5:1 text; `solid` uses the token with its foreground. Removable badges carry a labelled X. StatusDot uses the droplet so health never relies on colour alone: a whole drop for success, info and neutral, a budding drop for warning, a split drop for destructive. `pulse` pings, motion-safe. It must still be paired with text or an `aria-label`.

**Alert, Banner.** A flat 10% status tint with a 1px mixed border. Title and description stay in `foreground`; the icon is the token mixed 55% into foreground. Destructive and warning use `role="alert"`, others `role="status"`. Banner is the square, full-width compact form.

**Toast.** `Toaster` is mounted once; `toast()` is imperative. Overlay surface with a tone icon and a 2px countdown bar that pauses on hover and focus. Bottom-center on mobile, bottom-right on `sm` and up. 22px radius. It rises as a pill and widens (see Motion), swipe to dismiss, error and warning announced assertively.

**Progress, Spinner, Skeleton.** Progress is a pill track with a solid fill and `tone` primary, success, warning or destructive; with no `value`, two droplets run along the track, merging and splitting. Spinner is two `currentColor` droplets orbiting, joining and parting (Button uses it). Skeleton is a muted block with a soft shimmer, static under reduced motion.

**SwapFade.** Wraps content that follows a selection (a detail panel, a tab body). When `swapKey` changes it remounts and fades in while rising 4px with the Reveal timing; motion-safe only.

### Overlays
**Dialog, ConfirmDialog.** Overlay surface over a 55% black scrim; hairline-separated header and footer, only the body scrolls. Sizes sm/md/lg; below `sm` it becomes a bottom-anchored sheet. 28px radius, Overlay motion, no bounce. `dismissible={false}` disables Escape and outside click; ConfirmDialog sets it for destructive tone and while loading, supports async `onConfirm` with a loading button, and can swap the confirm button for HoldToDelete.

**Sheet.** A Dialog-based panel from the right, left, top or bottom, sliding with the Overlay timing over the same scrim. The corners facing the page are 28px; a full-width side sheet on mobile is square. Its content stays in place until the close animation ends, so keep what it shows in state separately from `open`. Sticky footer that respects the safe area, 40px close button, decorative drag handle on the bottom side. Use a Sheet for secondary tasks that keep page context and a Dialog for blocking decisions. Always give it a title.

**Tooltip, Popover.** Tooltip is inverted (`foreground` on `background`), short and non-interactive, opening on hover and keyboard focus. Disabled triggers need a focusable wrapper. Popover is an overlay surface (`w-72`, `p-4`) for richer content; focus moves in and returns to the trigger.

**DropdownMenu.** Same surface as Select. 36px items with an accent highlight, a 16px gutter for check and radio indicators, right-aligned mono shortcuts, submenus, and a destructive tone (highlight: 14% destructive tint, with text mixed 55% into `foreground`). Works with `Button asChild`, including icon buttons.

### Structure
**Card.** A solid `bg-card` surface with a 24px radius, Lift and no outline; density through `--card-pad` (md 24px, sm 16px). Variants: default, muted, interactive (accent hover, `asChild` link or button), selected (2px inset primary ring and 5% tint; consumers add `aria-pressed` or `aria-current`) and danger (a flat 10% destructive tint with destructive hairlines between rows, so a single row still reads as danger). Header is a two-column grid with a top-right `CardAction`.

**Sidebar.** A floating card-coloured panel (28px radius, 12px from the window edge) with a brand, nav and footer. The current item is one solid ink pill that stretches to the next item. Below 768px it is a top bar whose nav scrolls sideways with faded edges and keeps the current item in view.

**Tabs, SegmentedControl.** Tabs have a hairline under the list and a 3px rounded ink underline that stretches to the next tab; triggers are 44px, the list scrolls with faded edges, and `count` shows a pill. SegmentedControl is a muted pill track with no outline and a solid ink pill that stretches; 2 to 5 options, sm/md/lg, native form value.

**Chip, ChipGroup.** Pill filters. Selected is solid ink; unselected is a secondary fill with a 3:1 edge.

**List.** A divided list on the card surface with a 24px radius, Lift (dropped inside a Card) and no outline; filtered rows use Reveal; an optional header sits on the muted fill.

**BulkHeader, SelectAllCheckbox.** A 48px select-all row, usually a List header. Its label swaps in place to "n selected" and the actions fade in on the right, so nothing shifts. SelectAllCheckbox is the checkbox alone, indeterminate when only some rows are selected. Both read from `useBulkSelection`.

**Accordion, Collapsible.** A divided list with hairlines and no boxes. Triggers are 44px with optional leading icon and trailing summary; the chevron rotates 180deg and content uses Reveal. The focus ring reaches 8px past the trigger on each side, so it never touches the label. Collapsible is the standalone version.

**Table.** Flat scroll wrapper (focusable) on the card surface with a 24px radius and no outline, a muted uppercase header, hairline row dividers and `comfortable` or `compact` density. Rows highlight on hover; `selected` adds a 10% tint and a 2px inset bar. `numeric` cells are right-aligned with tabular numbers. `SortableHead` sets `aria-sort` and is controlled; there is no built-in sorting.

**EmptyState, PageHeader, Breadcrumbs.** EmptyState is a well (20px radius, no outline) with its icon on a droplet shape in Tint, full or compact. PageHeader has an `h1`, a prose-width description, wrapping actions and a breadcrumbs slot. Breadcrumbs take children so any router's link works through `asChild`, collapse the middle past `maxItems`, and mark the current page.

**DescriptionList.** Semantic `dl` of label/value pairs on a grid: muted `dt` terms, foreground `dd` details, baseline-aligned with a 12px column and 6px row gap. `columns` sets term/detail pairs per row (default 1).

### Small parts
**Kbd** is a flat keycap with a 2px bottom edge and mono text; `KbdGroup` lays out combos. **Separator** is a 1px hairline, decorative by default, with an optional centred label. **Avatar** shows initials until an image loads, with a background picked deterministically from the name among five opaque theme-token mixes (primary and the status colours) and no outline; `AvatarGroup` overlaps by 8px and shows `+N`. **InlineCode** is mono text on a 7% foreground fill, with no outline.

## Accessibility
Targets WCAG 2.1 AA, enforced by computed-contrast tests in `src/contrast.test.tsx` for light and dark: 4.5:1 for text (rest, hover and pressed, resting and filled HoldToDelete), 3:1 for control boundaries and Toggle tracks and thumb. Subtle badges, alerts and toast icons are checked with the same colour mixing used in CSS (`badge-contrast.test.tsx` and `contrast.test.tsx`). Disabled controls are WCAG-exempt but must keep at least 2:1; the loading spinner must keep 3:1 against its fill. Known gaps: the amber StatusDot and the warning Progress fill sit below 3:1 against the page, so they must be paired with text or a boundary. The themed tokens are checked at several hues, not only plum, because contrast shifts with hue. White surfaces on the page sit near 1.15:1, which is fine for grouping but never enough to mark a control or a state. Pressed fills darken the page-blended colour, so primary and destructive tokens sit far enough from their foregrounds to hold 4.5:1 at 80%; dark foregrounds on those fills are pure black. Dark destructive uses dark text, like the other dark fills.

## Do's and Don'ts
### Do:
- **Do** take every colour from a theme token, and define it for both `:root` and `.dark`.
- **Do** use solid primary for the current choice and the main action.
- **Do** separate surfaces by tone, and keep an Input Edge border on form controls.
- **Do** keep a visible 2px `ring` focus indicator on every interactive control.
- **Do** animate both the arrival and the departure, using the motion tokens inside `motion-safe:`.
- **Do** reuse the shared overlay and control styles before adding new ones.

### Don't:
- **Don't** add gradients, glows, glass or neon. The Skeleton shimmer is the only exception.
- **Don't** hard-code hex or oklch values in components.
- **Don't** outline cards, lists, tables or panels.
- **Don't** put liquid motion on buttons, cards, forms, tables or dialogs, or add lag to a slider.
- **Don't** use droplets as decoration.
- **Don't** use a pastel tint alone to show what is selected.
- **Don't** add a second brand colour or a second typeface.
- **Don't** use status-coloured text on a status tint, HoldToDelete aside; mix the token into `foreground` instead.
