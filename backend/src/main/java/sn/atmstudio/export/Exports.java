package sn.atmstudio.export;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import sn.atmstudio.compte.Comptes;
import sn.atmstudio.compte.Offre;
import sn.atmstudio.fichiers.Fichiers;
import sn.atmstudio.shared.Erreurs;

import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * Export prêt pour le guichet : une icône ou un lot, en 2D (couleur au choix) ou en 3D, à la
 * taille voulue, seule ou posée sur un écran 800 × 600 / 1024 × 768. Un fichier seul revient tel
 * quel, un lot revient en ZIP. Les droits viennent de l'offre du compte ({@link Offre}).
 */
@RestController
public class Exports {

    public record Demande(
            @NotEmpty(message = "Choisissez au moins une icône.") @Size(max = 100) List<String> slugs,
            @NotNull @Pattern(regexp = "2d|3d|illu|scene", message = "Rendu inconnu.") String rendu,
            @Pattern(regexp = Fichiers.STYLES_2D, message = "Style inconnu.") String style,
            @Pattern(regexp = "#[0-9A-Fa-f]{6}", message = "Couleur au format #RRVVBB.") String couleur,
            @Pattern(regexp = "#[0-9A-Fa-f]{6}", message = "Fond au format #RRVVBB.") String fond,
            @Min(value = 24, message = "Taille minimale : 24 px.") @Max(value = 1024, message = "Taille maximale : 1024 px.") int taille,
            @NotNull @Pattern(regexp = "svg|png|bmp|gif", message = "Format inconnu.") String format,
            @Pattern(regexp = "icone|800x600|1024x768", message = "Gabarit inconnu.") String gabarit,
            /* 3D : teinte principale et accent (Recolor) ; absents = couleurs d'origine */
            @Pattern(regexp = "#[0-9A-Fa-f]{6}", message = "Teinte au format #RRVVBB.") String teinte,
            @Pattern(regexp = "#[0-9A-Fa-f]{6}", message = "Accent au format #RRVVBB.") String accent,
            @Pattern(regexp = "argile|bloc|satin|verre|reel", message = "Collection inconnue.") String collection,
            /* collection reel : mise en scène--vue--design (ADR-015) ; absent = engagee--gauche--sobre */
            @Pattern(regexp = Fichiers.VARIANTE_REEL, message = "Variante inconnue.") String variante,
            /* style illustration (ADR-021) : couleurs, trait, fond, ombre, décor, hachures ; mêmes droits que la 2D */
            @Valid Illustration.Options illu) {}

    private static final Map<String, int[]> ECRANS = Map.of("800x600", new int[]{800, 600}, "1024x768", new int[]{1024, 768});

    private final Fichiers fichiers;
    private final Comptes comptes;

    Exports(Fichiers fichiers, Comptes comptes) {
        this.fichiers = fichiers;
        this.comptes = comptes;
    }

