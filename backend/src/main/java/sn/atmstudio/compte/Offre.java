package sn.atmstudio.compte;

/**
 * Les trois offres et ce qu'elles ouvrent. Une seule source de vérité
 * pour l'API ; le site affiche les mêmes règles sur la page Tarifs.
 */
public enum Offre {
    LIBRE(12, false, false, false),
    PRO(Integer.MAX_VALUE, true, true, false),
    STUDIO(Integer.MAX_VALUE, true, true, true);

    /** Nombre d'icônes par export. */
    public final int iconesParExport;
    /** 3D en haute définition (1024 px) et à l'export. */
    public final boolean troisDHd;
    /** Formats des guichets (BMP, GIF) et écrans complets 800 × 600 / 1024 × 768. */
    public final boolean formatsGab;
    /** Scènes illustrées dessinées à la main, en SVG et PNG haute définition (ADR-024). */
    public final boolean scenes;

    Offre(int iconesParExport, boolean troisDHd, boolean formatsGab, boolean scenes) {
        this.iconesParExport = iconesParExport;
        this.troisDHd = troisDHd;
        this.formatsGab = formatsGab;
        this.scenes = scenes;
    }
}
