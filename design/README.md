# Design

> Prototype UX design, v1 (13 Dec 2026). CC BY 4.0. All case data, names and numbers on the boards are fictional samples. See the [DISCLAIMER](../DISCLAIMER.md).

- [`screens/`](screens/): 30 design boards (`*.dc.html`). The list of every board is in [docs/screens-and-flows.md](../docs/screens-and-flows.md).
- [`canvas.json`](canvas.json): the canvas layout, with each board's position, size and title.
- `screenshots/`: PNG exports of each board (to be added).

## About the board files

The boards are source files for a design canvas tool. They are HTML with template placeholders (`{{ … }}`) and load a viewer runtime (`support.js`) that is **not included** in this repository, so opening them directly in a browser will not render them fully. The readable content (copy, structure and styles) is all in the files. PNG screenshots will be added for easy viewing.

Fonts (Inter, Space Grotesk, Noto Sans Kannada) load from Google Fonts under the SIL Open Font License; they are not bundled here.
