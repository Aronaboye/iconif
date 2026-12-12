'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { API } from './api';
import { apiJson, useConnecte } from './auth';

/**
 * Icônes mises de côté (barre du haut « Favoris »). La liste vit dans le navigateur, et dans le compte quand on
 * est connecté (ADR-029) : à la connexion, la liste locale est fusionnée avec celle du compte, puis chaque ajout
 * ou retrait part aussi vers l'API. Sans compte, rien ne quitte le navigateur.
 */
const CLE = 'iconif-favoris';
const abonnes = new Set<() => void>();
const VIDE: string[] = [];
let brut: string | null = null;
let liste: string[] = VIDE;
let synchronise = false;

function lire(): string[] {
  const v = localStorage.getItem(CLE);
  if (v !== brut) {
    brut = v;
    try { liste = v ? (JSON.parse(v) as string[]).filter(x => typeof x === 'string') : VIDE; } catch { liste = VIDE; }
  }
  return liste;
}

function ecrire(l: string[]) {
  localStorage.setItem(CLE, JSON.stringify(l));
  abonnes.forEach(f => f());
}

function abonner(f: () => void) {
  abonnes.add(f);
  // un autre onglet modifie la liste : on suit
  const ailleurs = (e: StorageEvent) => { if (e.key === CLE) f(); };
  window.addEventListener('storage', ailleurs);
  return () => { abonnes.delete(f); window.removeEventListener('storage', ailleurs); };
}

export function basculerFavori(slug: string) {
  const l = lire();
  const present = l.includes(slug);
  ecrire(present ? l.filter(x => x !== slug) : [...l, slug]);
  if (synchronise) {
    // la réponse de l'API fait foi (autre appareil, icône retirée du catalogue…) ; en cas d'échec, la copie locale reste
    apiJson<string[]>(`${API}/favoris/${slug}`, { method: present ? 'DELETE' : 'PUT' }).then(ecrire).catch(() => {});
  }
}

export const useFavoris = () => useSyncExternalStore(abonner, lire, () => VIDE);

/** À monter une fois (Cadre) : une fois connecté, fusionne la liste locale avec celle du compte. */
export function useSynchroFavoris() {
  const connecte = useConnecte();
  useEffect(() => {
    if (!connecte || synchronise) return;
    synchronise = true;
    apiJson<string[]>(`${API}/favoris/fusion`, { method: 'POST', body: JSON.stringify({ slugs: lire() }) })
      .then(ecrire)
      .catch(() => { synchronise = false; });
  }, [connecte]);
}
