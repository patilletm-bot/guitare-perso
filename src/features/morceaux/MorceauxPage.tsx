import { Link } from 'react-router-dom';
import { Upcoming } from '../../app/Upcoming';

export function MorceauxPage() {
  return (
    <>
      <ul className="list">
        <li>
          <Link to="/outils/accords" className="list-item">
            <span className="grow">
              <strong>Accords</strong>
              <span className="muted block">Schémas, variantes simplifiées et écoute.</span>
            </span>
          </Link>
        </li>
        <li>
          <Link to="/outils/transposeur" className="list-item">
            <span className="grow">
              <strong>Transposeur et capodastre</strong>
              <span className="muted block">Pour jouer un morceau dans une autre tonalité.</span>
            </span>
          </Link>
        </li>
      </ul>
      <Upcoming
        step={3}
        items={[
          '« What’s Up » de 4 Non Blondes préchargé : A → Bm → D → A, rythme ↓ ↓↑ ↑↓↑.',
          'Import d’une tablature par copier-coller, nettoyage visible et corrigeable.',
          'Mode pratique : défilement, boucle A-B, tempo progressif, transposition, simplification.',
        ]}
      />
    </>
  );
}
