package sn.atmstudio.export;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import sn.atmstudio.compte.Offre;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ExportTest {

    private static final String SVG = """
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2"/></svg>""";

    @Test
    void le_svg_est_rendu_a_la_taille_et_a_la_couleur_demandees() {
        BufferedImage img = Rendu.svg(SVG, Color.decode("#D2603A"), 192);
        assertThat(img.getWidth()).isEqualTo(192);
        // le trait du carré passe en x = 2/24 de la largeur
        Color c = new Color(img.getRGB(16, 96), true);
        assertThat(c.getAlpha()).isGreaterThan(200);
        assertThat(c.getRed()).isGreaterThan(c.getBlue());
    }

    @Test
    void bmp_et_gif_sont_lisibles_et_aplatis_sur_le_fond() throws Exception {
        BufferedImage ecran = Rendu.poser(Rendu.svg(SVG, Color.BLACK, 160), Color.decode("#1F4E55"), 800, 600);
        for (String format : List.of("bmp", "gif", "png")) {
            BufferedImage relu = ImageIO.read(new ByteArrayInputStream(Rendu.encoder(ecran, format, Color.decode("#1F4E55"))));
            assertThat(relu.getWidth()).as(format).isEqualTo(800);
            assertThat(relu.getHeight()).as(format).isEqualTo(600);
        }
    }

    @Test
    void la_vraie_icone_du_catalogue_se_rend() throws Exception {
        Path p = Path.of("../icons/dist/2d/arrondi-gras/carte-retirer.svg");
        if (!Files.exists(p)) return; // icons/ pas encore construit
        BufferedImage img = Rendu.svg(Files.readString(p), Color.decode("#1F4E55"), 240);
        long pleins = 0;
        for (int y = 0; y < 240; y += 4) for (int x = 0; x < 240; x += 4) if ((img.getRGB(x, y) >>> 24) > 128) pleins++;
        assertThat(pleins).isGreaterThan(100);
    }

    private static Exports.Demande demande(String rendu, String format, String gabarit, int n) {
        return new Exports.Demande(java.util.Collections.nCopies(n, "x"), rendu, "arrondi-regulier", null, null, 192, format, gabarit, null, null, null, null, null);
    }

    @Test
    void la_recoloration_change_le_vert_canard_et_garde_le_creme() {
        BufferedImage img = new BufferedImage(2, 1, BufferedImage.TYPE_INT_ARGB);
        img.setRGB(0, 0, 0xFF1F4E55); // vert canard
        img.setRGB(1, 0, 0xFFF3E3C8); // crème
        BufferedImage r = Recolor.appliquer(img, "#C8102E", null);
        Color c = new Color(r.getRGB(0, 0));
        assertThat(c.getRed()).isGreaterThan(c.getGreen() + 40);
        assertThat(r.getRGB(1, 0)).isEqualTo(0xFFF3E3C8);
        assertThat(Recolor.appliquer(img, "#1F4E55", "#D2603A")).isSameAs(img);
    }

    @Test
    void l_offre_libre_est_bornee() {
        assertThatThrownBy(() -> Exports.verifierDroits(demande("3d", "png", "icone", 1), Offre.LIBRE, 1, "icone"))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("Pro");
        assertThatThrownBy(() -> Exports.verifierDroits(demande("2d", "bmp", "icone", 1), Offre.LIBRE, 1, "icone"))
                .hasMessageContaining("guichets");
        assertThatThrownBy(() -> Exports.verifierDroits(demande("2d", "png", "800x600", 1), Offre.LIBRE, 1, "800x600"))
                .hasMessageContaining("guichets");
        assertThatThrownBy(() -> Exports.verifierDroits(demande("2d", "png", "icone", 13), Offre.LIBRE, 13, "icone"))
                .hasMessageContaining("12");
        Exports.verifierDroits(demande("2d", "png", "icone", 12), Offre.LIBRE, 12, "icone");
        Exports.verifierDroits(demande("3d", "bmp", "800x600", 48), Offre.PRO, 48, "800x600");
    }

    @Test
    void les_scenes_sont_reservees_au_studio() {
        assertThatThrownBy(() -> Exports.verifierDroits(demande("scene", "svg", "icone", 1), Offre.PRO, 1, "icone"))
                .hasMessageContaining("Studio");
        Exports.verifierDroits(demande("scene", "svg", "icone", 1), Offre.STUDIO, 1, "icone");
    }
}
