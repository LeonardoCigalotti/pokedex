import { useEffect, type CSSProperties } from 'react';
import { DEX_LABELS, GENERATIONS, TYPES, TYPE_NAMES } from '../constants';
import { dexNumber, displayName, thumbUrl, type Entry } from '../api';
import { useLang, useT } from '../i18n';
import { SearchBar } from './SearchBar';
import { TypeBadge } from './TypeBadge';

export interface ListItem {
  id: number;
  name: string;
  number: number;
  types: string[];
}

interface Props {
  species: Entry[];
  items: ListItem[];
  loading: boolean;
  selectedId: number;
  onSelect: (id: number) => void;
  dex: string;
  setDex: (d: string) => void;
  types: string[];
  setTypes: (t: string[]) => void;
  focusSelected: boolean;
  onFocused: () => void;
}

export function Browser(p: Props) {
  const { items, dex, setDex, types, setTypes } = p;
  const t = useT();
  const lang = useLang();
  const gen = GENERATIONS.find((g) => g.dexes.includes(dex));

  const toggleType = (x: string) =>
    setTypes(types.includes(x) ? types.filter((y) => y !== x) : types.length < 2 ? [...types, x] : types);

  // quando clica no numero da pokedex nas infos, espera a lista carregar e rola ate o card do pokemon
  useEffect(() => {
    if (!p.focusSelected || p.loading) return;
    document.querySelector('.mon[aria-current="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    p.onFocused();
  }, [p.focusSelected, p.loading, items]);

  return (
    <section className="browser panel">
      <div className="panel-head">
        <SearchBar species={p.species} onSelect={p.onSelect} />
      </div>

      <div className="filters">
        <div className="field">
          <span>{t.pokedex}</span>
          <div className="chips">
            <button className={dex === 'national' ? 'chip on' : 'chip'} aria-pressed={dex === 'national'} onClick={() => setDex('national')}>
              {DEX_LABELS.national[lang]}
            </button>
            {GENERATIONS.map((g) => (
              <button
                key={g.roman}
                className={gen === g ? 'chip on' : 'chip'}
                aria-pressed={gen === g}
                title={t.generation(g.roman)}
                onClick={() => setDex(g.dexes[0])}
              >
                <small>{g.roman}</small> {g.region}
              </button>
            ))}
          </div>
          {gen && gen.dexes.length > 1 && (
            <div className="segmented sub" role="group" aria-label={gen.region}>
              {gen.dexes.map((d) => (
                <button key={d} className={d === dex ? 'on' : ''} aria-pressed={d === dex} onClick={() => setDex(d)}>
                  {DEX_LABELS[d][lang]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="field">
          <span>
            {t.types} <small>{t.upTo2}</small>
          </span>
          <div className="chips">
            {TYPE_NAMES.map((x) => {
              const on = types.includes(x);
              return (
                <button
                  key={x}
                  className={on ? 'type-chip on' : 'type-chip'}
                  style={{ '--tc': TYPES[x].color } as CSSProperties}
                  aria-pressed={on}
                  disabled={!on && types.length >= 2}
                  onClick={() => toggleType(x)}
                >
                  {TYPES[x].label[lang]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="result-bar">
          <span>{p.loading ? t.loading : t.count(items.length)}</span>
          {(types.length > 0 || dex !== 'national') && (
            <button
              className="link-btn"
              onClick={() => {
                setTypes([]);
                setDex('national');
              }}
            >
              {t.clear}
            </button>
          )}
        </div>
      </div>

      <ul className="grid">
        {items.map((m) => (
          <li key={`${m.number}-${m.id}`}>
            <button
              className="mon"
              aria-current={m.id === p.selectedId}
              onClick={() => p.onSelect(m.id)}
              style={{ '--tc': TYPES[m.types[0]]?.color ?? '#999' } as CSSProperties}
            >
              <small>{dexNumber(m.number)}</small>
              <img src={thumbUrl(m.id)} alt="" loading="lazy" />
              <span>{displayName(m.name)}</span>
              <div className="mon-types">
                {m.types.map((x) => (
                  <TypeBadge key={x} type={x} small />
                ))}
              </div>
            </button>
          </li>
        ))}
      </ul>
      {!p.loading && items.length === 0 && <p className="empty-msg">{t.noResults}</p>}
    </section>
  );
}
