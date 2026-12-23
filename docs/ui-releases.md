# UI package releases

Notes for `@reidmason/ui` releases that need more than the generated GitHub release notes. Newest first.

## 1.0.0 (upgrading from 0.4)

The whole package has a new look: flat, rounded surfaces with no outlines, one theme colour, and shared motion. It is a major release because the `tertiary` colour and the deprecated `icon` prop on `Badge` are gone. Everything else keeps its props.

### New

- **Theme from one hue.** `--theme-hue` recolours primary and every neutral in light and dark; `--theme-chroma` softens harsh hues. Changing the hue at runtime blends over 700ms.
- **`changeThemeFrom(control, update)`** switches light and dark as a circle opening from the pressed control. Pass the control's element and a function that flips the mode. See [Dark mode](ui-package.md#dark-mode).
- **New tokens:** `well`, `tint`, `lift`, and the motion durations and curves listed under [Motion](ui-package.md#motion).
- **Motion.** Selections stretch between items, toasts rise and widen, loaders are droplets, and errors, list rows and collapsible content open and close smoothly. Reduced motion turns movement off.
- **Mobile nav** keeps the current Sidebar item in view.

### Fixed

- `SearchInput` no longer shows two clear buttons in WebKit.

### Upgrade steps

1. **Replace `tertiary`.** It is removed from `Button`, `Badge` and `StatusDot` (`variant`) and `Toggle` and `Slider` (`color`), so TypeScript flags each use. Use `primary` for emphasis, `secondary` for quieter controls (`neutral` on `Badge` and `StatusDot`), or a status colour if it means one. The `--tertiary` and `--tertiary-foreground` tokens and utilities such as `bg-tertiary` are gone too, and nothing warns about those: search your CSS and class names.
2. **Check your theme.** The default is now plum (`--theme-hue: 325`) instead of blue, and `--radius` is `1rem` instead of `0.625rem`. Set `--theme-hue` to choose another colour. Tokens you already override still win, but they no longer match neutrals tinted by the hue, so prefer the hue where you can. To keep tighter corners, set `--radius: 0.625rem`; buttons, chips and selections stay pills.
3. **Change `StatusDot` colour overrides from `bg-*` to `text-*`.** The dot is now drawn in the text colour; a `bg-*` class only paints a box behind it. Leave at least 4px beside it, because warning and destructive dots reach about 2px past their box.
4. **Expect different `Avatar` colours.** Names now map to five colours instead of six, so many people change colour. There is no setting to keep the old ones.
5. **Check `Field` overrides.** It is a flex column instead of a grid, so grid classes such as `grid-cols-2` on it do nothing. Use `flex-row`, or put the grid inside it.
6. **Check `List` with `empty`.** It adds a wrapper `<div>` around the list and the empty content, so selectors such as `parent > ul` stop matching, and a parent's grid or flex rules apply to the wrapper. Give rows stable `key`s so they can animate out, and pass them as direct children (fragments are fine): rows rendered together by one component change at once. A fragment with no rows now counts as empty.
7. **Check layout.** `Card` padding is larger (`md` 24px, `sm` 16px), and from 768px the `Sidebar` floats 12px from the window edge. Remove borders you added around cards, lists or tables to match the old look.
8. **Check tests.** Closing rows, errors, collapsible content and `BulkHeader` actions stay in the page until their animation ends. They are `inert` and hidden from `getByRole`, but `getByText` still finds them.
9. **Buttons that open an overlay** no longer shrink when pressed.
10. **Replace `icon` on `Badge`.** Use `dot` for status. For any other icon, put it in the children: `<Badge><Icon aria-hidden className="size-3.5" /> Synced</Badge>`.
