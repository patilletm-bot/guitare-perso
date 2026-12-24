import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import type { PracticeSession, Song } from '../../data/types';
import { useSettings } from '../../app/useSettings';
import { startOfWeek, summarizeWeek } from '../suivi/stats';
import { DAILY_DURATIONS } from '../seance/plan';
import { ROUTINES } from '../../content/routines';
import { getExercise } from '../../content/exercises';
import { Cover } from '../../ui/Cover';
import { GuitarArt } from '../../ui/GuitarArt';
import { Icon } from '../../ui/Icon';
import { Ring } from '../../ui/Ring';
import { TONES } from '../../ui/tones';
import { masteredSymbols, STATUS_LABELS } from '../morceaux/library';
import { readiness } from '../morceaux/ready';

const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const SHELF_SIZE = 10;

function WeekDots({ sessions }: { sessions: readonly PracticeSession[] }) {
  const played = new Set(sessions.map((s) => (new Date(s.startedAt).getDay() + 6) % 7));
  const today = (new Date().getDay() + 6) % 7;
  return (
    <div className="week-dots" role="img" aria-label={`${played.size} jour${played.size > 1 ? 's' : ''} joué${played.size > 1 ? 's' : ''} cette semaine`}>
      {DAYS.map((d, i) => (
        <span key={i} className={`${played.has(i) ? 'on' : ''}${i === today ? ' today' : ''}`}>
          <i>{played.has(i) && <Icon name="check" size={15} />}</i>
          {d}
        </span>
      ))}
    </div>
  );
}

/** Quelques morceaux à portée : ceux en cours, puis les plus faciles, avec un décalage chaque jour. */
function pickShelf(songs: readonly Song[], excludeId: string | null, now = new Date()): Song[] {
  const rest = songs.filter((s) => s.id !== excludeId && s.status !== 'maitrise');
  const current = rest.filter((s) => s.status === 'en-cours');
  const easy = rest.filter((s) => s.status !== 'en-cours' && s.difficulty <= 2).sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  const shift = easy.length ? (Math.floor(now.getTime() / 864e5) * 3) % easy.length : 0;
  return [...current, ...easy.slice(shift), ...easy.slice(0, shift)].slice(0, SHELF_SIZE);
}

export function AujourdhuiPage() {
  const settings = useSettings();
  const weekStart = startOfWeek(new Date()).toISOString();
  const sessions = useLiveQuery(() => db.sessions.where('startedAt').aboveOrEqual(weekStart).toArray(), [weekStart]) ?? [];
  const songs = useLiveQuery(() => db.songs.toArray(), []) ?? [];
  const chordProgress = useLiveQuery(() => db.chordProgress.toArray(), []) ?? [];
  const ready = readiness(songs, masteredSymbols(chordProgress));
  const week = summarizeWeek(sessions);
  const lastExercise = settings.lastExerciseId ? getExercise(settings.lastExerciseId) : undefined;
  const lastSong = songs.find((s) => s.id === settings.lastSongId);
  const shelf = pickShelf(songs, settings.lastSongId ?? null);
  const goal = settings.weeklyGoalMinutes;

  return (
    <>
      <section className="hero" aria-labelledby="seance-jour">
        <GuitarArt />
        <h2 id="seance-jour">Séance du jour</h2>
        <p>Échauffement, exercices à revoir, puis ton morceau.</p>
        <div className="daily-buttons">
          {DAILY_DURATIONS.map((m) => (
            <Link key={m} to={`/seance/${m}`} className="duration" aria-label={`Séance du jour de ${m} minutes`}>
              <strong>{m}</strong> min
            </Link>
          ))}
        </div>
      </section>

      {lastSong && (
        <Link to={`/morceaux/${lastSong.id}/pratique`} className="resume">
          <Cover title={lastSong.title} artist={lastSong.artist} />
          <span className="grow">
            <span className="muted small">Reprendre le morceau : </span>
            <strong className="block truncate">{lastSong.title}</strong>
            <span className="muted small block truncate">{lastSong.artist}</span>
          </span>
          <span className="play-dot"><Icon name="play" size={22} /></span>
        </Link>
      )}

      <section className="card" aria-labelledby="semaine">
        <div className="section-head">
          <h2 id="semaine">Cette semaine</h2>
          <Link to="/suivi">Voir le suivi</Link>
        </div>
        <div className="week">
          <div role="progressbar" aria-label="Minutes de pratique" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={week.minutes}>
            <Ring ratio={goal > 0 ? week.minutes / goal : 0}>
              <b>{week.minutes}</b>
              <span>min</span>
            </Ring>
          </div>
          <dl className="week-goals">
            <div><dt>Pratique</dt><dd>{week.minutes} / {goal} min</dd></div>
            <div><dt>Séances</dt><dd>{week.sessions} / {settings.weeklyGoalSessions}</dd></div>
          </dl>
        </div>
        <WeekDots sessions={sessions} />
        <p className="muted small">
          Un jour sans guitare ne casse rien : seule la semaine compte. <Link to="/reglages">Modifier l’objectif</Link>
        </p>
      </section>

      <section aria-labelledby="routines-jour">
        <div className="section-head">
          <h2 id="routines-jour">Routines guidées</h2>
          <Link to="/exercices">Tous les exercices</Link>
        </div>
        <div className="shelf">
          {ROUTINES.map((r, i) => (
            <Link key={r.id} to={`/exercices/routine/${r.id}`} className="routine-tile" data-tone={TONES[(i + 1) % TONES.length]}>
              <Icon name={i === 0 ? 'flame' : i === 1 ? 'bolt' : 'fretboard'} size={30} />
              <strong>{r.title}</strong>
            </Link>
          ))}
        </div>
      </section>

      {shelf.length > 0 && (
        <section aria-labelledby="a-jouer">
          <div className="section-head">
            <h2 id="a-jouer">À jouer en ce moment</h2>
            <Link to="/morceaux">Bibliothèque</Link>
          </div>
          <div className="shelf">
            {shelf.map((s) => (
              <Link key={s.id} to={`/morceaux/${s.id}`} className="cover-tile">
                <Cover title={s.title} artist={s.artist} />
                <strong className="truncate">{s.title}</strong>
                <span className="muted small truncate">{s.status === 'en-cours' ? STATUS_LABELS[s.status] : s.artist}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ul className="list">
        {lastExercise && (
          <li>
            <Link to={`/exercices/${lastExercise.id}`} className="list-item">
              <span className="thumb" data-tone="daphne"><Icon name="wave" size={24} /></span>
              <span className="grow"><span className="muted small">Reprendre : </span><strong className="block">{lastExercise.title}</strong></span>
            </Link>
          </li>
        )}
        <li>
          <Link to="/morceaux/prets" className="list-item">
            <span className="thumb" data-tone="surf"><Icon name="check" size={24} /></span>
            <span className="grow">
              <strong>Prêt à jouer</strong>
              <span className="muted small block">
                {ready.ready.length + ready.oneAway.length === 0 ? 'Les morceaux que tu peux jouer avec tes accords'
                  : `${ready.ready.length} morceau${ready.ready.length > 1 ? 'x' : ''} avec tes accords, ${ready.oneAway.length} à un accord près`}
              </span>
            </span>
          </Link>
        </li>
        <li>
          <Link to="/outils/minuteur" className="list-item">
            <span className="thumb" data-tone="cream"><Icon name="timer" size={24} /></span>
            <span className="grow"><strong>Pratique libre</strong><span className="muted small block">Joue ce que tu veux, avec le minuteur</span></span>
          </Link>
        </li>
      </ul>
    </>
  );
}
