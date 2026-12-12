import type { Metadata } from 'next';
import { catalogue } from '@/lib/catalogue';
import { Generateur } from './Generateur';

export const metadata: Metadata = { title: 'Écrans de guichet' };
export default async function Page() {
  return <Generateur catalogue={await catalogue()} />;
}
