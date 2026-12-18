'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DEFAULT_LANG, pathFor } from '@/lib/i18n.mjs';

function fromRecoveryLink(session) {
  try {
    const claims = JSON.parse(atob(session.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return (claims.amr || []).some((m) => m.method === 'recovery' && m.timestamp > Date.now() / 1000 - 3600);
  } catch {
    return false;
  }
}

// Arrivée depuis le lien « mot de passe oublié » : la session de récupération vient d'être ouverte
// par /auth/callback ; on y choisit le nouveau mot de passe.
export default function NewPasswordForm({ lang, t }) {
  const router = useRouter();
  const [ready, setReady] = useState(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Seulement en arrivant par le lien « mot de passe oublié » (session ouverte par ce lien depuis moins d'une heure) :
  // une session déjà ouverte sur un ordinateur laissé allumé ne suffit pas à changer le mot de passe ici.
  useEffect(() => {
    createClient()
      .auth.getSession()
      .then(({ data }) => setReady(fromRecoveryLink(data.session)));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError(t.short);
    if (password !== confirm) return setError(t.different);
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      return setError(error.code === 'same_password' ? t.same : error.code === 'weak_password' ? t.weak : t.failed);
    }
    const { data: isAdmin } = await supabase.rpc('is_admin');
    const target = isAdmin ? '/admin' : '/tableau-de-bord';
    router.push(target);
    // Les espaces privés ont la mise en page française : depuis une autre langue, Next.js recharge déjà la page en entier
    if (lang === DEFAULT_LANG) router.refresh();
  }

  if (ready === null) return <p className="note">{t.wait}</p>;
  if (!ready) {
    return (
      <div className="panel stack">
        <h1>{t.expiredTitle}</h1>
        <p className="note">{t.expired}</p>
        <Link className="btn" href={pathFor('login', lang)}>{t.back}</Link>
      </div>
    );
  }
  return (
    <form className="panel auth-card stack" onSubmit={submit} noValidate>
      <h1 style={{ margin: 0 }}>{t.heading}</h1>
      <div className="field">
        <label htmlFor="np">{t.password}</label>
        <input id="np" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="np2">{t.confirm}</label>
        <input id="np2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn lg block" type="submit" disabled={busy}>{busy ? t.wait : t.save}</button>
    </form>
  );
}
