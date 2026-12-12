package sn.atmstudio.compte;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Offre de chaque compte. Relue en base à chaque requête : un abonnement posé ou retiré par
 * l'équipe prend effet immédiatement, sans attendre l'expiration du jeton.
 */
@Service
@RestController
public class Comptes {

    public record Moi(String email, String nom, Offre offre, LocalDate valableJusquAu, boolean admin) {}
    public record Abonnement(String email, Offre offre, LocalDate valableJusquAu, String note) {}
    public record AbonnementDemande(@NotBlank @Email @Size(max = 255) String email,
                                    @NotNull Offre offre,
                                    @NotNull LocalDate valableJusquAu,
                                    @Size(max = 500) String note) {}

    private final JdbcClient db;

    Comptes(JdbcClient db) { this.db = db; }

    /** Offre en vigueur pour la requête : LIBRE sans compte ou sans abonnement valide. */
    public Offre offre(Authentication auth) {
        String email = email(auth);
        if (email == null) return Offre.LIBRE;
        return db.sql("select offre from abonnement where lower(email) = lower(?) and valable_jusqu_au >= current_date")
                .param(email).query(String.class).optional().map(Offre::valueOf).orElse(Offre.LIBRE);
    }

    static String email(Authentication auth) {
        if (auth != null && auth.getPrincipal() instanceof Jwt jwt) return jwt.getClaimAsString("email");
        return null;
    }

    @GetMapping("/api/moi")
    public Moi moi(Authentication auth) {
        Jwt jwt = (Jwt) auth.getPrincipal();
        String email = jwt.getClaimAsString("email");
        LocalDate jusqua = db.sql("select valable_jusqu_au from abonnement where lower(email) = lower(?) and valable_jusqu_au >= current_date")
                .param(email).query(LocalDate.class).optional().orElse(null);
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_admin"));
        return new Moi(email, jwt.getClaimAsString("name"), offre(auth), jusqua, admin);
    }

    @GetMapping("/api/admin/abonnements")
    public List<Abonnement> abonnements() {
        return db.sql("select email, offre, valable_jusqu_au, note from abonnement order by valable_jusqu_au desc")
                .query(Abonnement.class).list();
    }

    /** Pose ou prolonge l'offre d'un e-mail (après paiement Wave / Orange Money reçu). */
    @PutMapping("/api/admin/abonnements")
    public Abonnement poser(@Valid @RequestBody AbonnementDemande d) {
        db.sql("""
                insert into abonnement (email, offre, valable_jusqu_au, note) values (lower(?), ?, ?, ?)
                on conflict (email) do update set offre = excluded.offre, valable_jusqu_au = excluded.valable_jusqu_au,
                  note = excluded.note, modifie_le = now()""")
                .params(d.email(), d.offre().name(), d.valableJusquAu(), d.note()).update();
        return new Abonnement(d.email().toLowerCase(), d.offre(), d.valableJusquAu(), d.note());
    }

    @DeleteMapping("/api/admin/abonnements/{email}")
    public void retirer(@PathVariable String email) {
        db.sql("delete from abonnement where lower(email) = lower(?)").param(email).update();
    }
}
