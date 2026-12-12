import React from 'react';

const PILLARS: { title: string; text: string }[] = [
  { title: 'Encrypted at rest', text: 'AES-256-GCM with a random 12-byte nonce. The master key is derived in memory on unlock and cleared when the vault locks.' },
  { title: 'Scoped access', text: 'Admin, write and read tokens for services and pipelines. Secrets go into process memory without touching disk.' },
  { title: 'Tamper-evident audit', text: 'Every read and change is chained to the previous entry with HMAC-SHA256, so tampering shows up when you verify.' },
  { title: 'Keys in memory only', text: 'Unwrapped keys live in server memory. They are never written to disk or logged.' },
];

export const BenefitsList: React.FC = () => (
  <dl className="home-main home-list">
    {PILLARS.map((p) => (
      <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>
    ))}
  </dl>
);
