import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { IconExercises, IconPath, IconSettings, IconSongs, IconToday, IconTools } from './icons';
import { useSettings } from './useSettings';

export const SECTIONS = [
  { path: '/', label: "Aujourd'hui", Icon: IconToday },
  { path: '/parcours', label: 'Parcours', Icon: IconPath },
  { path: '/exercices', label: 'Exercices', Icon: IconExercises },
  { path: '/morceaux', label: 'Morceaux', Icon: IconSongs },
  { path: '/outils', label: 'Outils', Icon: IconTools },
] as const;

function titleFor(pathname: string): string {
  if (pathname.startsWith('/reglages')) return 'Réglages';
  if (pathname.startsWith('/suivi')) return 'Suivi';
  if (pathname.startsWith('/seance')) return 'Séance du jour';
  const section = [...SECTIONS].reverse().find((s) => (s.path === '/' ? pathname === '/' : pathname.startsWith(s.path)));
  return section?.label ?? 'Guitare perso';
}

export function Layout() {
  const { pathname } = useLocation();
  const settings = useSettings();
  const title = titleFor(pathname);

  useEffect(() => {
    document.documentElement.style.setProperty('--text-scale', String(settings.textScale));
  }, [settings.textScale]);

  useEffect(() => {
    document.title = `${title} · Guitare perso`;
  }, [title]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <header className="topbar">
        <h1 className="topbar-title">{title}</h1>
        <NavLink to="/reglages" className="icon-button" aria-label="Réglages">
          <IconSettings />
        </NavLink>
      </header>
      <main className="content" id="contenu">
        <Outlet />
      </main>
      <nav className="tabbar" aria-label="Sections">
        {SECTIONS.map(({ path, label, Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} className="tab">
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
