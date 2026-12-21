import { createHashRouter, RouterProvider } from 'react-router-dom';
import { Layout } from './Layout';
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

// Routeur par hash : fonctionne à l'identique sur GitHub Pages, hors ligne et dans Capacitor.
const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <AujourdhuiPage /> },
      { path: 'parcours', element: <ParcoursPage /> },
      { path: 'parcours/lecon/:lessonId', element: <LessonPage /> },
      { path: 'parcours/:milestoneId', element: <MilestonePage /> },
      { path: 'exercices', element: <ExercicesPage /> },
      { path: 'exercices/routine/:routineId', element: <RoutinePage /> },
      { path: 'exercices/:exerciseId', element: <ExercisePage /> },
      { path: 'morceaux', element: <MorceauxPage /> },
      { path: 'outils', element: <OutilsPage /> },
      { path: 'outils/accords', element: <AccordsPage /> },
      { path: 'outils/accords/:chordId', element: <ChordPage /> },
      { path: 'outils/gammes', element: <GammesPage /> },
      { path: 'outils/transposeur', element: <TransposeurPage /> },
      { path: 'reglages', element: <ReglagesPage /> },
      { path: '*', element: <AujourdhuiPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
