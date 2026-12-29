# Horse Breed Atlas

Horse breeds compared: size, coat colours and origin — in English and German. https://horsebreedatlas.com

Push to `main` publishes the site via GitHub Pages.

## Building the site
Run `node tools/build_site.js` after editing breed data, coat colours or Markdown guides. It generates:
- `/` and `/de/` — interactive horse breed size comparison tool
- `/breeds/` & `/breeds/<id>/` (`content/breeds/<id>.md`) and `/de/rassen/` & `/de/rassen/<slug>/` (`content/de/breeds/<id>.md`)
- `/compare/` & `/compare/<a-vs-b>/` and `/de/vergleich/` & `/de/vergleich/<a-vs-b>/` (`tools/site/content-data.js`)
- `/articles/` & `/articles/<slug>/` (`content/articles/*.md` + ranked lists) and `/de/ratgeber/` & `/de/ratgeber/<slug>/` (`content/de/articles/*.md`)
- `/colours/` & `/colours/<id>/` and `/de/fellfarben/` & `/de/fellfarben/<slug>/` (`js/colours.js` + `tools/site/de/lang.js`)
- `/photo-credits/` (`/de/bildnachweise/`) and `/legal-notice/` (`/de/impressum/`)
- `img/og/` — 1200×630 PNG size charts (`tools/build_og.py`, requires `.venv` with Pillow)
- `js/i18n-de.js`, `sitemap.xml` and `robots.txt`

## Adding a breed
1. Add the breed with recorded `sources` to `js/breeds.js` and its German name/metadata to `tools/site/de/lang.js`.
2. Write its dedicated breed guides in `content/breeds/<id>.md` and `content/de/breeds/<id>.md`.
3. Add a drawing hint to `tools/hints.json`, then run `.venv/bin/python tools/gen_horse.py <id>` (uses `GEMINI_API_KEY` from the environment; never store keys in the repo).
4. Run `.venv/bin/python tools/process_images.py <id>`, check the withers line by eye, and adjust `tools/withers_overrides.json` if needed.
5. Fetch its Wikimedia Commons photo and thumbnail: `.venv/bin/python tools/fetch_photos.py <id>` (override specific Commons files in `tools/photo_overrides.json`).
6. Run `node tools/build_site.js`.

## Coat colours
Text and breed matching live in `js/colours.js` (German in `tools/site/de/lang.js`). Illustrations are generated with `.venv/bin/python tools/gen_colours.py <id>`.
