# Apexline design

The look is called Line. One idea runs through the app: a thin racing line with a single bright dot that marks now. It is the season so far, the weekend timeline, the replay scrubber, and the circuit outline while something loads.

Tokens live in `tokens/`, shared classes in `tokens/ui.css`, shared components in `ui_kits/pitwall/Kit.jsx` (`window.PW.ui`). Use those before writing new styles. Each screen keeps its own few rules in an injected style tag, and every tag needs its own id.

## Color

- Planes are neutral graphite, in dark and light. Cards sit on the window with no border.
- `--accent` is rare. It marks what is live now, the dot on the line, keyboard focus and the driver you follow. Nothing else.
- The primary button is ink (`--text-1` on the plane), one per view.
- Green, amber and red appear beside words or on timing data, never as the only signal.
- Team colors go on small markers and chart lines. When teammates share a chart, the second line is dashed.
- No gradients, glows, colored side bars or cards inside cards.

| | Dark | Light |
|---|---|---|
| Window | `#0f0f11` | `#f2f2f4` |
| Card | `#18181b` | `#ffffff` |
| Text | `#f4f4f5` | `#151518` |
| Highlight | `#ff5cad` | `#c4176f` |

People choose System, Light or Dark, and a magenta, blue, purple or orange highlight. Live racing is always dark so the video reads well.

## Type

Archivo at 400, 500 and 600, bundled in `assets/fonts/`. Sentence case everywhere. Numbers are tabular so timing columns line up. There is no separate mono font.

## Shape and space

- Radii: 7 to 10px on controls, 12 to 16px on cards.
- Gap between cards: 16px. Content stops growing at 1580px.
- Neighboring columns end together: let lists or the last card take up the slack. Size sections to what they hold.

## Drivers

- Drivers are always shown waist up. Never head to toe, and never just a head.
- Rows, lists and pickers use `Portrait`: the crop on a small tile.
- Heroes use `Figure`: the same crop, larger, cut out and flush with the card's bottom edge. 130 to 390 px tall, with the numbers kept together beside it (`Stats isClose`).
- Check photo cards at 1840 px wide as well as 1120 and 1440.

## Motion

One spring (`--ease-spring`, 420ms), used when something changes place. Hover and press take 140ms. With Reduce Motion on, things appear in their final place and the loading dot stays still.

## Every state

Each screen covers loading, empty, offline, failed and signed out. Say what happened in plain words and offer the one action that helps. Show a dash for a missing number. Never leave a blank panel.

Check changes at 1120, 1440 and 1920 wide, in both themes. The window's smallest size is 1120 by 720.
