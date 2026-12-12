package sn.atmstudio.export;

import com.github.weisj.jsvg.SVGDocument;
import com.github.weisj.jsvg.parser.LoaderContext;
import com.github.weisj.jsvg.parser.SVGLoader;
import com.github.weisj.jsvg.view.ViewBox;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;

/** Rendu d'une icône en image, puis encodage aux formats lus par les guichets. Sans état. */
public final class Rendu {

    private Rendu() {}

    /** SVG 2D → image carrée de {@code taille} px, trait à la couleur demandée (currentColor remplacé). */
    public static BufferedImage svg(String svg, Color couleur, int taille) {
        String hex = String.format("#%06X", couleur.getRGB() & 0xFFFFFF);
        String colore = svg.replace("currentColor", hex);
        SVGDocument doc = new SVGLoader().load(
                new ByteArrayInputStream(colore.getBytes(StandardCharsets.UTF_8)), null, LoaderContext.createDefault());
        if (doc == null) throw new IllegalStateException("SVG illisible.");
        BufferedImage img = new BufferedImage(taille, taille, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = img.createGraphics();
        lisse(g);
        doc.render(null, g, new ViewBox(0, 0, taille, taille));
        g.dispose();
        return img;
    }

    /** Image 3D (PNG/WebP lisible par ImageIO) redimensionnée en carré de {@code taille} px. */
    public static BufferedImage image(byte[] octets, int taille) {
        try {
            BufferedImage src = ImageIO.read(new ByteArrayInputStream(octets));
            if (src == null) throw new IllegalStateException("Image illisible.");
            BufferedImage img = new BufferedImage(taille, taille, BufferedImage.TYPE_INT_ARGB);
            Graphics2D g = img.createGraphics();
            lisse(g);
            g.drawImage(src, 0, 0, taille, taille, null);
            g.dispose();
            return img;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /**
     * Pose l'icône sur une toile. Sans écran : la toile fait la taille de l'icône. Avec écran
     * (800 × 600, 1024 × 768) : l'icône est centrée sur toute la surface, comme sur un GAB.
     */
    public static BufferedImage poser(BufferedImage icone, Color fond, int largeur, int hauteur) {
        BufferedImage toile = new BufferedImage(largeur, hauteur, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = toile.createGraphics();
        if (fond != null) {
            g.setColor(fond);
            g.fillRect(0, 0, largeur, hauteur);
        }
        g.drawImage(icone, (largeur - icone.getWidth()) / 2, (hauteur - icone.getHeight()) / 2, null);
        g.dispose();
        return toile;
    }

    /** PNG garde la transparence ; BMP et GIF des guichets n'en ont pas : le fond est aplati. */
    public static byte[] encoder(BufferedImage img, String format, Color fond) {
        BufferedImage sortie = img;
        if (!format.equals("png")) {
            sortie = new BufferedImage(img.getWidth(), img.getHeight(), BufferedImage.TYPE_INT_RGB);
            Graphics2D g = sortie.createGraphics();
            g.setColor(fond == null ? Color.WHITE : fond);
            g.fillRect(0, 0, img.getWidth(), img.getHeight());
            g.drawImage(img, 0, 0, null);
            g.dispose();
        }
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            if (!ImageIO.write(sortie, format, out)) throw new IllegalStateException("Format non pris en charge : " + format);
            return out.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static void lisse(Graphics2D g) {
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE);
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
    }
}
