<img src="static/brand/logo-terang.svg" alt="Diffusora logo" width="160" />

# Diffusora

Diffusora makes layered CSS `box-shadow` values in your browser. Compose the layers or paste CSS you already have, preview them on sample components and backgrounds, keep an elevation scale in scale mode, then copy or download the result. There is no account, and your design is never sent to a server.

The interface is in Indonesian (`/id/`) and English (`/en/`). This is a standalone version of `apps/diffusora` from [FaLjourney/core](https://github.com/FaLjourney/core) with its own design: it needs none of the monorepo packages, and share links from the original open here with the same shadow.

## Features

- Layered shadows: add, duplicate, reorder, and delete up to 8 layers, each with offset, blur, spread, colour, opacity, and inset options.
- Presets: neutral starting points (Tenang, Melayang, Tajam, Cekung) and a separate expressive group (Indigo senja, Bara). Preset names follow the interface language.
- A lamp on the edge of the stage: drag it, and the shadow of every unlocked layer falls away from the light. Angle and distance can be typed too.
- Two modes: a single shadow token, and an elevation scale of 3–8 levels where each level has its own layers and editable token name. Switching modes does not overwrite the other mode.
- A dark version of every shadow, worked out from the light one and exported with it. Colour and opacity can be adjusted per layer; see [Dark version](#dark-version).
- Starting from existing CSS: paste a `box-shadow` value, a declaration, class rules, or custom properties. One shadow replaces the layers being edited; three to eight become a scale. The dialog says what will happen, and what had to be rounded or dropped, before anything changes.
- Preview components (card, button, modal, text) over light, dark, coloured, patterned, shader, and custom backgrounds.
- The exported code is always on screen, with the numbers of the selected layer in the colours of their controls.
- Warnings for likely performance or readability problems.
- Shareable state: the full design is encoded in a versioned URL hash (`#d=…`). A valid link wins over the local save and never overwrites it until you edit; a broken link is rejected as a whole and explained.
- Automatic local saving, undo/redo, and a reset that clears the save and the hash but can still be undone.
- Export as plain CSS, a bare `box-shadow` declaration, CSS custom properties, a Tailwind CSS v4 theme, or DTCG design tokens (JSON).
- A user guide on its own screen, opened from the top bar: six steps with a map of the tool, how to use each export format, starting from existing CSS, making a scale or a dark version, and the keyboard shortcuts. `/id/#panduan` or `/en/#panduan` opens it directly.

## Design

Five numbers make a shadow, and each one has its own colour from the palette. The same colour marks that number in the control band, in the exported code, and in the drawing below the tool. Everything else stays neutral, so the shadow is what you look at.

| Number   | Colour    |
| -------- | --------- |
| Offset X | `#7400b8` |
| Offset Y | `#6930c3` |
| Blur     | `#5e60ce` |
| Spread   | `#5390d9` |
| Opacity  | `#4ea8de` |

The palette is defined once, at the top of `src/app.css`; the static images and the dusk shader carry their own copies. Text on it is white on the first three and dark on the two blues, which keeps every label at 4.5:1 or better.

The whole tool fits one screen on desktops and tablets, from edge to edge; the stage takes whatever height is left. Only the layer list and the code box scroll, once they hold more than fits.

| Screen                       | Arrangement                                              | Fits from  |
| ---------------------------- | -------------------------------------------------------- | ---------- |
| Phone, below 768px           | One scrolling column with the stage pinned to the top    | –          |
| Tablet upright, 768px and up | Stage, colour band, then layers and light side by side   | 768 × 900  |
| Landscape, 1024px and up     | Stage with layers and light beside it, colour band below | 1024 × 575 |

Smaller windows scroll the page instead of cutting controls off.

## Dark version

The light and dark versions share their geometry: offset, blur, spread, and inset. Only the colour and opacity of each layer differ.

- The dark colour and opacity of a layer are derived from the light ones until you edit them, each on its own. Very dark colours and greys become black at three times the opacity, up to 100%, because they would vanish or glow on a dark background. Vivid colours and white are meant to glow and stay as they are.
- An edge line, 1px of white at 10%, sits in front of the layers so the component stays visible on a dark background. It can be switched off.
- The preview background decides which version is shown and edited: dark on the dark background or on a custom colour with a luminance below 0.06, light on all the others. Turning the dark version on moves the preview to the dark background, and turning it off moves it back.
- CSS and custom properties repeat their rules under `@media (prefers-color-scheme: dark)`, `.dark`, or `[data-theme='dark']`. The Tailwind theme does the same through intermediate `--elevation-*` variables, because a theme value cannot change with the colour scheme; Tailwind's shadow colour utilities (`shadow-red-500`) have no effect on such a token. DTCG gets a `light` and a `dark` group. A bare declaration holds only the version on screen, because two of them in one rule would override each other.

The settings are in `DesignState.dark`; a layer has its own `dark` field only after its dark colour or opacity was edited, and it holds only what was edited. Saves and links from before this feature have neither, so they open as they always did, with the dark version off. The document is still version 2.

## Running locally

Needs Node.js 24.

```sh
npm install
npm run dev
```

| Command           | What it does                                                                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`   | Type and Svelte diagnostics                                                                                                                   |
| `npm run lint`    | Prettier and ESLint                                                                                                                           |
| `npm test`        | Tests for the shadow model, CSS import, preview warnings, history, saving, code highlighting, finger drags, and the labels named in the guide |
| `npm run build`   | Static site in `build/`                                                                                                                       |
| `npm run preview` | Serve the last build                                                                                                                          |

The build is static (SvelteKit with adapter-static). `vercel.json` holds the security headers for deploying to Vercel.

## Where things are

- `src/lib/shadow.ts`: the shadow model as pure functions (CSS, scale, dark version, exports, share links).
- `src/lib/import.ts`: reads pasted CSS into layers and token names. The text is only data: it never becomes HTML or a stylesheet.
- `src/lib/preview.ts`: the colours of the sample and its background, the warning when the two are almost the same, and which backgrounds count as dark.
- `src/lib/design.svelte.ts`: the design being edited, with its history, saving, and export output.
- `src/lib/highlight.ts`: finds the selected layer's numbers in the exported code.
- `src/lib/scrub.ts`: sideways finger drags on sliders, so scrolling over one never changes it.
- `src/lib/components/`: one file per part of the screen, each with its own styles. `Fader.svelte` is one block of the colour band, `Lamp.svelte` the light on the stage.
- `src/app.css`: the palette, colour tokens, and shared controls.
- `src/lib/text.ts`: every interface string in both languages, the guide included. Rename a button and `npm test` fails until the guide uses the new name.

## Privacy

Your design stays on your device, in local storage and in the share links you create. Anyone who receives a link can see the parameters inside it.

Aggregate analytics (product, page path, language, and export type only) are off unless `PUBLIC_ANALYTICS_ENDPOINT` is set at build time. They use no cookies and honour Do Not Track. The `connect-src 'self'` rule in `vercel.json` allows same-origin endpoints only; add your host there to use another one.

## Credits

The patterned preview background is the Low-poly × Galaksi pattern (seed 73114) generated with [Valchora](https://valchora.vercel.app). Its light and dark variants follow the page theme. The dusk shader is hand-written for Diffusora.

## Licence

The code is licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only). Shadows, tokens, and anything else you make with Diffusora are yours to use, including commercially, without attribution.
