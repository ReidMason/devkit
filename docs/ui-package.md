# Using the UI package

`@reidmason/ui` is the **UI package**: shared React components and a base theme, published to npmjs.com (public, no auth). It needs React 19 and Tailwind 4. It ships form controls, feedback, overlays, layout and typography components; the sections below cover `Button`, `HoldToDelete`, `Toggle`, `Text` and `DescriptionList` in detail. The visual rules behind them are in [DESIGN.md](../packages/ui/DESIGN.md).

## Install

```sh
pnpm add @reidmason/ui
```

Pin a major version (`^1.0.0`) and let Renovate or Dependabot bump minor and patch releases. `react` and `react-dom` are peer dependencies; everything else is bundled.

## Set up the CSS

In the app's `index.css`, after `@import "tailwindcss";` and `@import "./base.css";`:

```css
@import "@reidmason/ui/theme.css";
```

- `theme.css` defines the **Theme tokens** and exposes them to Tailwind, so utilities like `bg-primary` work.
- `theme.css` also declares `@source` for the package, so component classes are generated in the app's build with no extra line. Apps that still have an explicit `@source` for `@reidmason/ui` can remove it.

## Use a component

```tsx
import { Button } from "@reidmason/ui";

<Button variant="destructive" size="sm" onClick={remove}>Delete</Button>
<Button asChild><a href="/docs">Docs</a></Button>
```

`Button` props:

- `variant`: `primary` (default), `secondary`, `destructive`, `outline`, `ghost`, `link`.
- `size`: `sm` (32px), `md` (40px, default), `lg` (48px, larger text), `icon` (40px square).
- `loading`: shows an inline spinner in place of the label (width stays fixed), disables the button and sets `aria-busy`. Not allowed with `asChild`.
- `asChild`: render the child element (link, router link) with button styling.
- `type` defaults to `"button"` so it never submits a form by accident; pass `type="submit"` to submit.
- All native `<button>` props, including `ref` as a plain prop.

`HoldToDelete` is a destructive control that completes only after being held down (mouse, touch, or Space/Enter). Releasing early slides the fill back. Props:

- `onComplete`: called once when the fill completes. The button then stays full and disabled; remount it with a new `key` to reset.
- `holdDuration`: milliseconds to hold (default `1500`).
- `size`: `sm`, `md` (default) or `lg`, matching `Button` heights (32, 40, 48px).
- `hint`: screen-reader-only text announced as the button's description, so assistive tech knows it must be held (default `"Hold to confirm"`). Pass a translation for other languages.
- `holdingLabel`: visual-only text shown in place of the label while held, by pointer or keyboard (default `"Release to cancel"`). It shares a grid cell with the label so the button width does not change, and is hidden from assistive tech; `hint` still carries the screen-reader instruction. The hint is rendered as a sibling `sr-only` `<span>` next to the button (the component returns a fragment), so mind `:first-child`/flex-gap wrappers.
- `tremor`: set `true` to shake the button through the last 40% of the hold (default `false`).
- `children`: the label. Native `<button>` props are accepted except the pointer, key, blur, click and `style` handlers, which the component owns.

```tsx
<HoldToDelete onComplete={remove}>Hold to delete</HoldToDelete>
```

`Toggle` is an iOS-style on/off switch (Radix Switch, `role="switch"`) whose thumb stretches as it slides. It is a fixed 48x28px; `className` cannot resize it. Props:

- `checked` / `onCheckedChange`: controlled use. Omit `checked` for uncontrolled use.
- `defaultChecked`: initial state when uncontrolled (default `false`).
- `color`: Theme token for the on track: `primary` (default), `secondary` or `destructive`. `secondary` paints the track with `muted-foreground` so it stays visible on the page. Disabled toggles drop to 60% opacity, like `Button`.
- `name` / `value`: submit with a native form (a hidden input is rendered inside a `<form>`; sent only when on, `value` defaults to `"on"`). Also `required` and `form`.
- `label` / `description`: Optional visible text beside the switch, laid out and linked like `Checkbox` (the label toggles it, `description` feeds `aria-describedby`, merged with any `aria-describedby` you pass; `id` is generated unless given). `description` renders only alongside a `label`. With a `label`, `className` styles the wrapper (the switch keeps its fixed size); without one, `className` goes to the switch and you pass `aria-label`. Other native `<button>` props are accepted.

```tsx
<Toggle aria-label="Notifications" checked={on} onCheckedChange={setOn} />
```

`Text` takes `size`, `tone`, `measure` and `weight` (`normal` default, or `medium`). Weight is always set, so nested `Text` resets an emphasised parent without `className`.

`DescriptionList`, `DescriptionTerm` and `DescriptionDetail` render semantic `dl`/`dt`/`dd` label/value pairs with muted terms. `DescriptionList` takes `columns` (term/detail pairs per row, default `1`); terms and details are direct children in order.

```tsx
<DescriptionList columns={2}>
  <DescriptionTerm>Status</DescriptionTerm>
  <DescriptionDetail>Airing</DescriptionDetail>
</DescriptionList>
```

