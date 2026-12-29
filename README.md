# Horse Breed Atlas

Horse breeds compared: size, colours and origin. https://horsebreedatlas.com

Push to `main` publishes the site.

## Adding a breed
1. Add it, with sources, to `js/breeds.js`.
2. Add a name and drawing hint to `tools/hints.json`, then run
   `.venv/bin/python tools/gen_horse.py <id>` (needs `GEMINI_API_KEY` from Google AI Studio).
3. `.venv/bin/python tools/process_images.py <id>`, check the withers height by eye, and correct it in `tools/withers_overrides.json`.
4. `node tools/build_site.js`

## Colours
Text and matching: `js/colours.js`. Pictures: `.venv/bin/python tools/gen_colours.py <id>` (needs `GEMINI_API_KEY`).
