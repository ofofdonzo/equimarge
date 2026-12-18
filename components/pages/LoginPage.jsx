import { Suspense } from 'react';
import LoginForm, { LoginFormFromUrl } from '@/components/LoginForm';
import { textsFor } from '@/lib/texts/index.mjs';

// La page reste statique. Le formulaire de connexion par défaut sert de repli au Suspense : il est déjà dans le HTML,
// au lieu d'apparaître après le chargement du JavaScript en repoussant le pied de page (décalage de mise en page).
// Les paramètres de l'adresse (?mode=inscription, ?erreur=lien, ?suite=…) sont lus ensuite, dans le navigateur.
export default function LoginPage({ lang }) {
  const t = textsFor(lang).login;
  return (
    <Suspense fallback={<LoginForm lang={lang} t={t} />}>
      <LoginFormFromUrl lang={lang} t={t} />
    </Suspense>
  );
}
