import Link from 'next/link';

export default function Introuvable() {
  return <section className="col" style={{ paddingBlock: 96, display: 'grid', gap: 16 }}><h2>Icône introuvable.</h2><p><Link href="/icones">Retour au catalogue</Link></p></section>;
}
