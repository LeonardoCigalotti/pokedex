import { useState } from 'react';
import { GENERATIONS, STATS, dexLabel } from '../constants';
import { dexNumber, displayName, formLabel, hasFemaleSprite, spriteUrl, type Pokemon, type Species } from '../api';
import { useLang, useT } from '../i18n';
import { TypeBadge } from './TypeBadge';

interface Props {
  species: Species;
  pokemon: Pokemon;
  loading: boolean;
  onForm: (name: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenDex: (dex: string) => void;
}

const KNOWN_DEXES = new Set(GENERATIONS.flatMap((g) => g.dexes));

export function Viewer({ species, pokemon, loading, onForm, onPrev, onNext, onOpenDex }: Props) {
  const t = useT();
  const lang = useLang();
  const [shiny, setShiny] = useState(false);
  const [female, setFemale] = useState(false);

  const canFemale = hasFemaleSprite(pokemon);
  const isFemale = female && canFemale;
  const img = spriteUrl(pokemon, shiny, isFemale);
  const gen = GENERATIONS.find((g) => species.generation.name === `generation-${g.roman.toLowerCase()}`);
  const genus = lang === 'en' ? species.genera.find((g) => g.language.name === 'en')?.genus : undefined; // a api nao tem isso em portugues, entao so mostra no ingles
  const total = pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0);
  const regional = species.pokedex_numbers.filter((p) => KNOWN_DEXES.has(p.pokedex.name));
  const cry = pokemon.cries.latest ?? pokemon.cries.legacy;
  const femalePct = (species.gender_rate / 8) * 100;

  return (
    <article className={loading ? 'device loading' : 'device'} aria-busy={loading}>
      <div className="bezel">
        <span className="bezel-dots" aria-hidden="true">
          <i />
          <i />
        </span>
        <div className="screen">
          {gen && (
            <span className="screen-tag" title={t.introduced(gen.roman)}>
              {t.generation(gen.roman)} · {gen.region}
            </span>
          )}
          {img ? <img key={img} className="artwork" src={img} alt={displayName(pokemon.name)} /> : <div className="artwork empty">?</div>}
          {shiny && <span className="sparkle" aria-hidden="true">✦</span>}
        </div>
        <div className="bezel-bottom">
          <span className="bezel-led" aria-hidden="true" />
          <button className="speaker" disabled={!cry} onClick={() => playCry(cry)} aria-label={t.cry}>
            <span aria-hidden="true" className="grille">
              <i />
              <i />
              <i />
              <i />
            </span>
            {t.cry}
          </button>
        </div>
      </div>

      <div className="nameplate">
        <span className="np-number">{dexNumber(species.id)}</span>
        <h1>{displayName(species.name)}</h1>
        {genus && <span className="np-genus">{genus}</span>}
      </div>

      <div className="controls">
        <button className={shiny ? 'round-btn yellow on' : 'round-btn yellow'} aria-pressed={shiny} onClick={() => setShiny(!shiny)}>
          ✦ <span>{t.shiny}</span>
        </button>
        {canFemale && (
          <div className="gender-btns" role="group" aria-label={t.spriteGender}>
            <button className={!isFemale ? 'round-btn blue on' : 'round-btn blue'} aria-pressed={!isFemale} aria-label={t.male} onClick={() => setFemale(false)}>
              ♂
            </button>
            <button className={isFemale ? 'round-btn pink on' : 'round-btn pink'} aria-pressed={isFemale} aria-label={t.female} onClick={() => setFemale(true)}>
              ♀
            </button>
          </div>
        )}
        <div className="dpad">
          <button className="dpad-l" onClick={onPrev} aria-label={t.prev}>
            ◀
          </button>
          <span className="dpad-c" aria-hidden="true" />
          <button className="dpad-r" onClick={onNext} aria-label={t.next}>
            ▶
          </button>
        </div>
      </div>

      <div className="data">
        <div className="types">
          {pokemon.types.map((x) => (
            <TypeBadge key={x.type.name} type={x.type.name} />
          ))}
        </div>

        {species.varieties.length > 1 && (
          <section>
            <h2>{t.forms}</h2>
            <div className="chips">
              {species.varieties.map((v) => (
                <button
                  key={v.pokemon.name}
                  className={v.pokemon.name === pokemon.name ? 'chip on' : 'chip'}
                  aria-pressed={v.pokemon.name === pokemon.name}
                  onClick={() => onForm(v.pokemon.name)}
                >
                  {v.pokemon.name === species.name ? t.normalForm : formLabel(v.pokemon.name, species.name)}
                </button>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2>{t.baseStats}</h2>
          <ul className="stats">
            {pokemon.stats.map((s) => (
              <li key={s.stat.name}>
                <span>{STATS[s.stat.name]?.[lang] ?? s.stat.name}</span>
                <b>{s.base_stat}</b>
                <div className="bar">
                  <div style={{ width: `${Math.min(100, (s.base_stat / 200) * 100)}%` }} />
                </div>
              </li>
            ))}
            <li className="total">
              <span>{t.total}</span>
              <b>{total}</b>
            </li>
          </ul>
        </section>

        <section className="facts">
          <div>
            <small>{t.height}</small>
            <b>{(pokemon.height / 10).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en')} m</b>
          </div>
          <div>
            <small>{t.weight}</small>
            <b>{(pokemon.weight / 10).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en')} kg</b>
          </div>
          <div className="gender">
            <small>{t.gender}</small>
            {species.gender_rate < 0 ? (
              <b>{t.genderless}</b>
            ) : (
              <>
                <div className="ratio" aria-label={`${100 - femalePct}% ${t.male}, ${femalePct}% ${t.female}`}>
                  <div style={{ width: `${100 - femalePct}%` }} />
                </div>
                <span className="ratio-label">
                  ♂ {100 - femalePct}% · ♀ {femalePct}%
                </span>
              </>
            )}
          </div>
        </section>

        <section>
          <h2>{t.dexNumbers}</h2>
          <p className="hint">{t.dexHint}</p>
          <div className="chips">
            <button className="chip dex" onClick={() => onOpenDex('national')}>
              {dexLabel('national', lang)} <b>{dexNumber(species.id)}</b>
            </button>
            {regional.map((r) => (
              <button key={r.pokedex.name} className="chip dex" onClick={() => onOpenDex(r.pokedex.name)}>
                {dexLabel(r.pokedex.name, lang)} <b>{dexNumber(r.entry_number)}</b>
              </button>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}

function playCry(url: string | null) {
  if (!url) return;
  const a = new Audio(url);
  a.volume = 0.4;
  a.play().catch(() => {});
}
