import { describe, expect, it } from 'vitest';
import { captureShare, cleanTitle, readShare, splitTitle, takeShare } from './share';

describe('partage vers l’appli', () => {
  it('lit le texte partagé et sépare l’adresse ajoutée en fin de texte', () => {
    const s = readShare('?title=Tablature%20One%20-%20Metallica%20%7C%20Partoch&text=' + encodeURIComponent('e|--0--|\nB|--1--|\nhttps://www.partoch.com/x'));
    expect(s).toEqual({ title: 'One - Metallica', text: 'e|--0--|\nB|--1--|', source: 'https://www.partoch.com/x' });
  });
  it('sans texte ni adresse : rien', () => {
    expect(readShare('')).toBeNull();
    expect(readShare('?title=x')).toBeNull();
  });
  it('titre et artiste', () => {
    expect(cleanTitle('Accords Zombie – Partoch')).toBe('Zombie');
    expect(splitTitle('One - Metallica')).toEqual({ title: 'One', artist: 'Metallica' });
    expect(splitTitle('One')).toEqual({ title: 'One', artist: '' });
  });
  it('range le partage, ouvre l’import, puis le rend une seule fois', () => {
    const calls: string[] = [];
    const ok = captureShare({ search: '?text=A%20D%20E', pathname: '/guitare-perso/' } as Location, sessionStorage, { replaceState: (_a: unknown, _b: string, url: string) => calls.push(url) } as unknown as History);
    expect(ok).toBe(true);
    expect(calls).toEqual(['/guitare-perso/#/morceaux/importer?partage=1']);
    expect(takeShare(sessionStorage)!.text).toBe('A D E');
    expect(takeShare(sessionStorage)).toBeNull();
  });
});
