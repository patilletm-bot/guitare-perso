import { Upcoming } from '../../app/Upcoming';

export function MorceauxPage() {
  return (
    <Upcoming
      step={3}
      items={[
        '« What’s Up » de 4 Non Blondes préchargé : A → Bm → D → A, rythme ↓ ↓↑ ↑↓↑.',
        'Import d’une tablature par copier-coller, nettoyage visible et corrigeable.',
        'Mode pratique : défilement, boucle A-B, tempo progressif, transposition, simplification.',
      ]}
    />
  );
}
