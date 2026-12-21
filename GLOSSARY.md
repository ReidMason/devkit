# Devkit

Shared engineering standards, configs and pipelines that my Go + React repos consume at a pinned release.

## Language

**Standard**:
A documented requirement in `docs/standards/` that every repo follows.
_Avoid_: Guideline, convention, best practice

**Check**:
The automated, deterministic enforcement of a Standard, run by `check`. A Standard with no Check is advisory.
_Avoid_: Linter, rule, validation

**Conformance**:
A repo passing every Check at a given devkit tag.
_Avoid_: Compliance, health

**API project**:
A repo that is a Go API serving an embedded web app. It is held to the layered-layout **Standard** and its architecture **Checks**; other Go repos get only the base lint **Checks**.
_Avoid_: Profile, template, backend repo

**UI package**:
The npm package built from `packages/ui` that supplies the shared React components and base theme to apps.
_Avoid_: Component library, design system, registry

**Theme token**:
A named semantic colour role (primary, secondary, tertiary, destructive) that components style against and apps may override to build their own theme. Token names are public; token values are not.
_Avoid_: Palette, theme variable, brand colour

**Demo site**:
A fake product built from UI package components in the playground, used to judge how components compose and to test Theme token changes across whole pages.
_Avoid_: Showcase, example app, template

**Hold to delete**:
A destructive control that completes its action only after being held down for a set duration.
_Avoid_: Press-and-hold button, confirm button

**Toggle**:
A control that switches one setting between on and off, with the on state shown in a Theme token colour.
_Avoid_: Switch, checkbox

**Release**:
A devkit tag. One Release versions the pipelines, `check`, the configs and the Standards together.
_Avoid_: Version, bump
