import type { Icone } from './api';

/** Recherche du catalogue (ADR-030) : sans accents ni casse, sur le nom, le slug, la consigne, la famille et les mots-clés. */
export const norme = (x: string) => x.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[’']/g, ' ').trim();

export interface Trouvee { icone: Icone; score: number; via?: string }

/**
 * Chaque mot de la requête doit être trouvé quelque part. Le score range les résultats :
 * nom qui commence par la requête > nom qui la contient > mot-clé exact > mot-clé partiel > consigne ou famille.
 * `via` dit quel mot-clé a fait remonter l'icône quand ni le nom ni le slug ne la contiennent.
 */
export function chercher(icones: Icone[], requete: string, familles: Record<string, string> = {}): Trouvee[] {
  const q = norme(requete);
  if (!q) return icones.map(icone => ({ icone, score: 0 }));
  const mots = q.split(/\s+/);
  const res: Trouvee[] = [];
  for (const icone of icones) {
    const nom = norme(icone.nom), slug = icone.slug.replace(/-/g, ' ');
    const cles = (icone.motsCles ?? []).map(norme);
    const reste = norme(`${icone.consigne} ${familles[icone.famille] ?? ''}`);
    let score = 0, via: string | undefined;
    let ok = true;
    for (const m of mots) {
      if (nom.startsWith(m)) score += 100;
      else if (nom.includes(m) || slug.includes(m)) score += 60;
      else {
        const exact = cles.findIndex(c => c === m || c.split(' ').includes(m));
        const partiel = exact < 0 ? cles.findIndex(c => c.includes(m)) : -1;
        if (exact >= 0) { score += 40; via ??= icone.motsCles![exact]; }
        else if (partiel >= 0) { score += 25; via ??= icone.motsCles![partiel]; }
        else if (reste.includes(m)) score += 10;
        else { ok = false; break; }
      }
    }
    if (ok) res.push({ icone, score: score - icone.priorite, via });
  }
  return res.sort((a, b) => b.score - a.score);
}

/** Icônes proches d'une autre, d'après les mots-clés en commun (hors famille : « Dans la même famille » couvre déjà celle-ci). */
export function proches(icone: Icone, icones: Icone[], n = 6): Icone[] {
  const miens = new Set((icone.motsCles ?? []).map(norme));
  return icones
    .filter(x => x.slug !== icone.slug && x.famille !== icone.famille)
    .map(x => ({ x, commun: (x.motsCles ?? []).filter(c => miens.has(norme(c))).length }))
    .filter(o => o.commun > 0)
    .sort((a, b) => b.commun - a.commun || a.x.priorite - b.x.priorite)
    .slice(0, n)
    .map(o => o.x);
}
