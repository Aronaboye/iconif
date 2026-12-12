'use client';
import { useSyncExternalStore } from 'react';

const rien = () => () => {};

/** Valeur lue seulement dans le navigateur (heure, année) ; `serveur` pendant le pré-rendu, sans écart d'hydratation. */
export const useValeurClient = <T,>(lire: () => T, serveur: T) => useSyncExternalStore(rien, lire, () => serveur);
