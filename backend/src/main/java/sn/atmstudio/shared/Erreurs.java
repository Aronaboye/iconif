package sn.atmstudio.shared;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class Erreurs {

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<ApiError> statut(ResponseStatusException e) {
        int s = e.getStatusCode().value();
        return ResponseEntity.status(s).body(new ApiError(s, e.getReason() == null ? "Erreur." : e.getReason()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiError> validation(MethodArgumentNotValidException e) {
        String msg = e.getBindingResult().getFieldErrors().stream()
                .map(f -> f.getDefaultMessage()).findFirst().orElse("Données invalides.");
        return ResponseEntity.badRequest().body(new ApiError(400, msg));
    }

    public static ResponseStatusException introuvable(String quoi) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, quoi + " introuvable.");
    }

    public static ResponseStatusException invalide(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    public static ResponseStatusException offre(String message) {
        return new ResponseStatusException(HttpStatus.PAYMENT_REQUIRED, message);
    }
}
