import Link from 'next/link';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE_INTL, CONTACT_TEL } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Asistencia | Equimarge',
  description: 'Ayuda para la cuenta de cliente y la aplicación de Equimarge para iPhone: inicio de sesión, documentos, mensajes, notificaciones y eliminación de la cuenta.',
  alternates: alternatesFor('support', 'es'),
};

export default function Page() {
  return (
    <article className="legal">
      <h1>Asistencia</h1>
      <p>
        ¿Tiene alguna pregunta sobre su cuenta de cliente o sobre la aplicación de Equimarge para iPhone? Escriba a{' '}
        <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a> o llame al <a href={CONTACT_TEL}>{CONTACT_PHONE_INTL}</a>. Por lo
        general respondemos en un día hábil.
      </p>
      <p>El sitio web está disponible en español. Por ahora, la aplicación solo está en francés: a continuación se indican sus nombres en francés.</p>

      <h2>Iniciar sesión</h2>
      <p>
        Utilice el correo electrónico y la contraseña de su cuenta: son los mismos en el sitio web y en la aplicación. Si ha
        olvidado su contraseña, vaya a la página <Link href="/es/iniciar-sesion">Iniciar sesión</Link>, introduzca su correo
        electrónico y pulse «¿Ha olvidado su contraseña?». Después de crear una cuenta en la aplicación, abra el enlace de
        confirmación que ha recibido por correo electrónico y vuelva a la aplicación para iniciar sesión.
      </p>

      <h2>Responder a una solicitud y enviar un documento</h2>
      <p>
        En el sitio web, abra «Mi expediente» y después «Preguntas». En la aplicación, abra la pestaña «Demandes» (Solicitudes).
        Escriba su respuesta y adjunte un documento: archivo PDF, Word o Excel, imagen o foto tomada con el iPhone (10 MB como máximo). Los documentos se guardan en el espacio privado de su expediente: solo
        usted y Equimarge tienen acceso. El envío de documentos y la mensajería se activan desde el inicio de su encargo.
      </p>

      <h2>Notificaciones</h2>
      <p>
        En la aplicación, abra «Mon compte» (Mi cuenta) y después «Activer les notifications» (Activar las notificaciones) para
        recibir un aviso cuando haya una nueva solicitud, un entregable o un mensaje. Para desactivarlas: Ajustes del iPhone,
        Notificaciones, Equimarge. Las notificaciones nunca incluyen el contenido de sus mensajes ni de sus documentos.
      </p>

      <h2>Eliminar su cuenta</h2>
      <p>
        En el sitio web, abra «Ajustes» en su cuenta y después «Eliminar mi cuenta». En la aplicación, abra «Mon compte» (Mi
        cuenta) y después «Supprimer mon compte» (Eliminar mi cuenta). La eliminación es inmediata. La <Link href="/es/privacidad">política de privacidad</Link> detalla qué se borra y qué se
        conserva.
      </p>
    </article>
  );
}
