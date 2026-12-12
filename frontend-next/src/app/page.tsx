import { catalogue } from '@/lib/catalogue';
import { Accueil } from './_accueil/Accueil';

export default async function Page() {
  return <Accueil catalogue={await catalogue()} />;
}
