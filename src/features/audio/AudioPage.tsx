import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../../data/db';
import type { AudioTrack, Song, SongSection } from '../../data/types';
import { useWakeLock } from '../../platform/wakeLock';
import { BackLink } from '../../ui/BackLink';
import { Icon } from '../../ui/Icon';
import { NotFound } from '../../ui/NotFound';
import { SongLines } from '../morceaux/SongLines';
import { useMarkPlayed } from '../morceaux/useMarkPlayed';
import { MAX_SPEED, MIN_SPEED, formatTime, loopJump, stepSpeed, withLoopEnd, withLoopStart, type Loop } from './tracks';

export function AudioPage() {
  const { songId = '', audioId = '' } = useParams();
  const song = useLiveQuery(() => db.songs.get(songId).then((x) => x ?? null), [songId]);
  const track = useLiveQuery(() => db.audioTracks.get(audioId).then((x) => x ?? null), [audioId]);
  const data = useLiveQuery(() => db.audioData.get(audioId).then((x) => x ?? null), [audioId]);
  const sections = useLiveQuery(async () => {
    const all = await db.songVersions.where('songId').equals(songId).toArray();
    return (all.find((v) => v.active) ?? all[0])?.sections ?? [];
  }, [songId]);
  useMarkPlayed(songId);
  if (song === undefined || track === undefined || data === undefined || sections === undefined) return <p className="muted">Chargement…</p>;
  if (!song || !track || !data || track.songId !== songId) return <NotFound back={`/morceaux/${songId}`} />;
  return <Player key={track.id} song={song} track={track} blob={data.blob} sections={sections} />;
}

/** Pas de réglage fin d'une borne de boucle, en secondes. */
const NUDGE = 0.2;

