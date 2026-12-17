import { Suspense } from 'react';
import LoginForm, { LoginFormFromUrl } from './LoginForm';

export const metadata = {
  title: 'Connexion | Equimarge',
  description:
    'Connectez-vous à votre espace Equimarge, ou créez-le gratuitement, pour suivre votre auto-diagnostic, vos demandes de devis et votre dossier de conformité.',
  robots: { index: false },
};

// La page reste statique. Le formulaire de connexion par défaut sert de repli au Suspense : il est déjà dans le HTML,
// au lieu d'apparaître après le chargement du JavaScript en repoussant le pied de page (décalage de mise en page).
// Les paramètres de l'adresse (?mode=inscription, ?erreur=lien, ?suite=…) sont lus ensuite, dans le navigateur.
export default function Page() {
  return (
    <Suspense fallback={<LoginForm />}>
      <LoginFormFromUrl />
    </Suspense>
  );
}
