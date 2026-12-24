import { describe, expect, it } from 'vitest';
import { captureShare, cleanTitle, findExisting, readShare, splitTitle, clearShare, peekShare } from './share';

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
    expect(peekShare(sessionStorage)!.text).toBe('A D E');
    // Encore là après un rechargement, effacé seulement une fois enregistré.
    expect(peekShare(sessionStorage)!.text).toBe('A D E');
    clearShare(sessionStorage);
    expect(peekShare(sessionStorage)).toBeNull();
  });
});

describe('morceau déjà présent', () => {
  const songs = [
    { id: 'z', title: 'Zombie', artist: 'The Cranberries' },
    { id: 'o', title: 'One', artist: 'Metallica' },
    { id: 'n', title: 'Nothing Else Matters', artist: 'Metallica' },
    { id: 'l', title: 'Livin’ on a Prayer', artist: 'Bon Jovi' },
  ];
  it('retrouve le morceau par son titre, sans tenir compte des accents ni de la ponctuation', () => {
    expect(findExisting(songs, 'zombie')?.id).toBe('z');
    expect(findExisting(songs, 'Livin on a prayer')?.id).toBe('l');
    expect(findExisting(songs, 'Nothing else matters - Metallica')?.id).toBe('n');
  });
  it('n’invente pas de correspondance', () => {
    expect(findExisting(songs, 'Creep')).toBeUndefined();
    expect(findExisting(songs, 'Someone')).toBeUndefined();
    expect(findExisting(songs, '')).toBeUndefined();
  });
});
