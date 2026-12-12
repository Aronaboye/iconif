package sn.atmstudio.shared;

/** Corps d'erreur commun : le site affiche {@code message} tel quel. */
public record ApiError(int status, String message) {}
