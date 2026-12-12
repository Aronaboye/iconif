package sn.atmstudio.export;

import jakarta.validation.constraints.Pattern;

import java.util.Map;
import java.util.regex.Matcher;

/**
 * Style « illustration » (ADR-021) : applique les options au fichier maître produit par
 * icons/src/illustration.mjs (même règle que {@code rendreIllu}). Sans état.
 */
public final class Illustration {

    private Illustration() {}

    public static final String HEX = "#[0-9A-Fa-f]{6}";
    public static final String TRAITS = "fin|moyen|epais";
    public static final String FONDS = "plein|cadre|aucun";

    /** Options ; un champ absent prend la valeur par défaut. */
    public record Options(
            @Pattern(regexp = HEX, message = "Fond au format #RRVVBB.") String f,
            @Pattern(regexp = HEX, message = "Couleur forte au format #RRVVBB.") String a,
            @Pattern(regexp = HEX, message = "Couleur claire au format #RRVVBB.") String c,
            @Pattern(regexp = TRAITS, message = "Trait inconnu.") String trait,
            @Pattern(regexp = FONDS, message = "Fond inconnu.") String fond,
            Boolean ombre, Boolean decor, Boolean hachures) {

        public static final Options DEFAUT = new Options(null, null, null, null, null, null, null, null);
    }

    private static final Map<String, Double> EPAISSEURS = Map.of("fin", 1.5, "moyen", 2.2, "epais", 3.2);
    private static final double ECHELLE = 6, TUBE = 1.3;

    public static String rendre(String maitre, Options o) {
        if (o == null) o = Options.DEFAUT;
        String s = maitre;
        String fond = val(o.fond(), "plein");
        if (fond.equals("aucun")) s = retirer(s, "fond");
        if (!fond.equals("cadre")) s = retirer(s, "cadre");
        if (Boolean.FALSE.equals(o.ombre())) s = retirer(s, "ombre");
        if (Boolean.FALSE.equals(o.decor())) s = retirer(s, "decor");
        if (Boolean.FALSE.equals(o.hachures())) s = retirer(s, "hach");
        double t = EPAISSEURS.getOrDefault(val(o.trait(), "moyen"), 2.2);
        return s.replace("__F__", hex(o.f(), "#7F78FF")).replace("__A__", hex(o.a(), "#3D2FD1")).replace("__C__", hex(o.c(), "#C9C4FF"))
                .replace("__TD__", rond(t / ECHELLE)).replace("__TG__", rond(TUBE + 2 * t / ECHELLE))
                .replace("__TC__", rond(2 * t)).replace("__CW__", rond(200 - 2 * t)).replace("__T__", rond(t));
    }

    private static String retirer(String s, String nom) {
        return s.replaceAll("<!--" + nom + "-->[\\s\\S]*?<!--/" + nom + "-->", Matcher.quoteReplacement(""));
    }

    private static String val(String v, String defaut) { return v == null ? defaut : v; }

    /** Couleur déjà validée ; on la reprend telle quelle, sinon la valeur par défaut. */
    private static String hex(String v, String defaut) { return v != null && v.matches(HEX) ? v.toUpperCase() : defaut; }

    private static String rond(double n) {
        double r = Math.round(n * 1000) / 1000.0;
        return r == Math.rint(r) ? String.valueOf((long) r) : String.valueOf(r);
    }
}
