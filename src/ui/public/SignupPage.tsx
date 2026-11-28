import { useState, type FormEvent } from 'react';
import { useServices } from '../../app/services';
import { EVENT } from '../../config/event';
import {
  ADJECTIVE_MAX,
  ADJECTIVES_MAX_COUNT,
  NAME_MAX,
  PEOPLE_MAX,
  validateRegistration,
  type NewRegistration,
  type RegistrationErrors,
  type SongInput,
} from '../../domain/registration';
import { MAX_SONGS, SONG_TITLE_MAX } from '../../domain/song';
import { BurntTree, FloorJunk, Garland } from '../decor/Decor';
import './signup.css';

const PEOPLE_CHIPS = Array.from({ length: PEOPLE_MAX }, (_, i) => i + 1);
const SONG_PLACEHOLDERS = ['Fairytale of New York — The Pogues', 'Last Christmas — Wham!', 'Feliz Navidad — José Feliciano'];
const ADJECTIVE_PLACEHOLDERS = ['ressacós', 'desafinat', 'entranyable'];

const emptySong = (): SongInput => ({ title: '', youtubeUrl: '' });
const emptyAdjectives = () => Array.from({ length: ADJECTIVES_MAX_COUNT }, () => '');

type Status = 'ready' | 'sending' | 'done';

