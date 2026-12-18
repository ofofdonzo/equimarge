import Link from 'next/link';
import TranslationNote from '@/components/TranslationNote';
import { ADDRESS, CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE_INTL, CONTACT_TEL } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Aviso legal | Equimarge',
  description:
    "Aviso legal de Equimarge, SASU francesa en constitución con un capital de 2000 €: editor, domicilio social en L'Île-Saint-Denis, director de la publicación y proveedores de alojamiento.",
  alternates: alternatesFor('legalNotice', 'es'),
};

// Traduction de app/(fr)/mentions-legales/page.jsx : à modifier en même temps que la version française.
export default function Page() {
  return (
    <article className="legal">
      <h1>Aviso legal</h1>
      <TranslationNote page="legalNotice" lang="es" />
      <h2>Editor del sitio web</h2>
      <p>
        Equimarge, sociedad por acciones simplificada unipersonal francesa (SASU) en constitución, con un capital de 2000 €<br />
        Presidente: Ousmane DONZO<br />
        Domicilio social: {ADDRESS}, Francia<br />
        SIREN (número de empresa en Francia): en trámite<br />
        Teléfono: <a href={CONTACT_TEL}>{CONTACT_PHONE_INTL}</a><br />
        Contacto: <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
      </p>
      <h2>Director de la publicación</h2>
      <p>Ousmane DONZO, presidente</p>
      <h2>Alojamiento</h2>
      <p>
        Sitio web: Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, Estados Unidos, teléfono: +1 415 691 1573.<br />
        Datos: Supabase, 65 Chulia Street #38-02/03, OCBC Centre, Singapur 049513; servidores situados en la Unión Europea
        (región elegida al crear el proyecto).
      </p>
      <h2>Actividad</h2>
      <p>
        Auditoría y acompañamiento de empresas en materia de cumplimiento normativo (RGPD, delegado de protección de datos
        externo, inteligencia artificial, prevención del blanqueo de capitales), exclusivamente para profesionales. Condiciones
        de uso y de venta: véanse las <Link href="/es/condiciones-generales">condiciones generales</Link>.
      </p>
      <h2>Propiedad intelectual</h2>
      <p>Los contenidos del sitio web (textos, logotipo, diseño) son propiedad de Equimarge. Queda prohibida toda reproducción sin autorización.</p>
      <h2>Responsabilidad</h2>
      <p>
        Los encargos de adecuación normativa que ofrece Equimarge son de auditoría y acompañamiento operativo. No constituyen
        asesoramiento jurídico.
      </p>
    </article>
  );
}
