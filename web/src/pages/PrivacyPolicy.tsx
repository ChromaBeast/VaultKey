import React from 'react';
import { Link } from 'react-router-dom';
import { LegalPage, LegalSection } from '../components/legal/LegalPage';
import { Tbd } from '../components/legal/Tbd';
import { LEGAL } from '../lib/legal';

export const PrivacyPolicy: React.FC = () => (
  <LegalPage title="Privacy Policy">
    <LegalSection title="1. Who we are">
      <p>
        VaultKey is built and run by Sheersh Jaiswal, New Delhi, India, who is the data fiduciary for the data described
        here on the hosted service. Registered business name:{' '}
        {LEGAL.legalEntity || <Tbd what="registered business name" />}. For self-hosted installations the operator who runs
        the installation controls the data, the database, backups and providers.
      </p>
    </LegalSection>
    <LegalSection title="2. What we collect and why">
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Account data</strong>: your work email, your organization name and your master password credentials, to create and secure your account and send verification, reset and invitation emails.</li>
        <li><strong>Vault contents</strong>: the secrets you store. They are encrypted before they are written to the database; we process them only to provide the service.</li>
        <li><strong>Audit records</strong>: timestamps, event names, actor identifiers, IP addresses and user-agent strings in an HMAC-SHA256 chained audit log, for security and your own review.</li>
        <li><strong>Billing references</strong>: for paid plans, subscription and transaction references from Razorpay. We do not store card details.</li>
        <li><strong>Abuse protection</strong>: where enabled, a Cloudflare Turnstile check on sign-up and sign-in, which processes technical information about your browser and connection.</li>
      </ul>
      <p>We do not ask for anything beyond this: no date of birth, gender, phone number or address is needed to use VaultKey.</p>
    </LegalSection>
    <LegalSection title="3. In-memory key model">
      <p>
        Stored secret values are encrypted before they are written to the database. The master key is derived in memory and
        cleared when the vault locks. While a secret is being used, its plaintext necessarily exists in application memory.
        API tokens hold their own encrypted copy of the organization key so they can reopen the vault after an idle lock.
        VaultKey does not transmit your vault contents or derived keys to third-party telemetry servers. The audit log is a
        technical control, not a SOC 2 or ISO 27001 certification, and does not by itself establish compliance.
      </p>
    </LegalSection>
    <LegalSection title="4. Cookies and browser storage">
      <p>
        VaultKey sets no advertising or analytics cookies of its own and loads no analytics, advertising, chat or social scripts, so
        there is no cookie banner to accept or reject. To keep you signed in, the dashboard stores your session token in
        session storage (cleared when you close the tab) and a copy of your profile and organization name in local storage
        (cleared when you sign out). The Razorpay checkout script loads only when you start a payment, and the Cloudflare
        Turnstile script only on the sign-up and sign-in screens where it is required.
      </p>
    </LegalSection>
    <LegalSection title="5. Service providers">
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Razorpay</strong>: payments for paid plans, under its own terms and privacy notice.</li>
        <li><strong>Cloudflare</strong>: Turnstile abuse checks and traffic protection.</li>
        <li><strong>Email provider</strong>: delivers verification, reset and invitation emails. Provider on the hosted service: <Tbd what="name of the email provider used on the hosted service" /></li>
      </ul>
      <p>Some of these providers may process data on servers outside India. We do not sell your data or share it with advertisers.</p>
    </LegalSection>
    <LegalSection title="6. Retention and deletion">
      <p>
        We keep account data and vault contents while your account is open. After an account is closed, its data is deleted
        from the live database and ages out of backups. Audit record retention: <Tbd what="how long audit records are kept" />. Backup period:{' '}
        <Tbd what="how long backups are kept" />
      </p>
    </LegalSection>
    <LegalSection title="7. Your rights">
      <p>
        Under the Digital Personal Data Protection Act, 2023 you may ask what personal data we hold about you, ask us to
        correct or erase it, withdraw consent at any time, and nominate someone to exercise these rights for you. Withdrawing
        consent does not affect anything done before, and it ends your ability to use the account. Email{' '}
        <a href={`mailto:${LEGAL.supportEmail}`} className="text-primary">{LEGAL.supportEmail}</a>.
      </p>
    </LegalSection>
    <LegalSection title="8. Children">
      <p>
        VaultKey is a business tool and is not directed at children. The DPDP Act treats anyone under 18 as a child; do not
        create an account if you are under 18.
      </p>
    </LegalSection>
    <LegalSection title="9. Complaints and changes">
      <p>
        Complaints go to the <Link to="/grievance" className="text-primary">Grievance Officer</Link>; you may also complain to
        the Data Protection Board of India once it is operational. Changes to this policy are posted here with a new date. See
        also the <Link to="/terms" className="text-primary">Terms of Service</Link>.
      </p>
    </LegalSection>
  </LegalPage>
);
