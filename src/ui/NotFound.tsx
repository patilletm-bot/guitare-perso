import { BackLink } from './BackLink';

export function NotFound({ back }: { back: string }) {
  return (
    <>
      <BackLink to={back} label="Retour" />
      <p>Cette page n’existe pas ou plus.</p>
    </>
  );
}
