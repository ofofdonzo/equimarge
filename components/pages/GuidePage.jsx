import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guideBySlug } from '@/lib/guides';
import { alternatesFor, fill, langInfo, pathFor } from '@/lib/i18n.mjs';
import { textsFor } from '@/lib/texts/index.mjs';

const longDate = (iso, lang) =>
  new Date(iso + 'T12:00:00Z').toLocaleDateString(langInfo(lang).tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function guideMetadata(slug, lang) {
  const g = guideBySlug(slug, lang);
  if (!g) return {};
  return { title: `${g[lang].title} | Equimarge`, description: g[lang].description, alternates: alternatesFor(g.page, lang) };
}

export default function GuidePage({ slug, lang }) {
  const guide = guideBySlug(slug, lang);
  if (!guide) notFound();
  const g = guide[lang];
  const texts = textsFor(lang);
  const t = texts.guides;
  return (
    <article className="guide">
      <p className="note"><Link href={pathFor('guides', lang)}>{t.heading}</Link></p>
      <h1>{g.title}</h1>
      <p className="lead">{g.intro}</p>
      {g.sections.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          {s.body.map((b, i) =>
            typeof b === 'string' ? <p key={i}>{b}</p> : <ul key={i}>{b.list.map((li) => <li key={li}>{li}</li>)}</ul>,
          )}
        </section>
      ))}
      <section className="guide-sources">
        <h2>{t.sources}</h2>
        <ul>
          {g.sources.map((s) => (
            <li key={s.href}><a href={s.href} rel="noopener noreferrer" target="_blank">{s.label}</a></li>
          ))}
        </ul>
        <p className="note">{fill(t.updated, { date: longDate(guide.updated, lang) })}</p>
      </section>
      <div className="band">
        <div>
          <h2>{t.ctaTitle}</h2>
          <p>{t.ctaText}</p>
        </div>
        <div className="row">
          <Link href={pathFor('contact', lang)} className="btn lg">{texts.site.quote}</Link>
          <Link href={`${pathFor('offers', lang)}#${guide.offer}`} className="btn ghost lg">{g.related}</Link>
        </div>
      </div>
    </article>
  );
}
