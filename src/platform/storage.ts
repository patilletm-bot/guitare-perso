export type PersistState = 'persistant' | 'non-persistant' | 'indisponible';

export async function getPersistState(): Promise<PersistState> {
  if (!navigator.storage?.persisted) return 'indisponible';
  return (await navigator.storage.persisted()) ? 'persistant' : 'non-persistant';
}

export async function requestPersist(): Promise<PersistState> {
  if (!navigator.storage?.persist) return 'indisponible';
  return (await navigator.storage.persist()) ? 'persistant' : 'non-persistant';
}
