import { useCallback, useEffect, useMemo, useState } from 'react';
import { useServices } from '../../app/services';
import { formatDateTime, registrationsToCsv } from '../../domain/csv';
import type { Registration } from '../../domain/registration';
import { songKey } from '../../domain/song';
import { searchText, summarize, type TallyItem } from '../../domain/stats';
import { downloadTextFile } from './download';
import { TrashIcon, YouTubeIcon } from './icons';

export function ResponsesPage() {
  const { registrations } = useServices();
  const [items, setItems] = useState<Registration[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await registrations.listAll());
      setError('');
    } catch {
      setError("No s'han pogut carregar les respostes.");
    }
  }, [registrations]);

  useEffect(() => {
    void load();
  }, [load]);

  const summary = useMemo(() => summarize(items ?? []), [items]);

  const filtered = useMemo(() => {
    const raw = q.trim().toLowerCase();
    const needle = songKey(raw);
    if (!raw) return items ?? [];
    return (items ?? []).filter((r) => {
      const text = searchText(r);
      return text.includes(raw) || (needle !== '' && text.includes(needle));
    });
  }, [items, q]);

  function exportCsv() {
    const stamp = formatDateTime(new Date()).replace(/[: ]/g, '-');
    downloadTextFile(`santa-gresca-respostes-${stamp}.csv`, registrationsToCsv(filtered), 'text/csv;charset=utf-8');
  }

  async function remove(r: Registration) {
    if (!window.confirm(`Esborrar la inscripció de ${r.name}? No es pot desfer.`)) return;
    try {
      await registrations.remove(r.id);
      await load();
    } catch {
      setError("No s'ha pogut esborrar.");
    }
  }

  return (
    <div className="ad-stack">
      <div className="ad-titlebar">
        <div>
          <h1 className="ad-h1">Respostes</h1>
          <p className="ad-muted">Qui ve, quants són i què cantaran.</p>
        </div>
        <button type="button" className="ad-btn ad-btn--light" onClick={exportCsv} disabled={!filtered.length}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          EXPORTA CSV
        </button>
      </div>

      {error && (
        <p className="ad-alert" role="alert">
          {error}
        </p>
      )}

      <div className="ad-stats">
        <div className="ad-stat">
          <span className="ad-label">Inscripcions</span>
          <span className="ad-stat-value">{items ? summary.totalRegistrations : '–'}</span>
        </div>
        <div className="ad-stat">
          <span className="ad-label">Persones totals</span>
          <span className="ad-stat-value ad-yellow">{items ? summary.totalPeople : '–'}</span>
        </div>
        <div className="ad-stat">
          <span className="ad-label">Cançons proposades</span>
          <span className="ad-stat-value">{items ? summary.totalSongs : '–'}</span>
        </div>
      </div>

      <div className="ad-columns">
        <section className="ad-col-main ad-stack ad-stack--tight" aria-label="Llista d'inscripcions">
          <div className="ad-filters">
            <div className="ad-field ad-grow2">
              <label htmlFor="ad-q">Cerca</label>
              <input
                id="ad-q"
                type="search"
                placeholder="Nom, mail, cançó o adjectiu…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>

          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th scope="col">Nom</th>
                  <th scope="col" className="ad-num">
                    Pers.
                  </th>
                  <th scope="col">Cançons</th>
                  <th scope="col">Adjectius</th>
                  <th scope="col">Rebuda</th>
                  <th scope="col">
                    <span className="ad-sr">Accions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="ad-strong">{r.name}</span>
                      <br />
                      <a className="ad-small" href={`mailto:${r.email}`}>
                        {r.email}
                      </a>
                    </td>
                    <td className="ad-num ad-strong">{r.people}</td>
                    <td>
                      <ol className="ad-song-list">
                        {r.songs.map((s, i) => (
                          <li key={i}>
                            <span>{s.title}</span>
                            {s.youtubeUrl && (
                              <a
                                className="ad-yt"
                                href={s.youtubeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Obre «${s.title}» a YouTube`}
                              >
                                <YouTubeIcon />
                              </a>
                            )}
                          </li>
                        ))}
                      </ol>
                    </td>
                    <td>
                      <div className="ad-tags">
                        {r.adjectives.map((a, i) => (
                          <span key={i} className="ad-tag">
                            {a}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="ad-muted ad-nowrap">{r.createdAt ? formatDateTime(r.createdAt) : '—'}</td>
                    <td>
                      <button
                        type="button"
                        className="ad-icon-btn"
                        aria-label={`Esborra la inscripció de ${r.name}`}
                        onClick={() => remove(r)}
                      >
                        <TrashIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {items === null && !error && <p className="ad-empty">Carregant…</p>}
            {items !== null && filtered.length === 0 && <p className="ad-empty">Cap resposta. Els elfs encara dormen.</p>}
          </div>
        </section>

        <aside className="ad-col-side ad-stack">
          <Ranking
            title="Cançons més repetides"
            items={summary.songs}
            empty="Encara cap cançó."
            hint="Agrupades pel nom, sense comptar majúscules ni accents."
          />
          <Ranking title="Adjectius més repetits" items={summary.adjectives} empty="Encara cap adjectiu." />
        </aside>
      </div>
    </div>
  );
}

function Ranking({ title, items, empty, hint }: { title: string; items: TallyItem[]; empty: string; hint?: string }) {
  const top = items.slice(0, 8);
  const max = top[0]?.count ?? 1;
  const id = `rank-${songKey(title).replace(/ /g, '-')}`;
  return (
    <section className="ad-box ad-stack ad-stack--tight" aria-labelledby={id}>
      <h2 id={id} className="ad-label">
        {title}
      </h2>
      {hint && top.length > 0 && <p className="ad-muted ad-small">{hint}</p>}
      {top.length === 0 && <p className="ad-muted">{empty}</p>}
      {top.map((item, i) => (
        <div key={item.key} className="ad-bar-row">
          <div className="ad-bar-label">
            <span>{item.label}</span>
            <b>{item.count}</b>
          </div>
          <div className="ad-bar">
            <div
              className={i === 0 && item.count > 1 ? 'ad-bar-fill ad-bar-fill--top' : 'ad-bar-fill'}
              style={{ width: `${Math.round((item.count / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </section>
  );
}
