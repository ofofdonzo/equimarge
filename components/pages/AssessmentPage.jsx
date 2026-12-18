import Link from 'next/link';
import { Check } from '@/components/icons';
import { DOMAINS, QUESTIONS } from '@/lib/conformite.mjs';
import { fill, pathFor } from '@/lib/i18n.mjs';
import { textsFor } from '@/lib/texts/index.mjs';

export default function AssessmentPage({ lang }) {
  const t = textsFor(lang).assessment;
  const login = pathFor('login', lang);
  const start = `${login}?mode=inscription&suite=/tableau-de-bord/conformite`;
  const count = (key) => QUESTIONS.filter((q) => q.domain === key).length;
  return (
    <div className="stack" style={{ gap: 72 }}>
      <section className="page-hero">
        <h1>{t.heading}</h1>
        <p className="lead">{fill(t.lead, { count: QUESTIONS.length })}</p>
        {t.language && <p className="note">{t.language}</p>}
        <div className="row">
          <Link href={start} className="btn lg">{t.start}</Link>
          <Link href={`${login}?suite=/tableau-de-bord/conformite`} className="btn ghost lg">{t.account}</Link>
        </div>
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

      <section className="section">
        <div className="section-head">
          <h2>{t.domainsTitle}</h2>
          <p>{t.domainsLead}</p>
        </div>
        <ul className="checks" style={{ marginTop: 0, fontSize: '1rem' }}>
          {DOMAINS.map((d) => (
            <li key={d.key}><Check size={16} />{fill(t.domain, { name: t.domains[d.key], count: count(d.key) })}</li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{t.resultTitle}</h2>
        </div>
        <div className="about">
          <p>{t.result}</p>
          <p className="note">{t.resultNote}</p>
        </div>
      </section>

      <section className="band">
        <div>
          <h2>{t.ctaTitle}</h2>
          <p>{t.ctaText}</p>
        </div>
        <Link href={start} className="btn lg">{t.start}</Link>
      </section>
    </div>
  );
}
