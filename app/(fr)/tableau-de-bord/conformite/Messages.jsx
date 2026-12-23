'use client';
import { useEffect, useRef, useState } from 'react';
import { langInfo } from '@/lib/i18n.mjs';

// Messagerie du dossier : le client écrit à son consultant, Equimarge répond. Le texte est affiché tel quel
// (aucun lien ni balise interprétés).
// t : textes dans la langue de la page (voir Workspace.jsx).
export default function Messages({ t, role, messages, canWrite, onSend }) {
  const tm = t.messages;
  const when = (iso) =>
    new Date(iso).toLocaleString(langInfo(t.lang).tag, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const admin = role === 'admin';
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const end = useRef(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages.length]);

  async function submit(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setError('');
    const failure = await onSend(body);
    setBusy(false);
    if (failure) setError(failure);
    else setText('');
  }

  return (
    <section className="panel messages">
      <div className="panel-head">
        <h2>{tm.title}</h2>
      </div>
      <p className="note" style={{ marginTop: 0 }}>
        {admin
          ? 'Échanges avec le client, dans son dossier. Il est prévenu sur son téléphone s’il utilise l’application.'
          : tm.note}
      </p>
      <ol className="thread" aria-label={tm.thread}>
        {messages.length === 0 && <li className="note thread-empty">{tm.empty}</li>}
        {messages.map((m) => {
          const mine = m.from_admin === admin;
          return (
            <li key={m.id} className={'msg ' + (mine ? 'mine' : 'theirs')}>
              <span className="msg-who">{m.from_admin ? 'Equimarge' : admin ? 'Client' : tm.you}</span>
              <p className="msg-body">{m.body}</p>
              <span className="msg-time">
                {when(m.created_at)}
                {mine && m.read_at ? tm.read : ''}
              </span>
            </li>
          );
        })}
        <li ref={end} aria-hidden="true" className="thread-end" />
      </ol>
      {canWrite ? (
        <form className="msg-form" onSubmit={submit}>
          <div className="field msg-field">
            <label htmlFor="msg-text" className="sr-only">{tm.label}</label>
            <textarea
              id="msg-text"
              rows={2}
              maxLength={4000}
              placeholder={admin ? 'Écrire au client…' : tm.placeholder}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <button type="submit" className="btn" disabled={busy || !text.trim()}>
            {busy ? tm.sending : tm.send}
          </button>
          {error && <p className="err" role="alert" style={{ flexBasis: '100%', margin: 0 }}>{error}</p>}
        </form>
      ) : (
        <p className="note" style={{ marginBottom: 0 }}>{tm.closed}</p>
      )}
    </section>
  );
}
