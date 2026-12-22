'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { COMPLIANCE_OFFER } from '@/components/offers';
import Fill from '@/components/Fill';
import { Check } from '@/components/icons';
import { CONTACT_EMAIL } from '@/lib/contact';
import { fill, pathFor } from '@/lib/i18n.mjs';

// Le formulaire de demande de devis du site (page Contact de chaque langue). Le visiteur choisit une ou plusieurs
// offres ; la demande est enregistrée avec la formule « Conformité » et les offres choisies dans `topics`.
// `choices` (voir formChoices dans lib/texts) : le visiteur lit `label` dans sa langue, la base reçoit `value` en français.

// Notée en tête du message, pour savoir dans quelle langue répondre
const SENT_IN = { en: 'Demande envoyée depuis le site en anglais.\n', es: 'Demande envoyée depuis le site en espagnol.\n' };

export default function RequestForm({ lang, t, choices, userId, defaultEmail, defaultTopics = [] }) {
  const [f, setF] = useState({
    topics: defaultTopics,
    company: '', siren: '', sector: choices.sectors[0].value, headcount: '',
    contact_name: '', email: defaultEmail, phone: '', availability: '', message: '', callback: false, consent: false, website: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const doneRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const toggleTopic = (key) =>
    setF({ ...f, topics: f.topics.includes(key) ? f.topics.filter((k) => k !== key) : [...f.topics, key] });
  const chosen = choices.offers.filter((d) => f.topics.includes(d.key));

  // Amène la confirmation à l'écran
  useEffect(() => {
    if (done) doneRef.current?.scrollIntoView({ block: 'center' });
  }, [done]);

  async function submit(e) {
    e.preventDefault();
    const siren = f.siren.replace(/\s/g, '');
    const miss = [];
    if (chosen.length === 0) miss.push(t.miss.topic);
    if (!f.company.trim()) miss.push(t.miss.company);
    if (siren && !/^\d{9}$/.test(siren)) miss.push(t.miss.siren);
    if (!f.contact_name.trim()) miss.push(t.miss.name);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) miss.push(t.miss.email);
    if (f.callback && f.phone.replace(/\D/g, '').length < 9) miss.push(t.miss.phone);
    if (!f.consent) miss.push(t.miss.consent);
    if (miss.length) return setError(fill(t.missing, { list: miss.join(', ') }));

    setError('');
    // Champ piège invisible : seul un robot le remplit. On simule l'envoi sans rien enregistrer.
    if (f.website) return setDone(true);
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from('diagnostic_requests').insert({
      user_id: userId,
      offer: COMPLIANCE_OFFER,
      topics: chosen.map((d) => d.value),
      company: f.company.trim(),
      siren: siren || null,
      sector: f.sector,
      // L'effectif est enregistré dans la colonne revenue_band (voir HEADCOUNT_BANDS)
      revenue_band: f.headcount || null,
      contact_name: f.contact_name.trim(),
      email: f.email.trim(),
      phone: f.phone.trim() || null,
      availability: f.availability.trim() || null,
      // La langue et la demande de rappel sont notées en tête du message : pas de colonne dédiée dans la table
      message: ((SENT_IN[lang] || '') + (f.callback ? 'Rappel téléphonique demandé.\n' : '') + f.message.trim()).slice(0, 4000) || null,
      consent: true,
    });
    setBusy(false);
    if (error?.message?.includes('trop_de_demandes')) return setError(fill(t.tooMany, { email: CONTACT_EMAIL }));
    if (error) return setError(fill(t.failed, { email: CONTACT_EMAIL }));
    setDone(true);
  }

  if (done) {
    return (
      <div ref={doneRef} className="panel success stack" style={{ padding: 28 }}>
        <span className="done-icon"><Check size={26} /></span>
        <h2 style={{ margin: 0 }}>{t.doneTitle}</h2>
        <p style={{ margin: 0 }}>
          <Fill text={t.done} company={<b>{f.company}</b>} offers={chosen.map((d) => d.label).join(', ')} />{' '}
          {f.callback ? <Fill text={t.doneCall} phone={f.phone} /> : <Fill text={t.doneMail} email={f.email} />}
        </p>
        {userId && (
          <p className="note" style={{ margin: 0 }}>
            {t.follow} <Link href={pathFor('spaceRequests', lang)}>{t.followLink}</Link>
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend><span className="step-label"><span className="n">1</span>{t.needTitle}</span></legend>
        <div className="grid2 topics">
          {choices.offers.map((d) => {
            const on = f.topics.includes(d.key);
            return (
              <label key={d.key} className={'offer topic' + (on ? ' selected' : '')}>
                <input type="checkbox" name="topics" value={d.key} checked={on} onChange={() => toggleTopic(d.key)} />
                <span className="topic-name">{d.label}</span>
              </label>
            );
          })}
        </div>
        <p className="note" style={{ marginBottom: 0 }}>{t.needNote}</p>
      </fieldset>

      <div className="panel stack">
        <span className="step-label"><span className="n">2</span>{t.companyTitle}</span>
        <div className="grid2">
          <div className="field"><label htmlFor="company">{t.company}</label><input id="company" autoComplete="organization" maxLength={200} value={f.company} onChange={set('company')} /></div>
          <div className="field"><label htmlFor="siren">{t.siren}</label><input id="siren" inputMode="numeric" placeholder={t.sirenHint} value={f.siren} onChange={set('siren')} /></div>
          <div className="field"><label htmlFor="sector">{t.sector}</label>
            <select id="sector" value={f.sector} onChange={set('sector')}>
              {choices.sectors.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select></div>
          <div className="field"><label htmlFor="headcount">{t.headcount}</label>
            <select id="headcount" value={f.headcount} onChange={set('headcount')}>
              <option value="">{t.choose}</option>
              {choices.headcounts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select></div>
        </div>
      </div>

      <div className="panel stack">
        <span className="step-label"><span className="n">3</span>{t.contactTitle}</span>
        <div className="grid2">
          <div className="field"><label htmlFor="name">{t.name}</label><input id="name" autoComplete="name" maxLength={200} value={f.contact_name} onChange={set('contact_name')} /></div>
          <div className="field"><label htmlFor="email">{t.email}</label><input id="email" type="email" autoComplete="email" maxLength={320} value={f.email} onChange={set('email')} /></div>
          <div className="field"><label htmlFor="phone">{t.phone}</label><input id="phone" type="tel" autoComplete="tel" maxLength={40} value={f.phone} onChange={set('phone')} /></div>
          <div className="field"><label htmlFor="dispo">{t.availability}</label><input id="dispo" placeholder={t.availabilityHint} maxLength={200} value={f.availability} onChange={set('availability')} /></div>
        </div>
        <div className="field">
          <label htmlFor="msg">{t.message}</label>
          <textarea id="msg" rows={3} maxLength={4000} placeholder={t.messageHint} value={f.message} onChange={set('message')} />
        </div>
        <label className="check">
          <input id="callback" type="checkbox" checked={f.callback} onChange={set('callback')} />
          <span>{t.callback}</span>
        </label>
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">{t.trap}</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
        </div>
        <label className="check">
          <input id="consent" type="checkbox" checked={f.consent} onChange={set('consent')} />
          <span><Fill text={t.consent} privacy={<Link href={pathFor('privacy', lang)}>{t.consentLink}</Link>} /></span>
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="row">
          <button className="btn lg" type="submit" disabled={busy}>
            {busy ? t.sending : t.send}
          </button>
          <span className="note">{t.required}</span>
        </div>
      </div>
    </form>
  );
}
