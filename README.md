# Horse Breed Atlas

Horse breeds compared: size, colours and origin. https://horsebreedatlas.com

Push to `main` publishes the site.

## Adding a breed
1. Add it, with sources, to `js/breeds.js`.
2. Add a drawing hint to `tools/hints.json`, then run
   `python3 tools/gen_horse.py "<name>" --out img/horses --slug <id> --hint "<hint>"` (needs `REPLICATE_API_TOKEN`).
3. `.venv/bin/python tools/process_images.py <id>`, check the withers height by eye, and correct it in `tools/withers_overrides.json`.
4. `node tools/build_site.js`
