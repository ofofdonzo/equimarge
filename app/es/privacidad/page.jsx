import Link from 'next/link';
import TranslationNote from '@/components/TranslationNote';
import { ADDRESS, CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Política de privacidad | Equimarge',
  description:
    'Datos tratados por Equimarge, finalidades, bases jurídicas, encargados del tratamiento, plazos de conservación, seguridad y sus derechos según el RGPD. Sin cookies publicitarias.',
  alternates: alternatesFor('privacy', 'es'),
};

// Traduction de app/(fr)/confidentialite/page.jsx : à modifier en même temps que la version française.
export default function Page() {
  return (
    <article className="legal">
      <h1>Política de privacidad</h1>
      <p className="note">Última actualización: 18 de diciembre de 2026</p>
      <TranslationNote page="privacy" lang="es" />

      <h2>Responsable del tratamiento</h2>
      <p>Equimarge (SASU francesa en constitución), representada por su presidente Ousmane DONZO, {ADDRESS}, Francia. Contacto: <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>.</p>

      <h2>Datos recogidos, finalidades y bases jurídicas</h2>
      <ul>
        <li><b>Cuenta de usuario</b> (correo electrónico, contraseña cifrada): darle acceso a su cuenta. Base jurídica: ejecución del contrato (<Link href="/es/condiciones-generales">condiciones generales</Link>).</li>
        <li><b>Expediente de cumplimiento</b> (respuestas al autodiagnóstico, solicitudes de información y sus respuestas, documentos que usted envía, entregables, plan de acción y responsables designados, registro de tratamientos, mapa de riesgos): realizar el encargo y hacer su seguimiento. Equimarge puede ver sus respuestas al autodiagnóstico para preparar el acompañamiento. Base jurídica: ejecución del contrato o medidas precontractuales. Cuando sus documentos contienen datos personales de sus empleados o clientes, Equimarge los trata como encargado del tratamiento, por cuenta de usted (véanse las <Link href="/es/condiciones-generales">condiciones generales</Link>).</li>
        <li><b>Mensajería del expediente</b> (sus mensajes y los de Equimarge, fecha, lectura): comunicarse durante el encargo. Base jurídica: ejecución del contrato. Solo los leen usted y Equimarge.</li>
        <li>
          <b>Aplicación para iPhone</b>: su sesión se guarda en su teléfono, en el espacio propio de la aplicación. Si activa las
          notificaciones, el identificador de notificación de su teléfono (facilitado por Apple) se registra para avisarle de una
          nueva solicitud, un entregable o un mensaje. Base jurídica: su consentimiento, que puede retirar en cualquier momento en
          los ajustes del iPhone o cerrando la sesión. La aplicación no contiene publicidad, medición de audiencia ni rastreo.
        </li>
        <li><b>Solicitudes de diagnóstico y de presupuesto</b> (empresa, contacto, ámbitos, mensaje): ponernos en contacto con usted y preparar un presupuesto. Base jurídica: medidas precontractuales adoptadas a petición suya. El correo electrónico también sirve para limitar el número de envíos por hora, con el fin de proteger el formulario frente a abusos (interés legítimo).</li>
        <li><b>Seguimiento de la relación</b> (estado de la solicitud, notas internas, importe del presupuesto, próxima acción): gestionar nuestros intercambios y encargos. Base jurídica: medidas precontractuales y, después, ejecución del contrato.</li>
        <li>
          <b>Prospección comercial entre profesionales</b> (nombre, cargo, datos de contacto profesionales, empresa): presentar
          nuestros servicios a empresas cuya actividad guarda relación con ellos. Los datos de contacto proceden de fuentes
          públicas (sitio web de la empresa, directorios y registros profesionales). Base jurídica: interés legítimo. Cada mensaje
          indica de dónde proceden sus datos y le permite rechazar cualquier nuevo envío con una simple respuesta.
        </li>
        <li><b>Registros técnicos</b> (dirección IP, fecha, página solicitada): los guarda nuestro proveedor de alojamiento para el funcionamiento y la seguridad del sitio web. Base jurídica: interés legítimo.</li>
      </ul>
      <p>No se toma ninguna decisión sobre usted de forma totalmente automatizada.</p>

      <h2>Destinatarios</h2>
      <p>Solo Equimarge accede a sus datos. No se venden ni se ceden. Nuestros encargados del tratamiento técnicos son:</p>
      <ul>
        <li><b>Supabase</b>: alojamiento de la base de datos, de las cuentas y de los documentos de los expedientes, en servidores situados en la Unión Europea.</li>
        <li><b>Netlify, Inc.</b> (Estados Unidos): alojamiento y distribución del sitio web, registros técnicos.</li>
        <li><b>Apple</b> (servicio de notificaciones, Estados Unidos): envío de las notificaciones de la aplicación a su teléfono. El texto enviado es general («Tiene un nuevo mensaje»): no incluye el contenido de los mensajes ni el de los documentos.</li>
        <li><b>Resend, Inc.</b> (Estados Unidos): envío a Equimarge de un aviso por correo electrónico cuando se presenta una solicitud (contenido de la solicitud).</li>
        <li><b>Google</b> (Gmail y Google Drive): correo electrónico de Equimarge y documentos de trabajo, incluido el seguimiento de los clientes potenciales.</li>
        <li>
          <b>Anthropic</b> (Estados Unidos, asistente de IA Claude): clasificación del correo, preparación de borradores de
          respuesta y de la lista de clientes potenciales. Equimarge revisa los borradores antes de cualquier envío.
        </li>
      </ul>
      <p>
        Las transferencias fuera de la Unión Europea se rigen por las cláusulas contractuales tipo de la Comisión Europea. Las
        fuentes tipográficas las sirve el propio sitio web: durante su visita no se transmite ningún dato a Google ni a otro
        servicio de terceros.
      </p>

      <h2>Plazos de conservación</h2>
      <ul>
        <li>Datos de la cuenta y del autodiagnóstico, dispositivos suscritos a las notificaciones: mientras la cuenta esté activa. Se borran en cuanto usted elimina su cuenta (página «Ajustes» del sitio web o página «Mon compte» de la aplicación).</li>
        <li>Expediente de un encargo (documentos, respuestas, mensajes, entregables): durante el encargo y 3 años después de su finalización, salvo que solicite antes su supresión. Si elimina su cuenta, este expediente se separa de ella y se conserva durante ese plazo; escríbanos para solicitar su supresión.</li>
        <li>Solicitudes de diagnóstico o de presupuesto y su seguimiento: 3 años desde el último intercambio y, después, supresión automática.</li>
        <li>Clientes potenciales: 3 años desde el último contacto por su parte. Si rechaza nuestros mensajes, solo se conservan los datos necesarios para no volver a escribirle.</li>
        <li>Documentos de un encargo (presupuestos, facturas): 10 años, plazo que impone el Código de Comercio francés.</li>
      </ul>

      <h2>Seguridad</h2>
      <p>
        Las comunicaciones con el sitio web están cifradas (HTTPS), las contraseñas nunca se guardan en texto claro y las reglas
        de acceso de la base de datos reservan las solicitudes y su seguimiento al administrador de Equimarge. Los documentos de
        los expedientes se guardan en un espacio de almacenamiento privado: solo el cliente del expediente y Equimarge pueden
        abrirlos, mediante enlaces temporales. La aplicación para iPhone solo muestra sus propias pantallas, integradas en la
        aplicación: no carga ninguna página desde internet y solo se comunica con la base de datos y el sitio web de Equimarge.
      </p>

      <h2>Sus derechos</h2>
      <p>
        Usted tiene derecho de acceso, rectificación, supresión, limitación, portabilidad y oposición, en particular a la
        prospección comercial, en cualquier momento y sin necesidad de justificarse. También puede dejar instrucciones sobre el
        destino de sus datos después de su fallecimiento. Puede eliminar su cuenta directamente desde la página «Ajustes» de su
        cuenta en el sitio web o la página «Mon compte» (Mi cuenta) de la aplicación. Para ejercer sus demás derechos, escriba a <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>;
        respondemos en el plazo de un mes. Si considera que no se han respetado sus derechos, puede presentar una reclamación ante
        la CNIL, la autoridad francesa de protección de datos (<a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">www.cnil.fr/fr/plaintes</a>, en francés).
      </p>

      <h2>Cookies</h2>
      <p>
        El sitio web solo utiliza las cookies necesarias para iniciar sesión en su cuenta; del mismo modo, la aplicación guarda su
        sesión en su teléfono. No se instala ninguna cookie publicitaria ni de medición de audiencia.
      </p>
    </article>
  );
}
