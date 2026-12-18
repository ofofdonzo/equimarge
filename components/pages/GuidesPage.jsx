import Link from 'next/link';
import { GUIDES } from '@/lib/guides';
import { pathFor } from '@/lib/i18n.mjs';
import { textsFor } from '@/lib/texts/index.mjs';

export default function GuidesPage({ lang }) {
  const t = textsFor(lang).guides;
  return (
    <div className="stack">
      <section className="page-hero">
        <h1>{t.heading}</h1>
        <p className="lead">{t.lead}</p>
      </section>
      <ul className="linklist">
        {GUIDES.map((g) => (
          <li key={g.page}>
            <Link href={pathFor(g.page, lang)}><b>{g[lang].title}</b><span>{g[lang].description}</span></Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
