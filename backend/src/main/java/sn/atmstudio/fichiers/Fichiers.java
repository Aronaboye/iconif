package sn.atmstudio.fichiers;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import sn.atmstudio.catalogue.Catalogue;
import sn.atmstudio.compte.Comptes;
import sn.atmstudio.export.Illustration;
import sn.atmstudio.shared.Erreurs;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Set;

/**
 * Fichiers des icônes produits par icons/ : SVG 2D (4 styles), 3D en aperçu (WebP 512) et en
 * haute définition (PNG 1024, offres Pro et Studio). Un slug n'est servi que s'il est au
 * catalogue : aucun chemin n'est construit à partir d'une saisie libre.
 */
@Service
@RestController
public class Fichiers {

    /** Styles 2D : forme (arrondi, net) × graisse (fin → noir), plus le duotone de chaque forme. */
    public static final String STYLES_2D = "(arrondi|net)-(fin|leger|regulier|gras|noir|duotone)";
    public static final Set<String> COLLECTIONS = Set.of("argile", "bloc", "satin", "verre", "reel");
    /**
     * Collection « Réel » (ADR-013, ADR-015) : variante = mise en scène -- vue -- design de carte, rendue sous Blender.
     * Seule la sélection pré-rendue existe sur disque ; les autres designs se rendent à la demande (offre Studio).
     */
    public static final String VARIANTE_REEL = "(engagee|deux-fleches|chevrons|trajectoire|fente-lumineuse|fleche-courbe)--"
            // vue : 5 angles × 3 hauteurs (ADR-031) ; la hauteur normale n'a pas de suffixe
            + "(gauche-fort|gauche|face|droite|droite-fort)(-bas|-haut)?--(sobre|guilloche|ondes|bande|facettes|transparent|vertical)";

    private final Path racine;
    private final Catalogue catalogue;
    private final Comptes comptes;

    Fichiers(@Value("${atm.icones.dir}") String dir, Catalogue catalogue, Comptes comptes) {
        this.racine = Path.of(dir).toAbsolutePath().normalize();
        this.catalogue = catalogue;
        this.comptes = comptes;
    }

    public String svg(String slug, String style) {
        verifier(slug);
        if (!style.matches(STYLES_2D)) throw Erreurs.introuvable("Style");
        return lire(racine.resolve("2d").resolve(style).resolve(slug + ".svg"));
    }

    /** Fichier maître du style illustration (ADR-021), jetons non remplacés : voir {@link Illustration}. */
    public String illu(String slug) {
        verifier(slug);
        return lire(racine.resolve("illu").resolve(slug + ".svg"));
    }

    /** Scène illustrée dessinée à la main (ADR-024) ; n'existe que pour quelques icônes. */
    public String scene(String slug) {
        verifier(slug);
        Path p = racine.resolve("scenes").resolve(slug + ".svg");
        if (!Files.exists(p)) throw Erreurs.introuvable("Scène");
        return lire(p);
    }

    public byte[] troisD(String slug, String collection, boolean hd) {
        return troisD(slug, collection, null, hd);
    }

    /** {@code variante} : null pour la version par défaut, sinon une variante « Réel » ({@link #VARIANTE_REEL}). */
    public byte[] troisD(String slug, String collection, String variante, boolean hd) {
        Catalogue.Icone i = verifier(slug);
        if (!COLLECTIONS.contains(collection) || !i.collections().contains(collection)) throw Erreurs.introuvable("Version 3D");
        if (variante != null && (!collection.equals("reel") || !variante.matches(VARIANTE_REEL))) throw Erreurs.introuvable("Variante");
        String ext = hd ? ".png" : ".webp";
        Path dossier = racine.resolve("3d").resolve(collection);
        try {
            return Files.readAllBytes(variante == null ? dossier.resolve(slug + ext) : dossier.resolve(slug).resolve(variante + ext));
        } catch (IOException e) {
            throw Erreurs.introuvable("Fichier 3D");
        }
    }

    private Catalogue.Icone verifier(String slug) {
        return catalogue.icone(slug).orElseThrow(() -> Erreurs.introuvable("Icône"));
    }

    private static String lire(Path p) {
        try {
            return Files.readString(p);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static final CacheControl CACHE = CacheControl.maxAge(Duration.ofHours(12)).cachePublic();

    @GetMapping(value = "/api/icones/{slug}/2d/{style}.svg", produces = "image/svg+xml")
    public ResponseEntity<String> getSvg(@PathVariable String slug, @PathVariable String style) {
        return ResponseEntity.ok().cacheControl(CACHE).body(svg(slug, style));
    }

    /** Illustration aux options demandées (couleurs sans « # » acceptées aussi : f=7F78FF). */
    @GetMapping(value = "/api/icones/{slug}/illu.svg", produces = "image/svg+xml")
    public ResponseEntity<String> getIllu(@PathVariable String slug,
            @RequestParam(required = false) String f, @RequestParam(required = false) String a, @RequestParam(required = false) String c,
            @RequestParam(required = false) String trait, @RequestParam(required = false) String fond,
            @RequestParam(required = false) Boolean ombre, @RequestParam(required = false) Boolean decor, @RequestParam(required = false) Boolean hachures) {
        Illustration.Options o = new Illustration.Options(couleur(f), couleur(a), couleur(c), choix(trait, Illustration.TRAITS), choix(fond, Illustration.FONDS), ombre, decor, hachures);
        return ResponseEntity.ok().cacheControl(CACHE).body(Illustration.rendre(illu(slug), o));
    }

    private static String couleur(String v) {
        if (v == null || v.isBlank()) return null;
        String h = v.startsWith("#") ? v : "#" + v;
        if (!h.matches(Illustration.HEX)) throw Erreurs.invalide("Couleur au format RRVVBB.");
        return h;
    }

    private static String choix(String v, String valeurs) {
        if (v == null || v.isBlank()) return null;
        if (!v.matches(valeurs)) throw Erreurs.invalide("Option inconnue : " + valeurs.replace("|", ", ") + ".");
        return v;
    }

    /** Aperçu public d'une scène, 320 px : le SVG et la haute définition passent par l'export (offre Studio). */
    @GetMapping(value = "/api/icones/{slug}/scene.png", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getScene(@PathVariable String slug) {
        var image = sn.atmstudio.export.Rendu.svg(scene(slug), java.awt.Color.BLACK, 320);
        return ResponseEntity.ok().cacheControl(CACHE).body(sn.atmstudio.export.Rendu.encoder(image, "png", null));
    }

    @GetMapping(value = "/api/icones/{slug}/3d/{collection}.webp", produces = "image/webp")
    public ResponseEntity<byte[]> getApercu(@PathVariable String slug, @PathVariable String collection) {
        return ResponseEntity.ok().cacheControl(CACHE).body(troisD(slug, collection, false));
    }

    @GetMapping(value = "/api/icones/{slug}/3d/reel/{variante}.webp", produces = "image/webp")
    public ResponseEntity<byte[]> getApercuReel(@PathVariable String slug, @PathVariable String variante) {
        return ResponseEntity.ok().cacheControl(CACHE).body(troisD(slug, "reel", variante, false));
    }

    @GetMapping(value = "/api/icones/{slug}/3d/{collection}.png", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getHd(@PathVariable String slug, @PathVariable String collection, Authentication auth) {
        if (!comptes.offre(auth).troisDHd)
            throw Erreurs.offre("La 3D en haute définition fait partie des offres Pro et Studio.");
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"" + slug + "-3d-" + collection + ".png\"")
                .body(troisD(slug, collection, true));
    }
}
