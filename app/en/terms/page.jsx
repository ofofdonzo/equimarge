import Link from 'next/link';
import TranslationNote from '@/components/TranslationNote';
import { CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Terms and conditions | Equimarge',
  description:
    'Terms and conditions of Equimarge for professional clients: free client account, quotes, prices and payment, confidentiality, liability and disputes.',
  alternates: alternatesFor('terms', 'en'),
};

// Traduction de app/(fr)/conditions-generales/page.jsx : à modifier en même temps que la version française.
export default function Page() {
  return (
    <article className="legal">
      <h1>Terms and conditions</h1>
      <p className="note">Last updated: 17 December 2026</p>
      <TranslationNote page="terms" lang="en" />

      <h2>1. Purpose</h2>
      <p>
        These terms govern the use of the client account (free self-assessment, assignment file) and the sale of
        Equimarge’s services: GDPR compliance, outsourced data protection officer, compliance with the rules on artificial
        intelligence and anti-money laundering framework. The services are for professional clients only: companies,
        non-profit organisations and public bodies. They are not intended for consumers.
      </p>

      <h2>2. Client account</h2>
      <ul>
        <li>Access is free of charge and requires an account. You are responsible for your login details and for the data you enter.</li>
        <li>The account includes a free compliance self-assessment. During an assignment, it gives access to the file shared with Equimarge: information requests, document upload, deliverables, action plan, record of processing and risk map, which can be exported to Excel.</li>
        <li>The compliance tools help you organise your work. They do not constitute legal advice and do not guarantee the compliance of your company, which remains responsible for its obligations.</li>
        <li>The tool is provided without any guarantee of permanent availability. Equimarge may suspend an account that is used abusively.</li>
        <li>You can delete your account at any time from the “Settings” page of your account on the website or the “Mon compte” (My account) page of the iPhone app, or by writing to <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>. The file of a completed assignment is kept as described in the <Link href="/en/privacy">privacy policy</Link>.</li>
      </ul>

      <h2>3. Services</h2>
      <ul>
        <li>Each paid service is covered by a written quote stating its content, timescale and price. The order becomes binding when the quote is signed.</li>
        <li>Equimarge undertakes to use all the means necessary to carry out the assignment properly (best-efforts obligation). The client provides the requested information and documents in good time.</li>
        <li>
          Assignments consist of audit and operational support. They do not constitute legal advice and do not include the
          drafting of contracts or legal instruments; such needs are referred to a lawyer.
        </li>
        <li>The term and termination conditions of recurring services (outsourced DPO, automation) are set out in the quote.</li>
        <li>The client uploads to the file the information and documents needed for the assignment, and only those. The client refrains from uploading sensitive data that is not essential.</li>
      </ul>

      <h2>4. Prices and payment</h2>
      <ul>
        <li>Prices are stated in euros, excluding tax. VAT is added at the applicable rate, unless the quote states otherwise.</li>
        <li>Unless the quote provides for a different period, invoices are payable within 30 days of their date of issue. No discount is granted for early payment.</li>
        <li>
          Any late payment automatically gives rise to penalties calculated at the rate applied by the European Central Bank
          to its most recent refinancing operation plus 10 percentage points, together with a fixed compensation of €40 for
          recovery costs (Articles L441-10 and D441-5 of the French Commercial Code).
        </li>
      </ul>

      <h2>5. Confidentiality and personal data</h2>
      <ul>
        <li>Each party keeps confidential the information received from the other during the assignment and after it ends.</li>
        <li>
          Where an assignment gives access to the client’s personal data, Equimarge acts as a processor: a contract that
          complies with Article 28 of the GDPR is signed before any access.
        </li>
        <li>The data processed by Equimarge on its own behalf is described in the <Link href="/en/privacy">privacy policy</Link>.</li>
      </ul>

      <h2>6. Liability</h2>
      <p>
        Equimarge’s liability is limited to direct and proven damage, up to the amount paid for the service concerned.
        Decisions made on the basis of Equimarge’s deliverables remain the client’s responsibility.
      </p>

      <h2>7. Intellectual property</h2>
      <p>
        Once the service has been paid for, the client may freely use the documents delivered for its internal needs.
        Equimarge retains its methods, tools and templates.
      </p>

      <h2>8. Governing law and disputes</h2>
      <p>These terms are governed by French law. In the event of a dispute, the parties first seek an amicable solution.</p>
      <p className="clause">
        <strong>
          Jurisdiction. Where the client has entered into the contract as a merchant (commerçant), any dispute relating to
          the formation, interpretation, performance or end of these terms and of the quotes that refer to them falls under
          the exclusive jurisdiction of the Commercial Court of Bobigny (tribunal de commerce de Bobigny), in whose district
          Equimarge has its registered office, including in summary proceedings, third-party proceedings or where there are
          several defendants.
        </strong>
      </p>
      <p>
        In all other cases, in particular where the client is a non-profit organisation, a public body or a professional who
        is not a merchant, the dispute is brought before the court that has jurisdiction under ordinary rules of law.
      </p>
    </article>
  );
}
