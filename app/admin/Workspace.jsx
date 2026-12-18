'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { AUTOMATION, COMPLIANCE, STATUSES, companySize, poleOf } from '@/components/offers';
import { CONTACT_EMAIL, CONTACT_PHONE } from '@/lib/contact';
import { buildXlsx } from '@/lib/xlsx.mjs';
import Alerts, { showLocalNotification } from './Alerts';
import {
  Alert, ArrowLeft, Calendar, Check, Clock, Copy, External, Mail, Phone, Search, Wallet,
} from '@/components/icons';

// Poste de travail de l'administrateur : les demandes arrivent en direct, se traitent dans une fiche
// (réponse, statut, devis, prochaine action, notes) et les agents IA sont à portée de clic.

const VIEWS = [
  { key: 'todo', label: 'À traiter', test: (r) => r.status === 'Nouvelle' },
  { key: 'active', label: 'En cours', test: (r) => r.status === 'Contactée' || r.status === 'Devis envoyé' },
  { key: 'won', label: 'Gagnées', test: (r) => r.status === 'Gagnée' },
  { key: 'all', label: 'Toutes', test: () => true },
];
const POLES = ['Tous', 'Conformité', 'Automatisation', 'Autre'];
const OPEN = (r) => r.status !== 'Gagnée' && r.status !== 'Perdue';

const euros = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0);
const today = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-JJ, heure locale

function ago(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'hier' : `il y a ${d} j`;
}

function subjectOf(r) {
  if (poleOf(r.offer) === 'Automatisation') return "devis d'automatisation";
  return 'devis de mise en conformité';
}

const SIGNATURE = ['Bien cordialement,', '', 'Ousmane Donzo', 'Equimarge, conformité RGPD et DPO externalisé', CONTACT_PHONE, CONTACT_EMAIL];

// Messages prêts à envoyer depuis la fiche : premier contact, envoi du devis, relance.
// Ils s'ouvrent dans la messagerie de l'ordinateur ou du téléphone : rien ne part sans relecture.
const MAILS = {
  premier: {
    label: 'Répondre',
    subject: (r) => `Equimarge : votre demande de ${subjectOf(r)}`,
    body: (r) => [
      `Merci pour votre demande de ${subjectOf(r)}${r.topics?.length ? ` (${r.topics.join(', ')})` : ''} pour ${r.company}.`,
      '',
      'Pour bien comprendre votre situation, je vous propose un premier échange de 30 minutes, par téléphone ou en visio.' +
        (r.availability ? ` Vous avez indiqué être disponible « ${r.availability} » : quel créneau vous conviendrait ?` : ' Quels créneaux vous conviendraient cette semaine ?'),
    ],
  },
  devis: {
    label: 'Envoyer le devis',
    subject: (r) => `Equimarge : devis pour ${r.company}`,
    body: (r, t) => [
      `Suite à notre échange, vous trouverez ci-joint notre devis pour ${r.company}${t?.amount ? `, d'un montant de ${euros(t.amount)} HT` : ''}.`,
      '',
      'Il précise le contenu de la mission, son calendrier et les documents que nous vous remettrons. Pour l’accepter, il suffit de nous le renvoyer signé : nous ouvrons alors votre dossier en ligne et la mission démarre.',
      '',
      'Je reste à votre disposition pour toute question.',
    ],
  },
  relance: {
    label: 'Relancer',
    subject: (r) => `Equimarge : suite de votre demande pour ${r.company}`,
    body: () => [
      'Je reviens vers vous au sujet de notre proposition. Avez-vous pu en prendre connaissance ?',
      '',
      'Si vous avez des questions ou souhaitez adapter le périmètre de la mission, je vous propose d’en parler de vive voix : quel moment vous conviendrait ?',
    ],
  },
};

function mailto(kind, r, t) {
  const m = MAILS[kind];
  const body = [`Bonjour ${r.contact_name},`, '', ...m.body(r, t), '', ...SIGNATURE].join('\n');
  return `mailto:${r.email}?subject=${encodeURIComponent(m.subject(r))}&body=${encodeURIComponent(body)}`;
}

