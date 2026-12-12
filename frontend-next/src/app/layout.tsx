import type { Metadata } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { Cadre } from '@/components/Cadre';
import { catalogue } from '@/lib/catalogue';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// Substituts libres des polices propriétaires de la direction Figma (ADR-017) : Inter variable et JetBrains Mono.
const sans = Inter({ subsets: ['latin'], variable: '--police-sans', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--police-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Iconif — Les icônes de la finance', template: '%s — Iconif' },
  description: 'Icônes 2D, 3D et illustrations pour la finance : applications bancaires, mobile money, banque en ligne et guichets automatiques. À votre charte, au format de chaque écran.',
  icons: { icon: '/favicon.svg' },
};

// Lit la préférence « Animations » avant le premier rendu, pour éviter un flash animé (ADR-012).
// avant l'affichage : animations (ADR-012) et thème clair / sombre (ADR-019), sans flash
const FX = `try{var d=document.documentElement;d.dataset.fx=localStorage.getItem('atm-fx')==='off'?'off':'on';d.dataset.theme=localStorage.getItem('atm-theme')==='sombre'?'sombre':'clair'}catch(e){}`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { icones } = await catalogue(); // mis en cache : fait partie de la coquille statique
  return (
    <html lang="fr" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <Script id="fx" strategy="beforeInteractive">{FX}</Script>
      </head>
      {/* suppressHydrationWarning : certaines extensions du navigateur ajoutent des attributs au body */}
      <body suppressHydrationWarning>
        <Cadre nombre={icones.length}>{children}</Cadre>
      </body>
    </html>
  );
}
