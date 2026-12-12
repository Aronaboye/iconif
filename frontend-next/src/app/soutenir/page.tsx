import type { Metadata } from 'next';
import { catalogue } from '@/lib/catalogue';
import { Soutenir } from './Soutenir';

export const metadata: Metadata = { title: 'Soutenir Iconif' };

export default async function Page() {
  const { icones } = await catalogue();
  return <Soutenir nombre={icones.length || 64} />;
}
