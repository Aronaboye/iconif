/**
 * Marque Iconif, « icônes finance » (ADR-023) : une grille de quatre icônes, dont une case lime qui monte :
 * la bibliothèque d'icônes et la finance. Angles droits ; le nom en Inter.
 */
export function Logo() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: 'var(--titre)', fontWeight: 500, fontSize: 18 }}>
      <Symbole />
      <span>Iconif</span>
    </span>
  );
}

export function Symbole({ taille = 24 }: { taille?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} aria-hidden="true">
      <rect width="24" height="24" fill="#13357A" />
      <rect x="4" y="4" width="7" height="7" fill="#fff" />
      <rect x="4" y="13" width="7" height="7" fill="#fff" />
      <rect x="13" y="13" width="7" height="7" fill="#fff" />
      <rect x="13" y="4" width="7" height="7" fill="#DCEEB1" />
      <path d="M15 9.2 18.2 6M15.6 6h2.6v2.6" fill="none" stroke="#0B0B0C" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}
