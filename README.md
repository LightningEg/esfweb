# Egyptian Social Fabric, the Website

The site at https://egyptiansocialfabric.com. Plain HTML, CSS and JavaScript, with no build step and no trackers.

## Run It

    python3 -m http.server 8000

Then open http://localhost:8000. Opening the files directly will not work, because the scripts are modules.

## Where Things Are

| Path | What it is |
|---|---|
| `index.html` | The homepage: header, the story, what we want, the library |
| `lightning/` | Inside Lightning, in Lightning's own style |
| `assets/js/cloth.js` | The cloth: a WebGL shader that draws real warp and weft |
| `assets/js/home.js` | The scroll story, the cartridges and the loom card |
| `assets/img/weave.png` | Seven 128 × 128 pictures side by side. White means the light thread is on top |
| `CNAME` | The domain for GitHub Pages |

## Rules

- The parent is black and bone only. Each tool brings its own colours.
- Arabic is never smaller than the English beside it.
- The page must read fully without WebGL, without JavaScript and with reduced motion.
- Write every change in `CHANGELOG.md`. Dates are yyyy-mm-dd.

Fonts are Handjet, Alexandria, Bricolage Grotesque and Manrope, under the SIL Open Font License.
