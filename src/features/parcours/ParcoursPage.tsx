import { Upcoming } from '../../app/Upcoming';

export function ParcoursPage() {
  return (
    <Upcoming
      step={2}
      items={[
        'Les 10 jalons du grand débutant en guitare électrique, tous accessibles, avec un ordre recommandé.',
        'Chaque leçon : objectif, consignes, schéma ou tablature, vigilance posture et tension, critère de réussite.',
        'Validation d’un jalon par un test court.',
      ]}
    />
  );
}
