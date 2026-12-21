import { createHashRouter, RouterProvider } from 'react-router-dom';
import { Layout } from './Layout';
import { AujourdhuiPage } from '../features/aujourdhui/AujourdhuiPage';
import { ParcoursPage } from '../features/parcours/ParcoursPage';
import { ExercicesPage } from '../features/exercices/ExercicesPage';
import { MorceauxPage } from '../features/morceaux/MorceauxPage';
import { OutilsPage } from '../features/outils/OutilsPage';
import { ReglagesPage } from '../features/reglages/ReglagesPage';

// Routeur par hash : fonctionne à l'identique sur GitHub Pages, hors ligne et dans Capacitor.
const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <AujourdhuiPage /> },
      { path: 'parcours', element: <ParcoursPage /> },
      { path: 'exercices', element: <ExercicesPage /> },
      { path: 'morceaux', element: <MorceauxPage /> },
      { path: 'outils', element: <OutilsPage /> },
      { path: 'reglages', element: <ReglagesPage /> },
      { path: '*', element: <AujourdhuiPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
