import Link from 'next/link';
import Fill from '@/components/Fill';
import { Check } from '@/components/icons';
import { pathFor } from '@/lib/i18n.mjs';
import { prestationsFor, textsFor } from '@/lib/texts/index.mjs';

function Offer({ o, t, quote, contact }) {
  return (
    <article id={o.key} className="offer-detail">
      <div className="offer-detail-head">
        <span className="eyebrow">{t.tiers[o.tier]}</span>
        <h2>{o.name}</h2>
        <span className="meta">{o.price}</span>
        <p>{o.short}</p>
        <p className="note"><b>{t.who}</b> {o.who}</p>
        <Link href={`${contact}?offre=${o.key}`} className="btn">{quote}</Link>
      </div>
      <div>
        <h3 className="mini">{t.includes}</h3>
        <ul className="checks">
          {o.includes.map((i) => <li key={i}><Check size={16} />{i}</li>)}
        </ul>
      </div>
    </article>
  );
}

export default function OffersPage({ lang }) {
  const texts = textsFor(lang);
  const t = texts.offers;
  const contact = pathFor('contact', lang);
  return (
    <div className="stack" style={{ gap: 72 }}>
      <section className="page-hero">
        <h1>{t.heading}</h1>
        <p className="lead" style={{ marginBottom: 0 }}>{t.lead}</p>
      </section>

      <div className="offer-list">
        {prestationsFor(lang).map((o) => <Offer key={o.key} o={o} t={t} quote={texts.site.quote} contact={contact} />)}
      </div>

      <section className="section">
        <div className="section-head">
          <h2>{t.pricingTitle}</h2>
          <p>{t.pricingLead}</p>
        </div>
        <ul className="checks" style={{ marginTop: 0, fontSize: '1rem' }}>
          {t.pricing.map((item) => <li key={item}><Check size={16} />{item}</li>)}
        </ul>
        <p className="note" style={{ margin: 0 }}>
          <Fill text={t.pricingNote} assessment={<Link href={pathFor('assessment', lang)}>{t.pricingLink}</Link>} />
        </p>
      </section>

      <p className="panel note" style={{ margin: 0 }}>
        <b>{t.noticeTitle}</b> {t.notice}
      </p>

      <section className="band">
        <div>
          <h2>{texts.site.quote}</h2>
          <p>{t.ctaText}</p>
        </div>
        <Link href={contact} className="btn lg">{texts.site.quote}</Link>
      </section>
    </div>
  );
}
