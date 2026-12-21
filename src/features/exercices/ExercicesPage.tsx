import { Upcoming } from '../../app/Upcoming';

export function ExercicesPage() {
  return (
    <Upcoming
      step={2}
      items={[
        'Au moins 15 exercices d’échauffement et de technique électrique, avec tablature, tempos et critères de réussite.',
        'Routines guidées de 7, 20 et 20 minutes avec minuteur.',
        'Suivi du meilleur tempo propre par exercice.',
      ]}
    />
  );
}
