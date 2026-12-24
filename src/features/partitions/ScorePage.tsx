import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { AlphaTabApi } from '@coderline/alphatab';
import { db } from '../../data/db';
import type { ScoreFile } from '../../data/types';
import { useMarkPlayed } from '../morceaux/useMarkPlayed';
import { useWakeLock } from '../../platform/wakeLock';
import { BackLink } from '../../ui/BackLink';
import { Icon } from '../../ui/Icon';
import { NotFound } from '../../ui/NotFound';
import { FORMAT_LABELS, fromBase64 } from './scores';

/** Adresse absolue d'un fichier servi par l'appli (police, banque de sons). */
export function assetUrl(path: string): string {
  return new URL(`${import.meta.env.BASE_URL}${path}`, window.location.href).href;
}

export function ScorePage() {
  const { songId = '', scoreId = '' } = useParams();
  const song = useLiveQuery(() => db.songs.get(songId).then((x) => x ?? null), [songId]);
  const file = useLiveQuery(() => db.scoreFiles.get(scoreId).then((x) => x ?? null), [scoreId]);
  useWakeLock(true);
  useMarkPlayed(songId);
  if (song === undefined || file === undefined) return <p className="muted">Chargement…</p>;
  if (!song || !file || file.songId !== songId) return <NotFound back={`/morceaux/${songId}`} />;
  return <Score songTitle={song.title} songId={song.id} file={file} />;
}

const SPEEDS = [0.25, 0.5, 0.6, 0.75, 0.9, 1];

