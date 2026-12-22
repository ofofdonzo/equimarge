import Link from 'next/link';
import TranslationNote from '@/components/TranslationNote';
import { CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Condiciones generales | Equimarge',
  description:
    'Condiciones generales de Equimarge entre profesionales: cuenta de cliente gratuita, presupuestos, precios y pago, confidencialidad, responsabilidad y litigios.',
  alternates: alternatesFor('terms', 'es'),
};

// Traduction de app/(fr)/conditions-generales/page.jsx : à modifier en même temps que la version française.
export default function Page() {
  return (
    <article className="legal">
      <h1>Condiciones generales</h1>
      <p className="note">Última actualización: 17 de diciembre de 2026</p>
      <TranslationNote page="terms" lang="es" />

      <h2>1. Objeto</h2>
      <p>
        Estas condiciones regulan el uso de la cuenta de cliente (autodiagnóstico gratuito, expediente del encargo) y la venta
        de los servicios de Equimarge: adecuación al RGPD, delegado de protección de datos externo, cumplimiento de la normativa
        sobre inteligencia artificial y sistema de prevención del blanqueo de capitales. Los servicios están reservados a
        profesionales: empresas, asociaciones y organismos públicos. No se dirigen a consumidores.
      </p>

      <h2>2. Cuenta de cliente</h2>
      <ul>
        <li>El acceso es gratuito y requiere una cuenta. Usted es responsable de sus datos de acceso y de la información que introduce.</li>
        <li>La cuenta incluye un autodiagnóstico de cumplimiento gratuito. Durante un encargo, da acceso al expediente compartido con Equimarge: solicitudes de información, envío de documentos, entregables, plan de acción, registro de tratamientos y mapa de riesgos, exportables a Excel.</li>
        <li>Las herramientas de cumplimiento ayudan a organizar su trabajo. No constituyen asesoramiento jurídico ni garantizan el cumplimiento de su empresa, que sigue siendo responsable de sus obligaciones.</li>
        <li>La herramienta se ofrece sin garantía de disponibilidad permanente. Equimarge puede suspender una cuenta que se utilice de forma abusiva.</li>
        <li>Puede eliminar su cuenta en cualquier momento desde la página «Ajustes» de su cuenta en el sitio web o la página «Mon compte» (Mi cuenta) de la aplicación para iPhone, o escribiendo a <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>. El expediente de un encargo realizado se conserva según la <Link href="/es/privacidad">política de privacidad</Link>.</li>
      </ul>

      <h2>3. Servicios</h2>
      <ul>
        <li>Cada servicio de pago es objeto de un presupuesto por escrito que precisa su contenido, su plazo y su precio. El pedido es firme a partir de la firma del presupuesto.</li>
        <li>Equimarge se compromete a emplear todos los medios necesarios para la correcta ejecución del encargo (obligación de medios). El cliente facilita a tiempo la información y los documentos solicitados.</li>
        <li>
          Los encargos son de auditoría y acompañamiento operativo. No constituyen asesoramiento jurídico y no incluyen la
          redacción de contratos o actos jurídicos; esas necesidades se remiten a un abogado.
        </li>
        <li>La duración y las condiciones de resolución de los servicios recurrentes (DPO externo, automatización) se fijan en el presupuesto.</li>
        <li>El cliente sube a su expediente la información y los documentos necesarios para el encargo, y solo esos. Se abstiene de incluir datos sensibles que no sean indispensables.</li>
      </ul>

      <h2>4. Precios y pago</h2>
      <ul>
        <li>Los precios se indican en euros, sin impuestos. El IVA se añade al tipo vigente, salvo indicación contraria en el presupuesto.</li>
        <li>Salvo que el presupuesto prevea otro plazo, las facturas se pagan en un plazo de 30 días desde su fecha de emisión. No se concede ningún descuento por pago anticipado.</li>
        <li>
          Todo retraso en el pago genera, de pleno derecho, penalizaciones calculadas al tipo aplicado por el Banco Central
          Europeo a su operación de refinanciación más reciente, incrementado en 10 puntos, así como una indemnización fija de
          40 € por gastos de cobro (artículos L441-10 y D441-5 del Código de Comercio francés).
        </li>
      </ul>

      <h2>5. Confidencialidad y datos personales</h2>
      <ul>
        <li>Cada parte mantiene la confidencialidad de la información recibida de la otra durante el encargo y después de su finalización.</li>
        <li>
          Cuando un encargo da acceso a datos personales del cliente, Equimarge actúa como encargado del tratamiento: antes de
          cualquier acceso se firma un contrato conforme al artículo 28 del RGPD.
        </li>
        <li>Los datos que Equimarge trata por cuenta propia se describen en la <Link href="/es/privacidad">política de privacidad</Link>.</li>
      </ul>

      <h2>6. Responsabilidad</h2>
      <p>
        La responsabilidad de Equimarge se limita a los daños directos y probados, hasta el importe pagado por el servicio
        correspondiente. Las decisiones tomadas a partir de los entregables de Equimarge son responsabilidad del cliente.
      </p>

      <h2>7. Propiedad intelectual</h2>
      <p>
        Una vez pagado el servicio, el cliente puede utilizar libremente los documentos entregados para sus necesidades
        internas. Equimarge conserva sus métodos, herramientas y modelos.
      </p>

      <h2>8. Derecho aplicable y litigios</h2>
      <p>Estas condiciones se rigen por el derecho francés. En caso de desacuerdo, las partes buscan primero una solución amistosa.</p>
      <p className="clause">
        <strong>
          Atribución de jurisdicción. Cuando el cliente haya contratado en calidad de comerciante (commerçant), todo litigio
          relativo a la formación, la interpretación, la ejecución o el fin de las presentes condiciones y de los presupuestos que
          se remitan a ellas será competencia exclusiva del Tribunal de Comercio de Bobigny (tribunal de commerce de Bobigny), en
          cuya circunscripción se encuentra el domicilio social de Equimarge, incluso en procedimientos de urgencia, en caso de
          llamada en garantía o de pluralidad de demandados.
        </strong>
      </p>
      <p>
        En los demás casos, en particular cuando el cliente sea una asociación, un organismo público o un profesional no
        comerciante, el litigio se someterá al tribunal competente según las normas de derecho común.
      </p>
    </article>
  );
}