    @PostMapping("/api/exports")
    public ResponseEntity<byte[]> exporter(@Valid @RequestBody Demande d, Authentication auth) {
        Offre offre = comptes.offre(auth);
        List<String> slugs = List.copyOf(new LinkedHashSet<>(d.slugs()));
        String gabarit = d.gabarit() == null ? "icone" : d.gabarit();
        String style = d.style() == null ? "arrondi-regulier" : d.style();
        verifierDroits(d, offre, slugs.size(), gabarit);

        if (slugs.size() == 1) {
            String nom = nom(slugs.getFirst(), d, style, gabarit);
            return fichier(nom, produire(slugs.getFirst(), d, style, gabarit), type(d.format()));
        }
        try (ByteArrayOutputStream buf = new ByteArrayOutputStream(); ZipOutputStream zip = new ZipOutputStream(buf)) {
            for (String slug : slugs) {
                zip.putNextEntry(new ZipEntry(nom(slug, d, style, gabarit)));
                zip.write(produire(slug, d, style, gabarit));
                zip.closeEntry();
            }
            zip.finish();
            return fichier("iconif-" + d.rendu() + "-" + gabarit + ".zip", buf.toByteArray(), "application/zip");
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    static void verifierDroits(Demande d, Offre offre, int nombre, String gabarit) {
        if (nombre > offre.iconesParExport)
            throw Erreurs.offre("L'offre Libre exporte jusqu'à " + offre.iconesParExport + " icônes à la fois. Passez en Pro pour tout le jeu.");
        if (d.rendu().equals("scene") && !offre.scenes)
            throw Erreurs.offre("Les scènes illustrées font partie de l'offre Studio.");
        if (d.rendu().equals("3d") && !offre.troisDHd)
            throw Erreurs.offre("L'export 3D fait partie des offres Pro et Studio.");
        if ((d.format().equals("bmp") || d.format().equals("gif") || !gabarit.equals("icone")) && !offre.formatsGab)
            throw Erreurs.offre("Les formats et écrans des guichets (BMP, GIF, 800 × 600, 1024 × 768) font partie des offres Pro et Studio.");
        int[] ecran = ECRANS.get(gabarit);
        if (ecran != null && d.taille() > ecran[1])
            throw Erreurs.invalide("L'icône (" + d.taille() + " px) dépasse la hauteur de l'écran (" + ecran[1] + " px).");
        if (d.format().equals("svg") && (d.rendu().equals("3d") || !gabarit.equals("icone")))
            throw Erreurs.invalide("Le SVG n'existe que pour une icône 2D seule.");
    }

    private byte[] produire(String slug, Demande d, String style, String gabarit) {
        Color couleur = Color.decode(d.couleur() == null ? "#1F4E55" : d.couleur());
        Color fond = d.fond() == null ? null : Color.decode(d.fond());
        if (d.rendu().equals("illu") || d.rendu().equals("scene")) {
            String svg = d.rendu().equals("scene") ? fichiers.scene(slug) : Illustration.rendre(fichiers.illu(slug), d.illu());
            if (d.format().equals("svg")) return svg.getBytes(StandardCharsets.UTF_8);
            BufferedImage image = Rendu.svg(svg, couleur, d.taille());
            int[] ecran = ECRANS.get(gabarit);
            BufferedImage toile = ecran == null ? Rendu.poser(image, fond, d.taille(), d.taille()) : Rendu.poser(image, fond == null ? Color.WHITE : fond, ecran[0], ecran[1]);
            return Rendu.encoder(toile, d.format(), fond);
        }
        if (d.format().equals("svg")) {
            String hex = d.couleur() == null ? "#1F4E55" : d.couleur();
            return fichiers.svg(slug, style).replace("currentColor", hex).getBytes(StandardCharsets.UTF_8);
        }
        BufferedImage icone = d.rendu().equals("3d")
                ? troisD(slug, d)
                : Rendu.svg(fichiers.svg(slug, style), couleur, d.taille());
        int[] ecran = ECRANS.get(gabarit);
        BufferedImage toile = ecran == null ? Rendu.poser(icone, fond, d.taille(), d.taille()) : Rendu.poser(icone, fond == null ? Color.WHITE : fond, ecran[0], ecran[1]);
        return Rendu.encoder(toile, d.format(), fond);
    }

    /** 3D : la collection « Réel » garde ses matières d'origine (ADR-013), les autres sont recolorées (ADR-006). */
    private BufferedImage troisD(String slug, Demande d) {
        if (collection(d).equals("reel")) {
            try {
                return Rendu.image(fichiers.troisD(slug, "reel", d.variante(), true), d.taille());
            } catch (ResponseStatusException e) {
                if (d.variante() == null) throw e;
                throw Erreurs.offre("Cette variante n’est pas pré-rendue : elle se commande sur demande avec l’offre Studio.");
            }
        }
        return Recolor.appliquer(Rendu.image(fichiers.troisD(slug, collection(d), true), d.taille()), d.teinte(), d.accent());
    }

    private static String nom(String slug, Demande d, String style, String gabarit) {
        String rendu = d.rendu().equals("3d") ? "3d-" + collection(d) + (d.variante() == null ? "" : "-" + d.variante())
                : d.rendu().equals("illu") ? "illustration" : d.rendu().equals("scene") ? "scene" : style;
        String taille = gabarit.equals("icone") ? d.taille() + "px" : gabarit;
        return slug + "-" + rendu + "-" + taille + "." + d.format();
    }

    private static String collection(Demande d) { return d.collection() == null ? "argile" : d.collection(); }

    private static String type(String format) {
        return switch (format) {
            case "svg" -> "image/svg+xml";
            case "png" -> MediaType.IMAGE_PNG_VALUE;
            case "gif" -> MediaType.IMAGE_GIF_VALUE;
            default -> "image/bmp";
        };
    }

    private static ResponseEntity<byte[]> fichier(String nom, byte[] octets, String type) {
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"" + nom + "\"")
                .contentType(MediaType.parseMediaType(type))
                .body(octets);
    }
}
