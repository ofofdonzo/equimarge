import { notFound } from 'next/navigation';
import { textsFor } from '@/lib/texts/index.mjs';

export const metadata = { title: textsFor('es').notFound.title, robots: { index: false } };

// Reçoit toute adresse qui n'existe pas sous /es et affiche la page 404 dans la langue du visiteur.
// Sans ce fichier, Next.js montrerait sa propre page d'erreur : le site a une mise en page par langue, pas une seule à la racine.
export default function Page() {
  notFound();
}
