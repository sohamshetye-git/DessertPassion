# Dessert Passion

Bakery storefront with a searchable menu, Instagram collection, favorites, and an inquiry bag.

## Run locally

Use Node.js 24. Run `npm ci`, then `npm start` from the repository root. Open http://127.0.0.1:3000/. After installation, Windows users can also run `Start Dessert Passion.cmd`.

Use Owner login in the footer. The first local start generates a private `owner-key.txt` unless you set `OWNER_KEY`. Keep the key outside version control.

## Catalog and hosting

- The initial menu comes from `catalog.json`. Local changes are saved in `data.json` and photos in `public/uploads/`. Back these up separately. They are excluded from Git.
- The Instagram collection uses `public/collection.json`. The six-photo feed falls back to `posts.json`. An optional server-side `INSTAGRAM_ACCESS_TOKEN` enables live feed requests.
- With `VERCEL=1`, the storefront reads the committed catalog and disables owner writes. Connect a persistent database and image storage before enabling hosted editing. Local edits do not automatically sync to GitHub.
- Font and icon licenses are in `licenses/`.
