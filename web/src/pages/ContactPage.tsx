import React from 'react';
import { FileText, Mail, Scale, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IconTile, type Tone } from '../components/ui/IconTile';
import { LEGAL } from '../lib/legal';
import { Tbd } from '../components/legal/Tbd';

interface ContactCard { icon: React.ReactNode; tone: Tone; title: string; lead: string; body: React.ReactNode; note?: string }

export const ContactPage: React.FC = () => {
  const mail = (subject?: string) => `mailto:${LEGAL.supportEmail}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
  const cards: ContactCard[] = [
    {
      icon: <Mail size={22} />, tone: 'blue', title: 'Support and billing', lead: 'Email us for product help, plan changes or billing questions.',
      body: <><a className="contact-mail" href={mail()}>{LEGAL.supportEmail}</a><p>Phone: {LEGAL.phone || <Tbd what="support phone number, or remove this line" />}</p></>,
      note: 'We reply within two business days. For billing issues, include your organization name and payment ID.',
    },
    {
      icon: <FileText size={22} />, tone: 'violet', title: 'Registered business', lead: 'Legal entity and address for invoices and agreements.',
      body: <><p className="contact-entity">{LEGAL.legalEntity || <Tbd what="registered business name" />}</p><p className="whitespace-pre-line">{LEGAL.address || <Tbd what="full registered postal address" />}</p></>,
    },
    {
      icon: <Scale size={22} />, tone: 'blue', title: 'Complaints', lead: 'Grievances about personal data, content or billing.',
      body: <Link className="contact-mail" to="/grievance">Grievance Officer details</Link>,
      note: 'Name, contact details and response time are on the Grievance Officer page.',
    },
    {
      icon: <ShieldCheck size={22} />, tone: 'amber', title: 'Security reports', lead: 'Found a vulnerability? Send steps to reproduce.',
      body: <a className="contact-mail" href={mail('Security report')}>{LEGAL.supportEmail}</a>,
      note: 'Please give us reasonable time to fix it before public disclosure.',
    },
  ];
  return (
    <>
      <section className="doc-intro">
        <div className="section-shell" style={{ justifyItems: 'start', paddingBottom: 40 }}>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link><span aria-hidden="true">/</span><span className="text-[#cbd5e1]">Contact us</span>
          </nav>
          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.25rem)' }}>Contact us</h1>
          <p style={{ fontSize: '1rem' }}>We reply within two business days.</p>
        </div>
      </section>
      <div className="section-shell contact-grid" style={{ paddingTop: 0 }}>
        {cards.map((c) => (
          <article key={c.title} className="glass contact-card">
            <IconTile tone={c.tone} size="lg">{c.icon}</IconTile>
            <h2>{c.title}</h2>
            <p>{c.lead}</p>
            <div className="contact-body">{c.body}</div>
            {c.note && <small>{c.note}</small>}
          </article>
        ))}
      </div>
    </>
  );
};
