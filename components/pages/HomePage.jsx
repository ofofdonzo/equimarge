import Link from 'next/link';
import Fill from '@/components/Fill';
import { Check } from '@/components/icons';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_TEL } from '@/lib/contact';
import { fill, langInfo, pathFor } from '@/lib/i18n.mjs';
import { siteUrl } from '@/lib/site';
import { prestationsFor, textsFor } from '@/lib/texts/index.mjs';

// Exemple de dossier client : avancement de chaque domaine, dans l'ordre de `preview.rows`,
// puis état de chaque ligne de suivi, dans l'ordre de `preview.planRows`
const PROGRESS = [
  { progress: 100, state: 'ok' },
  { progress: 60, state: 'warn' },
  { progress: 20, state: 'bad' },
];
const PLAN_STATES = ['warn', 'ok', 'warn'];

function Preview({ t }) {
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview-card">
        <div className="preview-head">{t.head}</div>
        <div className="preview-kpis">
          <div><small>{t.tracked}</small><b>3</b></div>
          <div><small>{t.compliant}</small><b>{t.compliantCount}</b></div>
          <div><small>{t.progress}</small><b>{fill(t.percent, { n: 60 })}</b></div>
        </div>
        <div className="preview-rows">
          {PROGRESS.map(({ progress, state }, i) => (
            <div className="preview-row" key={t.rows[i]}>
              <span className="name">{t.rows[i]}</span>
              <div className="track">
                <div className={'fill' + (state === 'ok' ? '' : ' ' + state)} style={{ width: `${progress}%` }} />
              </div>
              <span className="v">{fill(t.percent, { n: progress })}</span>
              <span className={'pill ' + state}>{t.states[state]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="plan-card">
        <div className="plan-head"><b>{t.plan}</b></div>
        {t.planRows.map(([name, label], i) => (
          <div className="plan-row" key={name}><span>{name}</span><span className={'pill ' + PLAN_STATES[i]}>{label}</span></div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage({ lang }) {
  const texts = textsFor(lang);
  const t = texts.home;
  const to = (page) => pathFor(page, lang);
  const base = siteUrl();
  // Fiche lue par Google pour afficher le nom du site et de l'entreprise dans les résultats
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Equimarge', url: base + to('home'), inLanguage: langInfo(lang).tag },
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'Equimarge', url: `${base}/`, logo: `${base}/icon.svg`, email: CONTACT_EMAIL },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];

  const [rgpd, dpo, ...secondary] = prestationsFor(lang);

  return (
    <div className="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div>
          <span className="badge">{t.badge}</span>
          <h1>{t.title}</h1>
          <p className="lead">{t.lead}</p>
          <div className="row">
            <Link href={to('contact')} className="btn lg">{texts.site.quote}</Link>
            <Link href={to('assessment')} className="btn ghost lg">{t.assessment}</Link>
          </div>
          <ul className="trust">
            {t.trust.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <Preview t={t.preview} />
      </section>

      <section className="section" id="offres">
        <div className="section-head">
          <h2>{t.offersTitle}</h2>
          <p>{t.offersLead}</p>
        </div>
        <div className="grid2">
          {[rgpd, dpo].map((o) => (
            <article key={o.key} className="feature domain">
              <h3>{o.name}</h3>
              <span className="meta">{o.price}</span>
              <p className="note" style={{ marginTop: 10 }}>{o.short}</p>
              <ul className="checks">
                {o.includes.slice(0, 4).map((i) => <li key={i}><Check size={16} />{i}</li>)}
              </ul>
              <Link href={`${to('offers')}#${o.key}`} className="domain-link">{t.offerDetail}</Link>
            </article>
          ))}
        </div>
        <ul className="linklist">
          {secondary.map((o) => (
            <li key={o.key}>
              <Link href={`${to('offers')}#${o.key}`}><b>{o.name}</b><span>{o.short}</span></Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{t.rulesTitle}</h2>
          <p>{t.rulesLead}</p>
        </div>
        <ul className="rules">
          {t.rules.map((r) => (
            <li key={r.figure} className="rule">
              <span className="rule-figure">{r.figure}</span>
              <h3>{r.title}</h3>
              <p className="note">{r.text}</p>
              <a className="rule-source" href={r.source.href} target="_blank" rel="noopener noreferrer">{r.source.label}</a>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{t.stepsTitle}</h2>
        </div>
        <ol className="steps4">
          {t.steps.map(({ title, text }, i) => (
            <li key={title} className="feature">
              <span className="num" aria-hidden="true">{i + 1}</span>
              <h3>{title}</h3>
              <p className="note">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" id="a-propos">
        <div className="section-head">
          <h2>{t.aboutTitle}</h2>
        </div>
        <div className="about">
          {t.about.map((p) => <p key={p}>{p}</p>)}
          <p>
            <Fill
              text={t.aboutContact}
              email={<a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>}
              phone={<a href={CONTACT_TEL}>{texts.site.phone}</a>}
            />
          </p>
        </div>
      </section>

      <section className="section" id="questions">
        <div className="section-head">
          <h2>{t.faqTitle}</h2>
        </div>
        <div className="faq">
          {t.faq.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta">
        <div>
          <h2>{texts.site.quote}</h2>
          <p>{t.ctaText}</p>
        </div>
        <div className="row">
          <Link href={to('contact')} className="btn inverse lg">{texts.site.quote}</Link>
          <Link href={to('assessment')} className="btn on-grad lg">{t.assessment}</Link>
        </div>
      </section>
    </div>
  );
}
