import type { Lang } from './i18n';

type L = Record<Lang, string>;

export const TYPES: Record<string, { label: L; color: string }> = {
  normal: { label: { en: 'Normal', pt: 'Normal' }, color: '#A8A77A' },
  fire: { label: { en: 'Fire', pt: 'Fogo' }, color: '#EE8130' },
  water: { label: { en: 'Water', pt: 'Água' }, color: '#6390F0' },
  electric: { label: { en: 'Electric', pt: 'Elétrico' }, color: '#F2C21B' },
  grass: { label: { en: 'Grass', pt: 'Planta' }, color: '#7AC74C' },
  ice: { label: { en: 'Ice', pt: 'Gelo' }, color: '#7FD1CE' },
  fighting: { label: { en: 'Fighting', pt: 'Lutador' }, color: '#C22E28' },
  poison: { label: { en: 'Poison', pt: 'Venenoso' }, color: '#A33EA1' },
  ground: { label: { en: 'Ground', pt: 'Terrestre' }, color: '#D9B15A' },
  flying: { label: { en: 'Flying', pt: 'Voador' }, color: '#A98FF3' },
  psychic: { label: { en: 'Psychic', pt: 'Psíquico' }, color: '#F95587' },
  bug: { label: { en: 'Bug', pt: 'Inseto' }, color: '#A6B91A' },
  rock: { label: { en: 'Rock', pt: 'Pedra' }, color: '#B6A136' },
  ghost: { label: { en: 'Ghost', pt: 'Fantasma' }, color: '#735797' },
  dragon: { label: { en: 'Dragon', pt: 'Dragão' }, color: '#6F35FC' },
  dark: { label: { en: 'Dark', pt: 'Sombrio' }, color: '#705746' },
  steel: { label: { en: 'Steel', pt: 'Aço' }, color: '#9EA3BF' },
  fairy: { label: { en: 'Fairy', pt: 'Fada' }, color: '#D685AD' },
};
export const TYPE_NAMES = Object.keys(TYPES);

// cada geracao usa a pokedex da sua regiao (nomes iguais os da api). kalos tem 3 pokedex
export const GENERATIONS = [
  { roman: 'I', region: 'Kanto', dexes: ['kanto'] },
  { roman: 'II', region: 'Johto', dexes: ['original-johto'] },
  { roman: 'III', region: 'Hoenn', dexes: ['hoenn'] },
  { roman: 'IV', region: 'Sinnoh', dexes: ['original-sinnoh'] },
  { roman: 'V', region: 'Unova', dexes: ['original-unova'] },
  { roman: 'VI', region: 'Kalos', dexes: ['kalos-central', 'kalos-coastal', 'kalos-mountain'] },
  { roman: 'VII', region: 'Alola', dexes: ['original-alola'] },
  { roman: 'VIII', region: 'Galar', dexes: ['galar'] },
  { roman: 'IX', region: 'Paldea', dexes: ['paldea'] },
];

export const DEX_LABELS: Record<string, L> = {
  national: { en: 'National', pt: 'Nacional' },
  'kalos-central': { en: 'Central', pt: 'Central' },
  'kalos-coastal': { en: 'Coastal', pt: 'Costa' },
  'kalos-mountain': { en: 'Mountain', pt: 'Montanha' },
};

export const dexLabel = (dex: string, lang: Lang) => {
  const g = GENERATIONS.find((g) => g.dexes.includes(dex));
  const sub = DEX_LABELS[dex]?.[lang];
  if (!g) return sub ?? dex;
  return g.dexes.length > 1 ? `${g.region} ${sub}` : g.region;
};

export const STATS: Record<string, L> = {
  hp: { en: 'HP', pt: 'HP' },
  attack: { en: 'Attack', pt: 'Ataque' },
  defense: { en: 'Defense', pt: 'Defesa' },
  'special-attack': { en: 'Sp. Atk', pt: 'Atq. Esp.' },
  'special-defense': { en: 'Sp. Def', pt: 'Def. Esp.' },
  speed: { en: 'Speed', pt: 'Velocidade' },
};
