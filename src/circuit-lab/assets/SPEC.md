# VirtualLab circuit components: technical spec (v1.0.0)

## Shared tile

- Every SVG is `width="120" height="120" viewBox="0 0 120 120"`, transparent background.
- Grid unit is 20, so the tile is 6 x 6 cells.
- Centre / rotation origin: **(60, 60)**, which is a grid intersection.
- Terminal `a` is at **(20, 60)** (grid 1,3) and terminal `b` at **(100, 60)** (grid 5,3) for all six components. Terminal pad radius is 5 (suggested hit radius 10).
- The tile is square so a 90-degree turn never changes its bounding box.

## Rotation

Allowed: 0, 90, 180, 270 (clockwise). Rotate about (60, 60): `rotate(<deg> 60 60)` in SVG, or `transform-origin: 50% 50%` in CSS.

| Rotation | Terminal a | Terminal b |
|---|---|---|
| 0 | (20, 60) | (100, 60) |
| 90 | (60, 20) | (60, 100) |
| 180 | (100, 60) | (20, 60) |
| 270 | (60, 100) | (60, 20) |

Terminal coordinates are in tile units. At scale `s`, the position is `terminal * s` from the tile's top-left, so no value changes unpredictably. Every rotated position stays on a grid intersection.

## Components

| Component | File(s) | Notes |
|---|---|---|
| Battery | `svg/battery.svg` | `a` = negative (blue pad, short thick plate), `b` = positive (red pad, long thin plate). Polarity matters. |
| Resistor | `svg/resistor.svg` | Zigzag in a rounded housing. Terminals interchangeable. |
| Ammeter | `svg/ammeter.svg` | Circular instrument, letter A. |
| Voltmeter | `svg/voltmeter.svg` | Circular instrument, letter V. |
| Switch | `svg/switch-open.svg`, `svg/switch-closed.svg` | Same terminals and bounds in both states; swap the file only. |
| Light bulb | `svg/bulb-off.svg`, `svg/bulb-on.svg` | Glow stays inside the tile (16 to 104), never clipped. |

Meters and the bulb are drawn as non-polar. Polarity markings for meters can be added later without moving any terminal.

## Integration notes

- Terminals are tagged `data-vl-terminal="a|b"` on the pad circles. The manifest is the source of truth for coordinates.
- Meter letters sit in `<g data-vl-glyph>` centred on (60, 60). To keep them upright, apply `rotate(-<deg> 60 60)` to that group.
- No `id` attributes, gradients or `<defs>`, so multiple instances can be inlined without id collisions.
- Letters and polarity marks are paths, not text, so no font dependency.
- Palette: ink `#1F2D3D`, body `#F4F7FA`, secondary `#8FA3B8`, positive `#D8343B`, negative `#2F6FDB`, glow `#FFC93C`, filament `#C26A00`. Strokes are 3 (main), 2.5 (pads, plates) and 1.5 (bezel detail).

## Not included yet

Connecting wires (straight, horizontal, vertical, right-angle) are deferred to the next batch, as requested.
