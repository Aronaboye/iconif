package sn.atmstudio.catalogue;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

/** Catalogue en lecture : familles et icônes, dans l'ordre de icons/src/liste.mjs. */
@Service
@RestController
@RequestMapping("/api/catalogue")
public class Catalogue {

    public record Famille(String id, String nom) {}
    public record Icone(String slug, String famille, String nom, String consigne, int priorite, boolean a3d, List<String> collections, List<String> motsCles) {}

    private static final String COLONNES = "slug, famille_id, nom, consigne, priorite, a_3d, collections_3d, mots_cles";

    private static Icone ligne(java.sql.ResultSet r, int n) throws java.sql.SQLException {
        String c = r.getString("collections_3d"), m = r.getString("mots_cles");
        return new Icone(r.getString("slug"), r.getString("famille_id"), r.getString("nom"), r.getString("consigne"),
                r.getInt("priorite"), r.getBoolean("a_3d"), c == null || c.isBlank() ? List.of() : List.of(c.split(",")),
                m == null || m.isBlank() ? List.of() : List.of(m.split("\\|")));
    }
    public record Reponse(List<Famille> familles, List<Icone> icones) {}

    private final JdbcClient db;

    Catalogue(JdbcClient db) { this.db = db; }

    @GetMapping
    public Reponse tout() {
        return new Reponse(
                db.sql("select id, nom from famille order by ordre").query(Famille.class).list(),
                db.sql("select " + COLONNES + " from icone order by ordre").query(Catalogue::ligne).list());
    }

    public Optional<Icone> icone(String slug) {
        return db.sql("select " + COLONNES + " from icone where slug = ?").param(slug).query(Catalogue::ligne).optional();
    }
}
