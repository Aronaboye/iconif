package sn.atmstudio.export;

import org.junit.jupiter.api.Test;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;

class IllustrationTest {

    private static final String MAITRE = "<svg><!--fond--><rect fill=\"__F__\"/><!--/fond--><!--decor-->D<!--/decor--><!--ombre-->O<!--/ombre-->"
            + "<g stroke=\"__A__\" stroke-width=\"__TG__\"/><!--hach-->H<!--/hach--><g fill=\"__C__\"/><!--cadre--><rect stroke-width=\"__TC__\" width=\"__CW__\"/><!--/cadre--></svg>";

    @Test
    void defautGardeToutSaufLeCadre() {
        String s = Illustration.rendre(MAITRE, null);
        assertThat(s).contains("#7F78FF", "#3D2FD1", "#C9C4FF", "D", "O", "H").doesNotContain("__", "cadre", "<rect stroke-width");
    }

    @Test
    void optionsRetirentLesSections() {
        var o = new Illustration.Options("#112233", "#445566", "#778899", "epais", "cadre", false, false, false);
        String s = Illustration.rendre(MAITRE, o);
        assertThat(s).contains("#112233", "#445566", "#778899", "stroke-width=\"6.4\"", "width=\"193.6\"").doesNotContain(">D<", ">O<", ">H<", "__");
        assertThat(Illustration.rendre(MAITRE, new Illustration.Options(null, null, null, null, "aucun", null, null, null))).doesNotContain("__F__", "<rect fill");
    }

    @Test
    void lesMaitresGeneresSeRendentEnImage() throws Exception {
        Path p = Path.of("../icons/dist/illu/carte-inserer.svg");
        if (!Files.exists(p)) return; // dist/ produit par node icons/build.mjs
        String svg = Illustration.rendre(Files.readString(p), null);
        assertThat(svg).doesNotContain("__");
        var img = Rendu.svg(svg, java.awt.Color.BLACK, 128);
        assertThat(img.getRGB(2, 2) & 0xFFFFFF).isEqualTo(0x7F78FF);
    }
}
