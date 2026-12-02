# Intention Space Cube

An interactive 2×2 cube used as a metaphor for **Intention Space**, from [IntentixLab](https://intentixlab.com).

Every application is a mix of six dimensions. Each one is a face of the cube:

| Face | Colour | Dimension |
|---|---|---|
| D (base) | White | Passion / Architecture |
| R | Orange | Intentions |
| B | Blue | Pulses |
| U (top) | Yellow | Signals |
| F | Green | Design Nodes (DN) |
| L | Brown | CPUX |

A 2×2 has no centre pieces. It has only eight corners, and each corner carries three dimensions. From any angle you see at least two faces, so every view of an application is a mix. Solving the cube aligns the dimensions without separating them.

## Pages

- `index.html`: the cube, the six dimensions, and how to read the metaphor.
- `guide.html`: a three-stage 2×2 beginner method (Architecture first), shown one step at a time, with "Run on cube" buttons, set-up drills and playable solutions.

## Features

- Pick a face (`U D R L F B`, or the whole cube with `x y z`), then pick a turn: ↻ 90°, 180° or ↺ 90°
- Drag to rotate the view, and double-click to reset it
- Keyboard: a face letter turns that face, adding Shift makes it prime, and Ctrl/Cmd+Z undoes
- Scramble, undo, reset, a move counter, and an unfolded six-face view
- Dimension labels on the stickers, which you can switch off
- Plain HTML, CSS and JavaScript with no build step and no dependencies (only Google Fonts loads from outside)

## Publishing with the main site

The public entry pages are `index.md` and `guide.md`. The section label and order live in `_meta.json`; the home page also links to the section.

The standalone interactive HTML and its CSS/JavaScript live in `static/intention-cube/app/`. The standard build copies them into `dist/intention-cube/app/`, and the Markdown pages embed them in frames to keep the cube styles separate from the site's navigation. Edit these static files to change the simulator or the detailed six-dimension article.

Run `npm run build` from the site root. The existing GitHub Pages workflow publishes `dist/`; no separate repository or installation is needed. README files and private (`_` or `.` prefixed) content paths are excluded from page generation, navigation, search and the sitemap. This README and `tools/` remain local documentation and verification sources.

## Reusing the cube

```html
<link rel="stylesheet" href="assets/style.css">
<div id="cube"></div>
<script src="assets/cube.js"></script>
<script>
  const cube = IntentionCube.mount(document.getElementById('cube'));
  cube.run("R U R' U'");   // animate an algorithm
  cube.setup("R U R' U'"); // reset, then apply a set-up without recording it
  cube.onChange(s => console.log(s.solved, s.history));
</script>
```

Change the names, colours or short labels of the dimensions in `DIMS` at the top of `assets/cube.js`.

## Scope

This is a teaching metaphor, not a formal model of Intention Space or Context Dynamic Algebra.

## A small result

Look at any three mutually adjacent faces of a scrambled 2×2. You always see at least one colour from each pair of opposite faces. Every corner carries one colour from each pair, and the corner pointing at you shows all three of its stickers. `tools/verify_three_faces.py` checks all 3,674,160 positions exhaustively and runs in about 12 seconds.
