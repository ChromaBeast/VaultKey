import React from 'react';

const NODES: { title: string; text: string }[] = [
  { title: 'Your app', text: 'Calls the CLI, SDK or API with a scoped token.' },
  { title: 'VaultKey API', text: 'Checks the role and scope, then writes an audit entry.' },
  { title: 'Encrypted store', text: 'Holds ciphertext only. Keys are wrapped per member.' },
  { title: 'Runtime memory', text: 'Plaintext exists only inside your process.' },
];

export const SecurityFlow: React.FC = () => (
  <ol className="home-main home-list" aria-label="How a secret moves from request to runtime">
    {NODES.map((n) => <li key={n.title}><h3>{n.title}</h3><p>{n.text}</p></li>)}
  </ol>
);