// Classeur Excel des demandes affichées (filtres appliqués) : suivi commercial, comptabilité, archives
function exportRequests(list, tracking) {
  const rows = [
    ['Reçue le', 'Entreprise', 'SIREN', 'Contact', 'E-mail', 'Téléphone', 'Pôle', 'Domaines', 'Statut', 'Devis (€ HT)', 'Prochaine action', 'Pour le', 'Secteur', 'Effectif', "Chiffre d'affaires", 'Message'],
    ...list.map((r) => {
      const t = tracking[r.id] || {};
      return [
        new Date(r.created_at).toLocaleDateString('sv-SE'), r.company, r.siren || '', r.contact_name, r.email, r.phone || '',
        poleOf(r.offer), (r.topics || []).join(', '), r.status, t.amount === null || t.amount === undefined ? '' : Number(t.amount),
        t.next_action || '', t.next_action_at || '', r.sector || '', companySize(r.revenue_band).headcount, companySize(r.revenue_band).revenue, r.message || '',
      ];
    }),
  ];
  const blob = new Blob([buildXlsx([{ name: 'Demandes', widths: [11, 28, 11, 22, 28, 15, 13, 34, 13, 12, 30, 11, 24, 20, 16, 60], rows }])], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `demandes-equimarge-${today()}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function briefForClaude(r, t, notes) {
  return [
    "Aide-moi à traiter cette demande reçue sur le site d'Equimarge (mise en conformité RGPD, DPO externalisé, conformité IA et anti-blanchiment pour PME).",
    "Propose-moi : 1) une réponse e-mail courte et personnalisée, 2) les questions à poser lors du premier appel, 3) une fourchette de devis argumentée si c'est pertinent.",
    '',
    `Date : ${new Date(r.created_at).toLocaleString('fr-FR')}`,
    `Demande : ${r.offer} (pôle ${poleOf(r.offer)})${r.topics?.length ? ' — ' + r.topics.join(', ') : ''}`,
    `Entreprise : ${r.company}${r.siren ? ' (SIREN ' + r.siren + ')' : ''}`,
    `Secteur : ${r.sector || '—'} · ${companySize(r.revenue_band).label} : ${r.revenue_band || '—'}`,
    `Contact : ${r.contact_name}${r.availability ? ' · disponible ' + r.availability : ''}`,
    `Message du client : ${r.message || '(aucun)'}`,
    `Statut : ${r.status}${t?.amount ? ' · devis ' + euros(t.amount) : ''}`,
    notes?.length ? 'Mes notes :\n' + notes.map((n) => `- ${n.body}`).join('\n') : '',
  ].filter(Boolean).join('\n');
}

// Petit signal sonore à l'arrivée d'une demande (pas de fichier audio à charger)
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.16);
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + i * 0.16 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.16 + 0.14);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.16);
      o.stop(ctx.currentTime + i * 0.16 + 0.15);
    });
  } catch {
    // Son indisponible : la notification visuelle suffit.
  }
}

// initialSelected : fiche à ouvrir d'emblée (lien /admin?demande=… d'une notification ou d'un e-mail d'alerte).
export default function Workspace({ initialRequests, initialTracking, initialSelected = null, setupMissing, children }) {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState(initialRequests);
  const [tracking, setTracking] = useState(() => Object.fromEntries(initialTracking.map((t) => [t.request_id, t])));
  const [view, setView] = useState(initialRequests.some((r) => r.status === 'Nouvelle') ? 'todo' : 'all');
  const [pole, setPole] = useState('Tous');
  const [dueOnly, setDueOnly] = useState(false);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(initialSelected);
  const [live, setLive] = useState(false);
  const [fresh, setFresh] = useState(() => new Set());
  const [msg, setMsg] = useState('');

  // ---------- Temps réel ----------
  // Page visible : le son et la ligne en surbrillance suffisent. Page en arrière-plan : notification système
  // (même étiquette que la notification envoyée par le serveur, pour ne jamais l'afficher deux fois).
  const notify = useCallback((r) => {
    beep();
    if (document.visibilityState !== 'visible') {
      showLocalNotification('Nouvelle demande — Equimarge', `${r.company} · ${r.offer}`, r.id);
    }
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel('poste-de-travail')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'diagnostic_requests' }, (p) => {
        if (p.eventType === 'INSERT') {
          setRows((rs) => (rs.some((x) => x.id === p.new.id) ? rs : [p.new, ...rs]));
          setFresh((s) => new Set(s).add(p.new.id));
          notify(p.new);
        } else if (p.eventType === 'UPDATE') {
          setRows((rs) => rs.map((x) => (x.id === p.new.id ? { ...x, ...p.new } : x)));
        } else if (p.eventType === 'DELETE') {
          setRows((rs) => rs.filter((x) => x.id !== p.old.id));
        }
      })
      .subscribe((status) => setLive(status === 'SUBSCRIBED'));
    return () => { supabase.removeChannel(channel); };
  }, [supabase, notify]);

  // Nombre de demandes à traiter dans le titre de l'onglet
  const todoCount = rows.filter((r) => r.status === 'Nouvelle').length;
  useEffect(() => {
    document.title = (todoCount ? `(${todoCount}) ` : '') + 'Poste de travail | Equimarge';
  }, [todoCount]);

  // ---------- Filtres et indicateurs ----------
  const due = (r) => OPEN(r) && tracking[r.id]?.next_action_at && tracking[r.id].next_action_at <= today();
  const counts = Object.fromEntries(VIEWS.map((v) => [v.key, rows.filter(v.test).length]));
  const dueCount = rows.filter(due).length;
  // Filtre « relances » : il se lève de lui-même quand la dernière relance due a été traitée
  const dueFilter = dueOnly && dueCount > 0;
  const shown = rows.filter((r) => {
    if (dueFilter) { if (!due(r)) return false; } else if (!VIEWS.find((v) => v.key === view).test(r)) return false;
    if (pole !== 'Tous' && poleOf(r.offer) !== pole) return false;
    if (!q) return true;
    const hay = `${r.company} ${r.contact_name} ${r.email} ${r.message || ''}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });
  const quoted = rows.filter((r) => r.status === 'Devis envoyé').reduce((s, r) => s + Number(tracking[r.id]?.amount || 0), 0);
  const won = rows.filter((r) => r.status === 'Gagnée').reduce((s, r) => s + Number(tracking[r.id]?.amount || 0), 0);
  const current = rows.find((r) => r.id === selected) || null;

  function open(id) {
    setSelected(id);
    setFresh((s) => { const n = new Set(s); n.delete(id); return n; });
  }

  async function setStatus(id, status) {
    const prev = rows;
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    // .select() renvoie la ligne modifiée : une liste vide signifie que la base a refusé la mise à jour
    const { data, error } = await supabase.from('diagnostic_requests').update({ status }).eq('id', id).select('id');
    if (error || !data?.length) { setRows(prev); setMsg('Statut non enregistré : ' + (error?.message || 'modification refusée.')); return; }
    setMsg('');
    // Devis gagné : le dossier du client s'ouvre pour démarrer la mission
    const row = prev.find((x) => x.id === id);
    if (status === 'Gagnée' && row && !row.dossier_id) await openDossier(row);
  }

  // Ouvre (ou retrouve) le dossier client de la demande : même compte, sinon même e-mail, sinon nouveau
  async function openDossier(r) {
    const { data, error } = await supabase.rpc('open_dossier_from_request', { r: r.id });
    if (error) { setMsg('Dossier client non ouvert : ' + error.message); return null; }
    setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, dossier_id: data } : x)));
    return data;
  }

  // Droit à l'effacement (RGPD) : suppression définitive, avec le suivi et les notes
  async function remove(r) {
    if (!window.confirm(`Supprimer définitivement la demande de ${r.company} (${r.contact_name}) ?`)) return;
    const { data, error } = await supabase.from('diagnostic_requests').delete().eq('id', r.id).select('id');
    if (error || !data?.length) return setMsg('Suppression impossible : ' + (error?.message || 'refusée.'));
    setRows((l) => l.filter((x) => x.id !== r.id));
    setSelected(null);
    setMsg('');
  }

  return (
    <div className="stack ws">
      <div className="ws-head">
        <div>
          <span className="eyebrow">Administration</span>
          <h1>Poste de travail</h1>
        </div>
        <div className="row">
          <span className={'live' + (live ? ' on' : '')} title="Les nouvelles demandes s'affichent sans recharger la page">
            {live ? 'En direct' : 'Connexion…'}
          </span>
          <Alerts supabase={supabase} />
        </div>
      </div>

      {setupMissing && (
        <p className="err">
          Le suivi des devis et les notes ne sont pas encore activés : exécutez à nouveau <b>supabase/schema.sql</b> dans
          Supabase &gt; SQL Editor.
        </p>
      )}
      {msg && <p className="err" role="alert">{msg}</p>}

      <div className="kpis">
        <div className="kpi"><span className="kpi-icon"><Mail size={18} /></span><small>À traiter</small><b>{counts.todo}</b></div>
        <div className="kpi">
          <span className="kpi-icon"><Calendar size={18} /></span><small>Relances dues</small><b className={dueCount ? 'neg' : ''}>{dueCount}</b>
          {dueCount > 0 && (
            <button type="button" className="link-btn" aria-pressed={dueFilter} onClick={() => setDueOnly(!dueFilter)}>
              {dueFilter ? 'Afficher toutes les demandes' : 'Voir les relances'}
            </button>
          )}
        </div>
        <div className="kpi"><span className="kpi-icon"><Clock size={18} /></span><small>Devis en attente</small><b>{euros(quoted)}</b></div>
        <div className="kpi"><span className="kpi-icon"><Wallet size={18} /></span><small>Gagné</small><b>{euros(won)}</b></div>
      </div>

      <div className={'ws-grid' + (current ? ' has-selection' : '')}>
        <section className="panel ws-list" aria-label="Demandes">
          <div className="segmented four" role="group" aria-label="Filtrer par état">
            {VIEWS.map((v) => (
              <button key={v.key} type="button" aria-pressed={!dueFilter && view === v.key} onClick={() => { setView(v.key); setDueOnly(false); }}>
                {v.label} <span className="count">{counts[v.key]}</span>
              </button>
            ))}
          </div>
          <div className="ws-filters">
            <label className="search">
              <Search size={16} />
              <input type="search" placeholder="Entreprise, contact, message…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher une demande" />
            </label>
            <select className="status" value={pole} onChange={(e) => setPole(e.target.value)} aria-label="Filtrer par pôle">
              {POLES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="ws-list-tools">
            {dueFilter ? <span className="pill bad">Relances dues seulement</span> : <span className="note">{shown.length} demande{shown.length > 1 ? 's' : ''}</span>}
            <button type="button" className="link-btn" disabled={!shown.length} onClick={() => exportRequests(shown, tracking)}>
              Exporter vers Excel
            </button>
          </div>

          {shown.length === 0 ? (
            <div className="empty note">
              {rows.length === 0
                ? "Aucune demande pour le moment. Gardez cette page ouverte : elles s'afficheront ici dès qu'un client remplit un formulaire."
                : 'Aucune demande dans ce filtre.'}
            </div>
          ) : (
            <ul className="req-list">
              {shown.map((r) => {
                const t = tracking[r.id];
                return (
                  <li key={r.id}>
                    <button type="button" className={'req' + (selected === r.id ? ' active' : '') + (fresh.has(r.id) ? ' fresh' : '')} onClick={() => open(r.id)}>
                      <span className="req-top">
                        <b>{r.company}</b>
                        <small>{ago(r.created_at)}</small>
                      </span>
                      <span className="req-meta">
                        <span className={'pole-tag p-' + poleOf(r.offer).toLowerCase()}>{poleOf(r.offer)}</span>
                        {r.offer !== poleOf(r.offer) && <span>{r.offer} ·</span>}
                        <span>{r.contact_name}</span>
                      </span>
                      <span className="req-bottom">
                        <span className={'pill ' + (r.status === 'Nouvelle' ? 'warn' : r.status === 'Gagnée' ? 'ok' : r.status === 'Perdue' ? 'bad' : '')}>{r.status}</span>
                        {due(r) && <span className="pill bad">Relance due</span>}
                        {t?.amount ? <span className="note">{euros(t.amount)}</span> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="panel ws-detail" aria-label="Fiche de la demande">
          {current ? (
            <RequestCard
              key={current.id}
              r={current}
              t={tracking[current.id]}
              supabase={supabase}
              setupMissing={setupMissing}
              onBack={() => setSelected(null)}
              onStatus={(s) => setStatus(current.id, s)}
              onDelete={() => remove(current)}
              onOpenDossier={() => openDossier(current)}
              onTracking={(t) => setTracking((m) => ({ ...m, [current.id]: t }))}
            />
          ) : (
            <div className="ws-placeholder">
              <span className="done-icon"><Mail size={24} /></span>
              <h2>Choisissez une demande</h2>
              <p className="note">
                Sa fiche s'ouvre ici : répondre en un clic, changer le statut, noter le montant du devis et la prochaine
                relance, garder vos notes.
              </p>
            </div>
          )}
        </section>
      </div>

      {children}
    </div>
  );
}

function RequestCard({ r, t, supabase, setupMissing, onBack, onStatus, onTracking, onDelete, onOpenDossier }) {
  const [amount, setAmount] = useState(t?.amount ?? '');
  const [nextAction, setNextAction] = useState(t?.next_action ?? '');
  const [nextAt, setNextAt] = useState(t?.next_action_at ?? '');
  const [saveState, setSaveState] = useState('');
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState('');
  const topRef = useRef(null);
  const pole = poleOf(r.offer);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'nearest' });
    if (setupMissing) return;
    supabase
      .from('request_notes')
      .select('*')
      .eq('request_id', r.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setNotes(data || []));
  }, [r.id, supabase, setupMissing]);

  async function saveTracking(e) {
    e.preventDefault();
    const value = amount === '' ? null : Number(String(amount).replace(/\s/g, '').replace(',', '.'));
    if (value !== null && (!Number.isFinite(value) || value < 0)) return setErr('Montant invalide.');
    setSaveState('busy');
    const row = { request_id: r.id, amount: value, next_action: nextAction.trim() || null, next_action_at: nextAt || null, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('request_tracking').upsert(row);
    if (error) { setSaveState(''); return setErr('Suivi non enregistré : ' + error.message); }
    setErr('');
    onTracking(row);
    setSaveState('ok');
    setTimeout(() => setSaveState(''), 2000);
  }

  async function addNote(e) {
    e.preventDefault();
    const body = note.trim();
    if (!body) return;
    const { data, error } = await supabase.from('request_notes').insert({ request_id: r.id, body }).select().single();
    if (error) return setErr('Note non enregistrée : ' + error.message);
    setErr('');
    setNotes((n) => [data, ...n]);
    setNote('');
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(briefForClaude(r, t, notes));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErr('Copie impossible dans ce navigateur.');
    }
  }

  const topicNames = r.topics || [];
  const known = pole === 'Automatisation' ? AUTOMATION : pole === 'Conformité' ? COMPLIANCE : [];

  return (
    <div className="stack" ref={topRef} style={{ gap: 18 }}>
      <button type="button" className="link-btn back" onClick={onBack}><ArrowLeft size={16} /> Toutes les demandes</button>
      <div>
        <span className={'pole-tag p-' + pole.toLowerCase()}>{pole}</span>
        <h2 className="card-title">{r.company}</h2>
        <p className="note" style={{ margin: 0 }}>
          {r.offer !== pole ? `${r.offer} · ` : ''}Reçue le {new Date(r.created_at).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })} ({ago(r.created_at)})
        </p>
      </div>

      <div className="row">
        <a className="btn sm" href={mailto('premier', r, t)} onClick={() => r.status === 'Nouvelle' && onStatus('Contactée')}>
          <Mail size={16} /> {MAILS.premier.label}
        </a>
        {OPEN(r) && r.status !== 'Nouvelle' && (
          <a className="btn ghost sm" href={mailto('devis', r, t)} onClick={() => r.status === 'Contactée' && onStatus('Devis envoyé')}>
            <Mail size={16} /> {MAILS.devis.label}
          </a>
        )}
        {r.status === 'Devis envoyé' && (
          <a className="btn ghost sm" href={mailto('relance', r, t)}><Mail size={16} /> {MAILS.relance.label}</a>
        )}
        {r.phone && <a className="btn ghost sm" href={`tel:${r.phone.replace(/\s/g, '')}`}><Phone size={16} /> Appeler</a>}
        <button type="button" className="btn ghost sm" onClick={copyBrief}>
          {copied ? <><Check size={16} /> Copié</> : <><Copy size={16} /> Copier pour Claude</>}
        </button>
        <select className="status" aria-label="Statut" value={r.status} onChange={(e) => onStatus(e.target.value)}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <p className="note" style={{ margin: '-8px 0 0' }}>
        Chaque bouton ouvre votre messagerie avec un message prêt à relire. « Répondre » passe la demande en
        « Contactée », « Envoyer le devis » en « Devis envoyé » : joignez le devis avant l’envoi.
      </p>

      {err && <p className="err" role="alert">{err}</p>}

      <div className="dossier-box">
        <div>
          <h3 className="mini" style={{ marginBottom: 2 }}>Dossier client</h3>
          <p className="note" style={{ margin: 0 }}>
            {r.dossier_id
              ? 'Plan d’action, registre, demandes d’informations et documents de ce client.'
              : 'À ouvrir quand la mission démarre (automatique quand la demande passe en « Gagnée »).'}
          </p>
        </div>
        {r.dossier_id ? (
          <Link className="btn sm" href={`/admin/clients/${r.dossier_id}`}>Ouvrir le dossier client</Link>
        ) : (
          <button type="button" className="btn ghost sm" onClick={onOpenDossier}>Ouvrir un dossier client</button>
        )}
      </div>

      <dl className="facts">
        <div><dt>Contact</dt><dd>{r.contact_name}</dd></div>
        <div><dt>E-mail</dt><dd><a href={`mailto:${r.email}`}>{r.email}</a></dd></div>
        <div><dt>Téléphone</dt><dd>{r.phone || '—'}</dd></div>
        <div><dt>Disponibilités</dt><dd>{r.availability || '—'}</dd></div>
        <div><dt>SIREN</dt><dd>{r.siren ? <a href={`https://annuaire-entreprises.data.gouv.fr/entreprise/${r.siren}`} target="_blank" rel="noopener noreferrer">{r.siren} <External size={12} /></a> : '—'}</dd></div>
        <div><dt>Secteur</dt><dd>{r.sector || '—'}</dd></div>
        <div><dt>{companySize(r.revenue_band).label}</dt><dd>{r.revenue_band || '—'}</dd></div>
        <div><dt>Compte client</dt><dd>{r.user_id ? 'Oui' : 'Non'}</dd></div>
      </dl>

      {topicNames.length > 0 && (
        <div>
          <h3 className="mini">{pole === 'Automatisation' ? 'Tâches à automatiser' : 'Domaines'}</h3>
          <div className="row" style={{ gap: 8 }}>
            {topicNames.map((name) => {
              const k = known.find((d) => d.id === name);
              return <span key={name} className="chip">{k?.floor ? `${k.floor} · ` : ''}{name}</span>;
            })}
          </div>
        </div>
      )}

      {r.message && (
        <div>
          <h3 className="mini">Message du client</h3>
          <blockquote className="quote">{r.message}</blockquote>
        </div>
      )}

      {!setupMissing && (
        <>
          <form className="tracking" onSubmit={saveTracking}>
            <h3 className="mini">Suivi</h3>
            <div className="grid3">
              <div className="field"><label htmlFor="amount">Montant du devis (€ HT)</label><input id="amount" inputMode="decimal" placeholder="ex. 1 200" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
              <div className="field"><label htmlFor="next">Prochaine action</label><input id="next" maxLength={300} placeholder="ex. Relancer pour le devis" value={nextAction} onChange={(e) => setNextAction(e.target.value)} /></div>
              <div className="field"><label htmlFor="nextAt">Pour le</label><input id="nextAt" type="date" value={nextAt} onChange={(e) => setNextAt(e.target.value)} /></div>
            </div>
            <div className="row">
              <button type="submit" className="btn ghost sm" disabled={saveState === 'busy'}>Enregistrer le suivi</button>
              {saveState === 'ok' && <span className="save">Enregistré</span>}
              {OPEN(r) && nextAt && nextAt <= today() && <span className="pill bad"><Alert size={12} /> Relance due</span>}
            </div>
          </form>

          <div>
            <h3 className="mini">Notes</h3>
            <form className="note-form" onSubmit={addNote}>
              <textarea rows={2} maxLength={4000} placeholder="Ce que vous avez appris au téléphone, ce qui a été promis…" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Nouvelle note" />
              <button type="submit" className="btn sm" disabled={!note.trim()}>Ajouter</button>
            </form>
            {notes.length > 0 && (
              <ul className="notes">
                {notes.map((n) => (
                  <li key={n.id}>
                    <small>{new Date(n.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small>
                    <p>{n.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <p className="note" style={{ margin: 0 }}>
        Sans échange depuis 3 ans, la demande est supprimée automatiquement.{' '}
        <button type="button" className="link-btn" onClick={onDelete}>Supprimer maintenant</button>
      </p>
    </div>
  );
}
