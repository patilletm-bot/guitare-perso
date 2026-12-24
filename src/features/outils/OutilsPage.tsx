import { Link } from 'react-router-dom';

const TOOLS = [
  { to: '/outils/diagnostic', title: 'Vérifier mon jeu', text: 'Accord corde par corde, note seule, posture : ce qui sonne mal et comment corriger.' },
  { to: '/outils/accordeur', title: 'Accordeur', text: 'Au micro, en direct : standard, drop D, demi-ton plus bas.' },
  { to: '/outils/metronome', title: 'Métronome', text: 'Tap tempo, subdivisions, accent, 2/4, 3/4, 4/4 et 6/8.' },
  { to: '/outils/notes', title: 'Notes de référence', text: 'Accorder à l’oreille, sans micro.' },
  { to: '/outils/minuteur', title: 'Minuteur', text: 'Chrono ou compte à rebours, enregistrable en séance libre.' },
  { to: '/outils/accords', title: 'Accords', text: '48 schémas, variantes simplifiées, écoute.' },
  { to: '/outils/gammes', title: 'Gammes sur le manche', text: 'Pentatonique, blues, majeure, mineure, dans toutes les tonalités.' },
  { to: '/outils/transposeur', title: 'Transposeur et capodastre', text: 'Change de tonalité, trouve la bonne case de capo.' },
];

export function OutilsPage() {
  return (
    <>
      <ul className="list">
        {TOOLS.map((t) => (
          <li key={t.to}>
            <Link to={t.to} className="list-item">
              <span className="grow">
                <strong>{t.title}</strong>
                <span className="muted block">{t.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
