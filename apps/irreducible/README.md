# Irreducible

A short animated story about when three friends act as one team, using exact Integrated Information Theory 4.0 and PyPhi 2.0 results. The real math lives in the optional Nerd mode drawer.

The page bundles exact PyPhi `2.0.0rc5.dev1415+g00b5adaf4` computations for three 3-unit networks and all eight binary states. No backend is required.

The portfolio build publishes this app at `/irreducible/` (`https://dangilles.dev/irreducible/`). Vite `base` is `/irreducible/` so hashed JS/CSS and public files resolve under that path.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

From the portfolio root, `npm run build` installs this app if needed, builds it, and copies the static output into `public/irreducible/` before Astro copies `public/` to `dist/`.

## Data

- `src/data/site_data.json` — exact IIT 4.0 (2026) results
- `public/compute_site_data.py` — the script that produced those results

Notation: `phi` is system integrated information φₛ, and `big_phi` is structure integrated information Φ. In distinction labels, uppercase means ON and lowercase means OFF.
