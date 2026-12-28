# Edge Garland

A lightweight, zero-dependency holiday garland frame for websites with natural wire sag, irregular bulb spacing, and controller-style lighting modes.

## Live Demo

https://pitbred.github.io/Edge-Garland/

## Features

- **Three-edge layout**: sagged top wire with subtle side sway on desktop; side strips automatically hide on narrow screens (`< 768px`).
- **Click-through overlay**: `pointer-events: none` so navigation, buttons, and scrollbars remain untouched.
- **Controller modes**: `breath`, `wave`, `chase`, `twinkle`, `sparkle`, and `static`.
- **Built-in popover & persistence**: toggle power (right-click the button or use the popover) and switch modes with `localStorage` persistence.
- **Accessibility**: respects `prefers-reduced-motion` by default.

## Quick Start

```html
<link rel="stylesheet" href="src/garland.css">
<script src="src/garland.js" data-mode="breath" data-bulb-offset="2" defer></script>
```

## Configuration

| Attribute | Values | Default | Description |
| --- | --- | --- | --- |
| `data-mode` | `breath`, `wave`, `chase`, `twinkle`, `sparkle`, `static` | `breath` (`static` if reduced motion) | Initial lighting mode |
| `data-bulb-offset` | number (px) | `2` | Vertical offset of top bulbs below the wire |

## Controls

- **Left-click** the star button in the bottom-right corner to open the mode selector.
- **Right-click** the star button to quickly turn the garland on or off.
- Selected mode and power state are saved in `localStorage`.

## Repository Layout

- `src/garland.css` — styles, lighting animations, responsive rules, and control popover
- `src/garland.js` — SVG wire/bulb generator, `localStorage` state, and UI controls
- `docs/index.html` — live demo page for GitHub Pages
- `LICENSE` — MIT

## License

MIT