interface UpcomingProps {
  step: number;
  items: string[];
}

/** Annonce honnête d'une section pas encore construite : du texte, aucun bouton inactif. */
export function Upcoming({ step, items }: UpcomingProps) {
  return (
    <section className="card upcoming" aria-label="Contenu à venir">
      <h2>Arrive à l'étape {step}</h2>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
