import { describe, expect, it } from 'vitest';
import type { Icone } from './api';
import { chercher, proches } from './recherche';

const icone = (slug: string, nom: string, famille: string, motsCles: string[], priorite = 1): Icone =>
  ({ slug, nom, famille, consigne: '', priorite, a3d: false, collections: [], motsCles });

const ICONES = [
  icone('billets-prendre', 'Prendre les billets', 'retrait', ['cash', 'espèces', 'atm']),
  icone('depot-billets', 'Déposer des billets', 'depot', ['versement', 'espèces']),
  icone('guichet', 'Guichet', 'etats', ['dab', 'atm', 'distributeur'], 3),
  icone('valider', 'Valider', 'etats', ['ok', 'coche']),
];

describe('chercher', () => {
  it('trouve sans accents ni majuscules', () => {
    expect(chercher(ICONES, 'DEPOSER').map(t => t.icone.slug)).toEqual(['depot-billets']);
  });
  it('remonte une icône par ses mots-clés, et dit lequel', () => {
    const r = chercher(ICONES, 'cash');
    expect(r.map(t => t.icone.slug)).toEqual(['billets-prendre']);
    expect(r[0].via).toBe('cash');
  });
  it('classe le nom avant les mots-clés', () => {
    expect(chercher(ICONES, 'billets').map(t => t.icone.slug)[0]).toBe('billets-prendre');
    expect(chercher(ICONES, 'atm').map(t => t.icone.slug)).toEqual(['billets-prendre', 'guichet']);
  });
  it('exige chaque mot de la requête', () => {
    expect(chercher(ICONES, 'billets especes').map(t => t.icone.slug).sort()).toEqual(['billets-prendre', 'depot-billets']);
    expect(chercher(ICONES, 'billets coche')).toEqual([]);
  });
  it('renvoie tout, dans l’ordre, sans requête', () => {
    expect(chercher(ICONES, '  ').length).toBe(4);
  });
});

describe('proches', () => {
  it('propose les icônes d’autres familles qui partagent des mots-clés', () => {
    expect(proches(ICONES[0], ICONES).map(i => i.slug)).toEqual(['depot-billets', 'guichet']);
  });
});
