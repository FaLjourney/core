<img src="static/brand/logo-terang.svg" alt="Diffusora logo" width="160" />

# Diffusora

Diffusora is a browser-based generator for layered CSS `box-shadow` values. You compose shadow layers, preview them on sample components and backgrounds, build a consistent elevation scale in a separate scale mode, and copy or download the result. It runs entirely in the browser: no account, no server-side processing of your design.

Diffusora is one of a family of small design tools. Its interface is available in Indonesian (`/id/`) and English (`/en/`).

## Features (V1)

- Layered shadows: add, duplicate, reorder, and delete up to 8 layers, each with offset, blur, spread, colour, opacity, and inset options.
- Presets: neutral starting points (Tenang, Melayang, Tajam, Cekung) and a separate expressive group (Indigo senja, Bara). Preset names stay in Indonesian in both interfaces.
- Light direction controls that recompute layer offsets from an angle and distance, with per-layer locking.
- Two modes kept side by side: a single shadow token and an elevation scale of 3–8 levels (`shadow-xs` to `shadow-xl` by default), each level with its own layers and editable token name. Switching modes never overwrites the other; presets and exports follow the active mode.
- Preview components (card, button, modal, text) over light, dark, coloured, patterned, shader, and custom backgrounds.
- Rule-based warnings for likely performance or readability problems, such as very large blur radii or shadows that are nearly invisible on the chosen background.
- Shareable state: the full design is encoded in a versioned URL hash (`#d=…`). A valid shared link takes precedence over the locally saved design; a broken link is rejected as a whole and explained, never partially applied.
- Automatic local saving in the browser, with undo/redo and a reset that clears the save.
- Light, dark, and system theme modes; the choice is stored under a key shared across the tool family.

## Export formats

The current shadow and elevation scale can be copied or downloaded as:

- Plain CSS (`box-shadow` declarations)
- CSS custom properties
- Tailwind CSS v4 theme variables
- DTCG design tokens (JSON, structured shadow values)

Token and class names are editable before export.

## Privacy

Your design never leaves your device. State is stored in your browser's local storage and in share links you create yourself; anyone who receives a share link can see the design parameters inside it.

The app can optionally send aggregate analytics events (product, page path, language, and export type only). This is off unless an analytics endpoint is configured at build time via `PUBLIC_ANALYTICS_ENDPOINT`, uses no cookies, and honours Do Not Track.

## Running locally

Diffusora is an npm workspace in the `core` monorepo. From the repository root:

```sh
npm install
npm run dev --workspace=diffusora
```

Other workspace commands:

```sh
npm run check --workspace=diffusora   # type and Svelte diagnostics
npm run lint --workspace=diffusora    # Prettier and ESLint
npm run test --workspace=diffusora    # unit tests for the shadow model
npm run build --workspace=diffusora   # static build in apps/diffusora/build
```

The build is fully static (SvelteKit with adapter-static); there is no server component.

## Credits

The patterned preview background is the Carina Nebula × Galaksi pattern generated with [Valchora](https://valchora.vercel.app), a sibling tool in the same family. The dusk shader preview background is hand-written for Diffusora.

## Licence

The code is licensed under the [GNU Affero General Public License v3.0](../../LICENSE) (AGPL-3.0-only).

Shadows, tokens, and other output you generate with Diffusora are yours: free to use, including commercially, without attribution.
