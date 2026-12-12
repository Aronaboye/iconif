import 'server-only';
import { cacheLife } from 'next/cache';
import type { Catalogue } from './api';

const API = process.env.API_URL ?? 'http://localhost:8097';

/** Catalogue lu côté serveur et mis en cache quelques minutes (la liste change rarement). */
export async function catalogue(): Promise<Catalogue> {
  'use cache';
  cacheLife('minutes');
  try {
    const r = await fetch(`${API}/api/catalogue`);
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } catch {
    return { familles: [], icones: [] }; // API arrêtée : la page affiche l'état vide
  }
}