function Score({ songTitle, songId, file }: { songTitle: string; songId: string; file: ScoreFile }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<AlphaTabApi | null>(null);
  const bytes = useMemo(() => fromBase64(file.dataBase64), [file.dataBase64]);
  const [tracks, setTracks] = useState<string[]>([]);
  const [track, setTrack] = useState(file.trackIndex);
  const [status, setStatus] = useState<'chargement' | 'pret' | 'erreur'>('chargement');
  const [error, setError] = useState('');
  const [soundReady, setSoundReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [metronome, setMetronome] = useState(true);
  const [countIn, setCountIn] = useState(true);
  const [loop, setLoop] = useState(false);
  const [notation, setNotation] = useState(false);
  const [title, setTitle] = useState('');

  // Réglages lus à la création du lecteur, qui se charge après l'affichage des commandes.
  const live = useRef({ track, speed, metronome, countIn, loop, notation });
  live.current = { track, speed, metronome, countIn, loop, notation };

  useEffect(() => {
    let cancelled = false;
    let instance: AlphaTabApi | null = null;
    void import('@coderline/alphatab')
      .then((at) => {
        if (cancelled || !host.current) return;
        instance = new at.AlphaTabApi(host.current, {
          core: { fontDirectory: assetUrl('alphatab/font/'), useWorkers: false },
          display: { staveProfile: live.current.notation ? 'ScoreTab' : 'Tab', layoutMode: 'Page', scale: 0.95 },
          player: {
            enablePlayer: true,
            enableCursor: true,
            enableUserInteraction: true,
            soundFont: assetUrl('alphatab/soundfont/sonivox.sf3'),
            outputMode: 'WebAudioScriptProcessor',
            scrollOffsetY: -120,
          },
        });
        api.current = instance;
        instance.scoreLoaded.on((score) => {
          setTracks(score.tracks.map((t, i) => t.name || `Piste ${i + 1}`));
          setTitle([score.title, score.artist].filter(Boolean).join(' · '));
          // Aucun son d'instrument : volume nul et pistes muettes ; seuls le curseur et le métronome restent.
          for (const t of score.tracks) { t.playbackInfo.volume = 0; t.playbackInfo.isMute = true; }
          muteAll();
        });
        const muteAll = () => { if (instance?.score) instance.changeTrackMute(instance.score.tracks, true); };
        instance.midiLoaded.on(muteAll);
        instance.renderFinished.on(() => setStatus('pret'));
        instance.playerReady.on(() => { muteAll(); setSoundReady(true); });
        instance.playerStateChanged.on((e) => setPlaying(e.state === 1));
        instance.error.on((e) => {
          setStatus('erreur');
          setError(e instanceof Error ? e.message : String(e));
        });
        const l = live.current;
        instance.countInVolume = l.countIn ? 1 : 0;
        instance.metronomeVolume = l.metronome ? 1 : 0;
        instance.playbackSpeed = l.speed;
        instance.isLooping = l.loop;
        instance.load(bytes, [l.track]);
      })
      .catch((e: unknown) => {
        setStatus('erreur');
        setError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      cancelled = true;
      instance?.destroy();
      api.current = null;
    };
  }, [bytes]);

  useEffect(() => { if (api.current) api.current.playbackSpeed = speed; }, [speed]);
  useEffect(() => { if (api.current) api.current.metronomeVolume = metronome ? 1 : 0; }, [metronome]);
  useEffect(() => { if (api.current) api.current.countInVolume = countIn ? 1 : 0; }, [countIn]);
  useEffect(() => { if (api.current) api.current.isLooping = loop; }, [loop]);

  function chooseTrack(i: number) {
    setTrack(i);
    const a = api.current;
    if (a?.score) a.renderTracks([a.score.tracks[i]!]);
    void db.scoreFiles.update(file.id, { trackIndex: i });
  }

  function toggleNotation() {
    const a = api.current;
    const next = !notation;
    setNotation(next);
    if (!a) return;
    a.settings.display.staveProfile = next ? 1 : 3; // 1 = partition + tablature, 3 = tablature seule
    a.updateSettings();
    a.render();
  }

  return (
    <article className="score-page">
      <BackLink to={`/morceaux/${songId}`} label={songTitle} />
      <h2>{file.name}</h2>
      <p className="muted">{FORMAT_LABELS[file.format]}{title ? ` · ${title}` : ''}. Le curseur suit les notes au tempo choisi, sans son d’instrument, avec le métronome si tu veux.</p>

      <section className="card score-controls">
        <div className="row">
          <button type="button" className="btn primary big" disabled={!soundReady} onClick={() => api.current?.playPause()}>
            <Icon name={playing ? 'pause' : 'play'} size={24} /> {playing ? 'Pause' : soundReady ? 'Faire défiler' : 'Chargement…'}
          </button>
          <button type="button" className="btn" disabled={!soundReady} onClick={() => api.current?.stop()}>Revenir au début</button>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="sc-speed">Vitesse</label>
            <select id="sc-speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              {SPEEDS.map((s) => <option key={s} value={s}>{Math.round(s * 100)} %</option>)}
            </select>
          </div>
          {tracks.length > 1 && (
            <div className="field">
              <label htmlFor="sc-track">Piste</label>
              <select id="sc-track" value={track} onChange={(e) => chooseTrack(Number(e.target.value))}>
                {tracks.map((t, i) => <option key={i} value={i}>{t}</option>)}
              </select>
            </div>
          )}
        </div>
        <label className="check switch"><input type="checkbox" checked={metronome} onChange={(e) => setMetronome(e.target.checked)} /><span>Métronome</span></label>
        <label className="check switch"><input type="checkbox" checked={countIn} onChange={(e) => setCountIn(e.target.checked)} /><span>Décompte avant de jouer</span></label>
        <label className="check switch">
          <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} />
          <span>Boucle<span className="muted block small">Fais glisser le doigt sur la partition pour choisir le passage à répéter.</span></span>
        </label>
        <label className="check switch"><input type="checkbox" checked={notation} onChange={toggleNotation} /><span>Afficher aussi la partition</span></label>
      </section>

      {status === 'chargement' && <p className="muted" role="status">Mise en page de la partition…</p>}
      {status === 'erreur' && <p role="alert" className="error">Impossible de lire ce fichier : {error || 'format inattendu'}.</p>}
      <div className="score-host" ref={host} aria-label="Partition" />
    </article>
  );
}
