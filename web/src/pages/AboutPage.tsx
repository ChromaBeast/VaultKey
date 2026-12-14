import React from 'react';
import { Link } from 'react-router-dom';
import { LegalPage, LegalSection } from '../components/legal/LegalPage';
import { Tbd } from '../components/legal/Tbd';
import { LEGAL } from '../lib/legal';

export const AboutPage: React.FC = () => (
  <LegalPage title="About VaultKey">
    <LegalSection title="What it is">
      <p>
        VaultKey is an encrypted vault for application secrets. You store API keys and passwords once and load them into
        your applications at runtime with the CLI, SDKs or REST API, instead of keeping them in files. It runs as a hosted
        service and can be self-hosted.
      </p>
    </LegalSection>
    <LegalSection title="Who runs it">
      <p>
        VaultKey is built and run by Sheersh Jaiswal, New Delhi, India. Registered business name:{' '}
        {LEGAL.legalEntity || <Tbd what="registered business name" />}. Address:{' '}
        {LEGAL.address || <Tbd what="full registered postal address" />}
      </p>
    </LegalSection>
    <LegalSection title="Pricing and contact">
      <p>
        Plans and prices are on the <Link to="/pricing" className="text-primary">pricing page</Link>; cancellation and refunds are in
        the <Link to="/refunds" className="text-primary">Refund &amp; Cancellation Policy</Link>. To reach us, see{' '}
        <Link to="/contact" className="text-primary">Contact</Link>. Complaints go to the{' '}
        <Link to="/grievance" className="text-primary">Grievance Officer</Link>.
      </p>
    </LegalSection>
  </LegalPage>
);
