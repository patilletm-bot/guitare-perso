import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import { getLesson } from '../../content/parcours';
import { getChord } from '../../content/chords';
import { getExercise } from '../../content/exercises';
import { getScaleType, scaleOnFretboard } from '../../music/scales';
import { STANDARD } from '../../music/tunings';
import { noteName } from '../../music/notes';
import { BackLink } from '../../ui/BackLink';
import { ChordDiagram } from '../../ui/ChordDiagram';
import { Fretboard } from '../../ui/Fretboard';
import { TabView } from '../../ui/TabView';
import { NotFound } from '../../ui/NotFound';
import { useSettings } from '../../app/useSettings';
import { markLessonViewed } from './lessonProgress';

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const found = getLesson(lessonId);
  const settings = useSettings();
  useEffect(() => {
    if (found) void markLessonViewed(db, found.lesson.id);
  }, [found]);
  if (!found) return <NotFound back="/parcours" />;
  const { lesson, milestone } = found;
  const v = lesson.visual;

  return (
    <article>
      <BackLink to={`/parcours/${milestone.id}`} label={`Jalon ${milestone.number}`} />
      <h2>{lesson.title}</h2>
      <section className="card">
        <h3>Objectif</h3>
        <p>{lesson.objective}</p>
        <h3>Pourquoi</h3>
        <p>{lesson.why}</p>
      </section>
      <section className="card">
        <h3>Pas à pas</h3>
        <ol>{lesson.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        {v?.kind === 'chords' && (
          <div className="chord-row">
            {v.chordIds.map((id) => {
              const c = getChord(id);
              return c ? (
                <Link key={id} to={`/outils/accords/${encodeURIComponent(id)}`} className="chord-tile">
                  <ChordDiagram shape={c} leftHanded={settings.leftHanded} size={130} />
                  <span>{c.symbol}</span>
                </Link>
              ) : null;
            })}
          </div>
        )}
        {v?.kind === 'tab' && <TabView text={v.text} />}
        {v?.kind === 'scale' && (
          <>
            <p className="muted">{getScaleType(v.scaleId).label} de {noteName(v.root)} ; carrés : fondamentales.</p>
            <Fretboard notes={scaleOnFretboard(v.root, getScaleType(v.scaleId), STANDARD.strings, 12).filter((n) => n.fret >= 5 && n.fret <= 8)} maxFret={12} labels="degres" leftHanded={settings.leftHanded} />
          </>
        )}
      </section>
      <section className="card vigilance">
        <h3>Vigilance posture et tension</h3>
        <ul>{lesson.vigilance.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      <section className="card">
        <h3>Critère de réussite</h3>
        <p>{lesson.criterion}</p>
        {lesson.exerciseIds.length > 0 && (
          <>
            <h3>Exercices associés</h3>
            <ul className="list">
              {lesson.exerciseIds.map((id) => {
                const e = getExercise(id);
                return e ? (
                  <li key={id}>
                    <Link to={`/exercices/${id}`} className="list-item">
                      <span className="grow">{e.title}</span>
                      <span className="muted">{e.durationMin} min</span>
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </>
        )}
        {lesson.song && (
          <>
            <h3>Morceau d’application</h3>
            <p>{lesson.song}</p>
          </>
        )}
      </section>
    </article>
  );
}
