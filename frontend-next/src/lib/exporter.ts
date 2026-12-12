'use client';
import { API, type ExportDemande } from './api';
import { appelApi } from './auth';

/** Lance le téléchargement via l'API d'export (droits de l'offre, ADR-004) ; renvoie le message d'erreur lisible. */
export async function exporter(d: ExportDemande): Promise<string | null> {
  try {
    const r = await appelApi(`${API}/exports`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
    if (!r.ok) {
      const corps = await r.json().catch(() => null);
      return corps?.message ?? 'Une erreur est survenue.';
    }
    const nom = /filename="([^"]+)"/.exec(r.headers.get('Content-Disposition') ?? '')?.[1] ?? 'iconif';
    const url = URL.createObjectURL(await r.blob());
    const a = document.createElement('a');
    a.href = url; a.download = nom; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return null;
  } catch {
    return 'Le service ne répond pas. Réessayez dans un instant.';
  }
}
