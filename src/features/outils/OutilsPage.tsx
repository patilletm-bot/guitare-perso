import { Upcoming } from '../../app/Upcoming';

export function OutilsPage() {
  return (
    <>
      <Upcoming
        step={2}
        items={['Bibliothèque d’au moins 25 accords avec variantes simplifiées.', 'Gammes sur le manche.', 'Transposeur avec capodastre.']}
      />
      <Upcoming
        step={4}
        items={['Métronome avec tap tempo et subdivisions.', 'Accordeur au micro : standard, drop D, demi-ton plus bas.', 'Notes de référence et minuteur.']}
      />
    </>
  );
}