export function SignupPage() {
  const { registrations } = useServices();
  const [status, setStatus] = useState<Status>('ready');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [people, setPeople] = useState<number | null>(null);
  const [songs, setSongs] = useState<SongInput[]>([emptySong()]);
  const [adjectives, setAdjectives] = useState<string[]>(emptyAdjectives);
  const [website, setWebsite] = useState(''); // camp trampa per a bots
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [saved, setSaved] = useState<NewRegistration | null>(null);

  function updateSong(index: number, patch: Partial<SongInput>) {
    setSongs((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function removeSong(index: number) {
    setSongs((prev) => prev.filter((_, i) => i !== index));
    setErrors((prev) => ({ ...prev, songRows: prev.songRows?.filter((_, i) => i !== index) }));
  }

  function updateAdjective(index: number, value: string) {
    setAdjectives((prev) => prev.map((a, i) => (i === index ? value : a)));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError('');
    if (website) {
      // Un humà no omple un camp invisible: fem veure que tot ha anat bé.
      setStatus('done');
      return;
    }
    const result = validateRegistration({ name, email, people: people ?? 0, songs, adjectives });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setStatus('sending');
    try {
      await registrations.create(result.value);
      setSaved(result.value);
      setStatus('done');
    } catch {
      setStatus('ready');
      setSubmitError("No l'hem pogut guardar. Torna-ho a provar i, si falla, avisa a l'organització.");
    }
  }

  function startOver() {
    setName('');
    setEmail('');
    setPeople(null);
    setSongs([emptySong()]);
    setAdjectives(emptyAdjectives());
    setSaved(null);
    setStatus('ready');
  }

  return (
    <div className="sg-page">
      <Garland />
      <div className="sg-layout">
        <header className="sg-hero">
          <img
            className="sg-logo"
            src="/logo.png"
            alt="Logo de Santa Gresca Karaoke: un elf amb somriure maliciós, gorro i bufanda vermells"
            width={210}
            height={210}
          />
          <p className="sg-eyebrow">Edició {EVENT.edition}</p>
          <h1 className="sg-title">
            Santa
            <br />
            Gresca
          </h1>
          <p className="sg-subtitle">KARAOKE</p>
          {/* TODO: text definitiu */}
          <p className="sg-lead">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore
            magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.
          </p>
          <ul className="sg-info" aria-label="Detalls de l'esdeveniment">
            <li>Quan: {EVENT.dateShort}</li>
            <li>
              Hora: {EVENT.startTime} – {EVENT.endTime}
            </li>
            <li>On: {EVENT.place}</li>
          </ul>
        </header>

        <section className="sg-paper-wrap" aria-labelledby="sg-form-title">
          <div className="sg-tape sg-tape--red" aria-hidden="true" />
          <div className="sg-tape sg-tape--white" aria-hidden="true" />
          <div className="sg-paper">
            <div className="sg-stain" aria-hidden="true" />
            {status === 'done' ? (
              <div className="sg-done" role="status">
                <h2 id="sg-form-title" className="sg-paper-title">
                  APUNTATS!
                </h2>
                {saved ? (
                  <>
                    <p>
                      {saved.name}, sou {saved.people} {saved.people === 1 ? 'persona' : 'persones'} i heu triat:
                    </p>
                    <ul className="sg-done-list">
                      {saved.songs.map((s, i) => (
                        <li key={i}>{s.title}</li>
                      ))}
                    </ul>
                    <p>Escalfeu la veu (i el fetge).</p>
                  </>
                ) : (
                  <p>Inscripció rebuda.</p>
                )}
                <p>
                  Ens veiem {EVENT.dateLong} de {EVENT.startTime} a {EVENT.endTime} a {EVENT.place}.
                </p>
                <button type="button" className="sg-submit" onClick={startOver}>
                  APUNTA UN ALTRE GRUP
                </button>
              </div>
            ) : (
              <form className="sg-form" onSubmit={onSubmit} noValidate>
                <div>
                  <h2 id="sg-form-title" className="sg-paper-title">
                    INSCRIPCIÓ
                  </h2>
                </div>

                <div className="sg-field">
                  <label htmlFor="sg-name">
                    <span className="sg-num">01 /</span> NOM I COGNOMS
                  </label>
                  <input
                    id="sg-name"
                    type="text"
                    autoComplete="name"
                    placeholder=""
                    maxLength={NAME_MAX}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? 'sg-name-err' : undefined}
                  />
                  {errors.name && (
                    <p id="sg-name-err" className="sg-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="sg-field">
                  <label htmlFor="sg-email">
                    <span className="sg-num">02 /</span> MAIL DE CONTACTE
                  </label>
                  <input
                    id="sg-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="freddie@mercury.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? 'sg-email-err' : undefined}
                  />
                  {errors.email && (
                    <p id="sg-email-err" className="sg-error">
                      {errors.email}
                    </p>
                  )}
                </div>

                <fieldset className="sg-fieldset" aria-describedby={errors.people ? 'sg-people-err' : undefined}>
                  <legend>
                    <span className="sg-num">03 /</span> QUANTES PERSONES SOU?
                  </legend>
                  <div className="sg-chips">
                    {PEOPLE_CHIPS.map((n) => (
                      <label key={n} className="sg-pick">
                        <input type="radio" name="people" checked={people === n} onChange={() => setPeople(n)} />
                        <span className="sg-chip">{n}</span>
                      </label>
                    ))}
                  </div>
                  {errors.people && (
                    <p id="sg-people-err" className="sg-error">
                      {errors.people}
                    </p>
                  )}
                </fieldset>

                <fieldset className="sg-fieldset" aria-describedby={errors.songs ? 'sg-songs-err' : 'sg-songs-hint'}>
                  <legend>
                    <span className="sg-num">04 /</span> QUINES CANÇONS CANTAREU?
                  </legend>
                  <p id="sg-songs-hint" className="sg-hint">
                    Fins a {MAX_SONGS}. Si ens passeu el link de YouTube, buscarem la versió bona.
                  </p>
                  <ol className="sg-songs">
                    {songs.map((song, i) => {
                      const rowErr = errors.songRows?.[i];
                      const titleId = `sg-song-${i}`;
                      const urlId = `sg-song-${i}-yt`;
                      return (
                        <li key={i} className="sg-song">
                          <div className="sg-song-head">
                            <label htmlFor={titleId}>Cançó {i + 1}</label>
                            {songs.length > 1 && (
                              <button
                                type="button"
                                className="sg-song-remove"
                                aria-label={`Treu la cançó ${i + 1}`}
                                onClick={() => removeSong(i)}
                              >
                                ✕ Treu
                              </button>
                            )}
                          </div>
                          <input
                            id={titleId}
                            type="text"
                            placeholder={SONG_PLACEHOLDERS[i]}
                            maxLength={SONG_TITLE_MAX}
                            value={song.title}
                            onChange={(e) => updateSong(i, { title: e.target.value })}
                            aria-invalid={rowErr?.title ? true : undefined}
                            aria-describedby={rowErr?.title ? `${titleId}-err` : undefined}
                          />
                          {rowErr?.title && (
                            <p id={`${titleId}-err`} className="sg-error">
                              {rowErr.title}
                            </p>
                          )}
                          <label htmlFor={urlId} className="sg-yt-label">
                            <YouTubeIcon /> Link de YouTube <span className="sg-optional">(opcional)</span>
                          </label>
                          <input
                            id={urlId}
                            type="url"
                            inputMode="url"
                            className="sg-yt-input"
                            placeholder="https://youtu.be/…"
                            value={song.youtubeUrl}
                            onChange={(e) => updateSong(i, { youtubeUrl: e.target.value })}
                            aria-invalid={rowErr?.youtubeUrl ? true : undefined}
                            aria-describedby={rowErr?.youtubeUrl ? `${urlId}-err` : undefined}
                          />
                          {rowErr?.youtubeUrl && (
                            <p id={`${urlId}-err`} className="sg-error">
                              {rowErr.youtubeUrl}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                  {songs.length < MAX_SONGS && (
                    <button type="button" className="sg-add" onClick={() => setSongs((prev) => [...prev, emptySong()])}>
                      + Afegeix una altra cançó
                    </button>
                  )}
                  {errors.songs && (
                    <p id="sg-songs-err" className="sg-error">
                      {errors.songs}
                    </p>
                  )}
                </fieldset>

                <fieldset className="sg-fieldset" aria-describedby={errors.adjectives ? 'sg-adj-err' : undefined}>
                  <legend>
                    <span className="sg-num">05 /</span> TRES ADJECTIUS QUE ET DEFINEIXIN{' '}
                    <span className="sg-optional">(opcional)</span>
                  </legend>
                  <div className="sg-adjectives">
                    {adjectives.map((value, i) => (
                      <div key={i} className="sg-field">
                        <label htmlFor={`sg-adj-${i}`} className="sg-sr">
                          Adjectiu {i + 1}
                        </label>
                        <input
                          id={`sg-adj-${i}`}
                          type="text"
                          placeholder={ADJECTIVE_PLACEHOLDERS[i]}
                          maxLength={ADJECTIVE_MAX}
                          value={value}
                          onChange={(e) => updateAdjective(i, e.target.value)}
                          aria-invalid={errors.adjectives && value.trim().length === 1 ? true : undefined}
                        />
                      </div>
                    ))}
                  </div>
                  {errors.adjectives && (
                    <p id="sg-adj-err" className="sg-error">
                      {errors.adjectives}
                    </p>
                  )}
                </fieldset>

                <div className="sg-honeypot" aria-hidden="true">
                  <label htmlFor="sg-website">No omplis aquest camp</label>
                  <input
                    id="sg-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="sg-actions">
                  <button type="submit" className="sg-submit" disabled={status === 'sending'}>
                    {status === 'sending' ? 'ENVIANT…' : "APUNTA'NS"}
                  </button>
                </div>
                {Object.keys(errors).length > 0 && (
                  <p className="sg-error" role="alert">
                    Hi ha alguna cosa per revisar a dalt.
                  </p>
                )}
                {submitError && (
                  <p className="sg-error" role="alert">
                    {submitError}
                  </p>
                )}
              </form>
            )}
            <div className="sg-strips" aria-hidden="true">
              {[true, false, true, true, false, false, true].map((present, i) =>
                present ? (
                  <div key={i} className="sg-strip">
                    <span>SANTA GRESCA</span>
                    <span>{EVENT.dateShort}</span>
                  </div>
                ) : (
                  <div key={i} className="sg-strip sg-strip--torn" />
                ),
              )}
            </div>
          </div>
        </section>

        <div className="sg-tree-wrap">
          <BurntTree />
        </div>
      </div>
      <FloorJunk />
      <footer className="sg-footer">Santa Gresca Karaoke · Cap ren ha conduït durant aquesta festa. L'arbre no ho ha superat.</footer>
    </div>
  );
}

function YouTubeIcon() {
  return (
    <svg aria-hidden="true" width="18" height="13" viewBox="0 0 24 17" className="sg-yt-icon">
      <rect width="24" height="17" rx="4" fill="currentColor" />
      <path d="M10 4.5v8l6.5-4z" fill="#efe9dc" />
    </svg>
  );
}
