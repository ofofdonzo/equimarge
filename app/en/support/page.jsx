import Link from 'next/link';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE_INTL, CONTACT_TEL } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Support | Equimarge',
  description: 'Help with the Equimarge client account and iPhone app: signing in, documents, messages, notifications, account deletion.',
  alternates: alternatesFor('support', 'en'),
};

export default function Page() {
  return (
    <article className="legal">
      <h1>Support</h1>
      <p>
        Do you have a question about your client account or the Equimarge iPhone app? Write to{' '}
        <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a> or call <a href={CONTACT_TEL}>{CONTACT_PHONE_INTL}</a>. We usually
        reply within one business day.
      </p>
      <p>The website is available in English. The app is currently in French only: its French labels are given below.</p>

      <h2>Signing in</h2>
      <p>
        Use the email address and password of your account: they are the same on the website and in the app. If you have
        forgotten your password, go to the <Link href="/en/sign-in">sign-in page</Link>, enter your email address, then
        select “Forgot your password?”. After creating an account in the app, open the confirmation link you received by
        email, then go back to the app to sign in.
      </p>

      <h2>Answering a request and sending a document</h2>
      <p>
        On the website, open “My file”, then “Questions”. In the app, open the “Demandes” (Requests) tab. Write your answer
        and attach a document: PDF, Word or Excel file, image or photo taken with your iPhone (10 MB maximum). Documents are stored in the private area of your file: only you and
        Equimarge have access to them. Document upload and messaging become available as soon as your assignment starts.
      </p>

      <h2>Notifications</h2>
      <p>
        In the app, open “Mon compte” (My account), then “Activer les notifications” (Turn on notifications) to be told
        about a new request, deliverable or message. To turn them off, go to the iPhone’s Settings, then Notifications,
        then Equimarge. Notifications never contain the content of your messages or documents.
      </p>

      <h2>Deleting your account</h2>
      <p>
        On the website, open “Settings” in your account, then “Delete my account”. In the app, open “Mon compte” (My
        account), then “Supprimer mon compte” (Delete my account). Deletion is immediate. The <Link href="/en/privacy">privacy policy</Link> explains what is erased and what is kept.
      </p>
    </article>
  );
}
