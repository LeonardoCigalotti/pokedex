import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { displayName, dexNumber, thumbUrl, type Entry } from '../api';
import { normalize, suggest } from '../search';
import { useT } from '../i18n';

export function SearchBar({ species, onSelect }: { species: Entry[]; onSelect: (id: number) => void }) {
  const t = useT();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [msg, setMsg] = useState('');

  const results = useMemo(() => {
    const t = q.trim();
    return /^\d+$/.test(t) ? species.filter((s) => String(s.id).startsWith(String(Number(t)))).slice(0, 8) : suggest(t, species);
  }, [q, species]);

  const choose = (s: Entry) => {
    const typed = normalize(q);
    const corrected = !/^\d+$/.test(q.trim()) && !s.name.startsWith(typed);
    setMsg(corrected ? t.didYouMean(displayName(s.name)) : '');
    onSelect(s.id);
    setQ('');
    setOpen(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const pick = results[active] ?? results[0];
    if (pick) choose(pick);
    else if (q.trim()) setMsg(t.notFound);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (results.length ? (a + step + results.length) % results.length : 0));
    } else if (e.key === 'Escape') setOpen(false);
  };

  const showList = open && results.length > 0;

  return (
    <form className="search" role="search" onSubmit={submit}>
      <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
          setMsg('');
        }}
        onKeyDown={onKey}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        placeholder={t.search}
        aria-label={t.searchLabel}
        role="combobox"
        aria-expanded={showList}
        aria-controls="search-results"
        aria-activedescendant={showList ? `opt-${results[active]?.id}` : undefined}
        autoComplete="off"
        spellCheck={false}
      />
      {showList && (
        <ul id="search-results" className="search-results" role="listbox">
          {results.map((s, i) => (
            <li
              key={s.id}
              id={`opt-${s.id}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(s)}
            >
              <img src={thumbUrl(s.id)} alt="" loading="lazy" />
              <span>{displayName(s.name)}</span>
              <small>{dexNumber(s.id)}</small>
            </li>
          ))}
        </ul>
      )}
      {msg && (
        <p className="search-msg" role="status">
          {msg}
        </p>
      )}
    </form>
  );
}
