'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Choix } from '@/components/Choix';
import { API, type Moi } from '@/lib/api';
import { apiJson, connexion, deconnexion, inscription, useConnecte } from '@/lib/auth';
import s from './compte.module.css';

interface Abonnement { email: string; offre: string; valableJusquAu: string; note: string | null; }
interface DemandeStudio { id: number; nom: string; organisation: string; email: string; telephone: string | null; besoin: string; creeLe: string; statut: string; }
type Offre = 'PRO' | 'STUDIO';

const OFFRES = [{ valeur: 'PRO' as Offre, libelle: 'Pro' }, { valeur: 'STUDIO' as Offre, libelle: 'Studio' }];
const libelle = (o: string) => ({ LIBRE: 'Libre', PRO: 'Pro', STUDIO: 'Studio' } as Record<string, string>)[o] ?? o;
const date = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleString('fr-FR', o);

/** Compte : offre en cours, passage en Pro, et pour l'équipe les demandes Studio et les abonnements. */
export function Compte() {
  const connecte = useConnecte();
  const [moi, setMoi] = useState<Moi | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [abonnements, setAbonnements] = useState<Abonnement[]>([]);
  const [demandes, setDemandes] = useState<DemandeStudio[]>([]);
  const [offre, setOffre] = useState<Offre>('PRO');

  useEffect(() => {
    if (!connecte) return;
    let vivant = true;
    (async () => {
      try {
        const m = await apiJson<Moi>(`${API}/moi`);
        const [ab, de] = m.admin
          ? await Promise.all([apiJson<Abonnement[]>(`${API}/admin/abonnements`), apiJson<DemandeStudio[]>(`${API}/admin/demandes`)])
          : [[], []];
        if (!vivant) return;
        setMoi(m); setAbonnements(ab); setDemandes(de);
      } catch (e) { if (vivant) setErreur((e as Error).message); }
    })();
    return () => { vivant = false; };
  }, [connecte]);

  const poser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInfo(null);
    const a: Record<string, string> = { ...Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>, offre };
    try {
      await apiJson(`${API}/admin/abonnements`, { method: 'PUT', body: JSON.stringify(a) });
      setInfo(`Offre ${libelle(offre)} posée pour ${a.email}.`);
      setAbonnements(await apiJson<Abonnement[]>(`${API}/admin/abonnements`));
    } catch (x) { setInfo((x as Error).message); }
  };

  if (!connecte) return (
    <section className={`col ${s.page}`}>
      <h1>Votre compte</h1>
      <p className="chapo">Un compte garde votre offre. La 2D reste accessible sans compte.</p>
      <div className="actions">
        <button className="btn accent" onClick={inscription}>Créer un compte</button>
        <button className="btn" onClick={connexion}>Se connecter</button>
      </div>
    </section>
  );
  if (!moi) return <section className={`col ${s.page}`}>{erreur ? <p className="erreur">{erreur}</p> : <p className="gris">Chargement…</p>}</section>;

  return (
    <section className={`col ${s.page}`}>
      <div className={s.tete}>
        <div>
          <p className="petit gris">{moi.email}</p>
          <h1>Offre {libelle(moi.offre)}</h1>
          {moi.valableJusquAu && <p className="gris">Valable jusqu’au {date(moi.valableJusquAu, { dateStyle: 'long' })}.</p>}
        </div>
        <button className="btn" onClick={deconnexion}>Se déconnecter</button>
      </div>

      {moi.offre === 'LIBRE' && (
        <div className={s.encart}>
          <h3>Passer en Pro</h3>
          <p className="gris">Envoyez 50 000 FCFA (an) ou 5 000 FCFA (mois) par Wave ou Orange Money, en indiquant l’e-mail de votre compte : <strong>{moi.email}</strong>. L’offre est activée dès réception.</p>
          <p className="petit gris">Le numéro de paiement sera publié ici au lancement.</p>
          <Link href="/tarifs" className="btn">Comparer les offres</Link>
        </div>
      )}

      {moi.admin && (
        <div className={s.admin}>
          <h3>Abonnements</h3>
          <form className={s.poser} onSubmit={poser}>
            <label className="champ">E-mail<input type="email" name="email" required /></label>
            <Choix libelle="Offre" options={OFFRES} valeur={offre} onChange={setOffre} />
            <label className="champ">Jusqu’au<input type="date" name="valableJusquAu" required /></label>
            <label className="champ">Note<input name="note" placeholder="Wave, référence…" /></label>
            <button className="btn noir" type="submit">Enregistrer</button>
          </form>
          {info && <p className="ok" role="status">{info}</p>}
          <div className={s.liste}>
            {abonnements.length ? abonnements.map(x => (
              <div key={x.email} className={s.rang}><span>{x.email}</span><span>{libelle(x.offre)}</span><span className="gris">{date(x.valableJusquAu, { dateStyle: 'short' })}</span><span className="gris">{x.note}</span></div>
            )) : <p className="gris">Aucun abonnement.</p>}
          </div>

          <h3>Demandes Studio</h3>
          <div className={s.liste}>
            {demandes.length ? demandes.map(x => (
              <div key={x.id} className={s.demande}>
                <p><strong>{x.organisation}</strong> · {x.nom} · {x.email} {x.telephone ? `· ${x.telephone}` : ''}</p>
                <p className="gris">{x.besoin}</p>
                <p className="petit gris">{date(x.creeLe, { dateStyle: 'short', timeStyle: 'short' })} · {x.statut}</p>
              </div>
            )) : <p className="gris">Aucune demande.</p>}
          </div>
        </div>
      )}
    </section>
  );
}