function Player({ song, track, blob, sections }: { song: Song; track: AudioTrack; blob: Blob; sections: SongSection[] }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const firstBlob = useRef(blob);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [error, setError] = useState('');
  const duration = track.durationSec;
  const loop: Loop = { loopStart: track.loopStart, loopEnd: track.loopEnd };
  const live = useRef({ loop, speed: track.speed });
  live.current = { loop, speed: track.speed };
  useWakeLock(playing);

  useEffect(() => {
    const url = URL.createObjectURL(firstBlob.current);
    const el = new Audio(url);
    el.preservesPitch = true;
    // defaultPlaybackRate : le chargement du fichier remet playbackRate à cette valeur.
    el.defaultPlaybackRate = el.playbackRate = live.current.speed;
    audio.current = el;
    let raf = 0;
    const tick = () => {
      const back = loopJump(live.current.loop, el.currentTime);
      if (back !== null && !el.paused) el.currentTime = back;
      setTime(el.currentTime);
    };
    // L'animation donne une boucle précise ; timeupdate prend le relais écran éteint.
    const frame = () => { tick(); raf = requestAnimationFrame(frame); };
    el.onplay = () => { setPlaying(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
    el.onpause = () => { setPlaying(false); cancelAnimationFrame(raf); };
    el.ontimeupdate = tick;
    el.onended = () => {
      const { loopStart, loopEnd } = live.current.loop;
      if (loopStart !== null && loopEnd !== null) { el.currentTime = loopStart; void el.play(); }
    };
    el.onerror = () => setError('Ce fichier ne peut plus être lu. Supprime-le puis ajoute-le de nouveau.');
    return () => {
      cancelAnimationFrame(raf);
      el.onplay = el.onpause = el.ontimeupdate = el.onended = el.onerror = null;
      el.pause();
      el.removeAttribute('src');
      audio.current = null;
      URL.revokeObjectURL(url);
    };
  }, []);

  useEffect(() => { if (audio.current) audio.current.defaultPlaybackRate = audio.current.playbackRate = track.speed; }, [track.speed]);

  const save = (patch: Partial<Pick<AudioTrack, 'speed' | 'loopStart' | 'loopEnd'>>) => void db.audioTracks.update(track.id, patch);
  const now = () => audio.current?.currentTime ?? time;

  function seek(t: number) {
    const el = audio.current;
    if (!el) return;
    el.currentTime = Math.max(0, Math.min(duration, t));
    setTime(el.currentTime);
  }

  function toggle() {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) { el.pause(); return; }
    el.play().catch(() => setError('La lecture n’a pas pu démarrer.'));
  }

  const looping = loop.loopStart !== null && loop.loopEnd !== null;
  const pct = (t: number) => `${(t / duration) * 100}%`;

  return (
    <article className="audio-page">
      <BackLink to={`/morceaux/${song.id}`} label={song.title} />
      <h2>{song.title}</h2>
      <p className="muted file-name">{track.name}</p>
      {error && <p role="alert" className="error">{error}</p>}

      <section className="card">
        <div className="audio-seek">
          {looping && <div className="audio-loop"><span style={{ left: pct(loop.loopStart!), width: pct(loop.loopEnd! - loop.loopStart!) }} /></div>}
          <input type="range" min={0} max={duration} step={0.1} value={Math.min(time, duration)} aria-label="Position dans le morceau"
            aria-valuetext={formatTime(time)} onChange={(e) => seek(Number(e.target.value))} />
        </div>
        <p className="audio-times"><span>{formatTime(time)}</span><span>{formatTime(duration)}</span></p>
        <div className="row">
          <button type="button" className="btn" onClick={() => seek(now() - 5)}>−5 s</button>
          <button type="button" className="btn" onClick={() => seek(now() + 5)}>+5 s</button>
          <button type="button" className="btn" onClick={() => seek(looping ? loop.loopStart! : 0)}>{looping ? 'Début de la boucle' : 'Revenir au début'}</button>
        </div>
      </section>

      <section className="card">
        <div className="field">
          <span className="label">Vitesse</span>
          <div className="stepper">
            <button type="button" className="btn" aria-label="Plus lent" disabled={track.speed <= MIN_SPEED} onClick={() => save({ speed: stepSpeed(track.speed, -1) })}>−</button>
            <output className="shift" aria-label="Vitesse">{Math.round(track.speed * 100)} %</output>
            <button type="button" className="btn" aria-label="Plus rapide" disabled={track.speed >= MAX_SPEED} onClick={() => save({ speed: stepSpeed(track.speed, 1) })}>+</button>
            {track.speed !== 1 && <button type="button" className="btn" onClick={() => save({ speed: 1 })}>Normale</button>}
          </div>
          <p className="muted small">La hauteur des notes ne change pas.</p>
        </div>

        <span className="label">Passage à répéter</span>
        <div className="row">
          <button type="button" className="btn" onClick={() => save(withLoopStart(loop, now(), duration))}>Début ici</button>
          <button type="button" className="btn" onClick={() => save(withLoopEnd(loop, now(), duration))}>Fin ici</button>
          {loop.loopStart !== null && <button type="button" className="btn" onClick={() => save({ loopStart: null, loopEnd: null })}>Sans boucle</button>}
        </div>
        <p className="muted small" role="status">
          {looping ? `Boucle de ${formatTime(loop.loopStart!, true)} à ${formatTime(loop.loopEnd!, true)}.`
            : loop.loopStart !== null ? `Début à ${formatTime(loop.loopStart, true)}. Appuie sur « Fin ici » à la fin du passage.`
              : 'Pendant l’écoute, appuie sur « Début ici » puis sur « Fin ici ».'}
        </p>
        {looping && (
          <div className="audio-nudge">
            <span>Début</span>
            <button type="button" className="btn small" aria-label="Début plus tôt" onClick={() => save(withLoopStart(loop, loop.loopStart! - NUDGE, duration))}>−0,2 s</button>
            <button type="button" className="btn small" aria-label="Début plus tard" disabled={loop.loopEnd! - loop.loopStart! < NUDGE + 0.5} onClick={() => save(withLoopStart(loop, loop.loopStart! + NUDGE, duration))}>+0,2 s</button>
            <span>Fin</span>
            <button type="button" className="btn small" aria-label="Fin plus tôt" onClick={() => save(withLoopEnd(loop, loop.loopEnd! - NUDGE, duration))}>−0,2 s</button>
            <button type="button" className="btn small" aria-label="Fin plus tard" onClick={() => save(withLoopEnd(loop, loop.loopEnd! + NUDGE, duration))}>+0,2 s</button>
          </div>
        )}
      </section>

      {sections.length > 0 && (
        <section className="card" aria-labelledby="audio-sheet">
          <h3 id="audio-sheet">La fiche</h3>
          <div className="audio-sheet"><SongLines sections={sections} transpose={song.practice.transpose} simplify={song.practice.simplify} /></div>
        </section>
      )}
      <div className="practice-bar-space" />

      <div className="practice-bar">
        <button type="button" className={`btn ${playing ? 'danger' : 'primary'} grow`} onClick={toggle}>
          <Icon name={playing ? 'pause' : 'play'} size={22} /> {playing ? 'Pause' : 'Écouter'}
        </button>
        <span className="practice-status">{formatTime(time)} · {Math.round(track.speed * 100)} %</span>
      </div>
    </article>
  );
}
