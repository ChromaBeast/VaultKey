import React from 'react';
import { Link } from 'react-router-dom';
import { LegalPage, LegalSection } from '../components/legal/LegalPage';
import { Tbd } from '../components/legal/Tbd';
import { LEGAL } from '../lib/legal';

export const GrievancePage: React.FC = () => (
  <LegalPage title="Grievance Officer">
    <LegalSection title="Who to write to">
      <p>
        If you have a complaint about how your personal data is handled, about content on this site, or about billing,
        write to the Grievance Officer. This page is published under the Information Technology Act, 2000 and the rules
        made under it, and the Digital Personal Data Protection Act, 2023.
      </p>
      <dl className="legal-dl">
        <dt>Name</dt><dd><Tbd what="Grievance Officer name" /></dd>
        <dt>Designation</dt><dd><Tbd what="designation" /></dd>
        <dt>Email</dt><dd><Tbd what="Grievance Officer email" /></dd>
        <dt>Phone</dt><dd><Tbd what="phone number" /></dd>
        <dt>Address</dt><dd><Tbd what="full postal address" /></dd>
        <dt>Response time</dt><dd><Tbd what="time within which complaints are acknowledged and resolved" /></dd>
      </dl>
      <p>
        Until these details are filled in, write to <a href={`mailto:${LEGAL.supportEmail}`} className="text-primary">{LEGAL.supportEmail}</a> and
        mention that it is a grievance.
      </p>
    </LegalSection>
    <LegalSection title="Related">
      <p>
        <Link to="/privacy" className="text-primary">Privacy Policy</Link> · <Link to="/terms" className="text-primary">Terms of Service</Link> ·{' '}
        <Link to="/refunds" className="text-primary">Refund &amp; Cancellation</Link> · <Link to="/contact" className="text-primary">Contact</Link>
      </p>
    </LegalSection>
  </LegalPage>
);
