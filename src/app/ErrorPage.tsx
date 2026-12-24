/** Affichée si une page plante : message en français et sortie de secours, sans toucher aux données. */
export function ErrorPage() {
  return (
    <main className="content" role="alert">
      <h1>Un problème est survenu</h1>
      <p>Cette page n’a pas pu s’afficher. Tes données sont intactes.</p>
      <div className="row">
        <button type="button" className="btn primary" onClick={() => window.location.reload()}>Recharger</button>
        <button type="button" className="btn" onClick={() => { window.location.hash = '#/'; window.location.reload(); }}>Retour à l’accueil</button>
      </div>
    </main>
  );
}
