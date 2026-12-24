import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import type { Song, SongPracticePrefs } from '../../data/types';
import { suggestCapo, transposeChord } from '../../music/chords';
import { playBeep } from '../../audio/metronome';
import { clampBpm } from '../../audio/schedule';
import { useMarkPlayed } from './useMarkPlayed';
import { useWakeLock } from '../../platform/wakeLock';
import { BackLink } from '../../ui/BackLink';
import { MetronomeControl } from '../../ui/MetronomeControl';
import { Cover } from '../../ui/Cover';
import { Icon } from '../../ui/Icon';
import { NotFound } from '../../ui/NotFound';
import { SongChords } from './SongChords';
import { SongLines, simplificationsIn } from './SongLines';
import { updateSong } from './songs';
import { updateSettings } from '../../data/settings';

type LoopMode = 'off' | 'choose-a' | 'choose-b';
const READING_LINE = 0.3;

function lineEl(i: number): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.practice [data-line="${i}"]`);
}

export function PracticePage() {
  const { songId = '' } = useParams();
  const song = useLiveQuery(() => db.songs.get(songId).then((x) => x ?? null), [songId]);
  const version = useLiveQuery(async () => {
    const all = await db.songVersions.where('songId').equals(songId).toArray();
    return all.find((v) => v.active) ?? all[0] ?? null;
  }, [songId]);

  useWakeLock(true);
  useMarkPlayed(songId);
  useEffect(() => {
    void updateSettings(db, { lastSongId: songId });
  }, [songId]);

  if (song === undefined || version === undefined) return <p className="muted">Chargement…</p>;
  if (!song || !version) return <NotFound back="/morceaux" />;
  return <Practice song={song} sections={version.sections} />;
}

function Practice({ song, sections }: { song: Song; sections: import('../../data/types').SongSection[] }) {
  const prefs = song.practice;
  const baseTempo = song.workTempo ?? 80;
  const [bpm, setBpm] = useState(baseTempo);
  const [font, setFont] = useState<number | null>(null);
  const [fitFont, setFitFont] = useState(1.3);
  const sheet = useRef<HTMLDivElement>(null);
  // Taille automatique : la plus longue ligne d'accords ou de tablature tient dans la largeur de l'écran.
  useLayoutEffect(() => {
    const measure = () => {
      const width = sheet.current?.clientWidth ?? 360;
      const longest = Math.max(20, ...sections.flatMap((s) => s.lines.map((l) => (l.kind === 'chords' || l.kind === 'tab' ? l.text.length + 3 : 0))));
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 17;
      setFitFont(Math.max(0.75, Math.min(1.5, width / (longest * 0.61 * rootPx))));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [sections]);
  const fontSize = font ?? fitFont;
  const [playing, setPlaying] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [loopMode, setLoopMode] = useState<LoopMode>('off');
  const [loop, setLoop] = useState<{ a: number | null; b: number | null }>({ a: null, b: null });
  const [progressive, setProgressive] = useState(false);
  const [stepBpm, setStepBpm] = useState(2);
  const [targetBpm, setTargetBpm] = useState(clampBpm(song.originalTempo ?? baseTempo + 20));
  const [turns, setTurns] = useState(0);

  // Quitter la page pendant le décompte l'arrête.
  const countdown = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => countdown.current.forEach(clearTimeout), []);

  const savePrefs = (patch: Partial<SongPracticePrefs>) => updateSong(db, song.id, { practice: { ...prefs, ...patch } });

  // Valeurs lues par la boucle d'animation sans la relancer.
  const live = useRef({ bpm, loop, progressive, stepBpm, targetBpm, speed: prefs.scrollSpeed });
  live.current = { bpm, loop, progressive, stepBpm, targetBpm, speed: prefs.scrollSpeed };

  const onTurn = useCallback(() => {
    setTurns((t) => t + 1);
    const l = live.current;
    if (l.progressive) setBpm((b) => Math.min(l.targetBpm, clampBpm(b + l.stepBpm)));
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let acc = 0;
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const l = live.current;
      acc += l.speed * dt * (l.bpm / baseTempo);
      const px = Math.floor(acc);
      if (px > 0) {
        window.scrollBy(0, px);
        acc -= px;
      }
      const reading = window.innerHeight * READING_LINE;
      const end = l.loop.b !== null ? lineEl(l.loop.b) : document.querySelector<HTMLElement>('.practice .song-end');
      const startEl = l.loop.a !== null ? lineEl(l.loop.a) : document.querySelector<HTMLElement>('.practice .song-lines');
      if (end && startEl && end.getBoundingClientRect().bottom < reading) {
        window.scrollTo(0, startEl.getBoundingClientRect().top + window.scrollY - reading);
        onTurn();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing, baseTempo, onTurn]);

  function start() {
    if (playing) { setPlaying(false); return; }
    // Place le début de la boucle (ou du morceau) sur la ligne de lecture avant le décompte.
    const startEl = loop.a !== null ? lineEl(loop.a) : document.querySelector<HTMLElement>('.practice .song-lines');
    if (startEl) window.scrollTo(0, startEl.getBoundingClientRect().top + window.scrollY - window.innerHeight * READING_LINE);
    const beat = 60000 / bpm;
    countdown.current = [4, 3, 2, 1].map((n, i) => setTimeout(() => { setCount(n); playBeep(n === 4 ? 'bar' : 'beat'); }, i * beat));
    countdown.current.push(setTimeout(() => { setCount(null); setPlaying(true); }, 4 * beat));
  }

  function pickLine(i: number) {
    if (loopMode === 'choose-a') { setLoop({ a: i, b: null }); setLoopMode('choose-b'); }
    else if (loopMode === 'choose-b') { setLoop((l) => ({ a: Math.min(l.a ?? i, i), b: Math.max(l.a ?? i, i) })); setLoopMode('off'); setTurns(0); }
  }

  const simplified = prefs.simplify ? simplificationsIn(sections, prefs.transpose) : [];
  const transposedChords = song.chords.map((c) => transposeChord(c, prefs.transpose));
  const capo = prefs.transpose !== 0 ? suggestCapo(transposedChords).find((c) => c.capo > 0 && c.openCount === transposedChords.length) : undefined;
  const inLoop = (i: number) => loop.a !== null && loop.b !== null && i >= loop.a && i <= loop.b;

  return (
    <article className="practice">
      <BackLink to={`/morceaux/${song.id}`} label={song.title} />
      <header className="practice-head">
        <Cover title={song.title} artist={song.artist} />
        <div className="grow">
          <h2>{song.title}</h2>
          <p className="muted">{song.artist}</p>
        </div>
      </header>
      {song.nextStep && <p className="next-step"><strong>Objectif :</strong> {song.nextStep}</p>}
      <p><Link to={`/morceaux/${song.id}/grille`} className="btn">Jouer sur la grille (accords et rythme qui défilent)</Link></p>

      <section className="card">
        <MetronomeControl initialBpm={bpm} onBpmChange={setBpm} />
        {song.originalTempo && <p className="muted small">Tempo original : {song.originalTempo} BPM · tempo de travail : {baseTempo} BPM.</p>}
      </section>

      <details className="card fold practice-settings">
        <summary>Réglages de pratique</summary>
        <div className="practice-grid">
          <div className="field">
            <span className="label">Transposition</span>
            <div className="stepper">
              <button type="button" className="btn" aria-label="Transposer d’un demi-ton plus bas" onClick={() => savePrefs({ transpose: Math.max(-11, prefs.transpose - 1) })}>−½</button>
              <output className="shift" aria-label="Transposition">{prefs.transpose > 0 ? `+${prefs.transpose}` : prefs.transpose}</output>
              <button type="button" className="btn" aria-label="Transposer d’un demi-ton plus haut" onClick={() => savePrefs({ transpose: Math.min(11, prefs.transpose + 1) })}>+½</button>
            </div>
            {capo && <p className="muted small">Ou capo case {capo.capo} avec les formes {capo.shapes.join(' ')}.</p>}
          </div>
          <label className="check switch">
            <input type="checkbox" checked={prefs.simplify} onChange={(e) => savePrefs({ simplify: e.target.checked })} />
            <span>Accords simplifiés<span className="muted block small">Marqués d’un astérisque.</span></span>
          </label>
          <div className="field">
            <span className="label">Vitesse de défilement</span>
            <div className="stepper">
              <button type="button" className="btn" aria-label="Défilement plus lent" onClick={() => savePrefs({ scrollSpeed: Math.max(2, prefs.scrollSpeed - 2) })}>−</button>
              <output className="shift" aria-label="Vitesse de défilement">{prefs.scrollSpeed}</output>
              <button type="button" className="btn" aria-label="Défilement plus rapide" onClick={() => savePrefs({ scrollSpeed: Math.min(200, prefs.scrollSpeed + 2) })}>+</button>
            </div>
            <p className="muted small">Suit le tempo : plus rapide quand le métronome accélère.</p>
          </div>
          <div className="field">
            <span className="label">Taille du texte</span>
            <div className="stepper">
              <button type="button" className="btn" aria-label="Texte plus petit" onClick={() => setFont(Math.max(0.7, +(fontSize - 0.1).toFixed(2)))}>A−</button>
              <button type="button" className="btn" aria-label="Texte plus grand" onClick={() => setFont(Math.min(2.4, +(fontSize + 0.1).toFixed(2)))}>A+</button>
              {font !== null && <button type="button" className="btn" onClick={() => setFont(null)}>Ajuster à l’écran</button>}
            </div>
          </div>
        </div>

        <div className="field">
          <span className="label">Boucle A-B</span>
          <div className="row">
            <button type="button" className="btn" aria-pressed={loopMode !== 'off'} onClick={() => { setLoopMode('choose-a'); setLoop({ a: null, b: null }); }}>
              {loop.a !== null && loop.b !== null ? 'Changer la boucle' : 'Choisir une boucle'}
            </button>
            {(loop.a !== null || loopMode !== 'off') && <button type="button" className="btn" onClick={() => { setLoop({ a: null, b: null }); setLoopMode('off'); }}>Sans boucle</button>}
          </div>
          <p className="muted small" role="status">
            {loopMode === 'choose-a' ? 'Touche la première ligne de la boucle (A).' : loopMode === 'choose-b' ? 'Touche la dernière ligne de la boucle (B).' : loop.a !== null && loop.b !== null ? `Boucle des lignes ${loop.a + 1} à ${loop.b + 1}.` : 'Sans boucle, le morceau reprend au début à la fin.'}
          </p>
        </div>

        <label className="check switch">
          <input type="checkbox" checked={progressive} onChange={(e) => setProgressive(e.target.checked)} />
          <span>Tempo progressif : +{stepBpm} BPM à chaque tour, jusqu’à {targetBpm} BPM</span>
        </label>
        {progressive && (
          <div className="row">
            <button type="button" className="btn small" onClick={() => setStepBpm((s) => (s === 2 ? 4 : s === 4 ? 1 : 2))}>Pas : +{stepBpm}</button>
            <button type="button" className="btn small" aria-label="Cible moins 5" onClick={() => setTargetBpm((t) => clampBpm(t - 5))}>Cible −5</button>
            <button type="button" className="btn small" aria-label="Cible plus 5" onClick={() => setTargetBpm((t) => clampBpm(t + 5))}>Cible +5</button>
          </div>
        )}
      </details>

      <details className="card fold">
        <summary>Schémas des accords</summary>
        <SongChords chords={transposedChords} tuning={prefs.transpose === 0 ? song.tuning : 'standard'} />
      </details>

      {simplified.length > 0 && <p className="simplified-legend">* Simplification : {simplified.join(', ')}. L’accord d’origine reste visible en désactivant l’option.</p>}

      <div className="practice-sheet" ref={sheet} style={{ fontSize: `${fontSize}rem` }}>
        <SongLines
          sections={sections}
          transpose={prefs.transpose}
          simplify={prefs.simplify}
          lineProps={(i) => ({
            onClick: loopMode !== 'off' ? () => pickLine(i) : undefined,
            className: undefined,
            'data-mark': loop.a === i ? 'A' : loop.b === i ? 'B' : inLoop(i) ? 'in' : loopMode !== 'off' ? 'pick' : undefined,
            role: loopMode !== 'off' ? 'button' : undefined,
            tabIndex: loopMode !== 'off' ? 0 : undefined,
          })}
        />
        <div className="song-end" aria-hidden="true" />
      </div>

      {count !== null && <div className="countdown" role="timer" aria-live="assertive">{count}</div>}

      <div className="practice-bar">
        <button type="button" className={`btn ${playing ? 'danger' : 'primary'} grow`} onClick={start} disabled={count !== null}>
          <Icon name={playing ? 'pause' : 'play'} size={22} /> {playing ? 'Pause' : 'Défilement'}
        </button>
        <span className="practice-status" aria-live="polite">{bpm} BPM{turns ? ` · tour ${turns + 1}` : ''}</span>
      </div>
    </article>
  );
}
