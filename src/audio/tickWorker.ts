// Minuterie dans un worker : moins ralentie que celle de la page quand l'écran est chargé.
let timer: ReturnType<typeof setInterval> | null = null;

self.onmessage = (e: MessageEvent<'start' | 'stop'>) => {
  if (e.data === 'start' && timer === null) timer = setInterval(() => self.postMessage('tick'), 25);
  if (e.data === 'stop' && timer !== null) {
    clearInterval(timer);
    timer = null;
  }
};
