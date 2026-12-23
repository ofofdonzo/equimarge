'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import DeletionNotice from '@/components/DeletionNotice';
import Fill from '@/components/Fill';
import { CONTACT_EMAIL } from '@/lib/contact';
import { DEFAULT_LANG, fill, pathFor } from '@/lib/i18n.mjs';

// Réglages du compte, dans les trois langues. `t` et `deletion` : sections `account` et `deletion` de lib/texts/espace.
export default function AccountPanel({ lang, t, deletion, email, isAdmin }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const confirmed = word.trim().toUpperCase() === deletion.word;

  async function remove(e) {
    e.preventDefault();
    if (!confirmed) return;
    setBusy(true);
    setError('');
    let res;
    try {
      res = await fetch('/api/compte', { method: 'DELETE' });
    } catch {
      res = null;
    }
    if (!res?.ok) {
      setBusy(false);
      return setError(fill(res ? t.errors[res.status] || t.errors.other : t.errors.network, { email: CONTACT_EMAIL }));
    }
    await createClient().auth.signOut({ scope: 'local' }).catch(() => {});
    router.replace(pathFor('home', lang));
    router.refresh();
  }

  return (
    <div className="stack">
      <section className="panel">
        <h2>{t.signInTitle}</h2>
        <p style={{ marginTop: 0 }}><Fill text={t.signedIn} email={<b>{email}</b>} /></p>
        <div className="row">
          <form action={'/auth/deconnexion' + (lang === DEFAULT_LANG ? '' : `?langue=${lang}`)} method="post">
            <button type="submit" className="btn ghost">{t.signOut}</button>
          </form>
          <Link className="btn ghost" href={pathFor('privacy', lang)}>{t.privacy}</Link>
        </div>
      </section>

      <section className="panel">
        <h2>{t.deleteTitle}</h2>
        {isAdmin ? (
          <p className="note" style={{ margin: 0 }}>{t.admin}</p>
        ) : !open ? (
          <>
            <DeletionNotice t={deletion} />
            <div className="row" style={{ marginTop: 14 }}>
              <button type="button" className="btn ghost danger" onClick={() => setOpen(true)}>{t.delete}</button>
            </div>
          </>
        ) : (
          <form className="stack" style={{ gap: 10 }} onSubmit={remove}>
            <DeletionNotice t={deletion} />
            <div className="field">
              <label htmlFor="confirm-delete">{fill(t.confirm, { word: deletion.word })}</label>
              <input id="confirm-delete" autoComplete="off" value={word} onChange={(e) => setWord(e.target.value)} />
            </div>
            {error && <p className="err" role="alert">{error}</p>}
            <div className="row">
              <button type="submit" className="btn danger" disabled={busy || !confirmed}>
                {busy ? t.deleting : t.deleteNow}
              </button>
              <button type="button" className="btn ghost" onClick={() => { setOpen(false); setWord(''); setError(''); }}>{t.cancel}</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
