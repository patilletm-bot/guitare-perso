import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import { EXERCISE_CATEGORIES, getExercise, type Exercise } from '../../content/exercises';
import { getChord } from '../../content/chords';
import { BackLink } from '../../ui/BackLink';
import { ChordDiagram } from '../../ui/ChordDiagram';
import { MetronomeControl } from '../../ui/MetronomeControl';
import { TabView } from '../../ui/TabView';
import { NotFound } from '../../ui/NotFound';
import { useSettings } from '../../app/useSettings';
import { recordPractice } from './progress';

export function ExerciseBody({ exercise }: { exercise: Exercise }) {
  const settings = useSettings();
  return (
    <>
      <p>{exercise.why}</p>
      <section className="card">
        <h3>Consignes</h3>
        <ol>{exercise.instructions.map((s) => <li key={s}>{s}</li>)}</ol>
        {exercise.tab && <TabView text={exercise.tab} />}
        {exercise.chordIds && (
          <div className="chord-row">
            {exercise.chordIds.map((id) => {
              const c = getChord(id);
              return c ? (
                <Link key={id} to={`/outils/accords/${encodeURIComponent(id)}`} className="chord-tile">
                  <ChordDiagram shape={c} leftHanded={settings.leftHanded} size={110} />
                  <span>{c.symbol}</span>
                </Link>
              ) : null;
            })}
          </div>
        )}
      </section>
      <section className="card vigilance">
        <h3>Points de vigilance</h3>
        <ul>{exercise.vigilance.map((s) => <li key={s}>{s}</li>)}</ul>
        <h3>Critère de réussite</h3>
        <p>{exercise.criterion}</p>
      </section>
    </>
  );
}

export function ExercisePage() {
  const { exerciseId = '' } = useParams();
  const exercise = getExercise(exerciseId);
  const progress = useLiveQuery(() => db.exerciseProgress.get(exerciseId), [exerciseId]);
  const [bpm, setBpm] = useState<number | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const onBpm = useCallback((b: number) => setBpm(b), []);
  if (!exercise) return <NotFound back="/exercices" />;

  const startBpm = progress?.bestCleanTempo ? Math.min(exercise.targetTempo ?? 999, progress.bestCleanTempo) : exercise.startTempo;

  async function save(clean: boolean | null) {
    await recordPractice(db, exercise!.id, exercise!.startTempo ? bpm : null, clean);
    setSaved(clean === null ? 'Pratique enregistrée.' : clean ? `Enregistré : propre à ${bpm} BPM.` : `Enregistré : pas encore propre à ${bpm} BPM. Il reviendra demain.`);
  }

  return (
    <article>
      <BackLink to="/exercices" label="Exercices" />
      <h2>{exercise.title}</h2>
      <p className="muted">
        {EXERCISE_CATEGORIES.find((c) => c.id === exercise.category)?.label} · {exercise.durationMin} min
        {exercise.startTempo && ` · départ ${exercise.startTempo} BPM, cible ${exercise.targetTempo} BPM`}
      </p>
      <ExerciseBody exercise={exercise} />
      {exercise.startTempo && startBpm && (
        <section className="card">
          <h3>Métronome</h3>
          <MetronomeControl initialBpm={startBpm} subdivision={exercise.subdivision} onBpmChange={onBpm} />
        </section>
      )}
      <section className="card" aria-labelledby="bilan">
        <h3 id="bilan">Bilan</h3>
        {progress && (
          <p className="muted">
            Pratiqué {progress.practiceCount} fois
            {progress.bestCleanTempo ? `, meilleur tempo propre ${progress.bestCleanTempo} BPM` : ''}
            {progress.lastPracticedAt ? `, dernière fois le ${new Date(progress.lastPracticedAt).toLocaleDateString('fr-FR')}` : ''}.
          </p>
        )}
        {exercise.startTempo ? (
          <>
            <p>C’était propre à {bpm ?? startBpm} BPM selon le critère ?</p>
            <div className="row">
              <button type="button" className="btn primary" onClick={() => save(true)}>Oui, propre</button>
              <button type="button" className="btn" onClick={() => save(false)}>Pas encore</button>
            </div>
          </>
        ) : (
          <button type="button" className="btn primary" onClick={() => save(null)}>J’ai fait cet exercice</button>
        )}
        {saved && <p role="status" className="ok">{saved}</p>}
      </section>
    </article>
  );
}
