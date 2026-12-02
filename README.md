# Pokédex

A Pokédex web app built with **React + TypeScript**, using data from the [PokéAPI](https://pokeapi.co/).

🔗 **Live:** https://leonardocigalotti.github.io/pokedex/

## Features

- **Search** by name or number, with autocomplete and typo correction (`charmader` → Charmander)
- **National and regional Pokédex**: browse the National Dex or each generation's regional Dex (Kanto, Johto, Hoenn, Sinnoh, Unova, Kalos, Alola, Galar, Paldea), each with its own numbering
- **Type filter** with up to two types at once
- **Pokémon details**: types, generation and region, base stats, height, weight and gender ratio
- **Shiny** sprites, **male/female** sprites when they differ, and **alternate forms** (Mega, Gigantamax, regional forms…)
- **Cry** button that plays the Pokémon's sound
- **Pokédex numbers per region**: click one to open that region's Pokédex at that Pokémon
- Background colors change with the Pokémon's types
- **English / Portuguese** (English by default) and **dark mode**
- Works on desktop and mobile

## Tech

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [PokéAPI](https://pokeapi.co/)
- GitHub Actions + GitHub Pages for deploy

## Running locally

Requires [Node.js](https://nodejs.org/) 24 or newer.

```bash
git clone https://github.com/LeonardoCigalotti/pokedex.git
cd pokedex
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm test` | Runs the search tests |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |

## Project structure

```
src/
├── App.tsx              # app state, data loading and layout
├── api.ts               # PokéAPI requests and data types
├── search.ts            # name normalization and fuzzy search
├── search.test.ts       # search tests
├── constants.ts         # types, generations and regional Pokédex
├── i18n.ts              # English / Portuguese texts
├── styles.css           # all styles (light and dark)
└── components/
    ├── Viewer.tsx       # selected Pokémon (the Pokédex device)
    ├── Browser.tsx      # search, filters and Pokémon grid
    ├── SearchBar.tsx    # search with autocomplete
    └── TypeBadge.tsx    # type label
```

## Deploy

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).

---

Pokémon and Pokémon names are trademarks of Nintendo, Game Freak and The Pokémon Company. This is a fan project, not affiliated with them.
