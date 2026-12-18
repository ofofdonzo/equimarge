'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Fill from '@/components/Fill';
import { BarChart, Check, Lock, Shield } from '@/components/icons';
import { DEFAULT_LANG, fill, pathFor } from '@/lib/i18n.mjs';

const ICONS = { shield: Shield, chart: BarChart, lock: Lock, check: Check };

// Lit les paramètres de l'adresse et les passe au formulaire. Rendu dans le navigateur seulement (useSearchParams) :
// la page affiche d'ici là le formulaire par défaut, de même taille (voir page.jsx).
export function LoginFormFromUrl({ lang, t }) {
  const params = useSearchParams();
  return (
    <LoginForm
      lang={lang}
      t={t}
      initialMode={params.get('mode') === 'inscription' ? 'signup' : 'login'}
      linkExpired={params.get('erreur') === 'lien'}
      suite={params.get('suite') || ''}
    />
  );
}

export default function LoginForm({ lang, t, initialMode = 'login', linkExpired = false, suite = '' }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(linkExpired ? t.linkExpired : '');
  const [info, setInfo] = useState('');
  // N'accepte qu'un chemin interne, pour éviter une redirection vers un autre site
  const next = suite.startsWith('/') && !suite.startsWith('//') && !suite.startsWith('/\\') ? suite : '/tableau-de-bord';
  // Lien reçu par e-mail : s'il a expiré, /auth/callback ramène à la page de connexion dans la langue du visiteur
  const callback = (page) =>
    `${window.location.origin}/auth/callback?suite=${encodeURIComponent(page)}` + (lang === DEFAULT_LANG ? '' : `&langue=${lang}`);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (password.length < 8) {
      setError(t.shortPassword);
      return;
    }
    setBusy(true);
    const supabase = createClient();
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: callback(next) },
      });
      setBusy(false);
      if (error) return setError(t.errors[error.message] || error.message);
      if (!data.session) {
        setInfo(fill(t.created, { email }));
        return;
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setError(t.errors[error.message] || error.message);
    }
    // Sans page demandée, l'administrateur arrive sur son poste de travail et le client dans son espace
    let target = next;
    if (!suite) {
      const { data: isAdmin } = await supabase.rpc('is_admin');
      if (isAdmin) target = '/admin';
    }
    router.push(target);
    // Les espaces privés ont la mise en page française : depuis une autre langue, Next.js recharge déjà la page en entier
    if (lang === DEFAULT_LANG) router.refresh();
  }

  // Mot de passe oublié : le message est le même que le compte existe ou non (rien n'est révélé)
  async function forgot() {
    setError('');
    setInfo('');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError(t.emailFirst);
      return;
    }
    setBusy(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: callback(pathFor('newPassword', lang)),
    });
    setBusy(false);
    if (error && error.status === 429) return setError(t.tooMany);
    setInfo(fill(t.resetSent, { email }));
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
        <span className="eyebrow">{signup ? t.signUpEyebrow : t.signInEyebrow}</span>
        <h1>{signup ? t.signUpHeading : t.signInHeading}</h1>
        <p className="lead">{t.lead}</p>
        {t.language && <p className="note">{t.language}</p>}
        <ul className="benefits">
          {t.benefits.map(({ icon, title, text }) => {
            const Icon = ICONS[icon];
            return (
              <li key={icon}>
                <span className="ic"><Icon /></span>
                <div><b>{title}</b><span>{text}</span></div>
              </li>
            );
          })}
        </ul>
      </div>
      <form className="panel auth-card stack" onSubmit={submit} noValidate>
        <div className="segmented" role="group" aria-label={t.access}>
          <button type="button" aria-pressed={!signup} onClick={() => switchTo('login')}>{t.signIn}</button>
          <button type="button" aria-pressed={signup} onClick={() => switchTo('signup')}>{t.signUp}</button>
        </div>
        <div className="field">
          <label htmlFor="email">{t.email}</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">{t.password}</label>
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
            {t.forgot}
          </button>
        )}
        {error && <p className="err" role="alert">{error}</p>}
        {info && <p className="panel success" role="status" style={{ margin: 0 }}>{info}</p>}
        <button className="btn lg block" type="submit" disabled={busy}>
          {busy ? t.wait : signup ? t.create : t.signIn}
        </button>
        {signup && (
          <p className="note" style={{ margin: 0 }}>
            <Fill
              text={t.agree}
              terms={<Link href={pathFor('terms', lang)}>{t.agreeTerms}</Link>}
              privacy={<Link href={pathFor('privacy', lang)}>{t.agreePrivacy}</Link>}
            />
          </p>
        )}
      </form>
    </div>
  );
}
