'use client';
import Keycloak from 'keycloak-js';
import { useSyncExternalStore } from 'react';

/**
 * Le site est public : Keycloak démarre en « check-sso » (on regarde sans forcer la connexion).
 * Si Keycloak ne répond pas, le site marche quand même, sans compte (ADR-003, ADR-016).
 */
const CONFIG = {
  url: process.env.NEXT_PUBLIC_KEYCLOAK_URL ?? 'http://localhost:8184',
  realm: 'atm-studio',
  clientId: 'atm-studio-front',
};

let kc: Keycloak | null = null;
let connecte = false;
let demarrage: Promise<void> | null = null;
const abonnes = new Set<() => void>();

export function demarrerAuth() {
  if (demarrage || typeof window === 'undefined') return demarrage;
  kc = new Keycloak(CONFIG);
  demarrage = kc
    .init({ onLoad: 'check-sso', silentCheckSsoRedirectUri: location.origin + '/silent-check-sso.html', pkceMethod: 'S256', checkLoginIframe: false })
    .then(ok => { connecte = ok; })
    .catch(() => { connecte = false; })
    .finally(() => abonnes.forEach(f => f()));
  return demarrage;
}

export const useConnecte = () => useSyncExternalStore(f => (abonnes.add(f), () => abonnes.delete(f)), () => connecte, () => false);
export const connexion = () => kc?.login({ redirectUri: location.href });
export const inscription = () => kc?.register({ redirectUri: location.origin + '/compte' });
export const deconnexion = () => kc?.logout({ redirectUri: location.origin });

/** fetch vers l'API, avec le jeton quand on est connecté. */
export async function appelApi(url: string, init: RequestInit = {}) {
  await demarrage;
  const h = new Headers(init.headers);
  if (kc?.authenticated) {
    await kc.updateToken(30).catch(() => false);
    h.set('Authorization', `Bearer ${kc.token}`);
  }
  return fetch(url, { ...init, headers: h });
}

/** Appel JSON à l'API : renvoie le corps, ou lève une Error portant le message lisible de l'API. */
export async function apiJson<T = unknown>(url: string, init: RequestInit = {}): Promise<T> {
  let r: Response;
  try {
    r = await appelApi(url, init.body ? { ...init, headers: { 'Content-Type': 'application/json', ...init.headers } } : init);
  } catch { throw new Error('Le service ne répond pas. Réessayez dans un instant.'); }
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.message ?? 'Une erreur est survenue.');
  return r.status === 204 || r.headers.get('Content-Length') === '0' ? (undefined as T) : r.json().catch(() => undefined as T);
}