`List` animates rows in and out as they are added and removed. Pass each row as a direct child with a stable `key`: a `ListItem`, or a component that renders one. Rows inside fragments count as direct children. A single component that renders several rows still works, but `List` can't see those rows change, so they appear and disappear at once.

```tsx
<List empty={<EmptyState title="No services match" />}>
  {services.map((service) => <ServiceRow key={service.id} service={service} />)}
</List>
```

Import only from `@reidmason/ui`. Do not add a local copy of a component the package provides.

## Customise

From least to most invasive:

1. Set the theme hue on the document root, after the theme import. Primary and every neutral follow it in light and dark; status colours stay fixed. The default is plum (`325`).

   ```css
   :root {
     --theme-hue: 150;
     --theme-chroma: 0.08;
   }
   ```

   `--theme-chroma` (default `0.125`) is optional and softens harsh hues such as green. Both only work on the root, because the light theme is resolved there. A `.dark` section inside a light page picks up the hue. `--theme-hue` must be a plain number: changing it at runtime blends to the new hue over 700ms, passing through the hues between, so go the short way round (from `325` to `365` rather than `5`).

2. Override individual **Theme tokens** the same way:

   ```css
   :root {
     --primary: oklch(0.6 0.2 30);
     --primary-foreground: oklch(0.98 0 0);
   }
   ```

3. Pass `className`. It is merged last and wins over built-in classes.
4. Use `asChild` to change the rendered element.

Tokens: `background`, `foreground`, `primary`, `secondary`, `destructive`, `success`, `warning`, `info`, `muted`, `accent` (each colour with a `-foreground` partner except `background`/`foreground`), plus `card` and `popover` (each with a `-foreground` partner), `field` (the fill for form controls, so they sit cleanly inside cards), `well` (an area set into a surface), `tint` (droplet artwork), `border`, `input`, `ring`, `thumb` (Toggle and Slider thumbs), `lift` (the `shadow-lift` utility) and `radius` (default `1rem`, drives `rounded-sm` to `rounded-4xl`). There are no `sidebar` tokens; apps that need them define their own. Token names are public API; values are not. Components use tokens only, so do not hardcode colours in their place.

## Motion

`theme.css` ships the curve and durations the components share, as CSS variables and Tailwind utilities: `ease-flow` (`--ease-flow`), `ease-theme-change` (`--ease-theme-change`), `ease-droplet-lead` and `ease-droplet-trail`, `delay-toast-content` and `delay-droplet-trail` (`--transition-delay-<name>`) and `duration-<name>` (`--transition-duration-<name>`), where `<name>` is `press`, `stretch-lead`, `stretch-trail`, `toggle-lead`, `toggle-trail`, `toggle-fill`, `toast-in`, `toast-out`, `overlay-in`, `overlay-out`, `reveal`, `reveal-fade`, `tick`, `droplet-turn`, `droplet-pass`, `shimmer`, `hold-pop`, `hold-tremor`, `theme-change` or `hue-change`. Use them behind `motion-safe:`.

`theme.css` also ships three utilities the components use, and apps may too: `shadow-overlay` (the shadow under menus, dialogs and toasts), `shadow-thumb` (Toggle and Slider thumbs) and `scroll-fade-x`, which makes an element scroll sideways and fades only the edges with more to show. An `overflow-*` class in `className` replaces `scroll-fade-x`.

## Dark mode

Add the `.dark` class to an ancestor (usually `<html>`). It overrides the same tokens, and `theme.css` declares `@custom-variant dark (&:is(.dark *));` so Tailwind `dark:` utilities follow the class rather than `prefers-color-scheme`. The app owns the mode and when the class is set. Override dark values under `.dark { ... }`.

`changeThemeFrom(control, update)` opens the new mode as a circle from the control that was pressed. It runs `update` straight away where view transitions aren't supported or reduced motion is on.

```tsx
const control = useRef<HTMLButtonElement>(null);

<Toggle
  ref={control}
  aria-label="Dark mode"
  checked={dark}
  onCheckedChange={() => changeThemeFrom(control.current, () => setDark((current) => !current))}
/>
```

`update` can run a frame after the press, so flip the current mode as above. Passing on the value from `onCheckedChange` loses a quick second press.

## Versioning

Strict semver. The version is the git tag: pushing `ui-vX.Y.Z` publishes version `X.Y.Z`, independent of devkit's `v*` release tags, and `packages/ui/package.json` keeps a placeholder.

- Major: removing or renaming a prop, variant or token.
- Minor: new variants, props or tokens.
- Patch: fixes and visual-only tweaks.
- Deprecated API is marked `@deprecated` in the types for at least one minor release before removal in a major, so editors warn early.

Release notes and upgrade steps for releases that need them are in [ui-releases.md](ui-releases.md).

A component missing from the package is built in the app first and promoted here once a second app needs it. Releases are described in [agents/pipelines.md](agents/pipelines.md#ui-package-release).
