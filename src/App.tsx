import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { get, loadDex, loadIndex, type DexEntry, type Index, type Pokemon, type Species } from './api';
import { TYPES } from './constants';
import { LangContext, STRINGS, type Lang } from './i18n';
import { Viewer } from './components/Viewer';
import { Browser, type ListItem } from './components/Browser';

const saved = (key: string) => localStorage.getItem(key);

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (saved('lang') === 'pt' ? 'pt' : 'en'));
  const [dark, setDark] = useState(() => (saved('theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark');
  const t = STRINGS[lang];

  const [index, setIndex] = useState<Index | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState(1);
  const [form, setForm] = useState<string | null>(null); // nome da forma alternativa (tipo mega), se for null mostra a forma normal
  const [detail, setDetail] = useState<{ species: Species; pokemon: Pokemon } | null>(null);

  const [dex, setDex] = useState('national');
  const [dexes, setDexes] = useState<Record<string, DexEntry[]>>({});
  const [types, setTypes] = useState<string[]>([]);
  const [focusSelected, setFocusSelected] = useState(false);
  const viewerCol = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  useEffect(() => {
    loadIndex().then(setIndex, (e) => setError(String(e)));
  }, []);

  useEffect(() => {
    if (dex === 'national' || dexes[dex]) return;
    loadDex(dex).then(
      (entries) => setDexes((d) => ({ ...d, [dex]: entries })),
      (e) => setError(String(e)),
    );
  }, [dex, dexes]);

  useEffect(() => {
    let stale = false;
    (async () => {
      const species = await get<Species>(`pokemon-species/${selectedId}`);
      const name = form ?? species.varieties.find((v) => v.is_default)?.pokemon.name ?? String(selectedId);
      const pokemon = await get<Pokemon>(`pokemon/${name}`);
      if (!stale) {
        setDetail({ species, pokemon });
        setError(null);
      }
    })().catch((e) => !stale && setError(String(e)));
    return () => {
      stale = true; // se o usuario trocar de pokemon antes da resposta chegar, ignora a resposta velha
    };
  }, [selectedId, form]);

  const list: ListItem[] = useMemo(() => {
    if (!index) return [];
    const names = new Map(index.species.map((s) => [s.id, s.name]));
    const base = dex === 'national' ? index.species.map((s) => ({ id: s.id, number: s.id })) : (dexes[dex] ?? []);
    return base
      .map((p) => ({ ...p, name: names.get(p.id) ?? '', types: index.types.get(p.id) ?? [] }))
      .filter((p) => types.every((x) => p.types.includes(x)));
  }, [index, dex, dexes, types]);

  const select = (id: number) => {
    setSelectedId(id);
    setForm(null);
    // no celular rola a tela ate as infos, no pc so volta o painel de infos pro topo
    if (matchMedia('(max-width: 900px)').matches) viewerCol.current?.scrollIntoView({ behavior: 'smooth' });
    else viewerCol.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const step = (dir: 1 | -1) => {
    if (!index) return;
    // anda pela lista filtrada, mas se o pokemon atual nao ta nela usa a ordem da nacional
    const seq = list.some((p) => p.id === selectedId) ? list : index.species;
    const next = seq[seq.findIndex((p) => p.id === selectedId) + dir];
    if (next) {
      setSelectedId(next.id);
      setForm(null);
    }
  };

  const openDex = (d: string) => {
    setDex(d);
    setTypes([]);
    setFocusSelected(true);
  };

  const c = detail?.pokemon.types.map((x) => TYPES[x.type.name]?.color) ?? [];
  const themeStyle = { '--c1': c[0] ?? '#9aa4b8', '--c2': c[1] ?? c[0] ?? '#9aa4b8' } as CSSProperties;

  return (
    <LangContext.Provider value={lang}>
      <div className="app" style={themeStyle}>
        <header className="topbar">
          <div className="brand">
            <span className="lens" aria-hidden="true" />
            <span className="leds" aria-hidden="true">
              <i className="r" />
              <i className="y" />
              <i className="g" />
            </span>
            <span className="brand-name">Pokédex</span>
          </div>
          <div className="top-actions">
            <div className="segmented" role="group" aria-label={t.language}>
              {(['en', 'pt'] as const).map((l) => (
                <button key={l} className={lang === l ? 'on' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button className="icon-btn" aria-pressed={dark} aria-label={t.dark} title={t.dark} onClick={() => setDark(!dark)}>
              {dark ? '☀' : '☾'}
            </button>
          </div>
        </header>

        {error && (
          <p className="error" role="alert">
            {t.error} <small>({error})</small>
          </p>
        )}

        <main className="layout">
          <div className="viewer-col" ref={viewerCol}>
            {detail ? (
              <Viewer
                key={detail.species.id}
                species={detail.species}
                pokemon={detail.pokemon}
                loading={detail.species.id !== selectedId || (form !== null && detail.pokemon.name !== form)}
                onForm={setForm}
                onPrev={() => step(-1)}
                onNext={() => step(1)}
                onOpenDex={openDex}
              />
            ) : (
              <div className="device skeleton" aria-busy="true" />
            )}
          </div>
          <Browser
            species={index?.species ?? []}
            items={list}
            loading={!index || (dex !== 'national' && !dexes[dex])}
            selectedId={selectedId}
            onSelect={select}
            dex={dex}
            setDex={setDex}
            types={types}
            setTypes={setTypes}
            focusSelected={focusSelected}
            onFocused={() => setFocusSelected(false)}
          />
        </main>

        <footer className="footer">{t.footer}</footer>
      </div>
    </LangContext.Provider>
  );
}
