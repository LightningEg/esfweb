# Egyptian Social Fabric, the Website

The site at https://egyptiansocialfabric.com. Plain HTML, CSS and JavaScript, with no build step and no trackers. The homepage asks GitHub for the open problems.

## Run It

    python3 -m http.server 8000

Then open http://localhost:8000. Opening the files directly will not work, because the scripts are modules.

## Where Things Are

| Path | What it is |
|---|---|
| `index.html` | The homepage: the grid, which turns into the library, then the weavers and what we want |
| `weavers/` | The directory and one page per weaver. Generated, so don't edit it by hand |
| `lightning/` | Inside Lightning, in Lightning's own style |
| `data/weavers.json` | Who the weavers are and what they made. The grid and the directory both come from it |
| `assets/js/grid.js` | The cloth of tiles: the scarab, the jigsaw pieces and the library, in WebGL2 |
| `assets/js/weave.js` | Turns a name into a woven pattern. The site and the generator share it |
| `assets/js/home.js` | Everything else on the homepage |
| `tools/weavers.mjs` | Writes the directory, the pages and the pictures LinkedIn shows |
| `CNAME` | The domain for GitHub Pages |

## Add a Weaver

People ask with the "Add me as a weaver" form in Issues. Only add someone, or their LinkedIn, background and words, when they gave it themselves.

1. Add them to `data/weavers.json`. `crafts` come from Code, Design, Arabic, Testing, Money and Writing. Each thing in `made` with a `problem` becomes a piece on the grid.
2. Run `node tools/weavers.mjs` (Node 20 or newer, nothing to install). Add `--check` to see whether the pages are current.
3. Commit what it wrote.

A page stays out of search engines until its weaver adds a LinkedIn or their own words.

## Put a Problem on the Grid

"Add it" on the homepage opens an issue with the problem as its title. Give the issue the `help wanted` label and it shows on everyone's grid as an open piece, within about ten minutes. Close the issue or remove the label to take it off. When someone solves it, add it to their `made` list.

## Rules

- The parent is black and bone only. Each tool brings its own colours.
- Arabic is never smaller than the English beside it.
- The page must read fully without WebGL, without JavaScript and with reduced motion.
- The grid shows only problems the tools really solve and people who really worked on them.
- Write every change in `CHANGELOG.md`. Dates are yyyy-mm-dd.

Fonts are Handjet, Alexandria, Bricolage Grotesque and Manrope, under the SIL Open Font License.
