import Link from 'next/link';
import TranslationNote from '@/components/TranslationNote';
import { ADDRESS, CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Privacy policy | Equimarge',
  description:
    'Data processed by Equimarge, purposes, legal bases, processors, retention periods, security and your GDPR rights. No advertising cookies.',
  alternates: alternatesFor('privacy', 'en'),
};

// Traduction de app/(fr)/confidentialite/page.jsx : à modifier en même temps que la version française.
export default function Page() {
  return (
    <article className="legal">
      <h1>Privacy policy</h1>
      <p className="note">Last updated: 18 December 2026</p>
      <TranslationNote page="privacy" lang="en" />

      <h2>Data controller</h2>
      <p>Equimarge (French SASU in the process of being formed), represented by its president Ousmane DONZO, {ADDRESS}, France. Contact: <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>.</p>

      <h2>Data collected, purposes and legal bases</h2>
      <ul>
        <li><b>User account</b> (email address, encrypted password): to give you access to your account. Legal basis: performance of the contract (<Link href="/en/terms">terms and conditions</Link>).</li>
        <li><b>Compliance file</b> (self-assessment answers, information requests and your replies, documents you send, deliverables, action plan and persons in charge, record of processing, risk map): to carry out and monitor the assignment. Your self-assessment answers are visible to Equimarge so that it can prepare its support. Legal basis: performance of the contract or pre-contractual measures. Where your documents contain personal data about your employees or customers, Equimarge processes it as a processor, on your behalf (see the <Link href="/en/terms">terms and conditions</Link>).</li>
        <li><b>File messaging</b> (your messages and those of Equimarge, date, read status): to communicate during the assignment. Legal basis: performance of the contract. Only you and Equimarge read them.</li>
        <li>
          <b>iPhone app</b>: your session is kept on your phone, in the app’s own storage. If you turn on notifications, your
          phone’s notification identifier (provided by Apple) is recorded so that we can tell you about a new request,
          deliverable or message. Legal basis: your consent, which you can withdraw at any time in the iPhone’s settings or by
          signing out. The app contains no advertising, audience measurement or tracking.
        </li>
        <li><b>Assessment and quote requests</b> (company, contact, areas concerned, message): to contact you and prepare a quote. Legal basis: pre-contractual measures taken at your request. The email address is also used to limit the number of submissions per hour, to protect the form against abuse (legitimate interest).</li>
        <li><b>Relationship management</b> (status of the request, internal notes, quote amount, next action): to manage our exchanges and assignments. Legal basis: pre-contractual measures, then performance of the contract.</li>
        <li>
          <b>Business prospecting</b> (name, position, business contact details, company): to present our services to companies
          whose activity is related to them. The contact details come from public sources (company website, professional
          directories and registers). Legal basis: legitimate interest. Each message states where your contact details come from
          and allows you to refuse any further message simply by replying.
        </li>
        <li><b>Technical logs</b> (IP address, date, page requested): recorded by our hosting provider to run and secure the website. Legal basis: legitimate interest.</li>
      </ul>
      <p>No decision concerning you is made solely by automated means.</p>

      <h2>Recipients</h2>
      <p>Only Equimarge has access to your data. It is neither sold nor passed on. Our technical processors are:</p>
      <ul>
        <li><b>Supabase</b>: hosting of the database, accounts and file documents, on servers located in the European Union.</li>
        <li><b>Netlify, Inc.</b> (United States): hosting and delivery of the website, technical logs.</li>
        <li><b>Apple</b> (notification service, United States): delivery of the app’s notifications to your phone. The text sent remains general (“You have a new message”): it contains neither the content of messages nor that of documents.</li>
        <li><b>Resend, Inc.</b> (United States): sending Equimarge an email alert when a request is submitted (content of the request).</li>
        <li><b>Google</b> (Gmail and Google Drive): Equimarge’s email and working documents, including the monitoring of prospects.</li>
        <li>
          <b>Anthropic</b> (United States, AI assistant Claude): sorting of emails, preparation of draft replies and of the list
          of prospects. Drafts are reviewed by Equimarge before anything is sent.
        </li>
      </ul>
      <p>
        Transfers outside the European Union are covered by the European Commission’s standard contractual clauses. Fonts are
        served by the website itself: no data is sent to Google or any other third-party service when you visit.
      </p>

      <h2>Retention periods</h2>
      <ul>
        <li>Account and self-assessment data, devices subscribed to notifications: for as long as the account is active. This data is erased as soon as you delete your account (“Settings” page on the website, “Mon compte” page in the app).</li>
        <li>Assignment file (documents, answers, messages, deliverables): during the assignment, then 3 years after it ends, unless you ask for earlier deletion. If you delete your account, this file is detached from your account and kept for that period; write to us to request its erasure.</li>
        <li>Assessment or quote requests and their follow-up: 3 years from the last exchange, then automatic deletion.</li>
        <li>Prospects: 3 years from the last contact initiated by you. If you refuse our messages, only the data needed to stop writing to you is kept.</li>
        <li>Documents relating to an assignment (quotes, invoices): 10 years, the period required by the French Commercial Code.</li>
      </ul>

      <h2>Security</h2>
      <p>
        Exchanges with the website are encrypted (HTTPS), passwords are never stored in plain text, and the database access
        rules restrict requests and their follow-up to Equimarge’s administrator alone. File documents are kept in private
        storage: only the client concerned and Equimarge can open them, through temporary links. The iPhone app only displays
        its own screens, built into the app: it loads no pages from the internet and communicates only with Equimarge’s
        database and website.
      </p>

      <h2>Your rights</h2>
      <p>
        You have the right of access, rectification, erasure, restriction, portability and objection, in particular to
        prospecting, at any time and without having to give a reason. You can also set out instructions on what happens to your
        data after your death. You can delete your account yourself from the “Settings” page of your account on the
        website or the “Mon compte” (My account) page of the app. To exercise your other rights, write to <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>; we reply within one month. If
        you believe that your rights have not been respected, you can lodge a complaint with the CNIL, the French data
        protection authority (<a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">www.cnil.fr/fr/plaintes</a>, in French).
      </p>

      <h2>Cookies</h2>
      <p>
        The website only uses cookies that are necessary to sign in to your account; the app likewise keeps your session on your
        phone. No advertising or audience measurement cookies are used.
      </p>
    </article>
  );
}
