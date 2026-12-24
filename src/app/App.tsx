import { lazy, Suspense } from 'react';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import { Layout } from './Layout';
import { ErrorPage } from './ErrorPage';
import { AujourdhuiPage } from '../features/aujourdhui/AujourdhuiPage';
import { ParcoursPage } from '../features/parcours/ParcoursPage';
import { ExercicesPage } from '../features/exercices/ExercicesPage';
import { MorceauxPage } from '../features/morceaux/MorceauxPage';
import { OutilsPage } from '../features/outils/OutilsPage';
import { ReglagesPage } from '../features/reglages/ReglagesPage';
import { MilestonePage } from '../features/parcours/MilestonePage';
import { LessonPage } from '../features/parcours/LessonPage';
import { ExercisePage } from '../features/exercices/ExercisePage';
import { RoutinePage } from '../features/exercices/RoutinePage';
import { AccordsPage } from '../features/accords/AccordsPage';
import { ChordPage } from '../features/accords/ChordPage';
import { GammesPage } from '../features/outils/GammesPage';
import { TransposeurPage } from '../features/outils/TransposeurPage';
import { ImportPage } from '../features/morceaux/ImportPage';
import { SongPage } from '../features/morceaux/SongPage';
import { VersionPage } from '../features/morceaux/VersionPage';
import { PracticePage } from '../features/morceaux/PracticePage';
import { GrillePage } from '../features/groupe/GrillePage';
import { PretsPage } from '../features/morceaux/PretsPage';
const ScorePage = lazy(() => import('../features/partitions/ScorePage').then((m) => ({ default: m.ScorePage })));
import { AudioPage } from '../features/audio/AudioPage';
import { PlaylistPage } from '../features/morceaux/PlaylistPage';
import { AccordeurPage } from '../features/outils/AccordeurPage';
import { MetronomePage } from '../features/outils/MetronomePage';
import { MinuteurPage } from '../features/outils/MinuteurPage';
import { SeancePage } from '../features/seance/SeancePage';
import { SuiviPage } from '../features/suivi/SuiviPage';
import { DiagnosticPage } from '../features/diagnostic/DiagnosticPage';
import { CalibrationPage } from '../features/diagnostic/CalibrationPage';
import { NoteCheckPage } from '../features/diagnostic/NoteCheckPage';
import { PosturePage } from '../features/diagnostic/PosturePage';
import { ChordCheckPage } from '../features/diagnostic/ChordCheckPage';

// Routeur par hash : fonctionne à l'identique sur GitHub Pages, hors ligne et dans Capacitor.
const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <AujourdhuiPage /> },
      { path: 'parcours', element: <ParcoursPage /> },
      { path: 'parcours/lecon/:lessonId', element: <LessonPage /> },
      { path: 'parcours/:milestoneId', element: <MilestonePage /> },
      { path: 'exercices', element: <ExercicesPage /> },
      { path: 'exercices/routine/:routineId', element: <RoutinePage /> },
      { path: 'exercices/:exerciseId', element: <ExercisePage /> },
      { path: 'morceaux', element: <MorceauxPage /> },
      { path: 'morceaux/importer', element: <ImportPage /> },
      { path: 'morceaux/prets', element: <PretsPage /> },
      { path: 'morceaux/listes/:playlistId', element: <PlaylistPage /> },
      { path: 'morceaux/:songId', element: <SongPage /> },
      { path: 'morceaux/:songId/pratique', element: <PracticePage /> },
      { path: 'morceaux/:songId/grille', element: <GrillePage /> },
      { path: 'morceaux/:songId/partitions/:scoreId', element: <Suspense fallback={<p className="muted">Chargement…</p>}><ScorePage /></Suspense> },
      { path: 'morceaux/:songId/audio/:audioId', element: <AudioPage /> },
      { path: 'morceaux/:songId/versions/:versionId', element: <VersionPage /> },
      { path: 'outils', element: <OutilsPage /> },
      { path: 'outils/accords', element: <AccordsPage /> },
      { path: 'outils/accords/:chordId', element: <ChordPage /> },
      { path: 'outils/accords/:chordId/verifier', element: <ChordCheckPage /> },
      { path: 'outils/diagnostic', element: <DiagnosticPage /> },
      { path: 'outils/diagnostic/etalonnage', element: <CalibrationPage /> },
      { path: 'outils/diagnostic/note', element: <NoteCheckPage /> },
      { path: 'outils/diagnostic/posture', element: <PosturePage /> },
      { path: 'outils/gammes', element: <GammesPage /> },
      { path: 'outils/transposeur', element: <TransposeurPage /> },
      { path: 'outils/accordeur', element: <AccordeurPage /> },
      { path: 'outils/metronome', element: <MetronomePage /> },
      { path: 'outils/minuteur', element: <MinuteurPage /> },
      { path: 'seance/:minutes', element: <SeancePage /> },
      { path: 'suivi', element: <SuiviPage /> },
      { path: 'reglages', element: <ReglagesPage /> },
      { path: '*', element: <AujourdhuiPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
