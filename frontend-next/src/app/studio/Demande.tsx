'use client';
import { useState } from 'react';
import { API } from '@/lib/api';
import { apiJson } from '@/lib/auth';
import s from './studio.module.css';

/** Formulaire de demande Studio, envoyé à l'API (POST /api/demandes). */
export function Demande() {
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const envoyer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      await apiJson(`${API}/demandes`, { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      setEnvoye(true);
    } catch (x) { setErreur((x as Error).message); }
    setEnvoi(false);
  };

  if (envoye) return <p className="ok" role="status">Merci. Votre demande est bien arrivée, nous revenons vers vous rapidement.</p>;
  return (
    <form onSubmit={envoyer} className={s.form}>
      <div className={s.ligne}>
        <label className="champ">Nom<input name="nom" required autoComplete="name" /></label>
        <label className="champ">Entreprise<input name="organisation" required autoComplete="organization" /></label>
      </div>
      <div className={s.ligne}>
        <label className="champ">E-mail<input type="email" name="email" required autoComplete="email" /></label>
        <label className="champ">Téléphone (facultatif)<input type="tel" name="telephone" autoComplete="tel" /></label>
      </div>
      <label className="champ">Votre besoin<textarea name="besoin" required placeholder="Application mobile, site, guichets ; icônes manquantes, charte…" /></label>
      <button className="btn noir" type="submit" disabled={envoi}>{envoi ? 'Envoi…' : 'Envoyer la demande'}</button>
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
    </form>
  );
}
