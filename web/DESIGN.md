# Pagewise design notes

The idea is a **marked page**: the answer reads like a textbook, and the evidence sits in the margin where a student would pencil a note. Tokens and component styles live in `src/app/globals.css`.

## Colour
- Neutrals are cool and tonal. Surfaces stack `page` < `paper`, with `low` and `mid` for wells. Separate areas with tone first, a hairline second, a shadow only for things that float.
- `primary` (blue) is for the one main action and for selection.
- Each subject owns a colour, a shape and an icon (`src/lib/subjectTheme.ts`, `src/lib/shapes.ts`). Use all three together, through `SubjectShape` or `SubjectTag`, so colour never carries the meaning alone.
- Amber is the highlighter. It marks cited text and "not in the textbooks", nothing decorative.
- Dark mode has its own values under `[data-theme="dark"]`. Add new tokens to both.

## Type
Google Sans Flex. Headlines use tight tracking and the rounded axis; answers are 16.5px at a 68-character measure. Sentence case everywhere. No uppercase labels.

## Logo
An open book shaped like a speech bubble, with one line highlighted. Use the `Logo` component; pass `className="on-color"` on coloured panels. `src/app/icon.svg` is the same drawing for the browser tab.

Older identifiers keep the `dumroo` prefix on purpose: saved settings, cookies and demo emails depend on them.

## Shape
Resting controls are pills. Selected ones tighten to a small radius. Containers are 28 to 36px. Do not put a card inside a card.

## Motion
- Only `transform`, `opacity`, `clip-path` and small radius or colour changes.
- Curves: `--ease-out` for things arriving, `--ease-in-out` for things moving on screen, `--ease-drawer` for panels, `--ease-spring` for subject shapes.
- Feedback under 200ms, panels under 500ms. Nothing animates on typing or on a repeated keyboard action.
- Hover motion sits behind `(hover: hover) and (pointer: fine)`. Reduced motion keeps fades and drops travel.

## Maths
`katex` must stay on the same version line that `rehype-katex` renders with (0.16). Version 0.19 renamed its size classes, and with mismatched versions fractions collapse and subscripts render full size.
