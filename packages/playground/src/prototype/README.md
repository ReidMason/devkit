# PROTOTYPE: UI directions (throwaway)

Three looks for the demo site on the existing route, switchable via `?variant=`. Question: what should `@reidmason/ui` look and feel like?

- `calm` (round 3): 5/10 between Sigil and Tension. Same tokens as `fluid`, movement by stretching only, no blob filters on selection
- `refined` (round 5): Calm with flat ink selection, planes instead of outlines, tighter type, droplet status and empty states
- `joined` (round 5): `refined` plus a deep sidebar and tabs whose selection fuses into the surface it opens
- Rejected in round 4, removed: two-hue gradient glow and a separate heading font
- `fluid` (round 2): Sigil's clean layout, liquid motion in the library components, plum default. See `#/motion`
- `lumen`: glass tiles whose edges are all lit by one shared light (the pointer)
- `tension`: surface tension; state changes stretch, merge and split like liquid
- `sigil`: an app name seeds the palette and the contour artwork

Run `just playground`, open `/?variant=lumen#/dashboard`, use the bottom bar or arrow keys. Not production code: no tests.
