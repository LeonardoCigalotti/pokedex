import { TYPE_NAMES } from './constants';

const API = 'https://pokeapi.co/api/v2';
const cache = new Map<string, Promise<unknown>>();

export function get<T>(path: string): Promise<T> {
  let p = cache.get(path);
  if (!p) {
    p = fetch(`${API}/${path}`).then((r) => {
      if (!r.ok) throw new Error(`PokeAPI ${r.status}: ${path}`);
      return r.json();
    });
    p.catch(() => cache.delete(path)); // se der erro tira do cache pra poder tentar de novo
    cache.set(path, p);
  }
  return p as Promise<T>;
}

const idFromUrl = (url: string) => Number(url.split('/').at(-2));

export interface Entry {
  id: number;
  name: string;
}
export interface Index {
  species: Entry[];
  types: Map<number, string[]>; // id do pokemon -> [tipo1, tipo2 se tiver]
}

type NamedUrl = { name: string; url: string };

export async function loadIndex(): Promise<Index> {
  const [list, ...typeLists] = await Promise.all([
    get<{ results: NamedUrl[] }>('pokemon-species?limit=2000'),
    ...TYPE_NAMES.map((t) => get<{ pokemon: { slot: number; pokemon: NamedUrl }[] }>(`type/${t}`)),
  ]);
  const species = list.results.map((r) => ({ id: idFromUrl(r.url), name: r.name })).sort((a, b) => a.id - b.id);
  const types = new Map<number, string[]>();
  typeLists.forEach((tl, i) =>
    tl.pokemon.forEach(({ slot, pokemon }) => {
      const id = idFromUrl(pokemon.url);
      if (id >= 10000) return; // ids acima de 10000 sao formas alternativas, pula elas
      const t = types.get(id) ?? [];
      t[slot - 1] = TYPE_NAMES[i];
      types.set(id, t);
    }),
  );
  return { species, types };
}

export interface DexEntry {
  id: number;
  number: number;
}

export async function loadDex(name: string): Promise<DexEntry[]> {
  const d = await get<{ pokemon_entries: { entry_number: number; pokemon_species: NamedUrl }[] }>(`pokedex/${name}`);
  return d.pokemon_entries.map((e) => ({ number: e.entry_number, id: idFromUrl(e.pokemon_species.url) }));
}

type SpriteKey = 'front_default' | 'front_shiny' | 'front_female' | 'front_shiny_female';
type SpriteSet = Record<SpriteKey, string | null>;

export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { slot: number; type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  sprites: SpriteSet & {
    other: { home: SpriteSet; 'official-artwork': { front_default: string | null; front_shiny: string | null } };
  };
  cries: { latest: string | null; legacy: string | null };
}

export interface Species {
  id: number;
  name: string;
  gender_rate: number; // -1 = sem genero, senao e a chance de ser femea em oitavos (4 = 50%)
  generation: { name: string };
  pokedex_numbers: { entry_number: number; pokedex: { name: string } }[];
  varieties: { is_default: boolean; pokemon: { name: string } }[];
  genera: { genus: string; language: { name: string } }[];
}

export const hasFemaleSprite = (p: Pokemon) => !!(p.sprites.other.home.front_female ?? p.sprites.front_female);

export function spriteUrl(p: Pokemon, shiny: boolean, female: boolean): string | null {
  const { home, 'official-artwork': art } = p.sprites.other;
  const key: SpriteKey = female ? (shiny ? 'front_shiny_female' : 'front_female') : shiny ? 'front_shiny' : 'front_default';
  return (
    home[key] ??
    (female ? p.sprites[key] : null) ??
    (shiny ? art.front_shiny : art.front_default) ??
    p.sprites[shiny ? 'front_shiny' : 'front_default'] ??
    p.sprites.front_default
  );
}

export const thumbUrl = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${id}.png`;

export const displayName = (name: string) =>
  name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const formLabel = (pokemonName: string, speciesName: string) => {
  if (pokemonName === speciesName) return 'Normal';
  const rest = pokemonName.startsWith(speciesName + '-') ? pokemonName.slice(speciesName.length + 1) : pokemonName;
  return displayName(rest.replace(/\bgmax\b/, 'gigantamax'));
};

export const dexNumber = (n: number) => '#' + String(n).padStart(4, '0');
