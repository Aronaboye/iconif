'use client';
import { useSyncExternalStore } from 'react';

/** Interrupteur de thème (ADR-019) : clair (direction Figma, ADR-017) ou sombre (façon getdesign.md). */
const CLE = 'atm-theme';
const abonnes = new Set<() => void>();
const lire = () => typeof window !== 'undefined' && document.documentElement.dataset.theme === 'sombre';

export function basculerTheme() {
  const sombre = !lire();
  localStorage.setItem(CLE, sombre ? 'sombre' : 'clair');
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair';
  abonnes.forEach(f => f());
}

export const useSombre = () => useSyncExternalStore(f => (abonnes.add(f), () => abonnes.delete(f)), lire, () => false);
