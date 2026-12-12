import type { Metadata } from 'next';
import { Suspense } from 'react';
import { catalogue } from '@/lib/catalogue';
import { GrilleIcones } from './GrilleIcones';

export const metadata: Metadata = { title: 'Icônes' };

export default async function Page() {
  const c = await catalogue();
  return (
    <Suspense fallback={<p className="col gris" style={{ paddingBlock: 72 }}>Chargement du catalogue…</p>}>
      <GrilleIcones catalogue={c} />
    </Suspense>
  );
}
