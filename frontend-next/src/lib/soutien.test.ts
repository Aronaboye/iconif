import { describe, expect, it } from 'vitest';
import { fcfa, palierDe } from './soutien';

describe('palierDe', () => {
  it('donne le palier le plus haut couvert par le montant', () => {
    expect(palierDe(2_000)?.id).toBe('soutien');
    expect(palierDe(30_000)?.id).toBe('bronze');
    expect(palierDe(1_000_000)?.id).toBe('platine');
  });
  it('ne donne aucun palier sous le premier montant', () => {
    expect(palierDe(500)).toBeNull();
  });
});

describe('fcfa', () => {
  it('écrit le montant avec des espaces ordinaires', () => {
    expect(fcfa(25000)).toBe('25 000 FCFA');
  });
});
