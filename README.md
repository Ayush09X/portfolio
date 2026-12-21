# Ayush Singh — Portfolio

Complete independent copy of the website. Nothing in this package publishes or uploads the website automatically.

## Run on Windows (no extra Python packages needed)

1. Extract the ZIP.
2. Double-click START-WINDOWS.bat (or open PowerShell in the extracted folder and run `python serve.py`).
3. Open **http://localhost:8000/** in your browser. Keep the terminal running. Press Ctrl+C to stop.

All English and Japanese pages, profile picture, theme animation, local clock, project filters, résumé PDF and visitor counter are included. The counter is backed by a persistent SQLite database created in `.data/` on first launch. The local count starts from zero; hosted historical visitor data is not included. Repeat visits from the same browser ID are deduplicated, but people using different browsers or clearing storage may count separately.

## Project structure

- `dist/` — ready-to-serve HTML, CSS, JavaScript and assets.
- `build.py` — page and résumé generation (requires ReportLab only if rebuilding).
- `localize.py`, `translations.tsv`, `language.js` — bilingual content and detection.
- `serve.py` — local, standard-library Python server and SQLite counter (development use only).
- `worker/index.js`, `build_worker.mjs`, `drizzle/` — optional Cloudflare Worker build and database migration for independent hosting.
- `worker-dist/index.mjs` — ready-built Worker entrypoint; requires a D1 `DB` binding.

## Editing and rebuilding

You can edit the ready-made pages directly in dist; for changes across the entire site, edit the generators and translation file. To regenerate from source, install ReportLab if necessary:

```powershell
python -m pip install reportlab
python build.py
python localize.py
node build_worker.mjs
```

When you're ready to host independently, set SITE_ORIGIN to your own complete website origin before generating to produce canonical links and a sitemap. No existing ChatGPT Sites account or domain is required.

For static hosting, use dist as the site root. The counter needs a backend — a static-only host will not increment it. For Cloudflare Workers, configure worker-dist/index.mjs as the entrypoint, provision your own D1 database with binding DB, and apply drizzle/0000_unique_visitors.sql. No credentials or deployment configuration are included. The local Python server is intended for testing before choosing production hosting.
