# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Reid, building personal apps on the devkit stack (Go backend, React 19 frontend). The job: drop in consistent, themeable UI primitives instead of rebuilding them per app.

## Product Purpose
`@reidmason/ui` is a shared React component package published to npm (tags `ui-vX.Y.Z`). It exists so every app looks and behaves the same, driven by one token set. Success: a new app gets a coherent UI by installing the package and importing `theme.css`.

## Positioning
One opinionated, small, themeable look shared across all of Reid's apps. Not a general-purpose library; it covers what these apps need.

## Operating Context
- pnpm monorepo: `packages/ui` (the library) and `packages/playground` (Vite app for viewing components).
- React 19, Tailwind 4, cva, Radix Slot, clsx, tailwind-merge.
- Theming through CSS variable tokens in `theme.css` (oklch, `.dark` class override; `theme.css` also declares `@custom-variant dark` so consumer `dark:` utilities follow the `.dark` class). Components use tokens only.
- Rationale recorded in `docs/adr/0003-shared-ui-package.md` and `docs/ui-package.md`.

## Capabilities and Constraints
- Components today: Heading, Text, Eyebrow, InlineCode, TextLink, Prose, Button, Toggle, HoldToDelete, Input, SearchInput, Textarea, Field, Checkbox, RadioGroup, Select, Slider, Chip, ChipGroup, Badge, StatusDot, Card, Alert, Banner, Dialog, ConfirmDialog, Sheet, Tabs, SegmentedControl, Tooltip, Popover, DropdownMenu, Toast, Accordion, Collapsible, Progress, Spinner, Skeleton, SwapFade, List, BulkHeader, SelectAllCheckbox, Table, DescriptionList, Sidebar, EmptyState, PageHeader, Breadcrumbs, Kbd, Separator, Avatar.
- Work is tracked in GitHub issues on ReidMason/devkit.
- Undecided: whether the public npm audience matters beyond Reid's own apps.

## Evidence on Hand
No user research, testimonials or analytics. The playground is the only demo surface.

## Product Principles
- Consistency across apps beats per-app customisation.
- Tokens are the only source of colour; components never hard-code it.
- Keep the surface small: add a component when an app needs it.
- Interactive states (focus, disabled, loading, dark mode) are part of the component, not extras.

## Accessibility & Inclusion
Target WCAG 2.1 AA: contrast, visible focus, keyboard operation and screen-reader labelling. Known gaps are listed under Accessibility in [DESIGN.md](DESIGN.md#accessibility).
