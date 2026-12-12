package sn.atmstudio.export;

import java.awt.image.BufferedImage;

/**
 * Recoloration des icônes 3D (export Pro et Studio). Même algorithme que
 * frontend/src/app/core/recolor.ts : garder les deux identiques.
 * Vert canard (#1F4E55) → teinte principale, terracotta (#D2603A) → accent ; le crème, l'or,
 * les billets, la peau et le métal ne bougent pas.
 */
public final class Recolor {

    private Recolor() {}

    public static final String TEINTE_ORIGINE = "#1F4E55";
    public static final String ACCENT_ORIGINE = "#D2603A";

    private record Source(double centre, double s, double l, double largeur, double lmin, double smin) {}

    private static final Source PRINCIPALE = new Source(187, 0.45, 0.25, 40, 0, 0.12);
    private static final Source ACCENT = new Source(14, 0.62, 0.52, 15, 0.40, 0.50);

    public static BufferedImage appliquer(BufferedImage img, String teinte, String accent) {
        boolean t = teinte != null && !teinte.equalsIgnoreCase(TEINTE_ORIGINE);
        boolean a = accent != null && !accent.equalsIgnoreCase(ACCENT_ORIGINE);
        if (!t && !a) return img;
        double[] ht = t ? hsl(teinte) : null, ha = a ? hsl(accent) : null;
        BufferedImage out = new BufferedImage(img.getWidth(), img.getHeight(), BufferedImage.TYPE_INT_ARGB);
        for (int y = 0; y < img.getHeight(); y++) {
            for (int x = 0; x < img.getWidth(); x++) {
                int argb = img.getRGB(x, y);
                int al = argb >>> 24;
                if (al == 0) { out.setRGB(x, y, argb); continue; }
                double r = ((argb >> 16) & 255) / 255.0, g = ((argb >> 8) & 255) / 255.0, b = (argb & 255) / 255.0;
                double[] p = rgbVersHsl(r, g, b);
                double[] c = {r, g, b};
                if (t) c = melanger(c, p, PRINCIPALE, ht);
                if (a) c = melanger(c, p, ACCENT, ha);
                out.setRGB(x, y, (al << 24) | (octet(c[0]) << 16) | (octet(c[1]) << 8) | octet(c[2]));
            }
        }
        return out;
    }

    private static double[] melanger(double[] c, double[] p, Source src, double[] cible) {
        double w = poids(p[0], p[1], p[2], src);
        if (w <= 0) return c;
        double nh = (cible[0] + (p[0] - src.centre()) + 360) % 360;
        double ns = pince(p[1] * cible[1] / src.s());
        double nl = pince(p[2] + (cible[2] - src.l()) * (1 - Math.abs(2 * p[2] - 1)));
        double[] n = hslVersRgb(nh, ns, nl);
        return new double[]{c[0] * (1 - w) + n[0] * w, c[1] * (1 - w) + n[1] * w, c[2] * (1 - w) + n[2] * w};
    }

    private static double poids(double h, double s, double l, Source src) {
        double dh = Math.abs(((h - src.centre() + 540) % 360) - 180);
        return pince((src.largeur() - dh) / (src.largeur() * 0.4)) * pince((s - src.smin()) / 0.1) * pince((l - src.lmin()) / 0.06);
    }

    static double[] hsl(String hex) {
        int n = Integer.parseInt(hex.substring(1), 16);
        return rgbVersHsl(((n >> 16) & 255) / 255.0, ((n >> 8) & 255) / 255.0, (n & 255) / 255.0);
    }

    static double[] rgbVersHsl(double r, double g, double b) {
        double mx = Math.max(r, Math.max(g, b)), mn = Math.min(r, Math.min(g, b)), l = (mx + mn) / 2, d = mx - mn;
        if (d == 0) return new double[]{0, 0, l};
        double s = Math.min(1, d / (1 - Math.abs(2 * l - 1)));
        double h = mx == r ? ((g - b) / d) % 6 : mx == g ? (b - r) / d + 2 : (r - g) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
        return new double[]{h, s, l};
    }

    static double[] hslVersRgb(double h, double s, double l) {
        double c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
        double[][] t = {{c, x, 0}, {x, c, 0}, {0, c, x}, {0, x, c}, {x, 0, c}, {c, 0, x}};
        double[] k = t[(int) Math.floor(h / 60) % 6];
        return new double[]{k[0] + m, k[1] + m, k[2] + m};
    }

    private static double pince(double v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

    private static int octet(double v) { return (int) Math.round(pince(v) * 255); }
}
