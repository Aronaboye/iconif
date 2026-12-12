package sn.atmstudio.demande;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.List;

/** Demandes de l'offre Studio (banques, intégrateurs de GAB), envoyées depuis le site. */
@RestController
public class Demandes {

    public record Nouvelle(@NotBlank(message = "Votre nom est requis.") @Size(max = 120) String nom,
                           @NotBlank(message = "L'organisation est requise.") @Size(max = 160) String organisation,
                           @NotBlank(message = "L'e-mail est requis.") @Email(message = "E-mail invalide.") @Size(max = 255) String email,
                           @Size(max = 40) String telephone,
                           @NotBlank(message = "Décrivez votre besoin.") @Size(max = 2000) String besoin) {}

    public record Demande(long id, String nom, String organisation, String email, String telephone,
                          String besoin, String statut, OffsetDateTime creeLe) {}

    private final JdbcClient db;

    Demandes(JdbcClient db) { this.db = db; }

    @PostMapping("/api/demandes")
    @ResponseStatus(HttpStatus.CREATED)
    public void envoyer(@Valid @RequestBody Nouvelle d) {
        db.sql("insert into demande_studio (nom, organisation, email, telephone, besoin) values (?, ?, ?, ?, ?)")
                .params(d.nom().strip(), d.organisation().strip(), d.email().strip(),
                        d.telephone() == null ? null : d.telephone().strip(), d.besoin().strip())
                .update();
    }

    @GetMapping("/api/admin/demandes")
    public List<Demande> liste() {
        return db.sql("select id, nom, organisation, email, telephone, besoin, statut, cree_le from demande_studio order by cree_le desc")
                .query(Demande.class).list();
    }

    @PutMapping("/api/admin/demandes/{id}/statut")
    public void statut(@PathVariable long id, @RequestBody String statut) {
        String s = statut.replace("\"", "").strip();
        if (!List.of("NOUVELLE", "EN_COURS", "CLOSE").contains(s))
            throw sn.atmstudio.shared.Erreurs.invalide("Statut inconnu.");
        db.sql("update demande_studio set statut = ? where id = ?").params(s, id).update();
    }
}
