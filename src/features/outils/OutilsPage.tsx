import { Link } from 'react-router-dom';
import { Upcoming } from '../../app/Upcoming';

const TOOLS = [
  { to: '/outils/accords', title: 'Accords', text: '40 schémas, variantes simplifiées, écoute.' },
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
      <Upcoming
        step={4}
        items={['Métronome complet avec tap tempo et subdivisions.', 'Accordeur au micro : standard, drop D, demi-ton plus bas.', 'Notes de référence et minuteur.']}
      />
    </>
  );
}
