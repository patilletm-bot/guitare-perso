import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Band, type BandPosition } from '../../audio/band';
import { clampBpm } from '../../audio/schedule';
import { db } from '../../data/db';
import type { Song, SongSection } from '../../data/types';
import { useWakeLock } from '../../platform/wakeLock';
import { BackLink } from '../../ui/BackLink';
import { Icon } from '../../ui/Icon';
import { NotFound } from '../../ui/NotFound';
import { StrumLane } from './StrumLane';
import { STYLE_LABELS, beatsPerBar, buildGrid, chordAt, meterOf, stepsPerBar, suggestFeel, type Style } from './grid';

export function GroupePage() {
  const { songId = '' } = useParams();
  const song = useLiveQuery(() => db.songs.get(songId), [songId]);
  const version = useLiveQuery(async () => {
    const all = await db.songVersions.where('songId').equals(songId).toArray();
    return all.find((v) => v.active) ?? all[0] ?? null;
  }, [songId]);
  useWakeLock(true);
  if (song === undefined || version === undefined) return <p className="muted">Chargement…</p>;
  if (!song || !version) return <NotFound back="/morceaux" />;
  return <Groupe song={song} sections={version.sections} />;
}

function Groupe({ song, sections }: { song: Song; sections: SongSection[] }) {
  const parts = useMemo(() => buildGrid(sections), [sections]);
  const [style, setStyle] = useState<Style>(() => suggestFeel(song).style);
  const [bpm, setBpm] = useState(() => song.workTempo ?? 80);
  const [part, setPart] = useState<number>(-1);
  const [loop, setLoop] = useState(true);
  const [drums, setDrums] = useState(0.8);
  const [bass, setBass] = useState(0.8);
  const [pos, setPos] = useState<BandPosition | null>(null);
  const band = useRef<Band | null>(null);
  band.current ??= new Band();

  const bars = useMemo(() => (part < 0 ? parts.flatMap((p) => p.bars) : parts[part]?.bars ?? []), [parts, part]);
  const meter = meterOf(style);
  const beats = beatsPerBar(meter);
  const perBar = stepsPerBar(meter);
  const playing = pos !== null;

  useEffect(() => {
    const b = band.current!;
    const off = b.onPosition(setPos);
    return () => { off(); b.stop(); };
  }, []);
  useEffect(() => { band.current!.setBpm(bpm); }, [bpm]);
  useEffect(() => { band.current!.setVolumes({ drums, bass }); }, [drums, bass]);
  // Changer de style, de partie ou de boucle pendant le jeu relance proprement.
  useEffect(() => { if (band.current!.running) band.current!.stop(); }, [style, part, loop]);

  function toggle() {
    const b = band.current!;
    if (b.running) b.stop();
    else b.start({ bars, style, bpm, loop, volumes: { drums, bass } });
  }

  if (!parts.length)
    return (
      <article>
        <BackLink to={`/morceaux/${song.id}`} label={song.title} />
        <h2>Jouer avec le groupe</h2>
        <p className="muted">La version active de ce morceau ne contient pas de ligne d’accords : le groupe n’a pas de grille à suivre. Ajoute une version avec les accords.</p>
      </article>
    );

  const beat = pos ? Math.floor((pos.step * beats) / perBar) : 0;
  const current = pos && pos.bar >= 0 ? chordAt(bars[pos.bar]!, beat, beats) : bars[0]!.chords[0]!;
  /** Temps restants avant le prochain changement d'accord (pendant le jeu). */
  const beatsToNext = (() => {
    if (!pos || pos.bar < 0) return null;
    let n = 0;
    for (let b = pos.bar; b < pos.bar + bars.length + 1; b++) {
      const bar = bars[b % bars.length]!;
      for (let t = b === pos.bar ? beat + 1 : 0; t < beats; t++) {
        n += 1;
        if (chordAt(bar, t, beats) !== current) return n;
      }
      if (b + 1 >= bars.length && !loop) return null;
    }
    return null;
  })();
  const nextChord = (() => {
    if (!pos || pos.bar < 0) return pos ? bars[0]!.chords[0]! : bars[0]!.chords[1] ?? bars[1]?.chords[0] ?? null;
    for (let b = pos.bar, first = true; b < pos.bar + bars.length + 1; b++, first = false) {
      const bar = bars[b % bars.length]!;
      for (let i = 0; i < bar.chords.length; i++) {
        const startBeat = (i * beats) / bar.chords.length;
        if ((!first || startBeat > beat) && bar.chords[i] !== current) return bar.chords[i]!;
      }
      if (b + 1 >= bars.length && !loop) return null;
    }
    return null;
  })();

  return (
    <article className="groupe">
      <BackLink to={`/morceaux/${song.id}`} label={song.title} />
      <h2>Jouer avec le groupe</h2>
      <p className="muted">{song.title} · {song.artist}. Batterie et basse suivent la grille de la fiche à ton tempo.</p>

      <section className="card now-playing" aria-live="polite">
        {pos && pos.bar < 0 ? (
          <p className="count-in" aria-label="Décompte">{Math.floor((pos.step * beats) / perBar) + 1}</p>
        ) : (
          <>
            <p className="now-chord" aria-label="Accord en cours">{current}</p>
            <p className="muted">{nextChord ? <>Ensuite : <strong className="next-chord">{nextChord}</strong>{beatsToNext !== null && <> dans <span className="beats-left">{beatsToNext}</span> temps</>}</> : 'Dernier accord'}</p>
          </>
        )}
        <p className="muted small">
          {pos && pos.bar >= 0 ? `Mesure ${pos.bar + 1} sur ${bars.length} · ${bars[pos.bar]!.section} · temps ${beat + 1}` : `${bars.length} mesures · ${meter}`}
        </p>
        <StrumLane style={style} step={pos && pos.bar >= 0 ? pos.step : null} />
        <p className="muted small">↓ attaque vers le bas, ↑ vers le haut, · main qui continue de bouger sans toucher les cordes.</p>
      </section>

      <div className="row groupe-actions">
        <button type="button" className="btn primary big" onClick={toggle}>
          <Icon name={playing ? 'pause' : 'play'} size={24} /> {playing ? 'Arrêter' : 'Jouer avec le groupe'}
        </button>
      </div>

      <section className="card">
        <div className="field">
          <span className="label">Tempo</span>
          <div className="stepper">
            <button type="button" className="btn" aria-label="Tempo moins 5" onClick={() => setBpm((b) => clampBpm(b - 5))}>−5</button>
            <output className="shift" aria-label="Tempo">{bpm} BPM</output>
            <button type="button" className="btn" aria-label="Tempo plus 5" onClick={() => setBpm((b) => clampBpm(b + 5))}>+5</button>
          </div>
          {song.originalTempo && <p className="muted small">Tempo du disque : environ {song.originalTempo} BPM.</p>}
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="g-style">Style</label>
            <select id="g-style" value={style} onChange={(e) => setStyle(e.target.value as Style)}>
              {Object.entries(STYLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="g-part">Partie</label>
            <select id="g-part" value={part} onChange={(e) => setPart(Number(e.target.value))}>
              <option value={-1}>Tout le morceau</option>
              {parts.map((p, i) => <option key={`${p.name}-${i}`} value={i}>{p.name} ({p.bars.length} mesures)</option>)}
            </select>
          </div>
        </div>
        <label className="check switch">
          <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} />
          <span>Jouer en boucle</span>
        </label>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="g-drums">Batterie</label>
            <input id="g-drums" type="range" min={0} max={1} step={0.05} value={drums} onChange={(e) => setDrums(Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="g-bass">Basse</label>
            <input id="g-bass" type="range" min={0} max={1} step={0.05} value={bass} onChange={(e) => setBass(Number(e.target.value))} />
          </div>
        </div>
      </section>

      <section className="card" aria-labelledby="g-grid">
        <h3 id="g-grid">La grille</h3>
        {(part < 0 ? parts : [parts[part]!]).map((p, pi) => {
          const offset = part < 0 ? parts.slice(0, pi).reduce((n, x) => n + x.bars.length, 0) : 0;
          return (
            <div key={`${p.name}-${pi}`} className="grid-part">
              <h4>{p.name}</h4>
              <ol className="bar-grid">
                {p.bars.map((b, i) => (
                  <li key={i} className={pos && pos.bar === offset + i ? 'on' : undefined} aria-current={pos && pos.bar === offset + i ? 'true' : undefined}>
                    {b.chords.join(' ')}
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </section>
    </article>
  );
}
