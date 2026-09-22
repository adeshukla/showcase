# Fonts

One file per route pairing. A layout imports **only its own pairing**, which is
how the "2 families per route" budget is enforced structurally rather than by
discipline (docs/03-design-system.md §2).

Every pairing exports `display` and `body`; both declare the CSS variables the
token layer consumes (`--font-display-face`, `--font-body-face`). Only the
display face is preloaded.

Verso is on an **interim** pairing — see docs/DECISIONS.md, 2026-09-12.
