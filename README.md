# Pasan Kaluarachchi

[Portfolio](https://pxn-ai.github.io/) · [Projects](https://pxn-ai.github.io/projects/) · [Interactive lab](https://pxn-ai.github.io/lab/)

An Astro static site with a React lab. The homepage, collection and individual project pages ship without React. Only the 3D tab loads Three.js.

## Working locally

Use Node 22.14 or newer and run `npm ci` followed by `npm run dev`. Run `npm test` for the project data, radio and maze checks. To preview the production output, run `npm run build` and `npm run preview`.

The project list, galleries and links live in `src/data/projects.json`. The first three entries are featured. Keep slugs stable to preserve links. The education, achievements and toolbox sections use `src/data/background.json`. Images, the CV and Archivo are in `assets/`.

## Publishing with GitHub Pages

The existing Pages setup serves the root of `main`. After editing the source, run `npm run sync` and commit the regenerated files together with the source. The sync script copies the built home, project and lab routes, favicon and bundles from `dist/`. It leaves the original assets and `.nojekyll` in place. If retiring a project, remove its old generated route or provide a redirect.

The browser tests use Chrome and Playwright. Serve the generated site on port 4010 with `python3 -m http.server 4010 --bind 127.0.0.1 --directory dist` and run `node tests/browser.mjs` from another terminal. CI exercises desktop, tablet and phone layouts.

## Lab and credits

The annotated renders and the top copper image come from the Endurance board. The rotatable six-layer illustration approximates component positions and layer spacing. The linked Altium project is the source of truth for board geometry. The radio illustration simulates uncoded symbol decisions. The maze illustrates flood fill with complete knowledge of the walls.

Archivo is licensed under the SIL Open Font License in `assets/fonts/Archivo-OFL.txt`. All portfolio photos, renders and screenshots are from projects I worked on.
