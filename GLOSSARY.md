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

**Release**:
A devkit tag. One Release versions the pipelines, `check`, the configs and the Standards together.
_Avoid_: Version, bump
