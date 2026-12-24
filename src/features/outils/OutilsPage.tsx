import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../ui/Icon';
import type { Tone } from '../../ui/tones';

const TOOLS: { to: string; title: string; text: string; icon: IconName; tone: Tone; wide?: boolean }[] = [
  { to: '/outils/diagnostic', title: 'Vérifier mon jeu', text: 'Le micro écoute corde par corde, dit ce qui sonne mal et comment corriger.', icon: 'mic', tone: 'fiesta', wide: true },
  { to: '/outils/accordeur', title: 'Accordeur', text: 'Au micro, en direct', icon: 'tuner', tone: 'surf' },
  { to: '/outils/metronome', title: 'Métronome', text: 'Tap tempo et subdivisions', icon: 'metronome', tone: 'butter' },
  { to: '/outils/accords', title: 'Accords', text: '51 schémas à écouter', icon: 'chord', tone: 'daphne' },
  { to: '/outils/gammes', title: 'Gammes', text: 'Sur tout le manche', icon: 'fretboard', tone: 'shell' },
  { to: '/outils/minuteur', title: 'Minuteur', text: 'Chrono de séance libre', icon: 'timer', tone: 'cream' },
  { to: '/outils/transposeur', title: 'Transposeur', text: 'Tonalité et capodastre', icon: 'swap', tone: 'surf' },
  { to: '/outils/notes', title: 'Notes de référence', text: 'Accorder à l’oreille', icon: 'note', tone: 'butter' },
];

export function OutilsPage() {
  return (
    <ul className="tool-grid">
      {TOOLS.map((t) => (
        <li key={t.to} className={t.wide ? 'wide' : ''}>
          <Link to={t.to} className="tool-tile" data-tone={t.tone}>
            <Icon name={t.icon} size={34} />
            <strong>{t.title}</strong>
            <span>{t.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
