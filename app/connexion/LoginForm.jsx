'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { BarChart, Check, Lock, Shield } from '@/components/icons';

const MESSAGES = {
  'Invalid login credentials': 'E-mail ou mot de passe incorrect.',
  'Email not confirmed': "Votre e-mail n'est pas encore confirmé. Cliquez sur le lien reçu par e-mail.",
  'User already registered': 'Un compte existe déjà avec cet e-mail. Connectez-vous.',
};

// Lit les paramètres de l'adresse et les passe au formulaire. Rendu dans le navigateur seulement (useSearchParams) :
// la page affiche d'ici là le formulaire par défaut, de même taille (voir page.jsx).
export function LoginFormFromUrl() {
  const params = useSearchParams();
  return (
    <LoginForm
      initialMode={params.get('mode') === 'inscription' ? 'signup' : 'login'}
      linkExpired={params.get('erreur') === 'lien'}
      suite={params.get('suite') || ''}
    />
  );
}

export default function LoginForm({ initialMode = 'login', linkExpired = false, suite = '' }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    linkExpired
      ? 'Ce lien de confirmation a expiré ou a déjà été utilisé. Connectez-vous, ou créez à nouveau votre espace pour recevoir un nouveau lien.'
      : ''
  );
  const [info, setInfo] = useState('');
  // N'accepte qu'un chemin interne, pour éviter une redirection vers un autre site
  const next = suite.startsWith('/') && !suite.startsWith('//') && !suite.startsWith('/\\') ? suite : '/tableau-de-bord';

  async function submit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setBusy(true);
    const supabase = createClient();
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?suite=${encodeURIComponent(next)}` },
      });
      setBusy(false);
      if (error) return setError(MESSAGES[error.message] || error.message);
      if (!data.session) {
        setInfo('Compte créé. Ouvrez le lien de confirmation envoyé à ' + email + ' pour accéder à votre espace.');
        return;
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setError(MESSAGES[error.message] || error.message);
    }
    // Sans page demandée, l'administrateur arrive sur son poste de travail et le client dans son espace
    let target = next;
    if (!suite) {
      const { data: isAdmin } = await supabase.rpc('is_admin');
      if (isAdmin) target = '/admin';
    }
    router.push(target);
    router.refresh();
  }

  // Mot de passe oublié : le message est le même que le compte existe ou non (rien n'est révélé)
  async function forgot() {
    setError('');
    setInfo('');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError('Saisissez d’abord votre e-mail ci-dessus.');
      return;
    }
    setBusy(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?suite=${encodeURIComponent('/connexion/nouveau-mot-de-passe')}`,
    });
    setBusy(false);
    if (error && error.status === 429) return setError('Trop de demandes. Réessayez dans quelques minutes.');
    setInfo('Si un compte existe pour ' + email + ', un lien pour choisir un nouveau mot de passe vient de lui être envoyé.');
  }

  const signup = mode === 'signup';
  function switchTo(m) {
    setMode(m);
    setError('');
    setInfo('');
  }

  return (
    <div className="auth">
      <div>
        <span className="eyebrow">{signup ? 'Inscription gratuite' : 'Connexion'}</span>
        <h1>{signup ? 'Créer votre espace' : 'Accéder à votre espace'}</h1>
        <p className="lead">Votre dossier de conformité et votre suivi de marge, au même endroit.</p>
        <ul className="benefits">
          <li>
            <span className="ic"><Shield /></span>
            <div><b>Votre dossier de conformité</b><span>Auto-diagnostic gratuit, puis demandes d’informations, documents et livrables de votre mission.</span></div>
          </li>
          <li>
            <span className="ic"><BarChart /></span>
            <div><b>La marge de chaque produit</b><span>Taux de marque, marge par ligne, alertes et seuil de rentabilité.</span></div>
          </li>
          <li>
            <span className="ic"><Lock /></span>
            <div><b>Des données protégées</b><span>Hébergées dans l'Union européenne, ni vendues ni cédées.</span></div>
          </li>
          <li>
            <span className="ic"><Check /></span>
            <div><b>Gratuit</b><span>Sans logiciel à installer.</span></div>
          </li>
        </ul>
      </div>
      <form className="panel auth-card stack" onSubmit={submit} noValidate>
        <div className="segmented" role="group" aria-label="Type d'accès">
          <button type="button" aria-pressed={!signup} onClick={() => switchTo('login')}>Se connecter</button>
          <button type="button" aria-pressed={signup} onClick={() => switchTo('signup')}>Créer un espace</button>
        </div>
        <div className="field">
          <label htmlFor="email">E-mail professionnel</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">Mot de passe (8 caractères minimum)</label>
          <input
            id="password"
            type="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {!signup && (
          <button type="button" className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={forgot} disabled={busy}>
            Mot de passe oublié ?
          </button>
        )}
        {error && <p className="err" role="alert">{error}</p>}
        {info && <p className="panel success" role="status" style={{ margin: 0 }}>{info}</p>}
        <button className="btn lg block" type="submit" disabled={busy}>
          {busy ? 'Un instant…' : signup ? 'Créer mon espace' : 'Se connecter'}
        </button>
        {signup && (
          <p className="note" style={{ margin: 0 }}>
            Espace réservé aux professionnels. En le créant, vous acceptez les{' '}
            <Link href="/conditions-generales">conditions générales</Link>. Vos données sont traitées selon la{' '}
            <Link href="/confidentialite">politique de confidentialité</Link>.
          </p>
        )}
      </form>
    </div>
  );
}
