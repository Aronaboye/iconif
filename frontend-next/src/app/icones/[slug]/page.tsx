import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { catalogue } from '@/lib/catalogue';
import { proches } from '@/lib/recherche';
import { FicheIcone } from './FicheIcone';

/** Toutes les fiches sont préparées à la construction ; une icône ajoutée ensuite est rendue à la demande. */
export async function generateStaticParams() {
  const { icones } = await catalogue();
  return icones.length ? icones.map(i => ({ slug: i.slug })) : [{ slug: 'carte-inserer' }];
}

export async function generateMetadata({ params }: PageProps<'/icones/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const i = (await catalogue()).icones.find(x => x.slug === slug);
  return { title: i?.nom ?? 'Icône introuvable' };
}

async function Contenu({ params }: { params: PageProps<'/icones/[slug]'>['params'] }) {
  const { slug } = await params;
  const { familles, icones } = await catalogue();
  const icone = icones.find(i => i.slug === slug);
  if (!icone) {
    if (icones.length) notFound();
    return <section className="col" style={{ paddingBlock: 96 }}><h2>Le catalogue ne répond pas.</h2><p><Link href="/icones">Retour au catalogue</Link></p></section>;
  }
  return (
    <Suspense>
      <FicheIcone icone={icone} famille={familles.find(f => f.id === icone.famille)?.nom ?? ''}
        voisins={icones.filter(v => v.famille === icone.famille && v.slug !== icone.slug)} proches={proches(icone, icones)} />
    </Suspense>
  );
}

export default function Page({ params }: PageProps<'/icones/[slug]'>) {
  return (
    <Suspense fallback={<p className="col gris" style={{ paddingBlock: 96 }}>Chargement…</p>}>
      <Contenu params={params} />
    </Suspense>
  );
}
