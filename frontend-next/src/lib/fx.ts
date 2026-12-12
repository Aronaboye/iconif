'use client';
import { useSyncExternalStore } from 'react';

/** Interrupteur « Animations » (ADR-012) : préférence locale + respect de prefers-reduced-motion. */
const CLE = 'atm-fx';
const abonnes = new Set<() => void>();
const lire = () => typeof window === 'undefined' || localStorage.getItem(CLE) !== 'off';

export function basculerFx() {
  const on = !lire();
  localStorage.setItem(CLE, on ? 'on' : 'off');
  document.documentElement.dataset.fx = on ? 'on' : 'off';
  abonnes.forEach(f => f());
}

export const useFx = () => useSyncExternalStore(f => (abonnes.add(f), () => abonnes.delete(f)), lire, () => true);

export const motionOK = () =>
  typeof window !== 'undefined' && lire() && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.webdriver;
