package sn.atmstudio.favori;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import sn.atmstudio.catalogue.Catalogue;
import sn.atmstudio.shared.Erreurs;

import java.util.List;

/**
 * Favoris d'un compte (ADR-029) : ils suivent l'utilisateur d'un appareil à l'autre. Sans compte, le site garde
 * la liste dans le navigateur ; à la connexion, il envoie cette liste pour la fusionner avec celle du compte.
 * Toutes ces routes demandent une connexion (SecurityConfig : /api/** authentifié par défaut).
 */
@RestController
@RequestMapping("/api/favoris")
public class Favoris {

    public record Fusion(@NotNull @Size(max = 500) List<@Pattern(regexp = "[a-z0-9-]{1,60}") String> slugs) {}

    private final JdbcClient db;
    private final Catalogue catalogue;

    Favoris(JdbcClient db, Catalogue catalogue) {
        this.db = db;
        this.catalogue = catalogue;
    }

    @GetMapping
    public List<String> lister(Authentication auth) {
        return db.sql("select slug from favori where email = ? order by ajoute_le, slug").param(email(auth)).query(String.class).list();
    }

    @PutMapping("/{slug}")
    public List<String> ajouter(@PathVariable String slug, Authentication auth) {
        if (catalogue.icone(slug).isEmpty()) throw Erreurs.introuvable("Icône");
        db.sql("insert into favori (email, slug) values (?, ?) on conflict do nothing").params(email(auth), slug).update();
        return lister(auth);
    }

    @DeleteMapping("/{slug}")
    public List<String> retirer(@PathVariable String slug, Authentication auth) {
        db.sql("delete from favori where email = ? and slug = ?").params(email(auth), slug).update();
        return lister(auth);
    }

    /** Ajoute au compte les favoris gardés dans le navigateur (les icônes inconnues sont ignorées) ; renvoie la liste complète. */
    @PostMapping("/fusion")
    @Transactional
    public List<String> fusionner(@Valid @RequestBody Fusion f, Authentication auth) {
        String email = email(auth);
        for (String slug : f.slugs())
            if (catalogue.icone(slug).isPresent())
                db.sql("insert into favori (email, slug) values (?, ?) on conflict do nothing").params(email, slug).update();
        return lister(auth);
    }

    private static String email(Authentication auth) {
        if (auth != null && auth.getPrincipal() instanceof Jwt jwt && jwt.getClaimAsString("email") != null)
            return jwt.getClaimAsString("email").toLowerCase();
        throw Erreurs.introuvable("Compte");
    }
}
