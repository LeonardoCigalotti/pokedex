# Pokédex

A modern Pokédex built with **React + TypeScript + Vite**, using data from the [PokéAPI](https://pokeapi.co/).

## Features

- Search by name or number, with autocomplete and typo correction ("charmader" → Charmander)
- Browse the National Pokédex or each generation's regional Pokédex (Kanto, Johto, … Paldea), each with its own numbering
- Filter by up to two types
- Click a Pokédex number in the info panel to open that region's Pokédex at that Pokémon
- English / Portuguese (English by default) and dark mode
- Details: types, generation and region, base stats, height, weight and gender ratio
- Shiny toggle, male/female sprites when they differ, and alternate forms (Mega, Gigantamax, regional forms…)
- Plays the Pokémon's cry
- Background colors follow the Pokémon's types

## Running

```bash
npm install
npm run dev     # development server at http://localhost:5173
npm test        # search tests
npm run build   # production build in dist/
```

## Structure

- `src/api.ts` – PokéAPI requests and data types
- `src/search.ts` – name normalization and fuzzy search
- `src/constants.ts` – types, generations and regional Pokédexes
- `src/components/` – `SearchBar`, `Viewer` (selected Pokémon), `Browser` (filters + grid), `TypeBadge`
- `src/styles.css` – all styles
