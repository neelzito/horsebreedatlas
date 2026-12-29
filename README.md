# Horse Breed Atlas

Horse breeds compared: size, coat colours and origin. https://horsebreedatlas.com

Push to `main` publishes the site via GitHub Pages.

## Building the site
Run `node tools/build_site.js` after editing breed data, coat colours or Markdown guides. It generates:
- `/` (`index.html`) — interactive horse breed size comparison tool
- `/breeds/` and `/breeds/<id>/` — breed directory and dedicated breed profiles (from `js/breeds.js` + `content/breeds/<id>.md`)
- `/colours/` and `/colours/<id>/` — coat colour guides (from `js/colours.js`)
- `/photo-credits/` and `/legal-notice/`
- `img/og/` — 1200×630 PNG size charts (`tools/build_og.py`, requires `.venv` with Pillow)
- `sitemap.xml` and `robots.txt`

## Adding a breed
1. Add the breed with recorded `sources` to `js/breeds.js`.
2. Write its dedicated breed guide in `content/breeds/<id>.md`.
3. Add a drawing hint to `tools/hints.json`, then run `.venv/bin/python tools/gen_horse.py <id>` (uses `GEMINI_API_KEY` from the environment; never store keys in the repo).
4. Run `.venv/bin/python tools/process_images.py <id>`, check the withers line by eye, and adjust `tools/withers_overrides.json` if needed.
5. Fetch its Wikimedia Commons photo and thumbnail: `.venv/bin/python tools/fetch_photos.py <id>` (override specific Commons files in `tools/photo_overrides.json`).
6. Run `node tools/build_site.js`.

## Coat colours
Text and breed matching live in `js/colours.js`. Illustrations are generated with `.venv/bin/python tools/gen_colours.py <id>`.
